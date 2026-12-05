#!/usr/bin/env python3
"""
Compile and run every C++ code block of the knowledge base.

Usage (from the project folder):
    python tools/verify_examples.py            # all data files
    python tools/verify_examples.py containers # only data/containers.js
    python tools/verify_examples.py -v         # verbose (show warnings)

Conventions used by the data files (data/*.js):
    code:   R`...`   complete program (has int main) -> compiled, run, output compared
                     without main -> compiled as declarations (syntax check only)
    ex:     R`...`   statement snippet -> wrapped into int main(){...}, compiled and run
    input:  R`...`   stdin for the previous program
    output: R`...`   expected stdout of the previous `code`
    out:    R`...`   expected stdout of the previous `ex`
A block containing the text "C++20" is compiled with -std=c++20, otherwise -std=c++17.
Requires g++ (MinGW-w64 / MSYS2 / WSL) on PATH.
"""
import os, re, subprocess, sys, tempfile, shutil
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')
PRELUDE = '#include <bits/stdc++.h>\nusing namespace std;\n'

def dedent(s):
    lines = s.replace('\r\n', '\n').replace('\t', '    ').split('\n')
    while lines and not lines[0].strip(): lines.pop(0)
    while lines and not lines[-1].strip(): lines.pop()
    ind = min((len(l) - len(l.lstrip(' ')) for l in lines if l.strip()), default=0)
    return '\n'.join(l[ind:] for l in lines)

def extract(path):
    src = open(path, encoding='utf-8').read()
    starts = [(m.start(), m.group(1)) for m in re.finditer(r"CP\.(?:topic|ref)\(\{\s*id:\s*'([^']+)'", src)]
    def topic_at(pos):
        cur = '?'
        for p, i in starts:
            if p <= pos: cur = i
            else: break
        return cur
    # Scan the JS source, skipping strings/comments, tracking the innermost {...}
    # object so that code / input / output written in any order stay together.
    objs = {}      # object start -> dict
    order = []
    stack = []
    i, n = 0, len(src)
    while i < n:
        c = src[i]
        if c in '"\'':
            j = i + 1
            while j < n and src[j] != c:
                j += 2 if src[j] == '\\' else 1
            i = j + 1; continue
        if c == '/' and src.startswith('//', i):
            i = src.find('\n', i); i = n if i < 0 else i; continue
        if c == '/' and src.startswith('/*', i):
            i = src.find('*/', i) + 2; continue
        if c == '`':
            j = src.find('`', i + 1)
            m = re.search(r'(\w+)\s*:\s*R$', src[max(0, i - 40):i])
            if m and stack:
                key, body = m.group(1), dedent(src[i + 1:j])
                o = stack[-1]
                if o not in objs:
                    objs[o] = {'topic': topic_at(o), 'file': os.path.basename(path), 'input': None, 'output': None}
                    order.append(o)
                if key in ('code', 'ex'):
                    objs[o].update(key=key, code=body, line=src.count('\n', 0, i) + 1)
                elif key == 'input':
                    objs[o]['input'] = body
                elif key in ('output', 'out'):
                    objs[o]['output'] = body
            i = j + 1; continue
        if c == '{': stack.append(i)
        elif c == '}' and stack: stack.pop()
        i += 1
    return [objs[o] for o in order if 'code' in objs[o]]

def norm(s):
    return '\n'.join(l.rstrip() for l in s.replace('\r\n', '\n').strip('\n').split('\n'))

def run_unit(args):
    idx, u, tmp, verbose = args
    code = u['code']
    std = '-std=c++20' if 'C++20' in code else '-std=c++17'
    has_main = re.search(r'\bint\s+main\s*\(', code) is not None
    syntax_only = False
    if u['key'] == 'ex' and not has_main:
        inc = '\n'.join(l for l in code.split('\n') if l.strip().startswith('#'))
        body = '\n'.join(l for l in code.split('\n') if not l.strip().startswith('#'))
        code = PRELUDE + inc + '\nint main() {\n' + body + '\n    return 0;\n}\n'
    elif not has_main:
        code = (PRELUDE if '#include' not in code else '') + code + '\n'
        syntax_only = True
    d = os.path.join(tmp, 'u%d' % idx); os.makedirs(d, exist_ok=True)
    cpp = os.path.join(d, 'a.cpp'); exe = os.path.join(d, 'a.exe')
    open(cpp, 'w', encoding='utf-8').write(code)
    flags = ['g++', std, '-O1', '-Wall', '-Wextra', '-Wno-sign-compare', '-Wno-unused-variable',
             '-Wno-unused-parameter', '-Wno-unused-but-set-parameter', '-Wno-unused-but-set-variable', '-Wno-unused-const-variable']
    cmd = flags + (['-fsyntax-only', cpp] if syntax_only else [cpp, '-o', exe])
    c = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace')
    res = {'u': u, 'ok': True, 'msg': '', 'warn': ''}
    if c.returncode != 0:
        res.update(ok=False, msg='COMPILE ERROR\n' + c.stderr[:3000]); return res
    if c.stderr.strip(): res['warn'] = c.stderr.strip()[:1500]
    if syntax_only: return res
    try:
        r = subprocess.run([exe], input=u['input'] or '', capture_output=True, text=True, timeout=10,
                           encoding='utf-8', errors='replace')
    except subprocess.TimeoutExpired:
        res.update(ok=False, msg='TIMEOUT (10 s)'); return res
    if r.returncode != 0:
        res.update(ok=False, msg='RUNTIME ERROR exit=%d\n%s' % (r.returncode, r.stderr[:1000])); return res
    if u['output'] is not None and norm(r.stdout) != norm(u['output']):
        res.update(ok=False, msg='WRONG OUTPUT\n--- expected ---\n%s\n--- got ---\n%s' % (norm(u['output']), norm(r.stdout)))
    return res

def main():
    verbose = '-v' in sys.argv
    only = [a for a in sys.argv[1:] if not a.startswith('-')]
    if not shutil.which('g++'):
        print('g++ not found on PATH. Install MinGW-w64 (e.g. winget install BrechtSanders.WinLibs.POSIX.UCRT).'); sys.exit(2)
    files = sorted(f for f in os.listdir(DATA) if f.endswith('.js') and f != 'synonyms.js')
    if only: files = [f for f in files if any(o in f for o in only)]
    units = []
    for f in files: units += extract(os.path.join(DATA, f))
    print('Found %d code blocks in %s' % (len(units), ', '.join(files)))
    tmp = tempfile.mkdtemp(prefix='cpref_')
    fails = warns = checked_out = 0
    try:
        with ThreadPoolExecutor(max_workers=max(2, (os.cpu_count() or 4))) as ex:
            for res in ex.map(run_unit, [(i, u, tmp, verbose) for i, u in enumerate(units)]):
                u = res['u']
                where = '%s:%d [%s/%s]' % (u['file'], u['line'], u['topic'], u['key'])
                if u['output'] is not None: checked_out += 1
                if not res['ok']:
                    fails += 1; print('\n[FAIL] ' + where + '\n' + res['msg'])
                elif res['warn']:
                    warns += 1
                    if verbose: print('\n[WARN] ' + where + '\n' + res['warn'])
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print('\n%d blocks, %d with expected output checked, %d failed, %d with warnings%s' %
          (len(units), checked_out, fails, warns, '' if verbose else ' (use -v to see them)'))
    sys.exit(1 if fails else 0)

if __name__ == '__main__':
    main()
