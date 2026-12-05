/* =====================  G. DYNAMIC PROGRAMMING  ===================== */

CP.topic({
  id: 'dp-intro',
  title: 'Introduction to DP',
  cat: 'dp', kind: 'concept',
  aliases: ['dynamic programming', 'dp', 'introduction to dp', 'dp state', 'transition', 'overlapping subproblems', 'optimal substructure', 'recurrence', 'count ways', 'number of ways'],
  tags: ['state', 'transition', 'base case', 'answer', 'fibonacci', 'frog jump', 'climbing stairs', 'dice combinations', 'recurrence relation'],
  summary: 'Solve a problem by combining answers of smaller sub-problems stored in a table: define **state**, **transition**, **base case**, **answer**, **order**.',
  definition: ["**Dynamic programming** applies when a problem has **optimal substructure** (the answer is built from answers of sub-problems) and **overlapping sub-problems** (the same sub-problems are needed many times). Each sub-problem is solved once and stored.", "Complexity = (number of states) × (cost of one transition)."],
  purpose: ["Counting ways, minimum/maximum cost, feasibility over sequences, grids, subsets and intervals — a huge share of contest problems (Codeforces C–E)."],
  intuition: ["Climbing stairs taking 1 or 2 steps: the ways to reach step i = ways(i−1) + ways(i−2), because the last move was either a 1-step or a 2-step. Write down the answers for small i and build up — no need to recount."],
  syntax: R`
    // The 5 questions of every DP:
    // 1. State:      dp[i] = answer for the prefix of length i (or position i, or (i, j) ...)
    // 2. Transition: dp[i] = combine(dp[smaller states])
    // 3. Base case:  dp[0] = ...
    // 4. Answer:     dp[n] (or max over dp[i])
    // 5. Order:      compute states so that dependencies are ready (usually increasing i)
    vector<long long> dp(n + 1);
    dp[0] = 1;
    for (int i = 1; i <= n; i++) dp[i] = dp[i - 1] + (i >= 2 ? dp[i - 2] : 0);
  `,
  functionsNote: ["DP is a method, not a library function. Two implementation styles: top-down [[memoization]] and bottom-up [[tabulation]]. Helpers: `vector`, `min`/`max`, `fill`, `memset`."],
  functions: [
    { name: 'min / max transitions', kind: 'algorithm', header: '<algorithm>', sig: R`dp[i] = min(dp[i], dp[j] + cost(j, i));`,
      does: 'Optimisation DPs combine states with `min`/`max` ([[min-max]]).', params: '—', returns: '—', time: 'O(1) per transition',
      ex: R`
        // frog: jump 1 or 2 stones, cost |h_i - h_j|
        vector<int> h = {10, 30, 40, 20};
        int n = h.size();
        vector<int> dp(n, INT_MAX);
        dp[0] = 0;
        for (int i = 1; i < n; i++) {
            dp[i] = min(dp[i], dp[i - 1] + abs(h[i] - h[i - 1]));
            if (i > 1) dp[i] = min(dp[i], dp[i - 2] + abs(h[i] - h[i - 2]));
        }
        cout << dp[n - 1] << '\n';
      `, out: R`30` }
  ],
  examples: [
    { title: 'Dice combinations: ways to get sum n with dice 1..6 (mod 1e9+7)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            const long long MOD = 1000000007;
            int n;
            cin >> n;
            vector<long long> dp(n + 1, 0);
            dp[0] = 1;                                   // one way to make 0: throw nothing
            for (int s = 1; s <= n; s++)
                for (int d = 1; d <= 6 && d <= s; d++)
                    dp[s] = (dp[s] + dp[s - d]) % MOD;   // last die shows d
            cout << dp[n] << '\n';
        }
      `,
      input: R`3`,
      output: R`4`,
      after: ['3 = 1+1+1 = 1+2 = 2+1 = 3 → 4 ways. States: n; transition: 6; total O(6n).'] },
    { title: 'Minimum coins for amount x (any coin set)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> coins = {1, 3, 4};
            int x = 6;
            const int INF = 1e9;
            vector<int> dp(x + 1, INF);
            dp[0] = 0;
            for (int s = 1; s <= x; s++)
                for (int c : coins)
                    if (c <= s && dp[s - c] != INF) dp[s] = min(dp[s], dp[s - c] + 1);
            cout << (dp[x] == INF ? -1 : dp[x]) << '\n';     // 3 + 3 (greedy would use 3 coins)
        }
      `,
      output: R`2` }
  ],
  mistakes: ["Unclear state definition — write it in one sentence before coding.", "Wrong base case (e.g. dp[0] = 0 instead of 1 when counting ways).", "Wrong computation order (using a state before computing it).", "Forgetting the modulo in counting DPs, or overflow in min-cost DPs (`INF + cost`).", "Too many states: 10^5 × 10^5 table is impossible — reduce dimensions or find another approach.", "Greedy instead of DP when choices interact (non-canonical coins)."],
  alternatives: ["[[greedy]] when an exchange argument works.", "Brute force [[recursion]] for tiny inputs (and to test your DP).", "Math formulas (combinatorics, [[modular-arithmetic]])."],
  applications: ["[[knapsack]], [[lis]], [[grid-dp]], [[subsequence-dp]], DP on trees, bitmask DP, interval DP, digit DP."],
  practice: [
    { title: 'Climbing stairs with forbidden steps', level: 'Easy',
      task: "Steps 0..n, you start at 0 and move +1 or +2. Some steps are broken (cannot stand on them). Count ways to reach n modulo 10^9+7.",
      input: R`
        6 1
        3
      `, output: R`4`,
      explain: 'dp[i] = 0 if i is broken, else dp[i−1] + dp[i−2].',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            const long long MOD = 1000000007;
            int n, k; cin >> n >> k;
            vector<bool> broken(n + 1, false);
            for (int i = 0; i < k; i++) { int b; cin >> b; broken[b] = true; }
            vector<long long> dp(n + 1, 0);
            dp[0] = 1;
            for (int i = 1; i <= n; i++) {
                if (broken[i]) continue;
                dp[i] = dp[i - 1];
                if (i >= 2) dp[i] = (dp[i] + dp[i - 2]) % MOD;
            }
            cout << dp[n] << '\n';
        }
      ` }
  ],
  related: ['memoization', 'tabulation', 'knapsack', 'lis', 'grid-dp', 'subsequence-dp', 'recursion']
});

CP.topic({
  id: 'memoization',
  title: 'Memoization (top-down DP)',
  cat: 'dp', kind: 'technique',
  aliases: ['memoization', 'memoisation', 'top down dp', 'top-down', 'cache', 'recursion with memo', 'memo table'],
  tags: ['recursive dp', 'visited states', 'memo array', '-1 uncomputed', 'map memo'],
  summary: 'Write the natural recursion, then store each computed result (`memo[state]`) so every state is computed once.',
  definition: ["**Memoization** = recursion + cache. Before computing `f(state)`, check if it is already stored; if so return it; otherwise compute it recursively, store it and return it. Only states actually reachable are computed."],
  purpose: ["When the recursion is easy to write but the computation order is not obvious (game states, intervals, trees, digit DP), or when only a fraction of states is reachable."],
  intuition: ["Naive Fibonacci recomputes fib(30) millions of times. With a notebook, you write fib(k) the first time and just read it afterwards: exponential becomes linear."],
  syntax: R`
    vector<long long> memo(N, -1);          // -1 = not computed
    long long f(int i) {
        if (i <= 1) return i;               // base case
        long long &res = memo[i];           // reference into the cache
        if (res != -1) return res;
        return res = f(i - 1) + f(i - 2);
    }
  `,
  functionsNote: ["Custom technique. Cache storage: arrays/`vector` (dense states), [[map-multimap]] / [[unordered-map]] (sparse or huge states)."],
  functions: [
    { name: 'memo table', kind: 'customfn', sig: R`long long &res = memo[a][b]; if (res != -1) return res;`,
      does: 'The `&res` reference pattern avoids writing the index twice.', params: '—', returns: '—', time: 'O(#states × transition)',
      ex: R`
        vector<long long> memo(91, -1);
        function<long long(int)> fib = [&](int i) -> long long {
            if (i <= 1) return i;
            long long &r = memo[i];
            if (r != -1) return r;
            return r = fib(i - 1) + fib(i - 2);
        };
        cout << fib(90) << '\n';
      `, out: R`2880067194370816120` }
  ],
  examples: [
    { title: 'Grid paths with memoization (right / down, avoiding walls)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int n, m;
        vector<string> g;
        vector<vector<long long>> memo;

        long long ways(int r, int c) {
            if (r >= n || c >= m || g[r][c] == '#') return 0;
            if (r == n - 1 && c == m - 1) return 1;
            long long &res = memo[r][c];
            if (res != -1) return res;
            return res = ways(r + 1, c) + ways(r, c + 1);
        }

        int main() {
            g = {"...", ".#.", "..."};
            n = g.size(); m = g[0].size();
            memo.assign(n, vector<long long>(m, -1));
            cout << ways(0, 0) << '\n';
        }
      `,
      output: R`2` },
    { title: 'Game DP: can the first player win? (take 1, 3 or 4 stones)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        vector<int> memo;
        bool win(int n) {                         // true if the player to move wins
            if (n == 0) return false;
            int &r = memo[n];
            if (r != -1) return r;
            for (int t : {1, 3, 4})
                if (t <= n && !win(n - t)) return r = 1;   // move to a losing position
            return r = 0;
        }

        int main() {
            memo.assign(101, -1);
            for (int n = 1; n <= 10; n++) cout << (win(n) ? 'W' : 'L');
            cout << '\n';
        }
      `,
      output: R`WLWWWWLWLW` }
  ],
  mistakes: ["Using a sentinel (−1) that can be a valid answer — use a separate `visited` array.", "Forgetting to store the result (`return f(...)` instead of `return res = f(...)`).", "Deep recursion (10^6 levels) → stack overflow; switch to [[tabulation]].", "Memo with `map` when states are dense — arrays are far faster.", "Global memo not reset between test cases."],
  alternatives: ["[[tabulation]] (bottom-up loops) — no recursion overhead, enables memory optimisation.", "Plain [[recursion]] when sub-problems don't overlap."],
  applications: ["Game theory (win/lose states), interval DP, DP on trees, digit DP, problems with irregular state dependencies."],
  practice: [
    { title: 'Count decodings', level: 'Medium',
      task: "A digit string encodes letters A=1..Z=26. Count the number of decodings.",
      input: R`226`, output: R`3`,
      explain: 'f(i) = f(i+1) if s[i] ≠ \'0\' + f(i+2) if s[i..i+1] is 10..26. Memoize f over positions. (2 2 6, 22 6, 2 26)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        string s; vector<long long> memo;
        long long f(int i) {
            if (i == (int)s.size()) return 1;
            if (s[i] == '0') return 0;
            long long &r = memo[i];
            if (r != -1) return r;
            r = f(i + 1);
            if (i + 1 < (int)s.size() && (s[i] - '0') * 10 + (s[i + 1] - '0') <= 26) r += f(i + 2);
            return r;
        }
        int main() {
            cin >> s;
            memo.assign(s.size(), -1);
            cout << f(0) << '\n';
        }
      ` }
  ],
  related: ['dp-intro', 'tabulation', 'recursion', 'map-multimap']
});

