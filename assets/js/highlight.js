/* ==========================================================================
   Tiny dependency-free C++ syntax highlighter.
   Produces <span class="hl-*"> tokens; colours live in style.css.
   ========================================================================== */
(function () {
  'use strict';
  const words = s => new Set(s.split(/\s+/).filter(Boolean));

  const KEYWORDS = words(`alignas alignof and and_eq asm auto bitand bitor break case catch class compl concept
    const consteval constexpr constinit const_cast continue co_await co_return co_yield decltype default delete do
    dynamic_cast else enum explicit export extern for friend goto if inline mutable namespace new noexcept not not_eq
    operator or or_eq private protected public register reinterpret_cast requires return sizeof static static_assert
    static_cast struct switch template this thread_local throw try typedef typeid typename union using virtual
    volatile while xor xor_eq`);
  const LITERALS = words('true false nullptr NULL');
  const TYPES = words(`bool char char8_t char16_t char32_t wchar_t short int long signed unsigned float double void
    size_t ssize_t ptrdiff_t int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t __int128 ll ull ld pii pll vi vll
    vector array string string_view pair tuple stack queue deque priority_queue set multiset map multimap
    unordered_set unordered_multiset unordered_map unordered_multimap bitset list forward_list optional variant
    function greater less less_equal greater_equal plus minus multiplies hash iterator const_iterator reverse_iterator
    istream ostream stringstream istringstream ostringstream ios ios_base numeric_limits mt19937 mt19937_64
    initializer_list complex chrono random_device uniform_int_distribution DSU Fenwick SegTree`);
  const STD = words('std cin cout cerr endl clog');

  // order matters: the first alternative that matches wins
  const RE = new RegExp([
    '(\\/\\/[^\\n]*)',                                   // 1 line comment
    '(\\/\\*[\\s\\S]*?\\*\\/)',                          // 2 block comment
    '(^[ \\t]*#[^\\n]*)',                                // 3 preprocessor (whole line)
    '((?:u8|u|U|L)?R"([^(\\s]*)\\([\\s\\S]*?\\)\\5")',   // 4 raw string (5 = delimiter)
    '((?:u8|u|U|L)?"(?:\\\\.|[^"\\\\\\n])*")',           // 6 string
    "((?:u8|u|U|L)?'(?:\\\\.|[^'\\\\\\n])+')",           // 7 char
    "(\\b(?:0[xX][\\da-fA-F']+|0[bB][01']+|\\d[\\d']*\\.?[\\d']*(?:[eE][+-]?\\d+)?|\\.\\d+(?:[eE][+-]?\\d+)?)(?:[uUlLfF]{0,3})\\b)", // 8 number
    '([A-Za-z_]\\w*)',                                   // 9 identifier
    '([\\s\\S])'                                         // 10 anything else
  ].join('|'), 'gm');

  const esc = s => s.replace(/[&<>]/g, c => c === '&' ? '&amp;' : c === '<' ? '&lt;' : '&gt;');
  const span = (cls, s) => '<span class="hl-' + cls + '">' + esc(s) + '</span>';

  function highlightPreproc(line) {
    // colour  #include <bits/stdc++.h>  nicely
    const m = line.match(/^(\s*#\s*\w+)(\s*)(.*)$/);
    if (!m) return span('pp', line);
    let rest = m[3];
    let restHtml;
    if (/^<[^>]*>/.test(rest) || /^"[^"]*"/.test(rest)) {
      const mm = rest.match(/^(<[^>]*>|"[^"]*")(.*)$/);
      restHtml = span('str', mm[1]) + highlight(mm[2]);
    } else {
      restHtml = highlight(rest);
    }
    return span('pp', m[1]) + m[2] + restHtml;
  }

  function highlight(code) {
    let out = '';
    let m;
    RE.lastIndex = 0;
    while ((m = RE.exec(code)) !== null) {
      if (m[0] === '' ) { RE.lastIndex++; continue; }
      if (m[1] || m[2]) out += span('com', m[0]);
      else if (m[3]) { const li = RE.lastIndex; out += highlightPreproc(m[0]); RE.lastIndex = li; }
      else if (m[4] || m[6] || m[7]) out += span('str', m[0]);
      else if (m[8]) out += span('num', m[0]);
      else if (m[9]) {
        const w = m[9];
        if (KEYWORDS.has(w)) out += span('kw', w);
        else if (LITERALS.has(w)) out += span('lit', w);
        else if (TYPES.has(w)) out += span('ty', w);
        else if (STD.has(w)) out += span('std', w);
        else {
          // function call / definition?   name(  or  name<...>(
          const after = code.slice(RE.lastIndex, RE.lastIndex + 1);
          if (after === '(') out += span('fn', w);
          else if (/^[A-Z][A-Z0-9_]+$/.test(w) && w.length > 1) out += span('mac', w);
          else out += esc(w);
        }
      } else out += esc(m[0]);
    }
    return out;
  }

  window.CP = window.CP || {};
  window.CP.highlight = highlight;
})();
