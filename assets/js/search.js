/* ==========================================================================
   Offline search engine
   - weighted inverted index over titles, aliases, keywords, function names,
     summaries and lesson text
   - light stemming, synonyms, prefix (partial word) and typo-tolerant matching
   - natural-language "intent" rules  (e.g. "smallest element greater than x")
   - multi-term queries ("vector, sort, set")
   ========================================================================== */
(function () {
  'use strict';
  const CP = window.CP;

  const STOP = new Set(('a an the of in on to is are be was were do does did how what which who when where why ' +
    'i me my we you your it its this that these those and or but if then than so for from by with without into ' +
    'can could should would will shall may might must use used using want need get gets getting way ways ' +
    'please give show tell explain about c++ cpp std there their them some any one also just like').split(' '));
  // words that look like stop words but are meaningful here
  const KEEP = new Set(['all', 'any', 'max', 'min', 'set', 'map', 'pair', 'count', 'find', 'sort', 'remove', 'unique', 'abs', 'pow', 'not', 'or', 'and', 'xor']);

  function normalize(s) {
    return String(s).toLowerCase()
      .replace(/std::/g, ' ')
      .replace(/c\+\+/g, ' cpp ')
      .replace(/([a-z])\s*\+\+/g, '$1 ')
      .replace(/[^a-z0-9_#\s]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }

  function stem(w) {
    if (w.length <= 3 || /\d/.test(w)) return w;
    if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y';
    if (/(ches|shes|xes|sses|zes)$/.test(w)) return w.slice(0, -2);
    if (w.endsWith('ing') && w.length > 5) { let b = w.slice(0, -3); if (/(.)\1$/.test(b) && !/ll$|ss$/.test(b)) b = b.slice(0, -1); return b; }
    if (w.endsWith('ed') && w.length > 4) { let b = w.slice(0, -2); if (/(.)\1$/.test(b) && !/ll$|ss$/.test(b)) b = b.slice(0, -1); return b; }
    if (w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us') && !w.endsWith('is')) return w.slice(0, -1);
    return w;
  }

  /** split into searchable terms; "lower_bound" → lower_bound, lowerbound, lower, bound */
  function terms(s, keepStop) {
    const out = [];
    for (const w of normalize(s).split(' ')) {
      if (!w) continue;
      if (!keepStop && STOP.has(w) && !KEEP.has(w)) continue;
      out.push(w);
      if (w.includes('_')) {
        out.push(w.replace(/_/g, ''));
        for (const p of w.split('_')) if (p.length > 1) out.push(p);
      }
    }
    return out;
  }

  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    const prev = new Array(b.length + 1), cur = new Array(b.length + 1);
    for (let j = 0; j <= b.length; j++) prev[j] = j;
    for (let i = 1; i <= a.length; i++) {
      cur[0] = i; let rowMin = cur[0];
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < rowMin) rowMin = cur[j];
      }
      if (rowMin > max) return max + 1;
      for (let j = 0; j <= b.length; j++) prev[j] = cur[j];
    }
    return prev[b.length];
  }

  /* ---------------- index ---------------- */
  const docs = [];        // {id, topic, fn?, title, phrases:[], weights: Map(term→w), text}
  const vocab = new Map(); // term → Set(docIndex)
  let vocabList = [];

  function addTerms(map, text, w) {
    for (const t of terms(text)) {
      const s = stem(t);
      if ((map.get(t) || 0) < w) map.set(t, w);
      if (s !== t && (map.get(s) || 0) < w * 0.95) map.set(s, w * 0.95);
    }
  }

  function build() {
    for (const t of CP.topics) {
      const w = new Map();
      addTerms(w, t.title, 10);
      for (const a of t.aliases) addTerms(w, a, 8);
      for (const k of t.tags) addTerms(w, k, 6);
      for (const f of t.functions) addTerms(w, f.name, 6);
      addTerms(w, t.summary || '', 3);
      addTerms(w, CP.catById(t.cat) ? CP.catById(t.cat).name : '', 1.2);
      const body = [t.definition, t.purpose, t.intuition, t.applications, t.alternatives]
        .map(CP.plain).join(' ');
      addTerms(w, body, 1);
      if (t.sections) for (const s of t.sections) { addTerms(w, s.h || '', 3); addTerms(w, CP.plain(s.md), 1); if (s.table) addTerms(w, s.table.rows.flat().join(' '), 1.5); }
      for (const f of t.functions) addTerms(w, (f.does || ''), 0.6);
      for (const e of t.examples) addTerms(w, e.title || '', 1.5);
      for (const p of t.practice) addTerms(w, (p.title || '') + ' ' + CP.plain(p.task), 0.8);
      const phrases = [t.title, ...t.aliases].map(normalize);
      const text = [t.title, t.aliases.join(' '), t.summary, CP.plain(t.definition)].join(' ');
      docs.push({ id: t.id, topic: t, title: t.title, phrases, weights: w, text });
      // function sub-documents: jump straight to e.g. vector › push_back
      t.functions.forEach((f, i) => {
        const fw = new Map();
        addTerms(fw, f.name, 9);
        addTerms(fw, t.title, 2.5);
        addTerms(fw, f.does || '', 1);
        docs.push({ id: t.id, topic: t, fn: f, fnIndex: i, title: f.name, phrases: [normalize(f.name)], weights: fw, text: f.does || '' });
      });
    }
    docs.forEach((d, i) => { for (const term of d.weights.keys()) { if (!vocab.has(term)) vocab.set(term, new Set()); vocab.get(term).add(i); } });
    vocabList = Array.from(vocab.keys());
  }

  /** Expand one query word into [{term, factor}] using synonyms, prefixes and typo tolerance. */
  function expand(word, isLast) {
    const res = new Map();
    const put = (t, f) => { if ((res.get(t) || 0) < f) res.set(t, f); };
    const s = stem(word);
    put(word, 1); put(s, 1);
    const syn = CP.synonyms[word] || CP.synonyms[s];
    if (syn) for (const x of syn) for (const t of terms(x)) { put(t, 0.75); put(stem(t), 0.7); }
    // partial words: "vec" → vector, "lower_b" → lower_bound
    if (word.length >= 2) {
      for (const v of vocabList) {
        if (v !== word && v.startsWith(word)) put(v, isLast ? 0.85 : 0.6);
      }
    }
    // typo tolerance
    if (word.length >= 4) {
      const max = word.length >= 8 ? 2 : 1;
      for (const v of vocabList) {
        if (res.has(v) || Math.abs(v.length - word.length) > max) continue;
        if (v[0] !== word[0] && word.length < 6) continue;
        if (lev(word, v, max) <= max) put(v, 0.55);
      }
    }
    return res;
  }

  function searchOne(query, opts) {
    opts = opts || {};
    const qn = normalize(query);
    if (!qn) return [];
    const qTerms = Array.from(new Set(terms(query)));
    const scores = new Map();   // docIndex → {score, hits:Set}
    const add = (i, v, qi) => {
      let s = scores.get(i); if (!s) { s = { score: 0, hits: new Set(), matched: new Set() }; scores.set(i, s); }
      s.score += v; if (qi != null) s.hits.add(qi);
    };

    // 1. term matching
    const base = qTerms.filter(t => !qTerms.some(o => o !== t && o.includes('_') && o.split('_').includes(t))); // avoid double counting split parts
    base.forEach((qt, qi) => {
      const exp = expand(qt, qi === base.length - 1);
      const best = new Map(); // doc → best contribution for this query word
      for (const [term, factor] of exp) {
        const set = vocab.get(term); if (!set) continue;
        for (const i of set) {
          const v = docs[i].weights.get(term) * factor;
          if (v > (best.get(i) || 0)) best.set(i, v);
        }
      }
      for (const [i, v] of best) add(i, v, qi);
    });

    // 2. phrase bonuses (exact title / alias, prefix of title)
    docs.forEach((d, i) => {
      for (const p of d.phrases) {
        if (!p) continue;
        if (p === qn) add(i, d.fn ? 60 : 90);
        else if (p.startsWith(qn) && qn.length >= 2) add(i, d.fn ? 14 : 25);
        else if (qn.length >= 4 && qn.includes(p) && p.length >= 3) add(i, d.fn ? 8 : 14);
      }
    });

    // 3. natural-language intents
    for (const intent of CP.intents) {
      if (intent.re.test(qn)) {
        intent.ids.forEach((id, k) => {
          const di = docs.findIndex(d => d.id === id && !d.fn);
          if (di >= 0) add(di, (intent.w || 45) - k * 4);
        });
      }
    }

    // 4. coverage: reward documents that match more of the query words
    const n = Math.max(1, base.length);
    let results = [];
    for (const [i, s] of scores) {
      const cov = s.hits.size / n;
      let score = s.score * (0.45 + 0.55 * cov);
      if (cov === 1 && n > 1) score *= 1.25;
      results.push({ doc: docs[i], score, cov });
    }
    results.sort((a, b) => b.score - a.score);

    // 5. merge function sub-docs with their topic: keep topic, attach best fn hint
    const out = [], seen = new Map();
    for (const r of results) {
      const id = r.doc.id;
      if (seen.has(id)) {
        const o = seen.get(id);
        if (r.doc.fn && !o.fn && r.score > o.score * 0.5) { o.fn = r.doc.fn; o.fnIndex = r.doc.fnIndex; }
        continue;
      }
      const o = { id, topic: r.doc.topic, score: r.score, cov: r.cov, fn: r.doc.fn || null, fnIndex: r.doc.fnIndex };
      seen.set(id, o); out.push(o);
    }
    const top = out.length ? out[0].score : 0;
    return out.filter(o => o.score >= Math.max(2, top * (opts.cut || 0.12)));
  }

  /** Public search: supports several terms separated by , ; | + */
  function search(query, opts) {
    const parts = String(query).split(/[,;|]|\s\+\s/).map(s => s.trim()).filter(Boolean);
    if (parts.length <= 1) return searchOne(query, opts);
    const merged = new Map();
    for (const p of parts) {
      const r = searchOne(p, opts);
      const top = r.length ? r[0].score : 1;
      r.forEach((x, k) => {
        const norm = (x.score / top) * 100 - k * 0.5;
        const o = merged.get(x.id);
        if (!o || o.score < norm) merged.set(x.id, Object.assign({}, x, { score: norm, part: p }));
      });
    }
    return Array.from(merged.values()).sort((a, b) => b.score - a.score);
  }

  /** "Did you mean" for empty result sets */
  function didYouMean(query) {
    const q = normalize(query);
    const cands = [];
    for (const t of CP.topics) {
      for (const p of [t.title, ...t.aliases]) {
        const n = normalize(p);
        const d = lev(q, n, 6);
        if (d <= Math.max(2, Math.floor(n.length / 3))) cands.push({ t, d });
      }
    }
    cands.sort((a, b) => a.d - b.d);
    const seen = new Set(); const out = [];
    for (const c of cands) if (!seen.has(c.t.id)) { seen.add(c.t.id); out.push(c.t); }
    return out.slice(0, 6);
  }

  function highlightTerms(text, query) {
    const ws = terms(query).filter(w => w.length > 1).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    let html = CP.esc(text);
    if (!ws.length) return html;
    const re = new RegExp('(' + ws.join('|') + ')', 'gi');
    return html.replace(re, '<mark>$1</mark>');
  }

  CP.search = { build, search, didYouMean, normalize, terms, stem, highlightTerms };
})();
