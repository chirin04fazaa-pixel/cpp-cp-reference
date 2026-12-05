/* ==========================================================================
   CP++ Reference — UI: routing, rendering, sidebar, TOC, favorites, history
   ========================================================================== */
(function () {
  'use strict';
  const CP = window.CP;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = CP.esc;

  /* ---------------- persistent state (localStorage with in-memory fallback) ---------------- */
  const mem = {};
  const store = {
    get(k, d) { try { const v = localStorage.getItem('cpref.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } },
    set(k, v) { try { localStorage.setItem('cpref.' + k, JSON.stringify(v)); } catch (e) { mem[k] = v; } }
  };
  let favorites = store.get('favorites', []).filter(id => CP.byId[id]);
  let history = store.get('history', []).filter(h => CP.byId[h.id]);
  const isFav = id => favorites.includes(id);
  function toggleFav(id) {
    if (isFav(id)) favorites = favorites.filter(x => x !== id); else favorites.unshift(id);
    store.set('favorites', favorites);
    toast(isFav(id) ? '★ Added to favorites' : 'Removed from favorites');
    renderSidebar(); updateFavButtons(id);
  }
  function pushHistory(id) {
    history = history.filter(h => h.id !== id);
    history.unshift({ id, t: Date.now() });
    history = history.slice(0, 40);
    store.set('history', history);
  }

  /* ---------------- small UI helpers ---------------- */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1600);
  }
  function kindBadge(kind) {
    const k = CP.kinds[kind] || { label: kind, cls: 'k-tech' };
    return '<span class="badge ' + k.cls + '">' + esc(k.label) + '</span>';
  }
  function stdBadge(std) { return std ? '<span class="badge k-std">' + esc(std) + '</span>' : ''; }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function timeAgo(t) {
    const s = (Date.now() - t) / 1000;
    if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago';
    if (s < 86400) return Math.floor(s / 3600) + ' h ago'; return Math.floor(s / 86400) + ' d ago';
  }

  function codeBlock(code, opts) {
    opts = opts || {};
    const src = CP.dedent(code);
    const label = opts.label || 'C++';
    const hl = opts.plain ? esc(src) : CP.highlight(src);
    return '<div class="code' + (opts.cls ? ' ' + opts.cls : '') + '">' +
      '<div class="code-head"><span>' + esc(label) + '</span><button class="copy-btn" type="button" title="Copy to clipboard">Copy</button></div>' +
      '<pre><code>' + hl + '</code></pre></div>';
  }
  function ioBlock(input, output) {
    let h = '';
    if (input != null) h += codeBlock(input, { label: 'Input', plain: true, cls: 'io' });
    if (output != null) h += codeBlock(output, { label: 'Expected output', plain: true, cls: 'io out' });
    return h ? '<div class="io-row">' + h + '</div>' : '';
  }

  function copyText(text, btn) {
    const done = () => { if (btn) { btn.textContent = 'Copied ✓'; btn.classList.add('ok'); setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('ok'); }, 1400); } };
    const fallback = () => {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('Copy failed — select the text manually'); }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  }

  /* ---------------- sidebar ---------------- */
  const collapsed = store.get('collapsed', {});
  function renderSidebar() {
    const filter = CP.search.normalize($('#sideFilter').value || '');
    let html = '';
    if (!filter) {
      html += '<div class="side-sec"><a class="side-link home-link" href="#/">⌂ Home</a></div>';
      if (favorites.length) {
        html += '<div class="side-group"><div class="side-title static">★ Favorites</div><ul>' +
          favorites.slice(0, 8).map(id => '<li><a class="side-link" data-id="' + id + '" href="#/t/' + id + '">' + esc(CP.byId[id].title) + '</a></li>').join('') + '</ul></div>';
      }
    }
    for (const c of CP.cats) {
      let items = CP.topics.filter(t => t.cat === c.id);
      if (filter) items = items.filter(t => CP.search.normalize(t.title + ' ' + t.aliases.join(' ')).includes(filter));
      if (!items.length) continue;
      const isCol = !filter && collapsed[c.id];
      html += '<div class="side-group' + (isCol ? ' collapsed' : '') + '" data-cat="' + c.id + '">' +
        '<button class="side-title" type="button" data-toggle="' + c.id + '"><span class="caret">▾</span>' + esc(c.name) +
        '<span class="count">' + items.length + '</span></button><ul>' +
        items.map(t => '<li><a class="side-link" data-id="' + t.id + '" href="#/t/' + t.id + '">' + esc(t.title) + '</a></li>').join('') +
        '</ul></div>';
    }
    if (!html) html = '<p class="muted pad">No topic matches this filter.</p>';
    $('#sideNav').innerHTML = html;
    markActive();
  }
  function markActive() {
    const m = location.hash.match(/^#\/t\/([^/]+)/);
    const id = m ? decodeURIComponent(m[1]) : null;
    $$('#sideNav .side-link').forEach(a => a.classList.toggle('active', a.dataset.id === id));
    const act = $('#sideNav .side-link.active');
    if (act) { const r = act.getBoundingClientRect(), sr = $('#sidebar').getBoundingClientRect(); if (r.top < sr.top || r.bottom > sr.bottom) act.scrollIntoView({ block: 'center' }); }
  }

  /* ---------------- pages ---------------- */
  const content = () => $('#content');

  function topicCard(t, extra) {
    return '<a class="card topic-card" href="#/t/' + t.id + '">' +
      '<div class="card-top"><span class="card-title">' + esc(t.title) + '</span>' + (isFav(t.id) ? '<span class="star-on">★</span>' : '') + '</div>' +
      '<div class="card-badges">' + kindBadge(t.kind) + '</div>' +
      '<p>' + CP.inline(t.summary || '') + '</p>' + (extra || '') + '</a>';
  }

  function pageHome() {
    const recent = history.slice(0, 6).map(h => CP.byId[h.id]).filter(Boolean);
    const nTopics = CP.topics.length;
    const nFns = CP.topics.reduce((a, t) => a + t.functions.length, 0);
    const nCode = CP.topics.reduce((a, t) => a + t.examples.length + t.practice.length + t.functions.filter(f => f.ex).length, 0);
    const quick = ['vector', 'lower-bound', 'sort', 'map-multimap', 'prefix-sums', 'two-pointers', 'binary-search-answer', 'bfs', 'dsu', 'mex', 'modular-arithmetic', 'knapsack'];
    const tries = ['count occurrences', 'smallest element greater than x', 'remove duplicates', 'shortest path in grid', 'maximum subarray sum', 'minimize the maximum', 'kth largest', 'sum of range'];
    let html = '<section class="hero">' +
      '<h1>C++ Competitive Programming <span class="grad">Reference</span></h1>' +
      '<p class="lead">A complete, offline course + cheat sheet. Search for a keyword, an STL function, an algorithm, or simply describe your problem.</p>' +
      '<div class="try">Try: ' + tries.map(q => '<a class="chip" href="#/search/' + encodeURIComponent(q) + '">' + esc(q) + '</a>').join('') + '</div>' +
      '<div class="stats"><div><b>' + nTopics + '</b><span>lessons & sheets</span></div><div><b>' + nFns + '</b><span>documented functions</span></div><div><b>' + nCode + '</b><span>code examples</span></div><div><b>0</b><span>network requests</span></div></div>' +
      '</section>';

    html += '<section class="home-sec"><h2>Contest essentials</h2><div class="grid ess">' +
      ['codeforces-template', 'complexity', 'int-vs-ll', 'fast-io', 'modulo-tricks', 'edge-cases'].filter(id => CP.byId[id]).map(id => topicCard(CP.byId[id])).join('') + '</div></section>';

    if (recent.length || favorites.length) {
      html += '<section class="home-sec two">';
      html += '<div><h2>Recently viewed</h2>' + (recent.length ? '<div class="mini-list">' + recent.map(t => '<a href="#/t/' + t.id + '">' + esc(t.title) + '<span>' + esc(CP.catById(t.cat).name) + '</span></a>').join('') + '</div>' : '<p class="muted">Nothing yet.</p>') + '</div>';
      html += '<div><h2>Favorites</h2>' + (favorites.length ? '<div class="mini-list">' + favorites.slice(0, 6).map(id => '<a href="#/t/' + id + '">★ ' + esc(CP.byId[id].title) + '<span>' + esc(CP.catById(CP.byId[id].cat).name) + '</span></a>').join('') + '</div>' : '<p class="muted">Click ☆ on any lesson to bookmark it.</p>') + '</div>';
      html += '</section>';
    }

    html += '<section class="home-sec"><h2>Popular topics</h2><div class="chips">' +
      quick.filter(id => CP.byId[id]).map(id => '<a class="chip big" href="#/t/' + id + '">' + esc(CP.byId[id].title) + '</a>').join('') + '</div></section>';

    html += '<section class="home-sec"><h2>Browse by category</h2><div class="grid cats">' +
      CP.cats.map(c => {
        const ts = CP.topics.filter(t => t.cat === c.id);
        return '<div class="card cat-card"><a class="cat-head" href="#/cat/' + c.id + '"><span class="cat-ico">' + esc(c.icon) + '</span><span><b>' + esc(c.name) + '</b><small>' + ts.length + ' topics</small></span></a>' +
          '<p>' + esc(c.desc) + '</p><div class="cat-links">' + ts.map(t => '<a href="#/t/' + t.id + '">' + esc(t.title) + '</a>').join('') + '</div></div>';
      }).join('') + '</div></section>';

    html += '<section class="home-sec legend"><h2>Badge legend</h2><div class="chips">' +
      ['language', 'container', 'algorithm', 'libfn', 'method', 'builtin', 'technique', 'custom', 'customds'].map(kindBadge).join(' ') +
      '</div><p class="muted">Standard = provided by C++ itself. “Custom” = an algorithm or structure you implement yourself (no predefined function exists). Everything targets <b>C++17</b>; newer features are marked <span class="badge k-std">C++20</span>.</p></section>';

    content().innerHTML = html;
    setToc([]);
    document.title = 'CP++ Reference — Offline C++ CP cheat sheet';
  }

  function pageCategory(cid) {
    const c = CP.catById(cid);
    if (!c) return pageNotFound();
    const ts = CP.topics.filter(t => t.cat === cid);
    content().innerHTML = '<div class="crumbs"><a href="#/">Home</a> / ' + esc(c.name) + '</div>' +
      '<h1 class="page-title"><span class="cat-ico">' + esc(c.icon) + '</span> ' + esc(c.name) + '</h1><p class="lead">' + esc(c.desc) + '</p>' +
      '<div class="grid">' + ts.map(t => topicCard(t)).join('') + '</div>';
    setToc([]);
    document.title = c.name + ' — CP++ Reference';
  }

  function pageAll() {
    const ts = CP.topics.slice().sort((a, b) => a.title.toLowerCase().localeCompare(b.title.toLowerCase()));
    const groups = {};
    for (const t of ts) { const L = /[a-z]/i.test(t.title[0]) ? t.title[0].toUpperCase() : '#'; (groups[L] = groups[L] || []).push(t); }
    let html = '<div class="crumbs"><a href="#/">Home</a> / All topics</div><h1 class="page-title">All topics A–Z</h1>' +
      '<p class="lead">' + ts.length + ' lessons and reference sheets. Every function inside them is searchable too.</p><div class="az">';
    for (const L of Object.keys(groups).sort()) {
      html += '<div class="az-group"><h3>' + L + '</h3>' + groups[L].map(t => '<a href="#/t/' + t.id + '">' + esc(t.title) + ' <small>' + esc(CP.catById(t.cat).name) + '</small></a>').join('') + '</div>';
    }
    html += '</div><h2 class="sec-h">Function index</h2><p class="muted">Every documented function, method and operator, and where it is explained.</p><div class="fn-index">';
    const fns = [];
    for (const t of CP.topics) t.functions.forEach((f, i) => fns.push({ t, f, i }));
    fns.sort((a, b) => a.f.name.toLowerCase().localeCompare(b.f.name.toLowerCase()));
    html += fns.map(x => '<a href="#/t/' + x.t.id + '/fn-' + x.i + '"><code>' + esc(x.f.name) + '</code><span>' + esc(x.t.title) + '</span></a>').join('');
    html += '</div>';
    content().innerHTML = html;
    setToc([]);
    document.title = 'All topics — CP++ Reference';
  }

  function pageFavorites() {
    let html = '<div class="crumbs"><a href="#/">Home</a> / Favorites</div><h1 class="page-title">★ Favorites</h1>';
    if (!favorites.length) html += '<div class="empty"><p>No favorites yet.</p><p class="muted">Open any lesson and click the ☆ button next to its title.</p></div>';
    else html += '<div class="grid">' + favorites.map(id => topicCard(CP.byId[id])).join('') + '</div>';
    content().innerHTML = html; setToc([]); document.title = 'Favorites — CP++ Reference';
  }

  function pageHistory() {
    let html = '<div class="crumbs"><a href="#/">Home</a> / History</div><h1 class="page-title">Recently viewed</h1>';
    if (!history.length) html += '<div class="empty"><p>Your history is empty.</p></div>';
    else html += '<div class="actions-row"><button class="btn ghost" id="clearHist" type="button">Clear history</button></div><div class="mini-list wide">' +
      history.map(h => { const t = CP.byId[h.id]; return '<a href="#/t/' + t.id + '">' + esc(t.title) + '<span>' + esc(CP.catById(t.cat).name) + ' · ' + timeAgo(h.t) + '</span></a>'; }).join('') + '</div>';
    content().innerHTML = html; setToc([]); document.title = 'History — CP++ Reference';
    const b = $('#clearHist'); if (b) b.onclick = () => { history = []; store.set('history', history); pageHistory(); };
  }

  function pageSearch(q) {
    $('#searchInput').value = q;
    const res = CP.search.search(q);
    let html = '<div class="crumbs"><a href="#/">Home</a> / Search</div><h1 class="page-title">Results for “' + esc(q) + '”</h1>';
    if (!res.length) {
      const dym = CP.search.didYouMean(q);
      html += '<div class="empty notfound"><h3>No topic found for “' + esc(q) + '”.</h3>' +
        (dym.length ? '<p>Did you mean: ' + dym.map(t => '<a class="chip" href="#/t/' + t.id + '">' + esc(t.title) + '</a>').join(' ') + '</p>' : '') +
        '<ul class="muted"><li>Try a shorter or more general word (e.g. <code>sort</code> instead of <code>sorting algorithm</code>).</li>' +
        '<li>Describe the goal: “count occurrences”, “shortest path”, “remove duplicates”, “sum of range”.</li>' +
        '<li>Separate several terms with commas: <code>set, map, unordered_map</code>.</li>' +
        '<li>Or browse a category below.</li></ul>' +
        '<div class="chips">' + CP.cats.map(c => '<a class="chip" href="#/cat/' + c.id + '">' + esc(c.name) + '</a>').join('') + '</div></div>';
    } else {
      html += '<p class="muted">' + res.length + ' result' + (res.length > 1 ? 's' : '') + ', ranked by relevance.</p><div class="results">';
      html += res.slice(0, 40).map((r, i) => {
        const t = r.topic;
        const href = '#/t/' + t.id + (r.fn ? '/fn-' + r.fnIndex : '');
        const snippet = r.fn ? '<code>' + esc(r.fn.name) + '</code> — ' + CP.search.highlightTerms(r.fn.does || '', q) : CP.search.highlightTerms(CP.plain(t.summary || ''), q);
        return '<a class="result' + (i === 0 ? ' best' : '') + '" href="' + href + '">' +
          '<div class="r-top"><span class="r-title">' + CP.search.highlightTerms(t.title, q) + '</span>' + kindBadge(t.kind) +
          '<span class="r-cat">' + esc(CP.catById(t.cat).name) + '</span>' + (i === 0 ? '<span class="badge k-best">Best match</span>' : '') + '</div>' +
          '<div class="r-snip">' + snippet + '</div>' +
          (r.part ? '<div class="r-part">matched “' + esc(r.part) + '”</div>' : '') + '</a>';
      }).join('') + '</div>';
    }
    content().innerHTML = html; setToc([]); document.title = 'Search: ' + q + ' — CP++ Reference';
  }

  function pageNotFound() {
    content().innerHTML = '<div class="empty"><h2>Page not found</h2><p><a href="#/">Back to home</a></p></div>';
    setToc([]);
  }

  /* ---------------- topic page ---------------- */
  function renderFunction(f, i) {
    const row = (k, v) => v ? '<div class="fn-row"><span class="fn-k">' + k + '</span><div class="fn-v">' + CP.md(v) + '</div></div>' : '';
    return '<div class="fn-card" id="fn-' + i + '">' +
      '<div class="fn-head"><h4><code>' + esc(f.name) + '</code></h4>' + kindBadge(f.kind || 'method') + stdBadge(f.std) + (f.header ? '<span class="badge k-hdr">' + esc(f.header) + '</span>' : '') + '</div>' +
      (f.sig ? codeBlock(f.sig, { label: 'Signature', cls: 'sig' }) : '') +
      row('What it does', f.does) + row('Parameters', f.params) + row('Returns', f.returns) +
      (f.time ? '<div class="fn-row"><span class="fn-k">Complexity</span><div class="fn-v"><span class="cx">' + esc(f.time) + '</span></div></div>' : '') +
      row('Notes', f.notes) +
      (f.ex ? '<div class="fn-ex">' + codeBlock(f.ex, { label: 'Example' }) + (f.out != null ? codeBlock(f.out, { label: 'Output', plain: true, cls: 'io out' }) : '') + '</div>' : '') +
      '</div>';
  }

  function sectionHTML(num, id, title, body) {
    if (!body) return '';
    return '<section class="lesson-sec" id="' + id + '"><h2 class="sec-h"><span class="sec-num">' + num + '</span>' + esc(title) + '</h2>' + body + '</section>';
  }

  function pageTopic(id, anchor) {
    const t = CP.byId[id];
    if (!t) return pageNotFound();
    pushHistory(id);
    const cat = CP.catById(t.cat);
    let head = '<div class="crumbs"><a href="#/">Home</a> / <a href="#/cat/' + cat.id + '">' + esc(cat.name) + '</a> / ' + esc(t.title) + '</div>' +
      '<div class="lesson-head"><div><h1 class="page-title">' + esc(t.title) + '</h1>' +
      '<div class="badges">' + kindBadge(t.kind) + stdBadge(t.std) + (t.header ? '<span class="badge k-hdr">#include ' + esc(t.header) + '</span>' : '') + '</div></div>' +
      '<button class="fav-btn' + (isFav(id) ? ' on' : '') + '" data-fav="' + id + '" type="button" title="Add to favorites">' + (isFav(id) ? '★ Saved' : '☆ Save') + '</button></div>' +
      (t.summary ? '<p class="lead">' + CP.inline(t.summary) + '</p>' : '');
    const toc = [];
    let body = '';

    if (t.type === 'ref') {
      (t.sections || []).forEach((s, i) => {
        const sid = 's-' + slug(s.h || ('part-' + i));
        toc.push({ id: sid, text: s.h });
        let b = CP.md(s.md);
        if (s.table) b += '<div class="table-wrap"><table><thead><tr>' + s.table.head.map(h => '<th>' + CP.inline(h) + '</th>').join('') + '</tr></thead><tbody>' +
          s.table.rows.map(r => '<tr>' + r.map(c => '<td>' + CP.inline(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
        if (s.code) b += codeBlock(s.code, { label: s.codeLabel || 'C++' });
        if (s.md2) b += CP.md(s.md2);
        body += '<section class="lesson-sec" id="' + sid + '"><h2 class="sec-h">' + esc(s.h) + '</h2>' + b + '</section>';
      });
    } else {
      let n = 0;
      const sec = (sid, title, html, subs) => { if (!html) return; n++; toc.push({ id: sid, text: title, subs }); body += sectionHTML(n, sid, title, html); };
      sec('definition', 'Definition', CP.md(t.definition));
      sec('purpose', 'Purpose — why & when', CP.md(t.purpose));
      sec('intuition', 'Intuition', CP.md(t.intuition));
      sec('syntax', 'Syntax', (t.syntaxNote ? CP.md(t.syntaxNote) : '') + (t.syntax ? codeBlock(t.syntax, { label: 'Syntax' }) : ''));
      if (t.functions.length) {
        const table = '<div class="table-wrap"><table class="fn-table"><thead><tr><th>Function</th><th>Kind</th><th>What it does</th><th>Time</th></tr></thead><tbody>' +
          t.functions.map((f, i) => '<tr><td><a href="#/t/' + id + '/fn-' + i + '"><code>' + esc(f.name) + '</code></a>' + (f.std ? ' ' + stdBadge(f.std) : '') + '</td><td>' + kindBadge(f.kind || 'method') + '</td><td>' + CP.inline(firstSentence(f.does)) + '</td><td class="nowrap">' + esc(f.time || '') + '</td></tr>').join('') +
          '</tbody></table></div>';
        sec('functions', 'Predefined functions', (t.functionsNote ? CP.md(t.functionsNote) : '') + table);
        sec('function-details', 'Function explanations', t.functions.map(renderFunction).join(''), t.functions.map((f, i) => ({ id: 'fn-' + i, text: f.name })));
      } else if (t.functionsNote) {
        sec('functions', 'Predefined functions', CP.md(t.functionsNote));
      }
      if (t.extra) t.extra.forEach(x => {
        let b = CP.md(x.md);
        if (x.table) b += '<div class="table-wrap"><table><thead><tr>' + x.table.head.map(h => '<th>' + CP.inline(h) + '</th>').join('') + '</tr></thead><tbody>' + x.table.rows.map(r => '<tr>' + r.map(c => '<td>' + CP.inline(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
        if (x.code) b += codeBlock(x.code, { label: x.codeLabel || 'C++' });
        sec('x-' + slug(x.h), x.h, b);
      });
      if (t.examples.length) {
        sec('examples', 'Code examples', t.examples.map((e, i) =>
          '<div class="example" id="ex-' + i + '"><h3>' + esc(e.title || ('Example ' + (i + 1))) + '</h3>' + (e.note ? CP.md(e.note) : '') + codeBlock(e.code, { label: 'C++17 — complete program' }) + ioBlock(e.input, e.output) + (e.after ? CP.md(e.after) : '') + '</div>').join(''),
          t.examples.map((e, i) => ({ id: 'ex-' + i, text: e.title || ('Example ' + (i + 1)) })));
      }
      if (t.mistakes && t.mistakes.length) sec('mistakes', 'Common mistakes', '<div class="mistakes">' + CP.md(t.mistakes.map(m => /^[-!>]|^\d+\./.test(m) ? m : '- ' + m)) + '</div>');
      if (t.alternatives && t.alternatives.length) sec('alternatives', 'Alternatives', CP.md(t.alternatives.map(m => /^[-!>]|^\d+\./.test(m) ? m : '- ' + m)));
      if (t.applications && t.applications.length) sec('applications', 'Competitive programming applications', CP.md(t.applications.map(m => /^[-!>]|^\d+\./.test(m) ? m : '- ' + m)));
      if (t.practice.length) {
        sec('practice', 'Practice', t.practice.map((p, i) =>
          '<div class="practice" id="pr-' + i + '"><h3><span class="pr-num">' + (i + 1) + '</span>' + esc(p.title) + (p.level ? '<span class="lvl lvl-' + slug(p.level) + '">' + esc(p.level) + '</span>' : '') + '</h3>' + CP.md(p.task) +
          ioBlock(p.input, p.output) +
          (p.hint ? '<details class="hint"><summary>Hint</summary>' + CP.md(p.hint) + '</details>' : '') +
          '<details class="solution"><summary>Solution & explanation</summary>' + CP.md(p.explain) + (p.code ? codeBlock(p.code, { label: 'Solution (C++17)' }) : '') + '</details></div>').join(''),
          t.practice.map((p, i) => ({ id: 'pr-' + i, text: p.title })));
      }
    }
    if (t.related.length) {
      const rel = t.related.map(r => CP.byId[r]).filter(Boolean);
      if (rel.length) {
        toc.push({ id: 'related', text: 'Related topics' });
        body += '<section class="lesson-sec" id="related"><h2 class="sec-h">Related topics</h2><div class="chips">' + rel.map(r => '<a class="chip big" href="#/t/' + r.id + '">' + esc(r.title) + '</a>').join('') + '</div></section>';
      }
    }
    // previous / next inside category
    const sib = CP.topics.filter(x => x.cat === t.cat), k = sib.indexOf(t);
    body += '<nav class="prevnext">' +
      (k > 0 ? '<a href="#/t/' + sib[k - 1].id + '"><small>← Previous</small>' + esc(sib[k - 1].title) + '</a>' : '<span></span>') +
      (k < sib.length - 1 ? '<a class="nx" href="#/t/' + sib[k + 1].id + '"><small>Next →</small>' + esc(sib[k + 1].title) + '</a>' : '<span></span>') + '</nav>';

    content().innerHTML = '<article class="lesson">' + head + body + '</article>';
    setToc(toc);
    document.title = t.title + ' — CP++ Reference';
    if (anchor) {
      const el = document.getElementById(anchor);
      if (el) { el.scrollIntoView(); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1800); }
    }
  }
  function firstSentence(s) {
    s = CP.plain(s || '').trim();
    const m = s.match(/^(.+?[.!?])(\s|$)/);
    return (m ? m[1] : s).slice(0, 160);
  }
  function updateFavButtons(id) {
    $$('[data-fav="' + id + '"]').forEach(b => { b.classList.toggle('on', isFav(id)); b.textContent = isFav(id) ? '★ Saved' : '☆ Save'; });
  }

  /* ---------------- table of contents + scroll spy ---------------- */
  let tocIds = [];
  function setToc(items) {
    const toc = $('#toc');
    tocIds = [];
    if (!items.length) { toc.innerHTML = ''; toc.classList.add('empty'); document.body.classList.add('no-toc'); return; }
    toc.classList.remove('empty'); document.body.classList.remove('no-toc');
    let html = '<div class="toc-title">On this page</div><ul>';
    for (const it of items) {
      tocIds.push(it.id);
      html += '<li><a href="javascript:void(0)" data-target="' + it.id + '">' + esc(it.text) + '</a>';
      if (it.subs && it.subs.length && it.subs.length <= 30) {
        html += '<ul class="sub">' + it.subs.map(s => '<li><a href="javascript:void(0)" data-target="' + s.id + '">' + esc(s.text) + '</a></li>').join('') + '</ul>';
      }
      html += '</li>';
    }
    toc.innerHTML = html + '</ul>';
    spy();
  }
  function spy() {
    if (!tocIds.length) return;
    let cur = tocIds[0];
    for (const id of tocIds) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < 140) cur = id; }
    $$('#toc a').forEach(a => a.classList.toggle('active', a.dataset.target === cur));
  }

  /* ---------------- search box + suggestions ---------------- */
  let sel = -1, lastRes = [];
  function renderSuggest() {
    const input = $('#searchInput'), box = $('#suggest');
    const q = input.value.trim();
    if (!q) {
      const rec = history.slice(0, 5).map(h => CP.byId[h.id]);
      if (document.activeElement === input && rec.length) {
        lastRes = rec.map(t => ({ topic: t, id: t.id }));
        box.innerHTML = '<div class="sg-head">Recently viewed</div>' + lastRes.map((r, i) => sgItem(r, i, '')).join('');
        box.classList.add('open');
      } else box.classList.remove('open');
      sel = -1; return;
    }
    lastRes = CP.search.search(q).slice(0, 8);
    sel = -1;
    if (!lastRes.length) {
      const dym = CP.search.didYouMean(q);
      box.innerHTML = '<div class="sg-empty">No match for “' + esc(q) + '”.' + (dym.length ? ' Did you mean ' + dym.slice(0, 3).map(t => '<a href="#/t/' + t.id + '">' + esc(t.title) + '</a>').join(', ') + '?' : ' Try fewer or more general words.') + '</div>';
    } else {
      box.innerHTML = lastRes.map((r, i) => sgItem(r, i, q)).join('') +
        '<a class="sg-all" href="#/search/' + encodeURIComponent(q) + '">See all results for “' + esc(q) + '” ↵</a>';
    }
    box.classList.add('open');
  }
  function sgItem(r, i, q) {
    const t = r.topic;
    const href = '#/t/' + t.id + (r.fn ? '/fn-' + r.fnIndex : '');
    return '<a class="sg-item" data-i="' + i + '" href="' + href + '"><div class="sg-main"><span class="sg-title">' + (q ? CP.search.highlightTerms(t.title, q) : esc(t.title)) + '</span>' +
      (r.fn ? '<span class="sg-fn">› ' + esc(r.fn.name) + '</span>' : '') + '</div>' +
      '<div class="sg-sub">' + kindBadge(t.kind) + '<span>' + esc(firstSentence(t.summary)) + '</span></div></a>';
  }
  function closeSuggest() { $('#suggest').classList.remove('open'); sel = -1; }
  function moveSel(d) {
    const items = $$('#suggest .sg-item'); if (!items.length) return;
    sel = (sel + d + items.length) % items.length;
    items.forEach((el, i) => el.classList.toggle('sel', i === sel));
    items[sel].scrollIntoView({ block: 'nearest' });
  }

  /* ---------------- router ---------------- */
  function route() {
    const h = location.hash || '#/';
    const parts = h.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
    closeSuggest();
    document.body.classList.remove('side-open');
    if (parts[0] === 't' && parts[1]) pageTopic(parts[1], parts[2]);
    else if (parts[0] === 'search') pageSearch(parts.slice(1).join('/'));
    else if (parts[0] === 'cat') pageCategory(parts[1]);
    else if (parts[0] === 'favorites') pageFavorites();
    else if (parts[0] === 'history') pageHistory();
    else if (parts[0] === 'all') pageAll();
    else pageHome();
    if (!(parts[0] === 't' && parts[2])) window.scrollTo(0, 0);
    if (parts[0] !== 'search' && parts[0] !== 't') $('#searchInput').value = '';
    markActive();
  }

  /* ---------------- events ---------------- */
  function init() {
    CP.search.build();
    renderSidebar();

    const input = $('#searchInput');
    let deb;
    input.addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(renderSuggest, 60); });
    input.addEventListener('focus', renderSuggest);
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (!$('#suggest').classList.contains('open')) renderSuggest(); moveSel(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); moveSel(-1); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        const items = $$('#suggest .sg-item');
        if (sel >= 0 && items[sel]) location.hash = items[sel].getAttribute('href');
        else if (input.value.trim()) location.hash = '#/search/' + encodeURIComponent(input.value.trim());
        closeSuggest(); input.blur();
      } else if (e.key === 'Escape') { if (input.value) { input.value = ''; renderSuggest(); } else { closeSuggest(); input.blur(); } }
    });
    document.addEventListener('click', e => {
      if (!e.target.closest('#searchWrap')) closeSuggest();
      const cb = e.target.closest('.copy-btn');
      if (cb) { const code = cb.closest('.code').querySelector('pre').innerText; copyText(code.replace(/\n$/, ''), cb); }
      const fav = e.target.closest('[data-fav]'); if (fav) toggleFav(fav.dataset.fav);
      const tg = e.target.closest('[data-toggle]');
      if (tg) { const c = tg.dataset.toggle; collapsed[c] = !collapsed[c]; store.set('collapsed', collapsed); tg.parentElement.classList.toggle('collapsed'); }
      const ta = e.target.closest('#toc a[data-target]');
      if (ta) { e.preventDefault(); const el = document.getElementById(ta.dataset.target); if (el) { el.scrollIntoView({ behavior: 'smooth' }); } }
      if (e.target.closest('.sg-item, .sg-all')) closeSuggest();
    });
    document.addEventListener('keydown', e => {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if ((e.key === '/' && !/INPUT|TEXTAREA/.test(tag)) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); input.focus(); input.select(); }
    });
    $('#sideFilter').addEventListener('input', renderSidebar);
    $('#menuBtn').addEventListener('click', () => {
      if (window.innerWidth <= 900) document.body.classList.toggle('side-open');
      else document.body.classList.toggle('side-hidden');
    });
    $('#backdrop').addEventListener('click', () => document.body.classList.remove('side-open'));
    window.addEventListener('scroll', () => { spy(); $('#toTop').classList.toggle('show', window.scrollY > 600); }, { passive: true });
    $('#toTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    window.addEventListener('hashchange', route);
    route();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
