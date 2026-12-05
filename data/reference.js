/* =====================  QUICK REFERENCE SHEETS  ===================== */

CP.ref({
  id: 'codeforces-template',
  title: 'Codeforces contest template',
  aliases: ['template', 'cf template', 'codeforces template', 'boilerplate', 'starter code', 'contest template', 'main template', 'multiple test cases template'],
  tags: ['solve', 'test cases', 'fast io', 'ios sync', 'typedef', 'debug macro'],
  summary: 'A complete, clean C++17 template for Codeforces: fast I/O, multi-test loop, handy aliases and a debug macro that is silent on the judge.',
  sections: [
    { h: 'The template',
      md: ["Copy this into a file (e.g. `template.cpp`) and start every problem from it. Compile locally with `g++ -std=c++17 -O2 -Wall -Wextra -DLOCAL sol.cpp -o sol` so `dbg(...)` prints to stderr only on your machine."],
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        using ll = long long;
        using ull = unsigned long long;
        using ld = long double;
        using pii = pair<int, int>;
        using pll = pair<long long, long long>;
        using vi = vector<int>;
        using vll = vector<long long>;

        #define all(x) (x).begin(), (x).end()
        #define rall(x) (x).rbegin(), (x).rend()
        #define sz(x) (int)(x).size()

        #ifdef LOCAL
        #define dbg(x) cerr << "[" << #x << " = " << (x) << "]\n"
        #else
        #define dbg(x)
        #endif

        const ll INF = 4e18;
        const int MOD = 1000000007;    // or 998244353

        void solve() {
            int n;
            cin >> n;
            vll a(n);
            for (auto &x : a) cin >> x;
            ll sum = accumulate(all(a), 0LL);
            dbg(sum);
            cout << sum << '\n';
        }

        int main() {
            ios::sync_with_stdio(false);
            cin.tie(nullptr);
            int t = 1;
            cin >> t;                  // remove this line for single-test problems
            while (t--) solve();
            return 0;
        }
      ` },
    { h: 'Checklist before submitting',
      md: [
        "1. `long long` where sums/products can exceed 2·10^9 ([[int-vs-ll]]).",
        "2. Reset global arrays/containers **per test case** (only the used part).",
        "3. Use `'\\n'` instead of `endl` (endl flushes → slow).",
        "4. Check edge cases: n = 1, all equal, negative values, maximum values ([[edge-cases]]).",
        "5. Complexity vs limits: n ≤ 2·10^5 → O(n log n) ([[complexity]]).",
        "6. Remove debug output to stdout; the `dbg` macro above writes to stderr and is disabled without `-DLOCAL`.",
        "7. Read the output format: YES/Yes, spaces, newlines, modulo."
      ] },
    { h: 'Useful extra snippets',
      code: R`
        // read a vector quickly
        template<class T> void readv(vector<T> &v) { for (auto &x : v) cin >> x; }
        // chmin / chmax
        template<class T> bool chmin(T &a, const T &b) { return b < a ? a = b, true : false; }
        template<class T> bool chmax(T &a, const T &b) { return a < b ? a = b, true : false; }
        // print a container
        template<class T> void printv(const vector<T> &v) { for (size_t i = 0; i < v.size(); i++) cout << v[i] << " \n"[i + 1 == v.size()]; }
        // random generator (for randomized algorithms / hashing)
        mt19937_64 rng(chrono::steady_clock::now().time_since_epoch().count());
      ` }
  ],
  related: ['fast-io', 'int-vs-ll', 'code-templates', 'edge-cases']
});

CP.ref({
  id: 'complexity',
  title: 'Complexity reference table',
  aliases: ['complexity', 'time complexity', 'big o', 'big-o', 'time limit', 'how many operations', 'tle', 'constraints to complexity', 'operations per second'],
  tags: ['n <= 10^5', 'n log n', 'n^2', '2^n', 'n!', 'stl complexity', 'memory limit'],
  summary: 'From the constraints to the required complexity, and the cost of every common STL operation.',
  sections: [
    { h: 'Constraints → target complexity (≈ 10^8 simple operations / second)',
      table: { head: ['n up to', 'Acceptable complexity', 'Typical algorithms'], rows: [
        ['10–11', 'O(n!) , O(n! · n)', '[[next-permutation]], brute-force permutations'],
        ['20–25', 'O(2^n · n)', 'subset enumeration, bitmask DP ([[bit-manipulation]])'],
        ['40', 'O(2^(n/2))', 'meet in the middle'],
        ['100–500', 'O(n³)', 'Floyd–Warshall, interval DP'],
        ['2000–5000', 'O(n²)', 'pairs brute force, 2D DP ([[subsequence-dp]])'],
        ['10^5 – 2·10^5', 'O(n log n), O(n √n)', '[[sort]], [[set-multiset]], [[segment-tree]], [[binary-search-answer]]'],
        ['10^6', 'O(n) or O(n log n) with small constant', '[[prefix-sums]], [[two-pointers]], [[sieve]]'],
        ['10^7 – 10^8', 'O(n), tight', 'linear sieve, simple loops'],
        ['10^9 – 10^18', 'O(log n), O(√n), O(1)', '[[binary-search-algo]], math formulas, [[modular-arithmetic]] fast power']
      ] } },
    { h: 'STL operation costs',
      table: { head: ['Container / algorithm', 'Operation', 'Complexity'], rows: [
        ['`vector`', '`[]`, `push_back`, `pop_back`, `back`', 'O(1) (push_back amortized)'],
        ['`vector`', '`insert` / `erase` in middle, `find`', 'O(n)'],
        ['`deque`', 'push/pop front/back, `[]`', 'O(1)'],
        ['`set` / `map` / `multiset`', 'insert, erase, find, count, lower_bound', 'O(log n)'],
        ['`unordered_set` / `unordered_map`', 'insert, erase, find, `[]`', 'O(1) average, O(n) worst'],
        ['`priority_queue`', 'push, pop / top', 'O(log n) / O(1)'],
        ['`stack` / `queue`', 'push, pop, top/front', 'O(1)'],
        ['`sort`, `stable_sort`', '—', 'O(n log n)'],
        ['`lower_bound`, `upper_bound`, `binary_search`', 'on sorted random-access range', 'O(log n)'],
        ['`find`, `count`, `accumulate`, `reverse`, `unique`, `min_element`', '—', 'O(n)'],
        ['`next_permutation`', 'one call', 'O(n) worst, amortized O(1)'],
        ['`nth_element`', '—', 'O(n) average'],
        ['`string::substr`, `string + string`', '—', 'O(length) (copies)'],
        ['`gcd`, fast power', '—', 'O(log n)']
      ] } },
    { h: 'Memory',
      md: ["Typical limit: 256 MB. `int` = 4 bytes, `long long` = 8 bytes. 10^7 ints ≈ 40 MB; 10^8 ints ≈ 400 MB (too much). A `vector<vector<int>>` of 5000 × 5000 ≈ 100 MB. `set`/`map` nodes cost ~40–50 bytes each."] }
  ],
  related: ['stl-quick-ref', 'int-vs-ll', 'fast-io']
});

CP.ref({
  id: 'stl-quick-ref',
  title: 'C++ STL quick reference',
  aliases: ['stl', 'stl cheat sheet', 'stl quick reference', 'containers summary', 'algorithms summary', 'header list', 'which container'],
  tags: ['vector', 'set', 'map', 'algorithm header', 'numeric header', 'cheat sheet'],
  summary: 'One-page summary of containers, algorithms and their headers, with links to the full lessons.',
  sections: [
    { h: 'Containers',
      table: { head: ['Container', 'Header', 'Use when', 'Lesson'], rows: [
        ['`vector<T>`', '<vector>', 'default dynamic array', '[[vector]]'],
        ['`array<T, N>`', '<array>', 'fixed size, comparable, map key', '[[array]]'],
        ['`string`', '<string>', 'text', '[[string]]'],
        ['`pair` / `tuple`', '<utility> / <tuple>', 'group 2 / k values, lexicographic compare', '[[pair]], [[tuple]]'],
        ['`stack<T>`', '<stack>', 'LIFO, brackets, monotonic stack', '[[stack]]'],
        ['`queue<T>`', '<queue>', 'FIFO, BFS', '[[queue]]'],
        ['`deque<T>`', '<deque>', 'both ends, sliding window, 0-1 BFS', '[[deque]]'],
        ['`priority_queue<T>`', '<queue>', 'repeatedly take max/min', '[[priority-queue]]'],
        ['`set` / `multiset`', '<set>', 'sorted dynamic set, predecessor/successor', '[[set-multiset]]'],
        ['`map` / `multimap`', '<map>', 'sorted key → value', '[[map-multimap]]'],
        ['`unordered_set`', '<unordered_set>', 'fast membership, no order', '[[unordered-set]]'],
        ['`unordered_map`', '<unordered_map>', 'fast key → value, no order', '[[unordered-map]]'],
        ['`bitset<N>`', '<bitset>', 'compact bits, fast set operations', '[[bit-manipulation]]']
      ] } },
    { h: 'Algorithms (<algorithm> unless noted)',
      table: { head: ['Function', 'Does', 'Time', 'Lesson'], rows: [
        ['`sort(b, e[, cmp])`', 'sort ascending / by comparator', 'O(n log n)', '[[sort]]'],
        ['`stable_sort`', 'sort keeping equal order', 'O(n log n)', '[[stable-sort]]'],
        ['`reverse`', 'reverse range', 'O(n)', '[[reverse]]'],
        ['`min`, `max`, `minmax`, `clamp`', 'compare values', 'O(1)', '[[min-max]]'],
        ['`min_element`, `max_element`', 'iterator to min/max', 'O(n)', '[[min-element-max-element]]'],
        ['`find`, `find_if`', 'linear search', 'O(n)', '[[find]]'],
        ['`count`, `count_if`', 'count matches', 'O(n)', '[[count]]'],
        ['`binary_search`', 'present in sorted range?', 'O(log n)', '[[binary-search]]'],
        ['`lower_bound`', 'first ≥ x', 'O(log n)', '[[lower-bound]]'],
        ['`upper_bound`', 'first > x', 'O(log n)', '[[upper-bound]]'],
        ['`next_permutation`', 'next lexicographic permutation', 'O(n)', '[[next-permutation]]'],
        ['`accumulate`, `partial_sum` (<numeric>)', 'sum / prefix sums', 'O(n)', '[[accumulate]]'],
        ['`iota` (<numeric>)', 'fill v, v+1, …', 'O(n)', '[[iota]]'],
        ['`unique`', 'remove consecutive duplicates', 'O(n)', '[[unique]]'],
        ['`remove`, `remove_if`', 'move kept elements forward', 'O(n)', '[[remove]]'],
        ['`all_of`, `any_of`, `none_of`', 'predicate tests', 'O(n)', '[[all-any-none-of]]'],
        ['`gcd`, `lcm` (<numeric>, C++17)', 'gcd / lcm', 'O(log n)', '[[gcd-lcm]]'],
        ['`fill`, `copy`, `swap`, `rotate`, `merge`, `nth_element`', 'misc.', 'O(n)', '—']
      ] } },
    { h: 'Iterators in one minute',
      md: ["`v.begin()` points to the first element, `v.end()` **one past** the last. Ranges are half-open `[first, last)`. `it - v.begin()` gives an index (random-access iterators only). `prev(it)`, `next(it)` move bidirectional iterators (set/map). `*it` reads the element; for maps `it->first`, `it->second`."] }
  ],
  related: ['complexity', 'code-templates']
});

CP.ref({
  id: 'code-templates',
  title: 'Common code templates',
  aliases: ['code templates', 'snippets', 'templates', 'ready to use code', 'library', 'cp library', 'notebook'],
  tags: ['dsu template', 'fenwick template', 'power mod', 'sieve template', 'bfs template', 'binary search template', 'grid directions'],
  summary: 'Short, tested snippets you can paste: binary search, power mod, sieve, DSU, Fenwick, BFS on grid, directions arrays.',
  sections: [
    { h: 'Binary search on the answer', code: R`
        // first value in [lo, hi] where ok() is true (monotone F..F T..T)
        long long firstTrue(long long lo, long long hi, const function<bool(long long)> &ok) {
            long long ans = hi + 1;
            while (lo <= hi) {
                long long mid = lo + (hi - lo) / 2;
                if (ok(mid)) { ans = mid; hi = mid - 1; } else lo = mid + 1;
            }
            return ans;
        }
      ` },
    { h: 'Modular power and inverse', code: R`
        const long long MOD = 1000000007;
        long long power(long long a, long long e) {
            long long r = 1; a %= MOD; if (a < 0) a += MOD;
            while (e > 0) { if (e & 1) r = r * a % MOD; a = a * a % MOD; e >>= 1; }
            return r;
        }
        long long inv(long long a) { return power(a, MOD - 2); }
      ` },
    { h: 'Sieve with smallest prime factor', code: R`
        vector<int> buildSpf(int N) {
            vector<int> spf(N + 1, 0);
            for (int i = 2; i <= N; i++)
                if (spf[i] == 0)
                    for (int j = i; j <= N; j += i)
                        if (spf[j] == 0) spf[j] = i;
            return spf;     // factorize x: while (x > 1) { p = spf[x]; x /= p; }
        }
      ` },
    { h: 'DSU', code: R`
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
      ` },
    { h: 'Fenwick tree', code: R`
        struct Fenwick {
            int n; vector<long long> t;
            Fenwick(int n) : n(n), t(n + 1, 0) {}
            void add(int i, long long x) { for (; i <= n; i += i & -i) t[i] += x; }      // 1-indexed
            long long sum(int i) { long long s = 0; for (; i > 0; i -= i & -i) s += t[i]; return s; }
            long long sum(int l, int r) { return sum(r) - sum(l - 1); }
        };
      ` },
    { h: 'Grid BFS with direction arrays', code: R`
        const int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
        // 8 directions: {-1,-1},{-1,0},{-1,1},{0,-1},{0,1},{1,-1},{1,0},{1,1}
        vector<vector<int>> gridBfs(const vector<string> &g, int sr, int sc) {
            int n = g.size(), m = g[0].size();
            vector<vector<int>> d(n, vector<int>(m, -1));
            queue<pair<int, int>> q;
            d[sr][sc] = 0; q.push({sr, sc});
            while (!q.empty()) {
                auto [r, c] = q.front(); q.pop();
                for (int k = 0; k < 4; k++) {
                    int nr = r + dr[k], nc = c + dc[k];
                    if (nr < 0 || nr >= n || nc < 0 || nc >= m || g[nr][nc] == '#' || d[nr][nc] != -1) continue;
                    d[nr][nc] = d[r][c] + 1;
                    q.push({nr, nc});
                }
            }
            return d;
        }
      ` },
    { h: 'Dijkstra', code: R`
        vector<long long> dijkstra(int s, const vector<vector<pair<int, long long>>> &adj) {
            vector<long long> dist(adj.size(), LLONG_MAX);
            priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
            dist[s] = 0; pq.push({0, s});
            while (!pq.empty()) {
                auto [d, u] = pq.top(); pq.pop();
                if (d != dist[u]) continue;
                for (auto [v, w] : adj[u])
                    if (d + w < dist[v]) { dist[v] = d + w; pq.push({dist[v], v}); }
            }
            return dist;
        }
      ` }
  ],
  related: ['codeforces-template', 'dsu', 'fenwick', 'bfs', 'dijkstra', 'modular-arithmetic', 'sieve']
});

CP.ref({
  id: 'integer-limits',
  title: 'Integer limits & overflow',
  aliases: ['integer limits', 'overflow', 'int max', 'int_max', 'llong_max', 'range of int', 'range of long long', 'signed overflow', 'integer overflow', 'large numbers', '__int128', '1e18'],
  tags: ['2147483647', '9223372036854775807', 'unsigned wrap', 'undefined behaviour', 'multiplication overflow', 'infinity value'],
  summary: 'Exact ranges of integer types, how overflow happens, how to detect and avoid it, and safe "infinity" values.',
  sections: [
    { h: 'Ranges (GCC, 64-bit judges)',
      table: { head: ['Type', 'Bytes', 'Min', 'Max', '≈'], rows: [
        ['`char` (signed)', '1', '−128', '127', ''],
        ['`int` / `int32_t`', '4', '−2 147 483 648', '2 147 483 647 (`INT_MAX`)', '2.1·10^9'],
        ['`unsigned int`', '4', '0', '4 294 967 295', '4.3·10^9'],
        ['`long long` / `int64_t`', '8', '−9 223 372 036 854 775 808', '9 223 372 036 854 775 807 (`LLONG_MAX`)', '9.2·10^18'],
        ['`unsigned long long`', '8', '0', '18 446 744 073 709 551 615', '1.8·10^19'],
        ['`__int128` (GCC)', '16', '−1.7·10^38', '1.7·10^38', 'non-standard'],
        ['`double`', '8', '', 'exact integers up to 2^53 ≈ 9·10^15', '15–16 digits'],
        ['`long` on Windows', '4', '', 'same as int!', 'avoid']
      ] } },
    { h: 'How overflow happens',
      md: [
        "**Signed overflow is undefined behaviour**: the program may print garbage, loop forever or be \"optimised\" in surprising ways. Unsigned overflow wraps modulo 2^bits (well-defined, but usually still a bug).",
        "- `int a = 100000, b = 100000; long long c = a * b;` → overflow happens in `int` **before** the assignment. Fix: `1LL * a * b`.",
        "- Sums of n ≤ 2·10^5 values up to 10^9 reach 2·10^14 → need `long long`.",
        "- Products of two values up to 10^18 overflow even `long long` → use `__int128` or reduce modulo first.",
        "- `abs(INT_MIN)`, `-INT_MIN` overflow.",
        "- `v.size() - 1` on an empty vector wraps to 2^64 − 1 (unsigned)."
      ] },
    { h: 'Safe patterns', code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int a = 100000, b = 100000;
            long long ok = 1LL * a * b;                  // 10^10, correct
            const long long INF = 4e18;                  // "infinity": INF + INF would overflow, INF + small is fine
            const int INFI = 1e9;                        // INFI + INFI = 2e9 < INT_MAX (2.147e9): fits
            long long x = 3000000000000000000LL, y = 3;  // check before multiplying:
            bool overflow = x > LLONG_MAX / y;
            __int128 big = (__int128)x * y;              // GCC: exact 128-bit product
            long long back = (long long)(big % 1000000007);
            cout << ok << ' ' << overflow << ' ' << back << ' ' << INF / 1000000000000000000LL << ' ' << INFI << '\n';
        }
      `, md2: ["`__builtin_mul_overflow(a, b, &res)` (GCC) returns true if the multiplication overflowed. Printing `__int128` needs a manual conversion to string."] }
  ],
  related: ['int-vs-ll', 'data-types', 'modulo-tricks']
});

