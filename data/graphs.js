/* =====================  F. DATA STRUCTURES & GRAPH ALGORITHMS  ===================== */

CP.topic({
  id: 'dsu',
  title: 'DSU / Union-Find',
  cat: 'graphs', kind: 'customds',
  aliases: ['dsu', 'union find', 'union-find', 'disjoint set union', 'disjoint sets', 'merge groups', 'kruskal', 'connected check', 'same component'],
  tags: ['find', 'unite', 'path compression', 'union by size', 'inverse ackermann', 'mst', 'cycle detection undirected', 'groups'],
  summary: 'Maintains a partition into groups: `unite(a, b)` and `find(a)` in almost O(1) (inverse Ackermann) with path compression + union by size.',
  definition: ["A **Disjoint Set Union** stores elements in disjoint groups, each represented by a root. `find(x)` returns the root of x's group; `unite(a, b)` merges two groups. With **path compression** and **union by size/rank**, each operation costs amortized O(α(n)) — effectively constant.", "Not part of the STL: you write this ~15-line struct."],
  purpose: ["Dynamic connectivity when edges are only added: connected components, Kruskal's minimum spanning tree, detecting cycles in undirected graphs, grouping equal items, offline queries processed in sorted order."],
  intuition: ["Every group is a tree whose root is the \"boss\". To know if two people are in the same company, ask their bosses. Merging companies = one boss reports to the other (the smaller company joins the larger). Path compression: after asking, everyone points directly to the top boss."],
  syntax: R`
    struct DSU {
        vector<int> p, sz;
        DSU(int n) : p(n), sz(n, 1) { iota(p.begin(), p.end(), 0); }
        int find(int x) { return p[x] == x ? x : p[x] = find(p[x]); }
        bool unite(int a, int b) {
            a = find(a); b = find(b);
            if (a == b) return false;
            if (sz[a] < sz[b]) swap(a, b);
            p[b] = a; sz[a] += sz[b];
            return true;
        }
        bool same(int a, int b) { return find(a) == find(b); }
    };
  `,
  functionsNote: ["Custom data structure (no STL equivalent). Uses `iota` ([[iota]]) to initialise parents."],
  functions: [
    { name: 'find(x)', kind: 'customfn', sig: R`int find(int x);`,
      does: 'Returns the representative (root) of x\'s set, compressing the path.', params: 'Element 0..n−1.', returns: 'Root.', time: 'Amortized O(α(n))',
      ex: R`
        vector<int> p = {0, 0, 1, 2};       // chain 3 -> 2 -> 1 -> 0
        function<int(int)> find = [&](int x) { return p[x] == x ? x : p[x] = find(p[x]); };
        cout << find(3) << ' ' << p[3] << '\n';   // after compression 3 points to 0
      `, out: R`0 0` },
    { name: 'unite(a, b)', kind: 'customfn', sig: R`bool unite(int a, int b);`,
      does: 'Merges the sets of a and b (smaller under larger).', params: 'Two elements.', returns: 'true if they were in different sets.', time: 'Amortized O(α(n))',
      ex: R`
        vector<int> p(5), sz(5, 1);
        iota(p.begin(), p.end(), 0);
        function<int(int)> find = [&](int x) { return p[x] == x ? x : p[x] = find(p[x]); };
        auto unite = [&](int a, int b) { a = find(a); b = find(b); if (a == b) return false; if (sz[a] < sz[b]) swap(a, b); p[b] = a; sz[a] += sz[b]; return true; };
        cout << unite(0, 1) << unite(1, 2) << unite(0, 2) << ' ' << sz[find(2)] << '\n';
      `, out: R`110 3` }
  ],
  examples: [
    { title: 'Kruskal minimum spanning tree',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        struct DSU {
            vector<int> p, sz;
            DSU(int n) : p(n), sz(n, 1) { iota(p.begin(), p.end(), 0); }
            int find(int x) { return p[x] == x ? x : p[x] = find(p[x]); }
            bool unite(int a, int b) {
                a = find(a); b = find(b);
                if (a == b) return false;
                if (sz[a] < sz[b]) swap(a, b);
                p[b] = a; sz[a] += sz[b];
                return true;
            }
        };

        int main() {
            int n, m;
            cin >> n >> m;
            vector<array<long long, 3>> edges(m);           // {w, u, v}
            for (auto &[w, u, v] : edges) cin >> u >> v >> w;
            sort(edges.begin(), edges.end());
            DSU d(n + 1);
            long long total = 0; int used = 0;
            for (auto [w, u, v] : edges)
                if (d.unite(u, v)) { total += w; used++; }
            if (used == n - 1) cout << total << '\n';
            else cout << "IMPOSSIBLE\n";
        }
      `,
      input: R`
        4 5
        1 2 3
        2 3 1
        3 4 4
        1 4 2
        1 3 5
      `,
      output: R`6` },
    { title: 'Number of components after each added edge',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n = 5;
            vector<int> p(n);
            iota(p.begin(), p.end(), 0);
            function<int(int)> find = [&](int x) { return p[x] == x ? x : p[x] = find(p[x]); };
            int comps = n;
            vector<pair<int, int>> edges = {{0, 1}, {2, 3}, {1, 0}, {3, 4}, {0, 4}};
            for (auto [a, b] : edges) {
                a = find(a); b = find(b);
                if (a != b) { p[a] = b; comps--; }
                cout << comps << ' ';
            }
            cout << '\n';
        }
      `,
      output: R`4 3 3 2 1` }
  ],
  mistakes: ["Calling `p[a] = b` on the elements instead of their roots (`p[find(a)] = find(b)`).", "No path compression and no union by size → chains of length n → O(n) per find.", "Forgetting to initialise `p[i] = i`.", "Trying to **delete** edges — DSU only supports unions (use offline reverse processing or DSU with rollback).", "Recursion depth in `find` without union by size on adversarial inputs (rarely an issue with both optimisations)."],
  alternatives: ["[[bfs]] / [[dfs]] to find components of a static graph (O(n + m)).", "DSU with rollback (no path compression) for offline deletions.", "Link-cut trees (advanced) for fully dynamic trees."],
  applications: ["Kruskal MST, cycle detection in undirected graphs, connectivity queries, grouping equal elements (e.g. equations a = b), grid percolation, offline \"queries sorted by weight\"."],
  practice: [
    { title: 'Road reparation: is the graph connected?', level: 'Easy',
      task: "Given n cities and m roads, print the number of extra roads needed to connect everything (= components − 1).",
      input: R`
        6 3
        1 2
        2 3
        5 6
      `, output: R`2`,
      explain: 'Count successful unions; components = n − unions.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n, m; cin >> n >> m;
            vector<int> p(n + 1);
            iota(p.begin(), p.end(), 0);
            function<int(int)> find = [&](int x) { return p[x] == x ? x : p[x] = find(p[x]); };
            int comps = n;
            while (m--) { int a, b; cin >> a >> b; a = find(a); b = find(b); if (a != b) { p[a] = b; comps--; } }
            cout << comps - 1 << '\n';
        }
      ` }
  ],
  related: ['connected-components', 'iota', 'greedy', 'dfs', 'bfs']
});

CP.topic({
  id: 'fenwick',
  title: 'Fenwick tree (BIT)',
  cat: 'graphs', kind: 'customds',
  aliases: ['fenwick', 'fenwick tree', 'bit', 'binary indexed tree', 'point update range sum', 'prefix sum with updates', 'inversion count'],
  tags: ['i & -i', 'lowbit', 'add', 'sum', 'range query', 'O(log n)', 'inversions', 'order statistics', 'range update point query'],
  summary: 'Prefix sums with point updates, both in O(log n), in ~10 lines. Range sum = `sum(r) − sum(l−1)`.',
  definition: ["A **Fenwick tree** (Binary Indexed Tree) is an array `t[1..n]` where `t[i]` stores the sum of the block `(i − lowbit(i), i]`, with `lowbit(i) = i & −i`. It supports `add(i, x)` (point update) and `sum(i)` (prefix sum) in O(log n). Custom structure, not in the STL."],
  purpose: ["Dynamic prefix/range sums when the array changes: counting inversions, \"how many elements ≤ x so far\" (over compressed values), range updates with point queries (BIT over the difference array)."],
  intuition: ["Every index is responsible for a power-of-two sized block ending at it. A prefix [1, i] decomposes into at most log n such blocks (strip the lowest bit repeatedly); an update touches the log n blocks that contain i (add the lowest bit repeatedly)."],
  syntax: R`
    struct Fenwick {
        int n; vector<long long> t;
        Fenwick(int n) : n(n), t(n + 1, 0) {}
        void add(int i, long long x) { for (; i <= n; i += i & -i) t[i] += x; }   // 1-indexed
        long long sum(int i) { long long s = 0; for (; i > 0; i -= i & -i) s += t[i]; return s; }
        long long sum(int l, int r) { return sum(r) - sum(l - 1); }
    };
  `,
  functionsNote: ["Custom data structure. Pairs well with [[coordinate-compression]]."],
  functions: [
    { name: 'add(i, x)', kind: 'customfn', sig: R`void add(int i, long long x);`,
      does: 'a[i] += x.', params: '1 ≤ i ≤ n.', returns: 'void', time: 'O(log n)',
      ex: R`
        int n = 8; vector<long long> t(n + 1, 0);
        auto add = [&](int i, long long x) { for (; i <= n; i += i & -i) t[i] += x; };
        auto sum = [&](int i) { long long s = 0; for (; i > 0; i -= i & -i) s += t[i]; return s; };
        add(3, 5); add(6, 2); add(3, 1);
        cout << sum(2) << ' ' << sum(3) << ' ' << sum(8) << '\n';
      `, out: R`0 6 8` },
    { name: 'sum(i) / sum(l, r)', kind: 'customfn', sig: R`long long sum(int i);   long long sum(int l, int r);`,
      does: 'Prefix sum a[1..i] / range sum a[l..r].', params: 'Indices.', returns: 'Sum.', time: 'O(log n)',
      ex: R`
        int n = 5; vector<long long> t(n + 1, 0);
        auto add = [&](int i, long long x) { for (; i <= n; i += i & -i) t[i] += x; };
        auto sum = [&](int i) { long long s = 0; for (; i > 0; i -= i & -i) s += t[i]; return s; };
        for (int i = 1; i <= 5; i++) add(i, i * 10);     // 10 20 30 40 50
        cout << sum(4) - sum(1) << '\n';                  // a[2..4]
      `, out: R`90` }
  ],
  examples: [
    { title: 'Point updates and range sum queries',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        struct Fenwick {
            int n; vector<long long> t;
            Fenwick(int n) : n(n), t(n + 1, 0) {}
            void add(int i, long long x) { for (; i <= n; i += i & -i) t[i] += x; }
            long long sum(int i) { long long s = 0; for (; i > 0; i -= i & -i) s += t[i]; return s; }
            long long sum(int l, int r) { return sum(r) - sum(l - 1); }
        };

        int main() {
            int n, q;
            cin >> n >> q;
            Fenwick fw(n);
            vector<long long> a(n + 1);
            for (int i = 1; i <= n; i++) { cin >> a[i]; fw.add(i, a[i]); }
            while (q--) {
                int type; cin >> type;
                if (type == 1) { int k; long long u; cin >> k >> u; fw.add(k, u - a[k]); a[k] = u; }   // set a[k] = u
                else { int l, r; cin >> l >> r; cout << fw.sum(l, r) << '\n'; }
            }
        }
      `,
      input: R`
        5 4
        3 2 4 5 1
        2 1 3
        1 3 10
        2 1 3
        2 2 5
      `,
      output: R`
        9
        15
        18
      ` }
  ],
  mistakes: ["Using index 0 — `i & −i` is 0 and the loop never ends. Fenwick is **1-indexed**.", "Setting a value: add the **difference** `new − old`, not the new value.", "Forgetting long long sums.", "Using it for min/max with arbitrary updates (Fenwick handles invertible operations; for min/max use a [[segment-tree]])."],
  alternatives: ["[[prefix-sums]] if there are no updates.", "[[segment-tree]] for min/max/gcd or range updates + range queries.", "`__gnu_pbds` ordered set for order statistics (non-standard)."],
  applications: ["Inversion count ([[coordinate-compression]]), dynamic range sums, k-th element via binary lifting on the tree, 2D BIT for grids, range add + point query."],
  practice: [
    { title: 'Count smaller elements to the right', level: 'Medium',
      task: "For each position, count elements to its right that are strictly smaller (values 1..10^5).",
      input: R`
        5
        5 2 6 1 3
      `, output: R`3 1 2 0 0`,
      explain: 'Scan from right to left: answer = sum(a[i] − 1), then add(a[i], 1).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<int> a(n);
            for (auto &x : a) cin >> x;
            const int MAXV = 100000;
            vector<int> t(MAXV + 1, 0);
            auto add = [&](int i) { for (; i <= MAXV; i += i & -i) t[i]++; };
            auto sum = [&](int i) { int s = 0; for (; i > 0; i -= i & -i) s += t[i]; return s; };
            vector<int> res(n);
            for (int i = n - 1; i >= 0; i--) { res[i] = sum(a[i] - 1); add(a[i]); }
            for (int i = 0; i < n; i++) cout << res[i] << " \n"[i == n - 1];
        }
      ` }
  ],
  related: ['segment-tree', 'prefix-sums', 'coordinate-compression', 'difference-array']
});

CP.topic({
  id: 'segment-tree',
  title: 'Segment tree',
  cat: 'graphs', kind: 'customds',
  aliases: ['segment tree', 'segtree', 'range minimum query', 'rmq', 'range maximum', 'range query point update', 'lazy propagation', 'range update range query', 'interval tree'],
  tags: ['build', 'update', 'query', 'O(log n)', 'min', 'max', 'sum', 'gcd', 'lazy', 'merge nodes', 'bottom-up'],
  summary: 'Binary tree over the array storing aggregates of segments: any associative query (sum, min, max, gcd) on [l, r] and point updates in O(log n).',
  definition: ["A **segment tree** stores, for each node, the aggregate (e.g. min) of a segment of the array; the root covers [0, n), children cover halves. A query on [l, r) combines O(log n) nodes; a point update recomputes O(log n) ancestors. With **lazy propagation** it also supports range updates. Custom structure."],
  purpose: ["Range queries for operations that are not invertible (min, max, gcd), or when both range updates and range queries are needed. More general than [[fenwick]], a bit longer to write."],
  intuition: ["A tournament bracket: each match winner (min) moves up. If one player's score changes, only the matches on its path to the final are replayed (log n). A query is answered by a few already-decided sub-brackets."],
  syntax: R`
    // iterative bottom-up segment tree for range minimum (0-indexed, half-open [l, r))
    struct SegTree {
        int n; vector<long long> t;
        SegTree(int n) : n(n), t(2 * n, LLONG_MAX) {}
        void set(int i, long long v) { for (t[i += n] = v; i > 1; i >>= 1) t[i >> 1] = min(t[i], t[i ^ 1]); }
        long long query(int l, int r) {          // min of a[l..r-1]
            long long res = LLONG_MAX;
            for (l += n, r += n; l < r; l >>= 1, r >>= 1) {
                if (l & 1) res = min(res, t[l++]);
                if (r & 1) res = min(res, t[--r]);
            }
            return res;
        }
    };
  `,
  functionsNote: ["Custom data structure. Change `min` and the neutral element (`LLONG_MAX`) to get sum (0), max (`LLONG_MIN`), gcd (0)…"],
  functions: [
    { name: 'set(i, v) — point update', kind: 'customfn', sig: R`void set(int i, long long v);`,
      does: 'a[i] = v and recompute ancestors.', params: '0 ≤ i < n.', returns: 'void', time: 'O(log n)',
      ex: R`
        int n = 4; vector<long long> t(2 * n, LLONG_MAX);
        auto set = [&](int i, long long v) { for (t[i += n] = v; i > 1; i >>= 1) t[i >> 1] = min(t[i], t[i ^ 1]); };
        set(0, 5); set(1, 3); set(2, 8); set(3, 6);
        cout << t[1] << '\n';                 // root = global minimum
      `, out: R`3` },
    { name: 'query(l, r) — range aggregate', kind: 'customfn', sig: R`long long query(int l, int r);   // [l, r)`,
      does: 'Aggregate over a[l..r−1].', params: '0 ≤ l ≤ r ≤ n.', returns: 'Aggregate (neutral element if empty).', time: 'O(log n)',
      ex: R`
        int n = 4; vector<long long> t(2 * n, 0);
        vector<long long> a = {5, 3, 8, 6};
        for (int i = 0; i < n; i++) t[n + i] = a[i];
        for (int i = n - 1; i > 0; i--) t[i] = t[2 * i] + t[2 * i + 1];     // sum tree
        auto query = [&](int l, int r) { long long s = 0; for (l += n, r += n; l < r; l >>= 1, r >>= 1) { if (l & 1) s += t[l++]; if (r & 1) s += t[--r]; } return s; };
        cout << query(1, 4) << ' ' << query(0, 2) << '\n';
      `, out: R`17 8` }
  ],
  examples: [
    { title: 'Range minimum queries with updates',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        struct SegTree {
            int n; vector<long long> t;
            SegTree(const vector<long long> &a) : n(a.size()), t(2 * a.size()) {
                for (int i = 0; i < n; i++) t[n + i] = a[i];
                for (int i = n - 1; i > 0; i--) t[i] = min(t[2 * i], t[2 * i + 1]);   // O(n) build
            }
            void set(int i, long long v) { for (t[i += n] = v; i > 1; i >>= 1) t[i >> 1] = min(t[i], t[i ^ 1]); }
            long long query(int l, int r) {
                long long res = LLONG_MAX;
                for (l += n, r += n; l < r; l >>= 1, r >>= 1) {
                    if (l & 1) res = min(res, t[l++]);
                    if (r & 1) res = min(res, t[--r]);
                }
                return res;
            }
        };

        int main() {
            vector<long long> a = {7, 2, 9, 4, 6, 1, 8};
            SegTree st(a);
            cout << st.query(0, 4) << ' ' << st.query(2, 5) << ' ' << st.query(0, 7) << '\n';
            st.set(5, 10);                     // a[5] = 10
            st.set(1, 5);                      // a[1] = 5
            cout << st.query(0, 7) << ' ' << st.query(1, 3) << '\n';
        }
      `,
      output: R`
        2 4 1
        4 5
      ` },
    { title: 'Lazy propagation: range add, range sum (recursive)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        struct LazySeg {
            int n; vector<long long> sum, lz;
            LazySeg(int n) : n(n), sum(4 * n, 0), lz(4 * n, 0) {}
            void apply(int x, int len, long long v) { sum[x] += v * len; lz[x] += v; }
            void push(int x, int l, int r) {
                if (!lz[x]) return;
                int m = (l + r) / 2;
                apply(2 * x, m - l + 1, lz[x]); apply(2 * x + 1, r - m, lz[x]);
                lz[x] = 0;
            }
            void update(int ql, int qr, long long v, int x, int l, int r) {
                if (qr < l || r < ql) return;
                if (ql <= l && r <= qr) { apply(x, r - l + 1, v); return; }
                push(x, l, r);
                int m = (l + r) / 2;
                update(ql, qr, v, 2 * x, l, m); update(ql, qr, v, 2 * x + 1, m + 1, r);
                sum[x] = sum[2 * x] + sum[2 * x + 1];
            }
            long long query(int ql, int qr, int x, int l, int r) {
                if (qr < l || r < ql) return 0;
                if (ql <= l && r <= qr) return sum[x];
                push(x, l, r);
                int m = (l + r) / 2;
                return query(ql, qr, 2 * x, l, m) + query(ql, qr, 2 * x + 1, m + 1, r);
            }
            void update(int l, int r, long long v) { update(l, r, v, 1, 0, n - 1); }   // inclusive
            long long query(int l, int r) { return query(l, r, 1, 0, n - 1); }
        };

        int main() {
            LazySeg st(6);                      // all zeros
            st.update(0, 3, 5);                 // 5 5 5 5 0 0
            st.update(2, 5, 2);                 // 5 5 7 7 2 2
            cout << st.query(0, 5) << ' ' << st.query(2, 4) << ' ' << st.query(5, 5) << '\n';
        }
      `,
      output: R`28 16 2` }
  ],
  mistakes: ["Wrong neutral element (0 for min!).", "Mixing inclusive and half-open ranges between the structure and the calls.", "Array size too small for the recursive version (use 4n).", "Forgetting `push` before descending in lazy trees.", "Using a segment tree where [[prefix-sums]] (static) or [[fenwick]] (sums) are simpler."],
  alternatives: ["[[fenwick]] for sums.", "Sparse table: O(1) static range min/max after O(n log n) preprocessing.", "sqrt decomposition (simpler, O(√n) per operation)."],
  applications: ["Range min/max/gcd with updates, range assignment/add with lazy propagation, counting with descent (\"first position with value ≥ x\"), merging complex node data (max subarray sum in a range)."],
  practice: [
    { title: 'Dynamic range maximum', level: 'Medium',
      task: "Process queries: `1 i v` sets a[i] = v (1-based); `2 l r` prints max of a[l..r].",
      input: R`
        5 3
        1 4 2 8 5
        2 1 3
        1 2 9
        2 1 3
      `, output: R`
        4
        9
      `,
      explain: 'Bottom-up segment tree with `max` and neutral `LLONG_MIN`; convert to 0-based half-open [l−1, r).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n, q; cin >> n >> q;
            vector<long long> t(2 * n, LLONG_MIN);
            for (int i = 0; i < n; i++) cin >> t[n + i];
            for (int i = n - 1; i > 0; i--) t[i] = max(t[2 * i], t[2 * i + 1]);
            while (q--) {
                int type; cin >> type;
                if (type == 1) {
                    int i; long long v; cin >> i >> v;
                    for (t[i += n - 1] = v; i > 1; i >>= 1) t[i >> 1] = max(t[i], t[i ^ 1]);
                } else {
                    int l, r; cin >> l >> r;
                    long long res = LLONG_MIN;
                    for (l += n - 1, r += n; l < r; l >>= 1, r >>= 1) {
                        if (l & 1) res = max(res, t[l++]);
                        if (r & 1) res = max(res, t[--r]);
                    }
                    cout << res << '\n';
                }
            }
        }
      ` }
  ],
  related: ['fenwick', 'prefix-sums', 'difference-array', 'coordinate-compression']
});

CP.topic({
  id: 'bfs',
  title: 'BFS (breadth-first search)',
  cat: 'graphs', kind: 'custom',
  aliases: ['bfs', 'breadth first search', 'breadth-first search', 'shortest path unweighted', 'shortest path in grid', 'level order', 'multi source bfs', 'minimum moves', 'graph traversal'],
  tags: ['queue', 'dist', 'visited', 'grid bfs', 'layers', 'unweighted shortest path', 'path reconstruction', 'parent array', 'adjacency list'],
  summary: 'Explores a graph layer by layer with a queue; gives **shortest paths in unweighted graphs** (and grids) in O(V + E).',
  definition: ["**Breadth-first search** starts from a source, visits all vertices at distance 1, then distance 2, etc., using a FIFO [[queue]]. The first time a vertex is reached, the path used is a shortest path (in number of edges).", "Graph representation: an **adjacency list** `vector<vector<int>> adj(n)` (see [[vector]])."],
  purpose: ["Minimum number of moves/steps (unweighted edges): mazes, grids, knight moves, word ladders, state graphs. Also: connected components, bipartiteness check, multi-source distances (all sources pushed at the start)."],
  intuition: ["Drop a stone in water: the wave reaches points in order of distance. The queue holds the current wave front."],
  syntax: R`
    vector<int> dist(n, -1);
    queue<int> q;
    dist[s] = 0; q.push(s);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u])
            if (dist[v] == -1) {          // mark when PUSHING
                dist[v] = dist[u] + 1;
                q.push(v);
            }
    }
  `,
  functionsNote: ["Custom algorithm built on STL [[queue]] and [[vector]]."],
  functions: [
    { name: 'bfs(s)', kind: 'customfn', sig: R`vector<int> bfs(int s, const vector<vector<int>>& adj);`,
      does: 'Distances (in edges) from s to every vertex (−1 if unreachable).', params: 'Source, adjacency list.', returns: 'dist array.', time: 'O(V + E)',
      ex: R`
        vector<vector<int>> adj = {{1, 2}, {3}, {3}, {}};
        vector<int> dist(4, -1);
        queue<int> q; dist[0] = 0; q.push(0);
        while (!q.empty()) { int u = q.front(); q.pop(); for (int v : adj[u]) if (dist[v] == -1) { dist[v] = dist[u] + 1; q.push(v); } }
        for (int d : dist) cout << d << ' ';
        cout << '\n';
      `, out: R`0 1 1 2` }
  ],
  examples: [
    { title: 'Shortest path in a grid maze with path reconstruction',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n, m;
            cin >> n >> m;
            vector<string> g(n);
            for (auto &row : g) cin >> row;
            int sr = 0, sc = 0, er = 0, ec = 0;
            for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) {
                if (g[i][j] == 'A') sr = i, sc = j;
                if (g[i][j] == 'B') er = i, ec = j;
            }
            const int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
            const char dch[4] = {'U', 'D', 'L', 'R'};
            vector<vector<int>> dist(n, vector<int>(m, -1)), how(n, vector<int>(m, -1));
            queue<pair<int, int>> q;
            dist[sr][sc] = 0; q.push({sr, sc});
            while (!q.empty()) {
                auto [r, c] = q.front(); q.pop();
                for (int k = 0; k < 4; k++) {
                    int nr = r + dr[k], nc = c + dc[k];
                    if (nr < 0 || nr >= n || nc < 0 || nc >= m || g[nr][nc] == '#' || dist[nr][nc] != -1) continue;
                    dist[nr][nc] = dist[r][c] + 1;
                    how[nr][nc] = k;
                    q.push({nr, nc});
                }
            }
            if (dist[er][ec] == -1) { cout << "NO\n"; return 0; }
            string path;
            for (int r = er, c = ec; r != sr || c != sc; ) {      // walk back using the move used
                int k = how[r][c];
                path += dch[k];
                r -= dr[k]; c -= dc[k];
            }
            reverse(path.begin(), path.end());
            cout << "YES " << dist[er][ec] << ' ' << path << '\n';
        }
      `,
      input: R`
        4 5
        A.#..
        .##.#
        ...B.
        #....
      `,
      output: R`YES 5 DDRRR` },
    { title: 'Multi-source BFS: distance to the nearest special cell',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<string> g = {"....", ".M..", "...M"};
            int n = g.size(), m = g[0].size();
            vector<vector<int>> d(n, vector<int>(m, -1));
            queue<pair<int, int>> q;
            for (int i = 0; i < n; i++) for (int j = 0; j < m; j++)
                if (g[i][j] == 'M') { d[i][j] = 0; q.push({i, j}); }     // all sources at once
            int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
            while (!q.empty()) {
                auto [r, c] = q.front(); q.pop();
                for (int k = 0; k < 4; k++) {
                    int nr = r + dr[k], nc = c + dc[k];
                    if (nr >= 0 && nr < n && nc >= 0 && nc < m && d[nr][nc] == -1) { d[nr][nc] = d[r][c] + 1; q.push({nr, nc}); }
                }
            }
            for (auto &row : d) { for (int x : row) cout << x << ' '; cout << '\n'; }
        }
      `,
      output: R`
        2 1 2 2
        1 0 1 1
        2 1 1 0
      ` }
  ],
  mistakes: ["Marking visited when popping instead of when pushing → vertices pushed many times.", "Using BFS on weighted graphs — wrong; use [[dijkstra]] (or 0-1 BFS with a [[deque]] for 0/1 weights).", "Grid bounds checks in the wrong order (access before checking).", "Recreating big `dist` arrays per test case without resetting properly / too slowly.", "1-indexed vertices with an adjacency list of size n (needs n + 1)."],
  alternatives: ["[[dfs]] for reachability/components (not shortest paths).", "[[dijkstra]] for non-negative weights.", "0-1 BFS ([[deque]]) for weights 0/1.", "Bidirectional BFS for huge state spaces."],
  applications: ["Mazes, knight moves, minimum operations to transform a state, bipartite check (2-coloring), [[connected-components]], level-order traversal of trees."],
  practice: [
    { title: 'Minimum operations: x → y with ×2 or −1', level: 'Medium',
      task: "From x, each step either doubles the number or subtracts 1. Minimum steps to reach y (1 ≤ x, y ≤ 10^4)?",
      input: R`4 6`, output: R`2`,
      explain: 'BFS on states 0..2·10^4: 4 → 3 → 6.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int x, y; cin >> x >> y;
            const int LIM = 20005;
            vector<int> d(LIM, -1);
            queue<int> q; d[x] = 0; q.push(x);
            while (!q.empty()) {
                int u = q.front(); q.pop();
                if (u == y) break;
                for (int v : {u * 2, u - 1})
                    if (v > 0 && v < LIM && d[v] == -1) { d[v] = d[u] + 1; q.push(v); }
            }
            cout << d[y] << '\n';
        }
      ` }
  ],
  related: ['queue', 'dfs', 'dijkstra', 'shortest-paths', 'connected-components', 'deque']
});