CP.topic({
  id: 'tabulation',
  title: 'Tabulation (bottom-up DP)',
  cat: 'dp', kind: 'technique',
  aliases: ['tabulation', 'bottom up dp', 'bottom-up', 'iterative dp', 'dp table', 'rolling array', 'space optimization dp'],
  tags: ['for loops dp', 'order of computation', 'rolling', 'two rows', 'memory optimization'],
  summary: 'Fill the DP table with loops in an order where dependencies are already computed. Fast, no recursion, allows rolling arrays.',
  definition: ["**Tabulation** computes all states iteratively, from base cases upward, in an order that guarantees every needed state is ready. It avoids recursion overhead and stack limits, and often lets you keep only the last row(s) (**rolling array**)."],
  purpose: ["The default style for most DPs in contests: knapsack, LIS O(n²), grid DP, LCS. Faster than memoization by a constant factor."],
  intuition: ["Instead of asking questions from the top and waiting for answers, fill a spreadsheet row by row — each cell uses cells you've already filled."],
  syntax: R`
    vector<vector<long long>> dp(n + 1, vector<long long>(m + 1, 0));
    dp[0][0] = base;
    for (int i = 0; i <= n; i++)
        for (int j = 0; j <= m; j++) {
            // pull:  dp[i][j] = f(dp[i-1][...], dp[i][j-1], ...)
            // or push: dp[i+1][...] += dp[i][j]
        }
    // rolling: keep only prev and cur rows when dp[i] depends on dp[i-1] only
  `,
  functionsNote: ["Custom technique. Helpers: `vector` constructors, `fill`, `swap(prev, cur)` for rolling arrays (O(1))."],
  functions: [
    { name: 'rolling array with swap', kind: 'libfn', header: '<utility>', sig: R`swap(prev, cur);   // O(1) for vectors`,
      does: 'Reuse two rows when row i depends only on row i − 1: memory O(m) instead of O(n·m).', params: 'Two vectors.', returns: 'void', time: 'O(1)',
      ex: R`
        // Pascal triangle row n = 5 with two rows
        vector<long long> prev = {1}, cur;
        for (int i = 1; i <= 5; i++) {
            cur.assign(i + 1, 1);
            for (int j = 1; j < i; j++) cur[j] = prev[j - 1] + prev[j];
            swap(prev, cur);
        }
        for (auto x : prev) cout << x << ' ';
        cout << '\n';
      `, out: R`1 5 10 10 5 1` }
  ],
  examples: [
    { title: 'Push-style DP: reachable sums with given items (each used at most once)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> w = {4, 2, 5, 2};
            int total = accumulate(w.begin(), w.end(), 0);
            vector<bool> can(total + 1, false);
            can[0] = true;
            for (int x : w)
                for (int s = total; s >= x; s--)          // backwards: each item used once
                    if (can[s - x]) can[s] = true;
            int distinct = 0;
            for (int s = 1; s <= total; s++) if (can[s]) { cout << s << ' '; distinct++; }
            cout << "\n" << distinct << " sums\n";
        }
      `,
      output: R`
        2 4 5 6 7 8 9 11 13
        9 sums
      ` }
  ],
  mistakes: ["Wrong loop order (a state used before being computed).", "Iterating capacity **forward** in 0/1 knapsack with a 1D array (reuses items) — iterate backwards.", "Off-by-one table sizes (n + 1 rows for prefixes 0..n).", "Allocating huge 2D tables (10^4 × 10^4 long long = 800 MB)."],
  alternatives: ["[[memoization]] when the order is unclear or few states are reachable."],
  applications: ["Almost every standard DP: [[knapsack]], [[lis]], [[grid-dp]], [[subsequence-dp]], counting problems."],
  practice: [
    { title: 'Tribonacci mod p with O(1) memory', level: 'Easy',
      task: "T0 = 0, T1 = 1, T2 = 1, Tn = T(n−1) + T(n−2) + T(n−3). Print Tn mod 10^9+7 (n ≤ 10^7).",
      input: R`10`, output: R`149`,
      explain: 'Keep only the last three values.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            const long long MOD = 1000000007;
            long long n; cin >> n;
            long long a = 0, b = 1, c = 1;
            if (n == 0) { cout << 0 << '\n'; return 0; }
            for (long long i = 3; i <= n; i++) { long long d = (a + b + c) % MOD; a = b; b = c; c = d; }
            cout << (n < 3 ? 1 : c) << '\n';
        }
      ` }
  ],
  related: ['dp-intro', 'memoization', 'knapsack', 'grid-dp']
});