CP.ref({
  id: 'int-vs-ll',
  title: 'int vs long long',
  aliases: ['int vs long long', 'when to use long long', 'int or long long', 'define int long long', 'll', '64 bit integer'],
  tags: ['overflow', 'sum', 'product', 'memory', 'speed', '#define int long long'],
  summary: 'Rule of thumb: values ≤ 10^9 fit in `int`; sums, products, answers and anything that can exceed 2·10^9 need `long long`.',
  sections: [
    { h: 'Decision rules',
      table: { head: ['Quantity', 'Type'], rows: [
        ['Indices, n, counts ≤ 10^9', '`int`'],
        ['Input values ≤ 10^9', '`int` (but their **sum** → `long long`)'],
        ['Sum of up to 2·10^5 values ≤ 10^9', '`long long` (≤ 2·10^14)'],
        ['Product of two values ≤ 10^9', '`long long` (≤ 10^18)'],
        ['Values up to 10^18', '`long long`; products → `__int128`'],
        ['Counting pairs n·(n−1)/2 with n = 2·10^5', '`long long` (2·10^10)'],
        ['Results modulo 10^9+7 (stored)', '`int` or `long long`; multiply in `long long`'],
        ['Distances in weighted graphs', '`long long`']
      ] } },
    { h: 'The `#define int long long` trick',
      md: ["Some competitors write `#define int long long` (and `signed main()`) to make every `int` 64-bit and never think about overflow. Pros: fewer WA. Cons: ~2× memory for big arrays, slightly slower, and `int main` must become `signed main`. A reasonable habit: use `long long` for every sum/product/answer, `int` for indices."],
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        #define int long long
        signed main() {
            int a = 1000000000, b = 3000000000;   // both 64-bit now
            cout << a * b << '\n';
        }
      ` },
    { h: 'Literals',
      md: ["`1e9` is a `double`. `const int N = 1e9;` converts exactly, but `1e18` stored in long long is also exact. Prefer integer literals with suffix: `1000000000000000000LL`, `1LL << 60`. `2147483648` without suffix is already `long` / `long long` (but `-2147483648` is the negation of it, careful in `int`)."] }
  ],
  related: ['integer-limits', 'data-types', 'modular-arithmetic']
});

CP.ref({
  id: 'modulo-tricks',
  title: 'Common modulo tricks',
  aliases: ['modulo tricks', 'mod tricks', '1e9+7 tricks', 'negative mod fix', 'mod subtraction', 'mint', 'modular int struct', 'mod multiplication overflow'],
  tags: ['(a - b + mod) % mod', 'add mod', 'mul mod', 'inverse', '998244353', 'mint struct', 'divide modulo'],
  summary: 'Patterns for answers modulo p: normalising negatives, safe multiplication, division via inverses, and a small `Mint` struct.',
  sections: [
    { h: 'Rules',
      md: [
        "- Reduce after **every** `+`, `−`, `×`: `(a + b) % M`, `(a - b + M) % M`, `a * b % M` (a, b already < M).",
        "- Never divide directly: `a / b mod M` = `a · b^(M−2) mod M` when M is prime and b ≢ 0 ([[modular-arithmetic]]).",
        "- Comparing modular values with `<` is meaningless (the true values are lost).",
        "- `max` of values taken modulo M is wrong — compute the max on real values (or compare in another way).",
        "- Common moduli: 10^9 + 7 and 998 244 353 (both prime; 998244353 = 119·2^23 + 1, NTT-friendly).",
        "- Product of two values < 2^31 fits in `long long`; for moduli up to 10^18 use `__int128`."
      ] },
    { h: 'A minimal Mint struct',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        const long long MOD = 1000000007;
        struct Mint {
            long long v;
            Mint(long long x = 0) { v = x % MOD; if (v < 0) v += MOD; }
            Mint operator+(const Mint &o) const { return Mint(v + o.v); }
            Mint operator-(const Mint &o) const { return Mint(v - o.v); }
            Mint operator*(const Mint &o) const { return Mint(v * o.v); }
            Mint pow(long long e) const { Mint r(1), b(*this); while (e) { if (e & 1) r = r * b; b = b * b; e >>= 1; } return r; }
            Mint inv() const { return pow(MOD - 2); }
            Mint operator/(const Mint &o) const { return *this * o.inv(); }
        };

        int main() {
            Mint a = 5, b = 3;
            cout << (a - b * 4).v << ' ' << (a / b).v << ' ' << (a / b * b).v << '\n';
        }
      ` },
    { h: 'Sum of a series modulo p',
      md: ["1 + 2 + … + n = n(n+1)/2: compute `n % M * ((n + 1) % M) % M * inv2 % M` where `inv2 = (M + 1) / 2` (since M is odd). Dividing **before** reducing (`n * (n+1) / 2`) is fine only if the product fits in 64 bits."] }
  ],
  related: ['modular-arithmetic', 'modulo', 'int-vs-ll']
});