CP.topic({
  id: 'dfs',
  title: 'DFS (depth-first search)',
  cat: 'graphs', kind: 'custom',
  aliases: ['dfs', 'depth first search', 'depth-first search', 'graph traversal', 'tree traversal', 'cycle detection', 'subtree size', 'flood fill', 'backtracking on graph'],
  tags: ['recursion', 'visited', 'stack', 'tree dp', 'parent', 'entry exit time', 'three colors cycle', 'iterative dfs'],
  summary: 'Goes as deep as possible before backtracking (recursion or explicit stack). O(V + E). Basis of components, cycle detection, topological order and tree DP.',
  definition: ["**Depth-first search** visits a vertex, then recursively visits each unvisited neighbour before returning. It produces a DFS tree and entry/exit times, which reveal structure: back edges (cycles), subtrees, finishing order (for [[topological-sort]])."],
  purpose: ["Connected components / flood fill, cycle detection (directed: 3 colours; undirected: visited neighbour ≠ parent), tree computations (subtree sizes, depths, DP on trees), topological sorting, bridges/articulation points."],
  intuition: ["Exploring a maze keeping your right hand on the wall: follow a corridor until a dead end, then go back to the last junction with an unexplored corridor."],
  syntax: R`
    vector<vector<int>> adj(n);
    vector<bool> vis(n, false);
    void dfs(int u) {
        vis[u] = true;
        for (int v : adj[u]) if (!vis[v]) dfs(v);
    }
    // on a tree (no visited array needed):
    void dfs(int u, int parent) { for (int v : adj[u]) if (v != parent) dfs(v, u); }
  `,
  functionsNote: ["Custom algorithm (recursion, see [[recursion]]), or iterative with [[stack]]."],
  functions: [
    { name: 'dfs(u)', kind: 'customfn', sig: R`void dfs(int u);`,
      does: 'Marks everything reachable from u.', params: 'Start vertex.', returns: 'void', time: 'O(V + E) for the whole traversal',
      ex: R`
        vector<vector<int>> adj = {{1}, {0, 2}, {1}, {4}, {3}};
        vector<bool> vis(5, false);
        function<void(int)> dfs = [&](int u) { vis[u] = true; cout << u << ' '; for (int v : adj[u]) if (!vis[v]) dfs(v); };
        dfs(0);
        cout << '\n';
      `, out: R`0 1 2` }
  ],
  examples: [
    { title: 'Subtree sizes and depths on a tree',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        vector<vector<int>> adj;
        vector<int> sub, dep;

        void dfs(int u, int p) {
            sub[u] = 1;
            for (int v : adj[u]) if (v != p) {
                dep[v] = dep[u] + 1;
                dfs(v, u);
                sub[u] += sub[v];
            }
        }

        int main() {
            int n;
            cin >> n;
            adj.assign(n + 1, {});
            sub.assign(n + 1, 0);
            dep.assign(n + 1, 0);
            for (int i = 0; i < n - 1; i++) {
                int a, b; cin >> a >> b;
                adj[a].push_back(b); adj[b].push_back(a);
            }
            dfs(1, 0);
            for (int u = 1; u <= n; u++) cout << sub[u] << (u == n ? '\n' : ' ');
            for (int u = 1; u <= n; u++) cout << dep[u] << (u == n ? '\n' : ' ');
        }
      `,
      input: R`
        6
        1 2
        1 3
        2 4
        2 5
        3 6
      `,
      output: R`
        6 3 2 1 1 1
        0 1 1 2 2 2
      ` },
    { title: 'Cycle detection in a directed graph (3 colours)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n = 4;
            vector<vector<int>> adj(n);
            adj[0] = {1}; adj[1] = {2}; adj[2] = {3}; adj[3] = {1};     // 1 -> 2 -> 3 -> 1
            vector<int> color(n, 0);                                    // 0 white, 1 grey (on stack), 2 black
            bool cycle = false;
            function<void(int)> dfs = [&](int u) {
                color[u] = 1;
                for (int v : adj[u]) {
                    if (color[v] == 1) cycle = true;                    // back edge
                    else if (color[v] == 0) dfs(v);
                }
                color[u] = 2;
            };
            for (int u = 0; u < n; u++) if (color[u] == 0) dfs(u);
            cout << (cycle ? "cycle" : "acyclic") << '\n';
        }
      `,
      output: R`cycle` }
  ],
  mistakes: ["Forgetting the visited check → infinite recursion on cycles.", "Deep recursion (path graphs of 10^6 vertices) → stack overflow on some judges; use an iterative stack.", "Undirected cycle detection: ignoring only the parent **vertex** fails with multi-edges — track the parent edge id.", "Passing the graph by value in recursive calls."],
  alternatives: ["[[bfs]] (same complexity; also gives shortest paths).", "[[dsu]] for connectivity with only edge additions.", "Iterative DFS with an explicit [[stack]]."],
  applications: ["[[connected-components]], flood fill, [[topological-sort]], tree DP (subtree sums, diameter), bipartite check, bridges, Euler tours for subtree queries."],
  practice: [
    { title: 'Tree diameter', level: 'Medium',
      task: "Find the number of edges on the longest path in a tree.",
      input: R`
        5
        1 2
        1 3
        3 4
        3 5
      `, output: R`3`,
      explain: 'DFS from any vertex to find the farthest vertex x; DFS from x — the largest depth is the diameter. Here 2–1–3–4.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int n; vector<vector<int>> adj; vector<int> d;
        void dfs(int u, int p) { for (int v : adj[u]) if (v != p) { d[v] = d[u] + 1; dfs(v, u); } }
        int main() {
            cin >> n;
            adj.assign(n + 1, {});
            for (int i = 0; i < n - 1; i++) { int a, b; cin >> a >> b; adj[a].push_back(b); adj[b].push_back(a); }
            d.assign(n + 1, 0); dfs(1, 0);
            int x = max_element(d.begin(), d.end()) - d.begin();
            d.assign(n + 1, 0); dfs(x, 0);
            cout << *max_element(d.begin(), d.end()) << '\n';
        }
      ` }
  ],
  related: ['recursion', 'bfs', 'topological-sort', 'connected-components', 'stack']
});

CP.topic({
  id: 'dijkstra',
  title: 'Dijkstra',
  cat: 'graphs', kind: 'custom',
  aliases: ['dijkstra', "dijkstra's algorithm", 'shortest path weighted', 'single source shortest path', 'weighted graph shortest path', 'minimum cost path', 'sssp'],
  tags: ['priority_queue', 'greater', 'non negative weights', 'relax', 'lazy deletion', 'O((V + E) log V)', 'path reconstruction'],
  summary: 'Single-source shortest paths with **non-negative** weights using a min-priority queue: O((V + E) log V).',
  definition: ["**Dijkstra's algorithm** repeatedly takes the unprocessed vertex with the smallest tentative distance (via a min-[[priority-queue]]) and **relaxes** its outgoing edges: `dist[v] = min(dist[v], dist[u] + w)`. Correct only when all weights are ≥ 0."],
  purpose: ["Shortest paths in road networks, grids with costs, state graphs with costs, number of shortest paths, minimum time problems."],
  intuition: ["Water flowing from the source through pipes of different lengths: it reaches vertices in order of distance. Once the closest unvisited vertex is reached, nothing can reach it faster later (no negative pipes)."],
  syntax: R`
    vector<long long> dist(n, LLONG_MAX);
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
    dist[s] = 0; pq.push({0, s});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d != dist[u]) continue;                 // outdated entry (lazy deletion)
        for (auto [v, w] : adj[u])
            if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; pq.push({dist[v], v}); }
    }
  `,
  functionsNote: ["Custom algorithm built on STL [[priority-queue]] with `greater<>` and [[pair]]."],
  functions: [
    { name: 'dijkstra(s)', kind: 'customfn', sig: R`vector<long long> dijkstra(int s, const vector<vector<pair<int, long long>>>& adj);`,
      does: 'Shortest distances from s.', params: 'Source, adjacency list of (to, weight ≥ 0).', returns: 'dist (LLONG_MAX if unreachable).', time: 'O((V + E) log V)',
      ex: R`
        vector<vector<pair<int, long long>>> adj(3);
        adj[0] = {{1, 4}, {2, 1}}; adj[2] = {{1, 2}};
        vector<long long> dist(3, LLONG_MAX);
        priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
        dist[0] = 0; pq.push({0, 0});
        while (!pq.empty()) { auto [d, u] = pq.top(); pq.pop(); if (d != dist[u]) continue;
            for (auto [v, w] : adj[u]) if (d + w < dist[v]) { dist[v] = d + w; pq.push({dist[v], v}); } }
        cout << dist[1] << ' ' << dist[2] << '\n';
      `, out: R`3 1` }
  ],
  examples: [
    { title: 'Shortest distances and one shortest path',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n, m;
            cin >> n >> m;
            vector<vector<pair<int, long long>>> adj(n + 1);
            for (int i = 0; i < m; i++) {
                int a, b; long long w;
                cin >> a >> b >> w;
                adj[a].push_back({b, w});
                adj[b].push_back({a, w});
            }
            const long long INF = LLONG_MAX;
            vector<long long> dist(n + 1, INF);
            vector<int> par(n + 1, -1);
            priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
            dist[1] = 0; pq.push({0, 1});
            while (!pq.empty()) {
                auto [d, u] = pq.top(); pq.pop();
                if (d != dist[u]) continue;
                for (auto [v, w] : adj[u])
                    if (d + w < dist[v]) { dist[v] = d + w; par[v] = u; pq.push({dist[v], v}); }
            }
            for (int v = 1; v <= n; v++) cout << dist[v] << (v == n ? '\n' : ' ');
            vector<int> path;
            for (int v = n; v != -1; v = par[v]) path.push_back(v);
            reverse(path.begin(), path.end());
            for (size_t i = 0; i < path.size(); i++) cout << path[i] << (i + 1 == path.size() ? '\n' : ' ');
        }
      `,
      input: R`
        5 6
        1 2 2
        1 3 6
        2 3 3
        2 4 8
        3 5 2
        4 5 1
      `,
      output: R`
        0 2 5 8 7
        1 2 3 5
      ` }
  ],
  mistakes: ["Default max-heap `priority_queue` → wrong order (use `greater<>` or negate distances).", "No `if (d != dist[u]) continue;` → can degrade badly on dense graphs.", "Negative edge weights → incorrect results (use Bellman–Ford, see [[shortest-paths]]).", "`dist[u] + w` overflowing when dist is INF — skip INF vertices or use a smaller INF like 4e18 / 1e18.", "Using `int` distances for sums up to 10^14."],
  alternatives: ["[[bfs]] for unweighted, 0-1 BFS ([[deque]]) for 0/1 weights.", "Bellman–Ford (negative weights), Floyd–Warshall (all pairs, n ≤ 500) — see [[shortest-paths]].", "Dijkstra with `set` (erase-update) — same complexity."],
  applications: ["Road networks, minimum cost/time, grid with weighted cells, shortest path with one discount (state = (vertex, used)), counting shortest paths modulo p."],
  practice: [
    { title: 'Grid with cell costs', level: 'Medium',
      task: "Move in 4 directions on an n×m grid; entering a cell costs its value. Start cost = value of (0,0). Minimum total cost to reach (n−1, m−1).",
      input: R`
        3 3
        1 3 1
        1 5 1
        4 2 1
      `, output: R`7`,
      explain: 'Dijkstra on cells; state (cost, r, c). Path 1→3→1→1→1.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n, m; cin >> n >> m;
            vector<vector<long long>> a(n, vector<long long>(m));
            for (auto &row : a) for (auto &x : row) cin >> x;
            vector<vector<long long>> d(n, vector<long long>(m, LLONG_MAX));
            priority_queue<array<long long, 3>, vector<array<long long, 3>>, greater<>> pq;
            d[0][0] = a[0][0]; pq.push({a[0][0], 0, 0});
            int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
            while (!pq.empty()) {
                auto [c, r, col] = pq.top(); pq.pop();
                if (c != d[r][col]) continue;
                for (int k = 0; k < 4; k++) {
                    int nr = r + dr[k], nc = col + dc[k];
                    if (nr < 0 || nr >= n || nc < 0 || nc >= m) continue;
                    if (c + a[nr][nc] < d[nr][nc]) { d[nr][nc] = c + a[nr][nc]; pq.push({d[nr][nc], nr, nc}); }
                }
            }
            cout << d[n - 1][m - 1] << '\n';
        }
      ` }
  ],
  related: ['priority-queue', 'bfs', 'shortest-paths', 'greedy']
});

CP.topic({
  id: 'topological-sort',
  title: 'Topological sorting',
  cat: 'graphs', kind: 'custom',
  aliases: ['topological sort', 'topo sort', 'toposort', 'kahn', "kahn's algorithm", 'dag', 'dependencies', 'prerequisites', 'task ordering', 'course schedule', 'build order'],
  tags: ['indegree', 'queue', 'directed acyclic graph', 'cycle detection', 'dfs finishing order', 'dp on dag', 'lexicographically smallest order'],
  summary: 'Order the vertices of a DAG so every edge goes forward. Kahn\'s algorithm (in-degrees + queue) in O(V + E), detects cycles too.',
  definition: ["A **topological order** of a directed graph lists vertices so that for every edge u → v, u comes before v. It exists iff the graph has **no directed cycle** (a DAG).", "**Kahn's algorithm**: repeatedly output a vertex with in-degree 0 and remove its outgoing edges. If fewer than n vertices are output, there is a cycle."],
  purpose: ["Scheduling with prerequisites, build systems, course schedules, and **DP on DAGs** (longest path, number of paths) processed in topological order."],
  intuition: ["Getting dressed: socks before shoes, shirt before tie. Always pick something whose prerequisites are all done."],
  syntax: R`
    vector<int> indeg(n, 0), order;
    for (int u = 0; u < n; u++) for (int v : adj[u]) indeg[v]++;
    queue<int> q;
    for (int u = 0; u < n; u++) if (indeg[u] == 0) q.push(u);
    while (!q.empty()) {
        int u = q.front(); q.pop(); order.push_back(u);
        for (int v : adj[u]) if (--indeg[v] == 0) q.push(v);
    }
    bool hasCycle = (int)order.size() < n;
  `,
  functionsNote: ["Custom algorithm on top of [[queue]] (or [[priority-queue]] with `greater<>` for the lexicographically smallest order). Alternative: reverse DFS finishing order ([[dfs]])."],
  functions: [
    { name: 'kahn()', kind: 'customfn', sig: R`vector<int> topoSort(int n, const vector<vector<int>>& adj);`,
      does: 'Returns a topological order (size < n if a cycle exists).', params: 'Directed graph.', returns: 'Order.', time: 'O(V + E)',
      ex: R`
        vector<vector<int>> adj = {{1, 2}, {3}, {3}, {}};
        vector<int> indeg(4, 0), order;
        for (auto &l : adj) for (int v : l) indeg[v]++;
        queue<int> q; for (int u = 0; u < 4; u++) if (!indeg[u]) q.push(u);
        while (!q.empty()) { int u = q.front(); q.pop(); order.push_back(u); for (int v : adj[u]) if (--indeg[v] == 0) q.push(v); }
        for (int u : order) cout << u << ' ';
        cout << '\n';
      `, out: R`0 1 2 3` }
  ],
  examples: [
    { title: 'Course schedule: lexicographically smallest valid order',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n, m;
            cin >> n >> m;
            vector<vector<int>> adj(n + 1);
            vector<int> indeg(n + 1, 0);
            for (int i = 0; i < m; i++) { int a, b; cin >> a >> b; adj[a].push_back(b); indeg[b]++; }   // a before b
            priority_queue<int, vector<int>, greater<int>> pq;          // smallest available first
            for (int u = 1; u <= n; u++) if (!indeg[u]) pq.push(u);
            vector<int> order;
            while (!pq.empty()) {
                int u = pq.top(); pq.pop(); order.push_back(u);
                for (int v : adj[u]) if (--indeg[v] == 0) pq.push(v);
            }
            if ((int)order.size() < n) { cout << "IMPOSSIBLE\n"; return 0; }
            for (int i = 0; i < n; i++) cout << order[i] << (i + 1 == n ? '\n' : ' ');
        }
      `,
      input: R`
        5 3
        1 2
        3 1
        4 5
      `,
      output: R`3 1 2 4 5` },
    { title: 'Longest path in a DAG (DP in topological order)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n = 6;
            vector<vector<int>> adj(n);
            adj[0] = {1, 2}; adj[1] = {3}; adj[2] = {3, 4}; adj[3] = {5}; adj[4] = {5};
            vector<int> indeg(n, 0), order;
            for (auto &l : adj) for (int v : l) indeg[v]++;
            queue<int> q;
            for (int u = 0; u < n; u++) if (!indeg[u]) q.push(u);
            while (!q.empty()) { int u = q.front(); q.pop(); order.push_back(u); for (int v : adj[u]) if (--indeg[v] == 0) q.push(v); }
            vector<int> len(n, 0);                     // longest path (edges) ending at v
            for (int u : order) for (int v : adj[u]) len[v] = max(len[v], len[u] + 1);
            cout << *max_element(len.begin(), len.end()) << '\n';
        }
      `,
      output: R`3` }
  ],
  mistakes: ["Running it on an undirected graph or a graph with cycles without checking `order.size() == n`.", "Counting in-degrees twice or for the wrong direction.", "Expecting a unique order — many valid orders may exist (problem may ask for the lexicographically smallest → use a min-heap)."],
  alternatives: ["DFS post-order reversed ([[dfs]]).", "For cycle detection only: DFS with 3 colours."],
  applications: ["Dependency resolution, DP on DAGs (longest/shortest path, counting paths), ordering letters of an alien alphabet, detecting impossible prerequisite sets."],
  practice: [
    { title: 'Number of paths in a DAG', level: 'Medium',
      task: "Count paths from vertex 1 to vertex n in a DAG, modulo 10^9+7.",
      input: R`
        4 5
        1 2
        2 4
        1 3
        3 4
        1 4
      `, output: R`3`,
      explain: 'ways[1] = 1; process vertices in topological order, `ways[v] += ways[u]` for each edge u → v.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            const long long MOD = 1000000007;
            int n, m; cin >> n >> m;
            vector<vector<int>> adj(n + 1);
            vector<int> indeg(n + 1, 0);
            for (int i = 0; i < m; i++) { int a, b; cin >> a >> b; adj[a].push_back(b); indeg[b]++; }
            queue<int> q;
            for (int u = 1; u <= n; u++) if (!indeg[u]) q.push(u);
            vector<long long> ways(n + 1, 0);
            ways[1] = 1;
            while (!q.empty()) {
                int u = q.front(); q.pop();
                for (int v : adj[u]) { ways[v] = (ways[v] + ways[u]) % MOD; if (--indeg[v] == 0) q.push(v); }
            }
            cout << ways[n] << '\n';
        }
      ` }
  ],
  related: ['dfs', 'bfs', 'queue', 'priority-queue', 'dp-intro']
});