CP.topic({
  id: 'knapsack',
  title: 'Knapsack',
  cat: 'dp', kind: 'custom',
  aliases: ['knapsack', '0/1 knapsack', '0-1 knapsack', 'unbounded knapsack', 'coin change', 'subset sum', 'capacity', 'weight value', 'bag problem'],
  tags: ['dp[w]', 'backward loop', 'forward loop', 'items', 'capacity W', 'pseudo polynomial', 'coin change ways', 'partition equal subset'],
  summary: 'Choose items (weight, value) under a capacity to maximize value. 0/1: iterate capacity **backwards**; unbounded: **forwards**. O(n·W).',
  definition: ["**0/1 knapsack**: n items with weight wᵢ and value vᵢ, capacity W; each item taken at most once; maximize total value. `dp[c]` = best value with capacity c: for each item, `dp[c] = max(dp[c], dp[c − w] + v)` with c going **down** (so the item is used once).", "**Unbounded knapsack / coin change**: items can be reused → c goes **up**."],
  purpose: ["Resource allocation, subset sum feasibility, partition into two equal halves, number of ways to make change, minimum coins."],
  intuition: ["For each item, decide take or skip. With capacity as a dimension, the best value for capacity c either ignores the item or takes it and adds its value to the best for c − w."],
  syntax: R`
    vector<long long> dp(W + 1, 0);
    for (int i = 0; i < n; i++)                       // 0/1 knapsack
        for (int c = W; c >= w[i]; c--)               // BACKWARDS
            dp[c] = max(dp[c], dp[c - w[i]] + v[i]);
    // unbounded: for (int c = w[i]; c <= W; c++) ...  // FORWARDS
  `,
  functionsNote: ["Custom DP. `max` from [[min-max]]; `vector<bool>`/`bitset` for subset-sum feasibility (bitset trick: `b |= b << w` in O(W/64) per item)."],
  functions: [
    { name: 'knapsack01(W)', kind: 'customfn', sig: R`long long knapsack01(const vector<int>& w, const vector<long long>& v, int W);`,
      does: 'Max value with each item at most once.', params: 'Weights, values, capacity.', returns: 'Best value.', time: 'O(n · W) time, O(W) memory',
      ex: R`
        vector<int> w = {1, 3, 4, 5}; vector<long long> v = {1, 4, 5, 7};
        int W = 7;
        vector<long long> dp(W + 1, 0);
        for (int i = 0; i < 4; i++) for (int c = W; c >= w[i]; c--) dp[c] = max(dp[c], dp[c - w[i]] + v[i]);
        cout << dp[W] << '\n';
      `, out: R`9` },
    { name: 'bitset subset sum', kind: 'container', header: '<bitset>', sig: R`bitset<MAXS> b;  b[0] = 1;  b |= b << w;`,
      does: 'All reachable subset sums, 64× faster than a bool DP.', params: 'Compile-time MAXS.', returns: '—', time: 'O(n · S / 64)',
      ex: R`
        bitset<100> b; b[0] = 1;
        for (int w : {3, 5, 7}) b |= b << w;
        cout << b[8] << b[9] << b[15] << b[14] << '\n';
      `, out: R`1010` }
  ],
  examples: [
    { title: '0/1 knapsack from input',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n, W;
            cin >> n >> W;
            vector<int> w(n);
            vector<long long> v(n);
            for (int i = 0; i < n; i++) cin >> w[i] >> v[i];
            vector<long long> dp(W + 1, 0);
            for (int i = 0; i < n; i++)
                for (int c = W; c >= w[i]; c--)
                    dp[c] = max(dp[c], dp[c - w[i]] + v[i]);
            cout << dp[W] << '\n';
        }
      `,
      input: R`
        3 8
        3 30
        4 50
        5 60
      `,
      output: R`90` },
    { title: 'Coin change: number of ways (order does not matter)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> coins = {1, 2, 5};
            int x = 5;
            vector<long long> ways(x + 1, 0);
            ways[0] = 1;
            for (int c : coins)                       // coins outer loop → combinations
                for (int s = c; s <= x; s++)          // forwards → unlimited coins
                    ways[s] += ways[s - c];
            cout << ways[x] << '\n';                  // 5, 2+2+1, 2+1+1+1, 1*5
        }
      `,
      output: R`4` }
  ],
  mistakes: ["0/1 knapsack with a forward loop → items reused (that's unbounded knapsack).", "Loop order in coin change: coins outside = combinations; sums outside = ordered sequences (permutations).", "W up to 10^9 → O(nW) impossible; swap roles (dp over value: min weight for each value) or other techniques (meet in the middle).", "Not initialising unreachable states for \"exact capacity\" variants (use −INF)."],
  alternatives: ["DP over values when values are small and weights huge.", "Meet in the middle for n ≤ 40.", "[[greedy]] for the fractional knapsack (sort by value/weight)."],
  applications: ["Subset sum, partition equal subset, budget allocation, coin change (count/min), bounded knapsack with binary splitting."],
  practice: [
    { title: 'Partition into two equal sums', level: 'Medium',
      task: "Can the array be split into two subsets with equal sums?",
      input: R`
        4
        1 5 11 5
      `, output: R`YES`,
      explain: 'Total must be even; subset-sum DP for total/2. {1, 5, 5} and {11}.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<int> a(n);
            for (auto &x : a) cin >> x;
            int total = accumulate(a.begin(), a.end(), 0);
            if (total % 2) { cout << "NO\n"; return 0; }
            int half = total / 2;
            vector<bool> can(half + 1, false);
            can[0] = true;
            for (int x : a) for (int s = half; s >= x; s--) if (can[s - x]) can[s] = true;
            cout << (can[half] ? "YES" : "NO") << '\n';
        }
      ` }
  ],
  related: ['dp-intro', 'tabulation', 'greedy', 'bit-manipulation']
});

CP.topic({
  id: 'lis',
  title: 'LIS (longest increasing subsequence)',
  cat: 'dp', kind: 'custom',
  aliases: ['lis', 'longest increasing subsequence', 'longest non decreasing subsequence', 'patience sorting', 'increasing subsequence', 'longest strictly increasing'],
  tags: ['O(n log n)', 'lower_bound', 'upper_bound', 'tails array', 'O(n^2) dp', 'reconstruction'],
  summary: 'Longest strictly increasing subsequence in O(n log n) with a `tails` array and `lower_bound` (or O(n²) DP).',
  definition: ["A **subsequence** keeps elements in order but may skip some. The **LIS** is the longest one whose elements are strictly increasing.", "O(n log n) method: `tails[k]` = smallest possible last value of an increasing subsequence of length k + 1. For each x, replace the first tail ≥ x (`lower_bound`) or append x. The answer is `tails.size()`."],
  purpose: ["Direct LIS questions, longest chain of nested envelopes/boxes (after sorting), minimum number of decreasing sequences covering an array (Dilworth), longest non-decreasing variants (use `upper_bound`)."],
  intuition: ["Patience sorting: deal cards onto piles, each card goes on the leftmost pile whose top is ≥ the card; otherwise start a new pile. The number of piles is the LIS length. Keeping tails as small as possible leaves the most room for future elements."],
  syntax: R`
    vector<int> tails;
    for (int x : a) {
        auto it = lower_bound(tails.begin(), tails.end(), x);   // strictly increasing
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }
    int lis = tails.size();
    // non-decreasing: use upper_bound instead
  `,
  functionsNote: ["Custom algorithm using the STL [[lower-bound]] / [[upper-bound]]."],
  functions: [
    { name: 'lower_bound on tails', kind: 'algorithm', header: '<algorithm>', sig: R`auto it = lower_bound(tails.begin(), tails.end(), x);`,
      does: 'Finds the first tail ≥ x to replace (keeps tails sorted).', params: '—', returns: 'Iterator.', time: 'O(log n) per element → O(n log n)',
      ex: R`
        vector<int> a = {10, 9, 2, 5, 3, 7, 101, 18}, tails;
        for (int x : a) { auto it = lower_bound(tails.begin(), tails.end(), x); if (it == tails.end()) tails.push_back(x); else *it = x; }
        cout << tails.size() << '\n';
      `, out: R`4` }
  ],
  examples: [
    { title: 'O(n²) DP with reconstruction of one LIS',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> a = {3, 1, 4, 1, 5, 9, 2, 6};
            int n = a.size();
            vector<int> dp(n, 1), prv(n, -1);          // dp[i] = LIS ending at i
            for (int i = 0; i < n; i++)
                for (int j = 0; j < i; j++)
                    if (a[j] < a[i] && dp[j] + 1 > dp[i]) { dp[i] = dp[j] + 1; prv[i] = j; }
            int end = max_element(dp.begin(), dp.end()) - dp.begin();
            vector<int> seq;
            for (int i = end; i != -1; i = prv[i]) seq.push_back(a[i]);
            reverse(seq.begin(), seq.end());
            cout << dp[end] << ":";
            for (int x : seq) cout << ' ' << x;
            cout << '\n';
        }
      `,
      output: R`4: 3 4 5 9` },
    { title: 'O(n log n) LIS for n = 2·10^5',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n;
            cin >> n;
            vector<long long> tails;
            for (int i = 0; i < n; i++) {
                long long x;
                cin >> x;
                auto it = lower_bound(tails.begin(), tails.end(), x);
                if (it == tails.end()) tails.push_back(x); else *it = x;
            }
            cout << tails.size() << '\n';
        }
      `,
      input: R`
        8
        7 3 5 3 6 2 9 8
      `,
      output: R`4` }
  ],
  mistakes: ["Thinking `tails` itself is an LIS — it is not (only its length is meaningful); reconstruct with parent indices.", "`lower_bound` vs `upper_bound`: strictly increasing → lower_bound; non-decreasing → upper_bound.", "Using the O(n²) DP for n = 2·10^5 → TLE.", "2D variants (envelopes): sort by width ascending and height **descending** for equal widths, then LIS on heights."],
  alternatives: ["O(n²) DP (simple, gives reconstruction).", "[[fenwick]] / [[segment-tree]] over compressed values: dp[i] = 1 + max over smaller values (also handles weighted LIS)."],
  applications: ["Box stacking/envelopes, scheduling chains, minimum deletions to make a sequence sorted (n − LIS), number of decreasing chains."],
  practice: [
    { title: 'Minimum deletions to make the array strictly increasing', level: 'Easy',
      task: "Print n − LIS.",
      input: R`
        6
        5 1 2 6 3 4
      `, output: R`2`,
      explain: 'LIS = 1 2 3 4 (length 4) → delete 2 elements.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<int> t;
            for (int i = 0; i < n; i++) {
                int x; cin >> x;
                auto it = lower_bound(t.begin(), t.end(), x);
                if (it == t.end()) t.push_back(x); else *it = x;
            }
            cout << n - (int)t.size() << '\n';
        }
      ` }
  ],
  related: ['lower-bound', 'upper-bound', 'dp-intro', 'subsequence-dp', 'fenwick']
});

