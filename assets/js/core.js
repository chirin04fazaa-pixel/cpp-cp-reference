/* ==========================================================================
   CP++ Reference — core namespace, data registry and mini-markdown renderer
   Everything is plain browser JavaScript: no modules, no fetch(), so the site
   works when index.html is opened directly from disk (file://).
   ========================================================================== */
(function () {
  'use strict';

  // Code blocks in the data files are written as R`...` (String.raw) so that
  // backslashes such as "\n" inside C++ string literals are kept verbatim.
  window.R = String.raw;

  const CATS = [
    { id: 'fundamentals', name: 'C++ Fundamentals', icon: '{ }', desc: 'Types, loops, functions, arrays, references, recursion, lambdas.' },
    { id: 'containers', name: 'STL Containers', icon: '[ ]', desc: 'vector, string, set, map, stack, queue, priority_queue and friends.' },
    { id: 'algorithms', name: 'STL Algorithms', icon: '⇅', desc: 'sort, lower_bound, unique, accumulate, next_permutation…' },
    { id: 'math', name: 'Math & Number Theory', icon: '∑', desc: 'gcd, primes, sieve, modular arithmetic, rounding, roots.' },
    { id: 'techniques', name: 'CP Techniques', icon: '⚡', desc: 'Prefix sums, two pointers, sliding window, MEX, greedy, bits…' },
    { id: 'graphs', name: 'Data Structures & Graphs', icon: '⬡', desc: 'DSU, Fenwick, segment tree, BFS, DFS, Dijkstra, topo sort.' },
    { id: 'dp', name: 'Dynamic Programming', icon: '▦', desc: 'Memoization, tabulation, knapsack, LIS, grid & subsequence DP.' },
    { id: 'reference', name: 'Quick Reference', icon: '★', desc: 'Complexity table, limits, templates, I/O, modulo tricks, edge cases.' }
  ];

  // Badge vocabulary — used to clearly separate what is standard and what is not.
  const KINDS = {
    'language':   { label: 'Language feature',     cls: 'k-lang' },
    'container':  { label: 'STL container',        cls: 'k-cont' },
    'adaptor':    { label: 'STL container adaptor', cls: 'k-cont' },
    'algorithm':  { label: 'STL algorithm',        cls: 'k-algo' },
    'libfn':      { label: 'Standard library function', cls: 'k-lib' },
    'method':     { label: 'Member function',      cls: 'k-meth' },
    'operator':   { label: 'Operator',             cls: 'k-lang' },
    'builtin':    { label: 'GCC built-in (non-standard)', cls: 'k-gcc' },
    'technique':  { label: 'CP technique',         cls: 'k-tech' },
    'custom':     { label: 'Custom algorithm (write it yourself)', cls: 'k-cust' },
    'customds':   { label: 'Custom data structure (write it yourself)', cls: 'k-cust' },
    'customfn':   { label: 'Custom function',      cls: 'k-cust' },
    'concept':    { label: 'Concept',              cls: 'k-tech' },
    'reference':  { label: 'Reference sheet',      cls: 'k-ref' }
  };

  const CP = {
    version: '1.0.0',
    cats: CATS,
    kinds: KINDS,
    topics: [],
    byId: Object.create(null),
    synonyms: {},
    intents: [],
    /** Register a lesson topic */
    topic(t) {
      if (!t || !t.id) { console.error('Topic without id', t); return; }
      if (CP.byId[t.id]) { console.warn('Duplicate topic id', t.id); }
      t.type = t.type || 'topic';
      t.functions = t.functions || [];
      t.examples = t.examples || [];
      t.practice = t.practice || [];
      t.related = t.related || [];
      t.aliases = t.aliases || [];
      t.tags = t.tags || [];
      CP.topics.push(t);
      CP.byId[t.id] = t;
    },
    /** Register a free-form reference sheet */
    ref(t) { t.type = 'ref'; t.kind = t.kind || 'reference'; t.cat = t.cat || 'reference'; CP.topic(t); },
    catById(id) { return CATS.find(c => c.id === id); }
  };

  /* ---------------- helpers ---------------- */
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  CP.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ESC[c]);

  /** Remove the first empty line and common indentation of a code block. */
  CP.dedent = function (code) {
    if (code == null) return '';
    let lines = String(code).replace(/\r\n/g, '\n').replace(/\t/g, '    ').split('\n');
    while (lines.length && lines[0].trim() === '') lines.shift();
    while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();
    let min = Infinity;
    for (const l of lines) if (l.trim()) min = Math.min(min, l.match(/^ */)[0].length);
    if (min === Infinity) min = 0;
    return lines.map(l => l.slice(min)).join('\n');
  };

  /** Inline markdown: `code`, **bold**, *italic*, [[topic-id]] / [[topic-id|label]] links. */
  CP.inline = function (s) {
    s = String(s);
    const parts = [];
    // pull out code spans first so their contents are not formatted
    s = s.replace(/`([^`]+)`/g, (m, c) => { parts.push('<code>' + CP.esc(c) + '</code>'); return '\u0000' + (parts.length - 1) + '\u0000'; });
    s = CP.esc(s);
    s = s.replace(/\[\[([a-z0-9_\-]+)(?:\|([^\]]+))?\]\]/gi, (m, id, label) => {
      const t = CP.byId[id];
      const text = label || (t ? t.title : id);
      return '<a class="xref" href="#/t/' + id + '">' + text + '</a>';
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?!\w)/g, '$1<em>$2</em>');
    s = s.replace(/\u0000(\d+)\u0000/g, (m, i) => parts[+i]);
    return s;
  };

  /**
   * Block markdown. Accepts a string or an array of strings.
   * Each string is one block:  "- item" (bullet), "1. item" (numbered),
   * "> note" (info callout), "! text" (warning callout), "TIP: text" (tip), otherwise a paragraph.
   */
  CP.md = function (x) {
    if (x == null) return '';
    const arr = Array.isArray(x) ? x : String(x).split(/\n\s*\n/);
    let html = '', list = null;
    const close = () => { if (list) { html += '</' + list + '>'; list = null; } };
    for (let raw of arr) {
      const s = String(raw).trim();
      if (!s) continue;
      let m;
      if ((m = s.match(/^[-•]\s+([\s\S]*)$/))) {
        if (list !== 'ul') { close(); html += '<ul>'; list = 'ul'; }
        html += '<li>' + CP.inline(m[1]) + '</li>';
      } else if ((m = s.match(/^\d+[.)]\s+([\s\S]*)$/))) {
        if (list !== 'ol') { close(); html += '<ol>'; list = 'ol'; }
        html += '<li>' + CP.inline(m[1]) + '</li>';
      } else if ((m = s.match(/^>\s*([\s\S]*)$/))) {
        close(); html += '<div class="callout info">' + CP.inline(m[1]) + '</div>';
      } else if ((m = s.match(/^!\s*([\s\S]*)$/))) {
        close(); html += '<div class="callout warn">' + CP.inline(m[1]) + '</div>';
      } else if ((m = s.match(/^TIP:\s*([\s\S]*)$/))) {
        close(); html += '<div class="callout tip">' + CP.inline(m[1]) + '</div>';
      } else {
        close(); html += '<p>' + CP.inline(s) + '</p>';
      }
    }
    close();
    return html;
  };

  /** Plain text (for the search index) from markdown-ish input. */
  CP.plain = function (x) {
    if (x == null) return '';
    const s = Array.isArray(x) ? x.join(' ') : String(x);
    return s.replace(/\[\[([a-z0-9_\-]+)(?:\|([^\]]+))?\]\]/gi, (m, id, l) => l || id)
            .replace(/[`*>]/g, ' ');
  };

  window.CP = CP;
})();