CP.topic({
  id: 'shortest-paths',
  title: 'Shortest paths (overview)',
  cat: 'graphs', kind: 'concept',
  aliases: ['shortest path', 'shortest paths', 'bellman ford', 'floyd warshall', 'all pairs shortest path', '0-1 bfs', 'negative weights', 'negative cycle', 'which shortest path algorithm'],
  tags: ['bfs', 'dijkstra', 'bellman-ford', 'floyd-warshall', 'spfa', 'apsp', 'negative cycle detection'],
  summary: 'Which algorithm for which graph: BFS (unweighted), 0-1 BFS, Dijkstra (non-negative), Bellman–Ford (negative), Floyd–Warshall (all pairs).',
  definition: ["The **shortest path** problem asks for the minimum total weight of a path between vertices. The right algorithm depends on the weights and on whether you need one source or all pairs."],
  purpose: ["Choosing correctly is half the work: BFS on a weighted graph or Dijkstra with negative edges gives Wrong Answer; Floyd–Warshall with n = 10^5 gives TLE."],
  intuition: ["Each algorithm is a strategy to \"relax\" edges (`dist[v] = min(dist[v], dist[u] + w)`) in a smart order: by layers (BFS), by closest first (Dijkstra), blindly n − 1 times (Bellman–Ford), or through every intermediate vertex (Floyd)."],
  syntax: R`
    // Bellman-Ford: n-1 rounds of relaxing every edge
    for (int it = 0; it < n - 1; it++)
        for (auto [u, v, w] : edges)
            if (dist[u] != INF && dist[u] + w < dist[v]) dist[v] = dist[u] + w;
    // Floyd-Warshall: k must be the OUTER loop
    for (int k = 0; k < n; k++) for (int i = 0; i < n; i++) for (int j = 0; j < n; j++)
        d[i][j] = min(d[i][j], d[i][k] + d[k][j]);
  `,
  extra: [
    { h: 'Decision table',
      table: { head: ['Graph', 'Algorithm', 'Complexity'], rows: [
        ['Unweighted (all edges 1), grid moves', '[[bfs]]', 'O(V + E)'],
        ['Weights 0 or 1', '0-1 BFS with [[deque]]', 'O(V + E)'],
        ['Non-negative weights, one source', '[[dijkstra]]', 'O((V + E) log V)'],
        ['Negative weights, one source / detect negative cycle', 'Bellman–Ford', 'O(V · E)'],
        ['All pairs, V ≤ ~500', 'Floyd–Warshall', 'O(V³)'],
        ['DAG (any weights)', 'DP in [[topological-sort]] order', 'O(V + E)'],
        ['Tree', '[[dfs]] / [[bfs]] from the source (unique path)', 'O(V)']
      ] } }
  ],
  functionsNote: ["All are custom algorithms. STL building blocks: [[queue]], [[deque]], [[priority-queue]], [[vector]]."],
  functions: [
    { name: 'bellmanFord(s)', kind: 'customfn', sig: R`vector<long long> bellmanFord(int n, const vector<array<long long, 3>>& edges, int s);`,
      does: 'Shortest paths with negative weights; an extra relaxing round that still improves something means a reachable negative cycle.', params: 'Edges (u, v, w).', returns: 'dist.', time: 'O(V · E)',
      ex: R`
        int n = 3; const long long INF = 1e18;
        vector<array<long long, 3>> edges = {{0, 1, 4}, {0, 2, 5}, {2, 1, -3}};
        vector<long long> d(n, INF); d[0] = 0;
        for (int it = 0; it < n - 1; it++) for (auto [u, v, w] : edges) if (d[u] != INF && d[u] + w < d[v]) d[v] = d[u] + w;
        cout << d[1] << ' ' << d[2] << '\n';
      `, out: R`2 5` },
    { name: 'floydWarshall()', kind: 'customfn', sig: R`void floydWarshall(vector<vector<long long>>& d);`,
      does: 'All-pairs shortest paths in place (d[i][i] = 0, INF for no edge).', params: 'Distance matrix.', returns: 'void', time: 'O(V³)',
      ex: R`
        const long long INF = 1e18; int n = 3;
        vector<vector<long long>> d = {{0, 1, INF}, {INF, 0, 2}, {7, INF, 0}};
        for (int k = 0; k < n; k++) for (int i = 0; i < n; i++) for (int j = 0; j < n; j++)
            if (d[i][k] < INF && d[k][j] < INF) d[i][j] = min(d[i][j], d[i][k] + d[k][j]);
        cout << d[0][2] << ' ' << d[2][1] << ' ' << d[1][0] << '\n';
      `, out: R`3 8 9` }
  ],
  examples: [
    { title: 'Detect a negative cycle with Bellman–Ford',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n = 4;
            const long long INF = 1e18;
            vector<array<long long, 3>> edges = {{0, 1, 1}, {1, 2, -1}, {2, 3, -1}, {3, 1, -1}};
            vector<long long> d(n, INF);
            d[0] = 0;
            for (int it = 0; it < n - 1; it++)
                for (auto [u, v, w] : edges)
                    if (d[u] != INF && d[u] + w < d[v]) d[v] = d[u] + w;
            bool neg = false;
            for (auto [u, v, w] : edges)
                if (d[u] != INF && d[u] + w < d[v]) neg = true;     // still improving → negative cycle
            cout << (neg ? "negative cycle" : "ok") << '\n';
        }
      `,
      output: R`negative cycle` }
  ],
  mistakes: ["BFS on weighted graphs; Dijkstra with negative edges.", "Floyd–Warshall with the `k` loop inside — wrong.", "INF + w overflow — check `d[u] != INF` before relaxing, or use INF ≈ 1e18 with care.", "Using `memset(d, 0x3f, ...)` INF (~1.06e9) for long long sums that can exceed it."],
  alternatives: ["SPFA (queue-based Bellman–Ford, often fast but worst case O(VE)).", "Johnson's algorithm (all pairs with negative edges, sparse graphs)."],
  applications: ["Navigation, arbitrage detection (negative cycles with −log rates), transitive closure (Floyd with booleans), minimum moves in state spaces."],
  practice: [
    { title: 'All-pairs queries', level: 'Medium',
      task: "n ≤ 100 cities, m roads (undirected, weighted), q queries (a, b): print shortest distance or -1.",
      input: R`
        4 3 3
        1 2 5
        2 3 2
        1 3 9
        1 3
        3 1
        1 4
      `, output: R`
        7
        7
        -1
      `,
      explain: 'Floyd–Warshall once (n³ = 10^6), then O(1) per query. Keep the minimum if there are parallel roads.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n, m, q; cin >> n >> m >> q;
            const long long INF = 1e18;
            vector<vector<long long>> d(n + 1, vector<long long>(n + 1, INF));
            for (int i = 1; i <= n; i++) d[i][i] = 0;
            for (int i = 0; i < m; i++) { int a, b; long long w; cin >> a >> b >> w; d[a][b] = min(d[a][b], w); d[b][a] = min(d[b][a], w); }
            for (int k = 1; k <= n; k++) for (int i = 1; i <= n; i++) for (int j = 1; j <= n; j++)
                if (d[i][k] < INF && d[k][j] < INF) d[i][j] = min(d[i][j], d[i][k] + d[k][j]);
            while (q--) { int a, b; cin >> a >> b; cout << (d[a][b] == INF ? -1 : d[a][b]) << '\n'; }
        }
      ` }
  ],
  related: ['bfs', 'dijkstra', 'deque', 'topological-sort']
});