CP.topic({
  id: 'grid-dp',
  title: 'Grid DP',
  cat: 'dp', kind: 'custom',
  aliases: ['grid dp', 'grid paths', 'number of paths in grid', 'unique paths', 'minimum path sum', 'matrix dp', '2d dp', 'paths with obstacles', 'maximal square'],
  tags: ['dp[i][j]', 'right down moves', 'obstacles', 'min path sum', 'largest square', 'count paths mod'],
  summary: 'States are cells: `dp[i][j]` from `dp[i−1][j]` and `dp[i][j−1]` when moves go right/down. Counting paths, min/max path sums, largest square.',
  definition: ["In **grid DP** each cell (i, j) is a state. When moves only go right or down, cells can be processed row by row, left to right, because each cell depends on its top and left neighbours."],
  purpose: ["Number of paths with obstacles, minimum cost path, maximum collected coins, largest square of 1s, edit-distance-like 2D tables."],
  intuition: ["To arrive at a cell you must come from above or from the left, so the number of ways to arrive is the sum of the ways to reach those two cells."],
  syntax: R`
    vector<vector<long long>> dp(n, vector<long long>(m, 0));
    dp[0][0] = (g[0][0] != '#');
    for (int i = 0; i < n; i++)
        for (int j = 0; j < m; j++) {
            if (g[i][j] == '#') { dp[i][j] = 0; continue; }
            if (i > 0) dp[i][j] += dp[i - 1][j];
            if (j > 0) dp[i][j] += dp[i][j - 1];
            dp[i][j] %= MOD;
        }
  `,
  functionsNote: ["Custom DP. For movement in all 4 directions the graph has cycles → use [[bfs]] / [[dijkstra]] instead."],
  functions: [
    { name: 'minPathSum()', kind: 'customfn', sig: R`long long minPathSum(const vector<vector<int>>& a);`,
      does: 'Minimum sum path from top-left to bottom-right moving right/down.', params: 'Grid of costs.', returns: 'Min sum.', time: 'O(n · m)',
      ex: R`
        vector<vector<int>> a = {{1, 3, 1}, {1, 5, 1}, {4, 2, 1}};
        int n = 3, m = 3;
        vector<vector<long long>> dp(n, vector<long long>(m));
        for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) {
            if (i == 0 && j == 0) dp[i][j] = a[0][0];
            else dp[i][j] = a[i][j] + min(i ? dp[i - 1][j] : LLONG_MAX, j ? dp[i][j - 1] : LLONG_MAX);
        }
        cout << dp[n - 1][m - 1] << '\n';
      `, out: R`7` }
  ],
  examples: [
    { title: 'Grid paths with traps (mod 1e9+7)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            const long long MOD = 1000000007;
            int n;
            cin >> n;
            vector<string> g(n);
            for (auto &r : g) cin >> r;
            vector<vector<long long>> dp(n, vector<long long>(n, 0));
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++) {
                    if (g[i][j] == '*') continue;            // trap: 0 ways
                    if (i == 0 && j == 0) { dp[i][j] = 1; continue; }
                    if (i > 0) dp[i][j] += dp[i - 1][j];
                    if (j > 0) dp[i][j] += dp[i][j - 1];
                    dp[i][j] %= MOD;
                }
            cout << dp[n - 1][n - 1] << '\n';
        }
      `,
      input: R`
        4
        ....
        .*..
        ...*
        *...
      `,
      output: R`3` },
    { title: 'Largest square of 1s',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<string> g = {"10100", "10111", "11111", "10010"};
            int n = g.size(), m = g[0].size(), best = 0;
            vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));     // 1-indexed with border of zeros
            for (int i = 1; i <= n; i++)
                for (int j = 1; j <= m; j++)
                    if (g[i - 1][j - 1] == '1') {
                        dp[i][j] = 1 + min({dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]});
                        best = max(best, dp[i][j]);
                    }
            cout << best * best << '\n';
        }
      `,
      output: R`4` }
  ],
  mistakes: ["Start cell being an obstacle (answer 0) not handled.", "Index −1 accesses for the first row/column — guard with `if (i > 0)` or add a padding row/column.", "Applying this DP when moves can go up/left (cycles) — use BFS/Dijkstra.", "Forgetting modulo on additions."],
  alternatives: ["Combinatorics C(n+m−2, n−1) when there are no obstacles ([[modular-arithmetic]]).", "[[bfs]] / [[dijkstra]] for arbitrary moves."],
  applications: ["Unique paths, minimum path sum, collecting maximum coins, maximal square/rectangle, DP on two paths at once (cherry pickup, advanced)."],
  practice: [
    { title: 'Maximum coins path', level: 'Easy',
      task: "Move right/down from the top-left to the bottom-right collecting coins in cells; maximize total.",
      input: R`
        3 4
        0 3 1 1
        2 0 0 4
        1 5 3 1
      `, output: R`12`,
      explain: 'dp[i][j] = a[i][j] + max(top, left). Best path: 0 → 2 → 1 → 5 → 3 → 1 = 12.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n, m; cin >> n >> m;
            vector<vector<long long>> a(n, vector<long long>(m)), dp(n, vector<long long>(m, 0));
            for (auto &r : a) for (auto &x : r) cin >> x;
            for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) {
                long long best = 0;
                if (i > 0) best = max(best, dp[i - 1][j]);
                if (j > 0) best = max(best, dp[i][j - 1]);
                dp[i][j] = a[i][j] + best;
            }
            cout << dp[n - 1][m - 1] << '\n';
        }
      ` }
  ],
  related: ['dp-intro', 'tabulation', 'bfs', 'modular-arithmetic']
});

CP.topic({
  id: 'subsequence-dp',
  title: 'Subsequence DP (LCS, edit distance)',
  cat: 'dp', kind: 'custom',
  aliases: ['subsequence', 'subsequence dp', 'lcs', 'longest common subsequence', 'edit distance', 'levenshtein', 'is subsequence', 'count subsequences', 'string dp'],
  tags: ['dp[i][j]', 'two strings', 'prefixes', 'insert delete replace', 'distinct subsequences', 'longest palindromic subsequence'],
  summary: 'DP over prefixes of two sequences: `dp[i][j]` for the first i chars of s and j of t. LCS, edit distance, counting subsequences — O(n·m).',
  definition: ["A **subsequence** is obtained by deleting zero or more elements without reordering. Many problems on two sequences use the state **dp[i][j] = answer for prefixes s[0..i) and t[0..j)**, with transitions depending on whether `s[i−1] == t[j−1]`."],
  purpose: ["Longest common subsequence, edit distance (insert/delete/replace), number of times t appears as a subsequence of s, longest palindromic subsequence (LCS of s and reverse(s)), checking if t is a subsequence (greedy two pointers)."],
  intuition: ["Look at the last characters of both prefixes. If they match, they can be paired and you reduce both strings; if not, one of them must be dropped — try both options and keep the best."],
  syntax: R`
    // LCS
    vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            dp[i][j] = (s[i-1] == t[j-1]) ? dp[i-1][j-1] + 1 : max(dp[i-1][j], dp[i][j-1]);
    // Edit distance
    dp[i][0] = i; dp[0][j] = j;
    dp[i][j] = min({dp[i-1][j] + 1, dp[i][j-1] + 1, dp[i-1][j-1] + (s[i-1] != t[j-1])});
  `,
  functionsNote: ["Custom DPs. `min({a, b, c})` from [[min-max]]; greedy subsequence check uses [[two-pointers]]."],
  functions: [
    { name: 'isSubsequence(t, s)', kind: 'customfn', sig: R`bool isSubsequence(const string& t, const string& s);`,
      does: 'Greedy check whether t is a subsequence of s.', params: 'Two strings.', returns: 'bool', time: 'O(|s|)',
      ex: R`
        auto isSub = [](const string &t, const string &s) { size_t j = 0; for (char c : s) if (j < t.size() && c == t[j]) j++; return j == t.size(); };
        cout << isSub("ace", "abcde") << isSub("aec", "abcde") << '\n';
      `, out: R`10` }
  ],
  examples: [
    { title: 'LCS length and one LCS string',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            string s, t;
            cin >> s >> t;
            int n = s.size(), m = t.size();
            vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
            for (int i = 1; i <= n; i++)
                for (int j = 1; j <= m; j++)
                    dp[i][j] = (s[i - 1] == t[j - 1]) ? dp[i - 1][j - 1] + 1 : max(dp[i - 1][j], dp[i][j - 1]);
            string lcs;
            for (int i = n, j = m; i > 0 && j > 0; ) {           // walk back
                if (s[i - 1] == t[j - 1]) { lcs += s[i - 1]; i--; j--; }
                else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
                else j--;
            }
            reverse(lcs.begin(), lcs.end());
            cout << dp[n][m] << ' ' << lcs << '\n';
        }
      `,
      input: R`
        ABCBDAB
        BDCABA
      `,
      output: R`4 BCBA` },
    { title: 'Edit distance (Levenshtein)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            string s = "LOVE", t = "MOVIE";
            int n = s.size(), m = t.size();
            vector<vector<int>> dp(n + 1, vector<int>(m + 1));
            for (int i = 0; i <= n; i++) dp[i][0] = i;           // delete everything
            for (int j = 0; j <= m; j++) dp[0][j] = j;           // insert everything
            for (int i = 1; i <= n; i++)
                for (int j = 1; j <= m; j++)
                    dp[i][j] = min({dp[i - 1][j] + 1,                            // delete s[i-1]
                                    dp[i][j - 1] + 1,                            // insert t[j-1]
                                    dp[i - 1][j - 1] + (s[i - 1] != t[j - 1])}); // replace / match
            cout << dp[n][m] << '\n';
        }
      `,
      output: R`2` }
  ],
  mistakes: ["Confusing subsequence (gaps allowed) with substring (contiguous: different DP, `dp[i][j] = dp[i−1][j−1] + 1` else 0).", "Off-by-one between dp indices (prefix lengths) and string indices (i − 1).", "O(n·m) memory for n = m = 10^5 → impossible; LCS for huge strings needs special structure.", "Counting subsequences without modulo/long long."],
  alternatives: ["Rolling arrays to reduce memory to O(m) when only the length is needed ([[tabulation]]).", "[[lis]] reduction when one sequence is a permutation (LCS of two permutations = LIS after relabelling, O(n log n))."],
  applications: ["Diff tools, DNA alignment, minimum edits, longest palindromic subsequence, counting occurrences of a pattern as a subsequence."],
  practice: [
    { title: 'Count subsequences equal to t', level: 'Medium',
      task: "Count how many times t appears as a subsequence of s (mod 10^9+7).",
      input: R`
        rabbbit
        rabbit
      `, output: R`3`,
      explain: 'dp[j] = ways to form t[0..j). For each char of s, update j from high to low: if s[i] == t[j−1], dp[j] += dp[j−1].',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            const long long MOD = 1000000007;
            string s, t; cin >> s >> t;
            int m = t.size();
            vector<long long> dp(m + 1, 0);
            dp[0] = 1;
            for (char c : s)
                for (int j = m; j >= 1; j--)
                    if (c == t[j - 1]) dp[j] = (dp[j] + dp[j - 1]) % MOD;
            cout << dp[m] << '\n';
        }
      ` }
  ],
  related: ['dp-intro', 'lis', 'string', 'two-pointers', 'tabulation']
});