CP.ref({
  id: 'fast-io',
  title: 'Input / output optimization',
  aliases: ['fast io', 'fast input output', 'io optimization', 'ios::sync_with_stdio', 'cin.tie', 'cin slow', 'tle input', 'endl vs n', 'scanf printf', 'read until eof', 'getline input'],
  tags: ['sync_with_stdio(false)', 'cin.tie(nullptr)', "'\\n'", 'endl flush', 'interactive flush', 'read lines', 'eof'],
  summary: 'Two lines make `cin`/`cout` fast; use `\'\\n\'` instead of `endl`; know how to read until EOF and full lines.',
  sections: [
    { h: 'The two magic lines',
      md: ["`ios::sync_with_stdio(false);` unties C++ streams from C stdio (big speed-up). `cin.tie(nullptr);` stops `cin` from flushing `cout` before every read. After this, **don't mix** `cin/cout` with `scanf/printf/puts`."],
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            ios::sync_with_stdio(false);
            cin.tie(nullptr);
            int n;
            cin >> n;
            long long s = 0;
            for (int i = 0; i < n; i++) { int x; cin >> x; s += x; }
            cout << s << '\n';          // '\n', not endl
        }
      ` },
    { h: 'endl vs \\n',
      md: ["`endl` = newline **+ flush**. Flushing 10^6 times is very slow. Use `'\\n'`. Exception: **interactive problems** need a flush after each query (`cout << ... << endl;` or `cout.flush()`)."] },
    { h: 'Reading patterns',
      code: R`
        void readingPatterns() {
        // until end of file
        long long x;
        while (cin >> x) { /* ... */ }

        // whole lines (after reading a number, skip the rest of its line first)
        int n; cin >> n; cin.ignore(numeric_limits<streamsize>::max(), '\n');
        string line;
        while (getline(cin, line)) { /* ... */ }

        // a grid
        int r, c; cin >> r >> c;
        vector<string> g(r);
        for (auto &row : g) cin >> row;

        // printing floats with fixed precision
        cout << fixed << setprecision(9) << 3.14159265358979 << '\n';
        }
      ` },
    { h: 'Speed comparison (rough, 10^6 integers)',
      table: { head: ['Method', 'Time'], rows: [
        ['`cin` without the two lines', '~0.3–0.5 s'],
        ['`cin` with the two lines', '~0.05–0.1 s'],
        ['`scanf`', '~0.08 s'],
        ['custom `getchar`/`fread` reader', '~0.02 s']
      ] } }
  ],
  related: ['codeforces-template', 'string', 'complexity']
});

CP.ref({
  id: 'edge-cases',
  title: 'Common edge cases',
  aliases: ['edge cases', 'corner cases', 'wrong answer', 'wa', 'hidden tests', 'special cases', 'debugging checklist', 'why wrong answer'],
  tags: ['n = 1', 'empty', 'all equal', 'negative numbers', 'overflow', 'zero', 'duplicates', 'disconnected graph', 'multi test reset'],
  summary: 'A checklist of inputs that break solutions: tiny n, duplicates, negatives, zeros, maximum values, disconnected graphs, and multi-test state.',
  sections: [
    { h: 'Checklist',
      table: { head: ['Category', 'Test'], rows: [
        ['Size', 'n = 1, n = 2, empty string, maximum n (time & memory)'],
        ['Values', 'all equal, all zeros, negative numbers, maximum values (overflow), 1 and 0 in math problems'],
        ['Order', 'already sorted, reverse sorted, alternating'],
        ['Duplicates', 'repeated values in binary search / sets / pairs counting'],
        ['Graphs', 'disconnected graph, self-loops, multi-edges, n = 1 with no edges, tree that is a path (deep recursion)'],
        ['Strings', 'single character, all same letter, palindromes, uppercase vs lowercase'],
        ['Math', 'x = 0, x = 1, primes 2 and 3, perfect squares, negative modulo, division by zero'],
        ['Output', 'YES/NO case, trailing spaces, precision, −1 when impossible'],
        ['Multi-test', 'reset globals; sum of n constraint; don\'t clear arrays of size MAX each test']
      ] } },
    { h: 'Debugging a Wrong Answer',
      md: [
        "1. Re-read the statement (indices 0/1, inclusive bounds, output format).",
        "2. Check overflow: every sum/product in `long long`?",
        "3. Write a **brute force** for small n and compare on random tests (stress testing).",
        "4. Compile with `-Wall -Wextra -fsanitize=address,undefined -D_GLIBCXX_DEBUG` locally to catch out-of-bounds and UB (on Windows/MinGW sanitizers may be unavailable; `-D_GLIBCXX_DEBUG` still works).",
        "5. Test the edge cases from the table above."
      ],
      code: R`
        // stress test idea (bash):  for i in $(seq 1 1000); do ./gen $i > in; ./sol < in > a; ./brute < in > b; cmp -s a b || break; done
        // generator skeleton:
        #include <bits/stdc++.h>
        using namespace std;
        int main(int argc, char **argv) {
            mt19937 rng(argc > 1 ? atoi(argv[1]) : 1);
            int n = rng() % 5 + 1;
            cout << n << '\n';
            for (int i = 0; i < n; i++) cout << (int)(rng() % 10) - 5 << " \n"[i == n - 1];
        }
      ` }
  ],
  related: ['integer-limits', 'int-vs-ll', 'codeforces-template', 'complexity']
});