CP.topic({
  id: 'connected-components',
  title: 'Connected components',
  cat: 'graphs', kind: 'custom',
  aliases: ['connected components', 'components', 'number of components', 'islands', 'number of islands', 'flood fill', 'connectivity', 'groups in graph'],
  tags: ['dfs', 'bfs', 'dsu', 'component id', 'grid islands', 'labeling', 'is connected'],
  summary: 'Split an undirected graph into maximal connected groups: run DFS/BFS from every unvisited vertex (O(V + E)), or use DSU.',
  definition: ["A **connected component** of an undirected graph is a maximal set of vertices where every pair is joined by a path. Labelling them: for each unvisited vertex, start a [[dfs]]/[[bfs]] and give every reached vertex the same component id. (For directed graphs, *strongly* connected components need Kosaraju/Tarjan.)"],
  purpose: ["Counting islands in a grid, checking if a graph is connected, grouping friends, finding the largest group, answering \"same group?\" queries."],
  intuition: ["Pour paint on an unpainted vertex: it spreads along edges and colours the whole component. Repeat with a new colour until everything is painted."],
  syntax: R`
    vector<int> comp(n, -1);
    int cnt = 0;
    for (int s = 0; s < n; s++) if (comp[s] == -1) {
        // BFS/DFS from s assigning comp[v] = cnt
        cnt++;
    }
  `,
  functionsNote: ["Custom algorithm: [[dfs]], [[bfs]] or [[dsu]]."],
  functions: [
    { name: 'labelComponents()', kind: 'customfn', sig: R`int labelComponents(const vector<vector<int>>& adj, vector<int>& comp);`,
      does: 'Assigns a component id to every vertex; returns the number of components.', params: 'Adjacency list.', returns: 'Count.', time: 'O(V + E)',
      ex: R`
        vector<vector<int>> adj = {{1}, {0}, {}, {4}, {3}};
        int n = adj.size(), cnt = 0;
        vector<int> comp(n, -1);
        for (int s = 0; s < n; s++) if (comp[s] == -1) {
            stack<int> st; st.push(s); comp[s] = cnt;
            while (!st.empty()) { int u = st.top(); st.pop(); for (int v : adj[u]) if (comp[v] == -1) { comp[v] = cnt; st.push(v); } }
            cnt++;
        }
        cout << cnt << ' ' << comp[4] << '\n';
      `, out: R`3 2` }
  ],
  examples: [
    { title: 'Number of islands and the largest island in a grid',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n, m;
            cin >> n >> m;
            vector<string> g(n);
            for (auto &r : g) cin >> r;
            vector<vector<bool>> seen(n, vector<bool>(m, false));
            int islands = 0, largest = 0;
            int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
            for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) {
                if (g[i][j] != '#' || seen[i][j]) continue;
                islands++;
                int size = 0;
                queue<pair<int, int>> q; q.push({i, j}); seen[i][j] = true;
                while (!q.empty()) {
                    auto [r, c] = q.front(); q.pop(); size++;
                    for (int k = 0; k < 4; k++) {
                        int nr = r + dr[k], nc = c + dc[k];
                        if (nr >= 0 && nr < n && nc >= 0 && nc < m && g[nr][nc] == '#' && !seen[nr][nc]) { seen[nr][nc] = true; q.push({nr, nc}); }
                    }
                }
                largest = max(largest, size);
            }
            cout << islands << ' ' << largest << '\n';
        }
      `,
      input: R`
        4 5
        ##..#
        #...#
        ..#..
        ....#
      `,
      output: R`4 3` }
  ],
  mistakes: ["Forgetting isolated vertices (they are components of size 1).", "Treating a directed graph with this method (gives weakly connected components only).", "Recursive DFS on 10^6 grid cells → stack overflow; prefer BFS for big grids."],
  alternatives: ["[[dsu]] (especially when edges arrive over time).", "Kosaraju / Tarjan for strongly connected components in directed graphs."],
  applications: ["Islands, friend circles, minimum roads to connect a graph (components − 1), bipartite checks per component, grouping equivalent items."],
  practice: [
    { title: 'Count components', level: 'Easy',
      task: "Given an undirected graph, print the number of connected components.",
      input: R`
        5 2
        1 2
        4 5
      `, output: R`3`,
      explain: 'BFS/DFS from each unvisited vertex; count starts.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n, m; cin >> n >> m;
            vector<vector<int>> adj(n + 1);
            for (int i = 0; i < m; i++) { int a, b; cin >> a >> b; adj[a].push_back(b); adj[b].push_back(a); }
            vector<bool> vis(n + 1, false);
            int cnt = 0;
            for (int s = 1; s <= n; s++) if (!vis[s]) {
                cnt++;
                queue<int> q; q.push(s); vis[s] = true;
                while (!q.empty()) { int u = q.front(); q.pop(); for (int v : adj[u]) if (!vis[v]) { vis[v] = true; q.push(v); } }
            }
            cout << cnt << '\n';
        }
      ` }
  ],
  related: ['dfs', 'bfs', 'dsu']
});
