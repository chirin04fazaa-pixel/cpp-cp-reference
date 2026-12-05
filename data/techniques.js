/* =====================  E. COMPETITIVE PROGRAMMING TECHNIQUES  ===================== */

CP.topic({
  id: 'mex',
  title: 'MEX (minimum excluded value)',
  cat: 'techniques', kind: 'technique',
  aliases: ['mex', 'minimum excluded', 'smallest missing non-negative', 'smallest missing number', 'first missing positive', 'smallest non present value'],
  tags: ['missing', 'absent', 'smallest not in array', 'set of missing values', 'game theory grundy'],
  summary: 'The smallest non-negative integer **not** present in a set. Compute it in O(n) with a boolean array, or maintain it dynamically with a set of missing values.',
  definition: ["MEX(S) = the smallest non-negative integer that does not belong to S. Examples: MEX{0, 1, 3} = 2, MEX{1, 2} = 0, MEX{} = 0, MEX{0, 1, 2} = 3.", "Key fact: the MEX of n numbers is always ≤ n (n numbers cannot cover all of 0..n), so values > n can be ignored."],
  purpose: ["Very frequent on Codeforces (array constructions, game theory Grundy numbers, operations \"replace by MEX\"). Knowing MEX ≤ n gives O(n) solutions."],
  intuition: ["Check 0, 1, 2, … in order and stop at the first one you don't have. A presence array of size n + 1 answers each check in O(1)."],
  syntax: R`
    // static MEX of a[0..n-1] in O(n)
    vector<bool> present(n + 1, false);
    for (int x : a) if (0 <= x && x <= n) present[x] = true;
    int mex = 0;
    while (present[mex]) mex++;
  `,
  functionsNote: ["No STL `mex` function exists — it is a **custom** computation. Useful STL tools: `vector<bool>`, [[set-multiset]] (set of missing values → `*missing.begin()`), [[map-multimap]] for counts."],
  functions: [
    { name: 'mex(a) — static', kind: 'customfn', sig: R`int mex(const vector<int>& a);`,
      does: 'MEX using a presence array of size n + 1.', params: 'Array of non-negative ints (negatives ignored).', returns: 'MEX.', time: 'O(n)',
      ex: R`
        auto mex = [](const vector<int> &a) {
            int n = a.size();
            vector<bool> pr(n + 1, false);
            for (int x : a) if (x >= 0 && x <= n) pr[x] = true;
            int m = 0; while (pr[m]) m++;
            return m;
        };
        cout << mex({0, 1, 3}) << mex({1, 2}) << mex({}) << mex({2, 0, 1}) << '\n';
      `, out: R`2003` },
    { name: 'set of missing values — dynamic MEX', kind: 'customfn', sig: R`set<int> missing;   // all values 0..LIMIT with count 0`,
      does: 'Supports add/remove with point updates: keep `cnt[x]` and a set of values with count 0; MEX = `*missing.begin()`.', params: 'LIMIT = max possible MEX (number of elements).', returns: '—', time: 'O(log n) per update, O(1) query',
      ex: R`
        int LIM = 5;
        vector<int> cnt(LIM + 1, 0);
        set<int> missing;
        for (int v = 0; v <= LIM; v++) missing.insert(v);
        auto add = [&](int x) { if (x <= LIM && cnt[x]++ == 0) missing.erase(x); };
        auto rem = [&](int x) { if (x <= LIM && --cnt[x] == 0) missing.insert(x); };
        add(0); add(1); add(3);
        cout << *missing.begin() << ' ';
        add(2); cout << *missing.begin() << ' ';
        rem(1); cout << *missing.begin() << '\n';
      `, out: R`2 4 1` }
  ],
  examples: [
    { title: 'MEX of every prefix',
      note: 'The prefix MEX never decreases, so a pointer that only moves forward gives O(n) total.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n;
            cin >> n;
            vector<int> a(n);
            for (auto &x : a) cin >> x;
            vector<bool> seen(n + 2, false);
            int mex = 0;
            for (int i = 0; i < n; i++) {
                if (a[i] <= n) seen[a[i]] = true;
                while (seen[mex]) mex++;              // amortized O(1)
                cout << mex << " \n"[i == n - 1];
            }
        }
      `,
      input: R`
        6
        1 0 2 5 3 4
      `,
      output: R`0 2 3 3 4 6` }
  ],
  mistakes: ["Allocating the presence array with the max value (10^9) instead of n + 1 — values > n never matter.", "Forgetting that MEX of a set containing all 0..n−1 is n (array size must be n + 1 or n + 2).", "Confusing MEX (smallest non-negative missing) with \"smallest missing positive\" (starts at 1).", "Recomputing MEX from scratch after each update (O(n²)) — use the set of missing values."],
  alternatives: ["Sort + scan: O(n log n).", "Segment tree over counts with \"first zero\" descent (dynamic, range queries).", "Grundy numbers in game theory use MEX of reachable states."],
  applications: ["Constructive problems (\"make MEX equal k\"), Sprague–Grundy game theory, operations replacing elements by MEX, subarray MEX queries."],
  practice: [
    { title: 'Minimum operations to reach MEX = k', level: 'Medium',
      task: "One operation changes any element to any value. Minimum operations so that MEX of the array becomes exactly k?",
      input: R`
        5 3
        0 3 3 1 4
      `, output: R`2`,
      hint: 'Values 0..k−1 must be present, value k must be absent.',
      explain: 'Let `missing` = number of values in 0..k−1 that are absent and `cntK` = occurrences of k. Every copy of k must be changed, and each changed element can fill one missing value; extra missing values need their own operation (other elements are free to change). Answer = max(missing, cntK). Here k = 3: value 2 is missing (1) and 3 appears twice (2) → 2 operations (change one 3 into 2, the other into anything ≥ 4).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n, k; cin >> n >> k;
            vector<int> cnt(n + k + 2, 0);
            for (int i = 0; i < n; i++) { int x; cin >> x; if (x < (int)cnt.size()) cnt[x]++; }
            int missing = 0;
            for (int v = 0; v < k; v++) if (cnt[v] == 0) missing++;
            cout << max(missing, cnt[k]) << '\n';
        }
      ` }
  ],
  related: ['frequency-counting', 'set-multiset', 'vector']
});

CP.topic({
  id: 'frequency-counting',
  title: 'Frequency counting',
  cat: 'techniques', kind: 'technique',
  aliases: ['frequency', 'frequency array', 'count occurrences', 'counting', 'histogram', 'occurrences', 'how many times each', 'most frequent', 'mode', 'count array', 'bucket'],
  tags: ['cnt[x]++', 'counting sort', 'letters count', 'map count', 'unordered_map count', 'duplicates', 'majority element'],
  summary: 'Count how many times each value occurs: array `cnt[x]++` for small values, `map`/`unordered_map` for large ones, sort + bounds for offline queries.',
  definition: ["**Frequency counting** stores, for every value, its number of occurrences. The storage depends on the value range:", "- small integers (≤ ~10^7) → array/vector `cnt[x]`;", "- letters → `int cnt[26]`, index `c - 'a'`;", "- large or negative values, strings → `map` / `unordered_map`;", "- static data with many queries → sort and use `upper_bound − lower_bound`."],
  purpose: ["Anagrams, most frequent element, duplicates detection, pairs with equal values (C(f, 2) pairs per value), counting sort, checking if a multiset can be rearranged."],
  intuition: ["One tally sheet: a box per value, add a tick each time you see it. Then any question about \"how many x\" is a box lookup."],
  syntax: R`
    vector<int> cnt(MAXV + 1, 0);   for (int x : a) cnt[x]++;
    int letters[26] = {};           for (char c : s) letters[c - 'a']++;
    map<long long, int> mp;         for (auto x : a) mp[x]++;
    unordered_map<long long, int> um;  um.reserve(n);  for (auto x : a) um[x]++;
    // offline queries on sorted data:
    int c = upper_bound(b.begin(), b.end(), x) - lower_bound(b.begin(), b.end(), x);
  `,
  functionsNote: ["Combines STL pieces: arrays/[[vector]], [[map-multimap]], [[unordered-map]], [[count]], [[lower-bound]] / [[upper-bound]]."],
  functions: [
    { name: 'cnt[x]++ (array)', kind: 'customfn', sig: R`vector<int> cnt(MAXV + 1);  cnt[x]++;`,
      does: 'O(1) counting when values are small non-negative integers.', params: 'MAXV = maximum value.', returns: '—', time: 'O(n + MAXV)',
      ex: R`
        vector<int> a = {3, 1, 3, 2, 3};
        vector<int> cnt(4, 0);
        for (int x : a) cnt[x]++;
        cout << cnt[1] << cnt[2] << cnt[3] << '\n';
      `, out: R`113` },
    { name: 'map / unordered_map counting', kind: 'method', sig: R`mp[x]++;`,
      does: 'Counting for arbitrary keys; `map` keeps keys sorted.', params: 'Key.', returns: '—', time: 'O(log n) / average O(1) per operation',
      ex: R`
        map<string, int> mp;
        for (string w : {"b", "a", "b"}) mp[w]++;
        for (auto &[w, c] : mp) cout << w << c << ' ';
        cout << '\n';
      `, out: R`a1 b2` },
    { name: 'std::count', kind: 'algorithm', header: '<algorithm>', sig: R`count(first, last, value)`,
      does: 'Single value count in O(n) — fine once, too slow for many queries.', params: 'Range, value.', returns: 'Count.', time: 'O(n)',
      ex: R`
        string s = "mississippi";
        cout << count(s.begin(), s.end(), 's') << '\n';
      `, out: R`4` }
  ],
  examples: [
    { title: 'Count occurrences: pairs of equal elements and the most frequent value',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n;
            cin >> n;
            map<long long, long long> cnt;
            for (int i = 0; i < n; i++) { long long x; cin >> x; cnt[x]++; }

            long long pairs = 0;
            long long bestVal = 0, bestCnt = 0;
            for (auto &[v, f] : cnt) {
                pairs += f * (f - 1) / 2;                 // choose 2 among f equal values
                if (f > bestCnt) { bestCnt = f; bestVal = v; }
            }
            cout << "equal pairs: " << pairs << '\n';
            cout << "most frequent: " << bestVal << " (" << bestCnt << " times)\n";
        }
      `,
      input: R`
        8
        5 1000000000 5 7 5 7 1000000000 5
      `,
      output: R`
        equal pairs: 8
        most frequent: 5 (4 times)
      ` },
    { title: 'Counting sort for small values',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> a = {4, 1, 3, 4, 0, 1, 4};
            int MAXV = 4;
            vector<int> cnt(MAXV + 1, 0);
            for (int x : a) cnt[x]++;
            vector<int> sorted;
            for (int v = 0; v <= MAXV; v++) for (int k = 0; k < cnt[v]; k++) sorted.push_back(v);
            for (int x : sorted) cout << x << ' ';
            cout << '\n';
        }
      `,
      output: R`0 1 1 3 4 4 4` }
  ],
  mistakes: ["Array index out of range for negative values or values > MAXV — shift (`x + OFFSET`) or use a map.", "Using `int` for pair counts `f * (f − 1) / 2` → overflow (use long long).", "Clearing a 10^6 array per test case with many test cases → TLE; reset only touched entries.", "`unordered_map` hacked by anti-hash tests on Codeforces.", "Checking `if (cnt[x])` on a map inserts x."],
  alternatives: ["Sort and scan runs of equal values (O(n log n), no extra structure).", "[[coordinate-compression]] then arrays.", "Boyer–Moore majority vote (O(1) memory) for a majority element."],
  applications: ["Anagram tests, \"count occurrences\", duplicates, majority element, pairs with equal value, [[sliding-window]] with counts, [[mex]]."],
  practice: [
    { title: 'Can be rearranged into a palindrome?', level: 'Easy',
      task: "Print YES if the letters of a lowercase string can be rearranged into a palindrome.",
      input: R`aabbc`, output: R`YES`,
      explain: 'At most one letter may have an odd count.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            string s; cin >> s;
            int cnt[26] = {};
            for (char c : s) cnt[c - 'a']++;
            int odd = 0;
            for (int i = 0; i < 26; i++) odd += cnt[i] % 2;
            cout << (odd <= 1 ? "YES" : "NO") << '\n';
        }
      ` },
    { title: 'Pairs with difference k', level: 'Medium',
      task: "Count pairs (i, j), i ≠ j unordered, with a_j − a_i = k (k > 0).",
      input: R`
        5 2
        1 3 5 3 7
      `, output: R`5`,
      explain: 'For each value v, add cnt[v] · cnt[v + k]. (1,3)×2, (3,5)×2, (5,7)×1 = 5.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; long long k; cin >> n >> k;
            map<long long, long long> cnt;
            for (int i = 0; i < n; i++) { long long x; cin >> x; cnt[x]++; }
            long long ans = 0;
            for (auto &[v, c] : cnt) { auto it = cnt.find(v + k); if (it != cnt.end()) ans += c * it->second; }
            cout << ans << '\n';
        }
      ` }
  ],
  related: ['map-multimap', 'unordered-map', 'count', 'lower-bound', 'upper-bound', 'mex']
});

CP.topic({
  id: 'prefix-sums',
  title: 'Prefix sums',
  cat: 'techniques', kind: 'technique',
  aliases: ['prefix sum', 'prefix sums', 'cumulative sum', 'running sum', 'range sum query', 'sum of range', 'sum of subarray', 'sum l to r', '2d prefix sum', 'partial sums'],
  tags: ['P[r] - P[l-1]', 'static range query', 'subarray sum', 'submatrix sum', 'prefix xor', 'prefix count'],
  summary: 'Precompute `P[i] = a[1] + … + a[i]` in O(n); then any range sum is `P[r] − P[l−1]` in O(1). Works in 2D and for xor/counts.',
  definition: ["The **prefix sum array** P of a has P[0] = 0 and P[i] = P[i−1] + a[i]. Then the sum of a[l..r] (1-indexed) is **P[r] − P[l−1]**.", "2D version: `S[i][j] = a[i][j] + S[i−1][j] + S[i][j−1] − S[i−1][j−1]`; rectangle sum by inclusion–exclusion."],
  purpose: ["Answer many range-sum queries on a **static** array in O(1) each (instead of O(n)). Also: counting subarrays with a given sum (with a map), prefix counts of a property, prefix xor."],
  intuition: ["Distance markers on a highway: the distance between km 120 and km 45 is 120 − 45. P[i] is the \"kilometre marker\" after i elements."],
  syntax: R`
    vector<long long> P(n + 1, 0);
    for (int i = 1; i <= n; i++) P[i] = P[i - 1] + a[i];      // a is 1-indexed
    long long sum = P[r] - P[l - 1];                          // sum a[l..r]

    // 2D
    S[i][j] = a[i][j] + S[i-1][j] + S[i][j-1] - S[i-1][j-1];
    rect = S[x2][y2] - S[x1-1][y2] - S[x2][y1-1] + S[x1-1][y1-1];
  `,
  functionsNote: ["STL helper: [[accumulate]]'s sibling `partial_sum` (in `<numeric>`) builds a prefix array in one call."],
  functions: [
    { name: 'partial_sum', kind: 'algorithm', header: '<numeric>', sig: R`OutputIt partial_sum(InputIt first, InputIt last, OutputIt d_first);`,
      does: 'Writes running totals.', params: 'Range, destination.', returns: 'End of destination.', time: 'O(n)',
      ex: R`
        vector<long long> a = {2, 4, 1, 3}, P(5, 0);
        partial_sum(a.begin(), a.end(), P.begin() + 1);   // P = 0 2 6 7 10
        cout << P[3] - P[1] << '\n';                      // a[1..2] (0-indexed) = 4 + 1
      `, out: R`5` },
    { name: 'rangeSum(l, r)', kind: 'customfn', sig: R`long long rangeSum(int l, int r) { return P[r] - P[l - 1]; }`,
      does: 'O(1) range sum after O(n) precomputation.', params: '1 ≤ l ≤ r ≤ n.', returns: 'Sum.', time: 'O(1)',
      ex: R`
        vector<int> a = {0, 5, -2, 7, 1};       // 1-indexed
        vector<long long> P(5, 0);
        for (int i = 1; i <= 4; i++) P[i] = P[i - 1] + a[i];
        auto rangeSum = [&](int l, int r) { return P[r] - P[l - 1]; };
        cout << rangeSum(2, 4) << ' ' << rangeSum(1, 1) << '\n';
      `, out: R`6 5` }
  ],
  examples: [
    { title: 'Range sum queries in O(1)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            ios::sync_with_stdio(false);
            cin.tie(nullptr);
            int n, q;
            cin >> n >> q;
            vector<long long> P(n + 1, 0);
            for (int i = 1; i <= n; i++) { long long x; cin >> x; P[i] = P[i - 1] + x; }
            while (q--) {
                int l, r;
                cin >> l >> r;
                cout << P[r] - P[l - 1] << '\n';
            }
        }
      `,
      input: R`
        5 3
        3 -1 4 1 5
        1 5
        2 3
        4 4
      `,
      output: R`
        12
        3
        1
      ` },
    { title: '2D prefix sums: sum of a sub-rectangle',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n = 3, m = 4;
            int a[4][5] = {};
            int vals[3][4] = {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}};
            for (int i = 1; i <= n; i++) for (int j = 1; j <= m; j++) a[i][j] = vals[i - 1][j - 1];
            long long S[4][5] = {};
            for (int i = 1; i <= n; i++)
                for (int j = 1; j <= m; j++)
                    S[i][j] = a[i][j] + S[i - 1][j] + S[i][j - 1] - S[i - 1][j - 1];
            auto rect = [&](int x1, int y1, int x2, int y2) {
                return S[x2][y2] - S[x1 - 1][y2] - S[x2][y1 - 1] + S[x1 - 1][y1 - 1];
            };
            cout << rect(2, 2, 3, 3) << ' ' << rect(1, 1, 3, 4) << '\n';   // 6+7+10+11, total
        }
      `,
      output: R`34 78` }
  ],
  mistakes: ["Off-by-one: mixing 0- and 1-indexing. Using a 1-indexed P with P[0] = 0 avoids special cases.", "Using `int` for P when sums exceed 2·10^9.", "Using prefix sums when the array is **updated** between queries — each update costs O(n); use a [[fenwick]] tree.", "In 2D, forgetting the `+ S[x1−1][y1−1]` term."],
  alternatives: ["[[fenwick]] / [[segment-tree]] for updates + queries in O(log n).", "[[difference-array]] (the inverse operation) for range updates.", "Sparse table for static range min/max (prefix sums only work for invertible operations like +, xor)."],
  applications: ["Range sum queries, number of subarrays with sum k (prefix + [[map-multimap]]), counting elements with a property in ranges, prefix xor for xor queries, 2D submatrix sums, [[sliding-window]] sums."],
  practice: [
    { title: 'Equilibrium index', level: 'Easy',
      task: "Find the smallest index i (1-based) such that sum of elements before i equals sum after i; print -1 if none.",
      input: R`
        7
        -7 1 5 2 -4 3 0
      `, output: R`4`,
      explain: 'left = P[i−1], right = total − P[i].',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<long long> P(n + 1, 0);
            for (int i = 1; i <= n; i++) { long long x; cin >> x; P[i] = P[i - 1] + x; }
            int ans = -1;
            for (int i = 1; i <= n; i++) if (P[i - 1] == P[n] - P[i]) { ans = i; break; }
            cout << ans << '\n';
        }
      ` },
    { title: 'Subarrays with sum divisible by k', level: 'Medium',
      task: "Count subarrays whose sum is divisible by k.",
      input: R`
        6 5
        4 5 0 -2 -3 1
      `, output: R`7`,
      explain: 'Sum(l..r) divisible ⇔ P[r] ≡ P[l−1] (mod k). Count remainders (normalized to [0, k)) and add C(c, 2).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n, k; cin >> n >> k;
            vector<long long> cnt(k, 0);
            cnt[0] = 1;
            long long pre = 0, ans = 0;
            for (int i = 0; i < n; i++) {
                long long x; cin >> x;
                pre = ((pre + x) % k + k) % k;
                ans += cnt[pre];
                cnt[pre]++;
            }
            cout << ans << '\n';
        }
      ` }
  ],
  related: ['difference-array', 'accumulate', 'fenwick', 'sliding-window', 'map-multimap', 'kadane']
});

CP.topic({
  id: 'difference-array',
  title: 'Difference arrays',
  cat: 'techniques', kind: 'technique',
  aliases: ['difference array', 'range update', 'range add', 'add to range', 'imos', 'sweep line', 'offline range updates', 'interval coverage'],
  tags: ['d[l] += x', 'd[r+1] -= x', 'prefix sum of differences', 'how many intervals cover', '2d difference'],
  summary: 'Apply many "add x to a[l..r]" updates in O(1) each: `d[l] += x; d[r+1] -= x;`, then one prefix-sum pass rebuilds the array.',
  definition: ["The **difference array** d of a is d[i] = a[i] − a[i−1]. Adding x to every element of a[l..r] changes only two entries of d: `d[l] += x` and `d[r+1] −= x`. Taking prefix sums of d recovers a."],
  purpose: ["Many range-add updates followed by queries at the end (offline): coverage counts of intervals, \"how many segments cover point i\", scheduling loads, painting ranges."],
  intuition: ["Put a \"+x starts here\" sign at l and a \"−x stops here\" sign after r. Walking left to right and summing signs tells you the current total effect at every position."],
  syntax: R`
    vector<long long> d(n + 2, 0);
    // update: add x to a[l..r]  (1-indexed)
    d[l] += x;
    d[r + 1] -= x;
    // rebuild
    for (int i = 1; i <= n; i++) { d[i] += d[i - 1]; a[i] += d[i]; }
  `,
  functionsNote: ["Custom technique. STL helpers: `adjacent_difference` builds d from a, `partial_sum` rebuilds a from d (see [[accumulate]])."],
  functions: [
    { name: 'rangeAdd(l, r, x)', kind: 'customfn', sig: R`void rangeAdd(int l, int r, long long x) { d[l] += x; d[r + 1] -= x; }`,
      does: 'Registers a range addition in O(1).', params: '1 ≤ l ≤ r ≤ n; d sized n + 2.', returns: 'void', time: 'O(1) per update, O(n) final rebuild',
      ex: R`
        int n = 5;
        vector<long long> d(n + 2, 0);
        auto rangeAdd = [&](int l, int r, long long x) { d[l] += x; d[r + 1] -= x; };
        rangeAdd(1, 3, 2); rangeAdd(2, 5, 1);
        long long cur = 0;
        for (int i = 1; i <= n; i++) { cur += d[i]; cout << cur << ' '; }
        cout << '\n';
      `, out: R`2 3 3 1 1` },
    { name: 'adjacent_difference', kind: 'algorithm', header: '<numeric>', sig: R`OutputIt adjacent_difference(InputIt first, InputIt last, OutputIt d_first);`,
      does: 'd[0] = a[0], d[i] = a[i] − a[i−1].', params: 'Range, destination.', returns: 'End of destination.', time: 'O(n)',
      ex: R`
        vector<int> a = {3, 5, 5, 9}, d(4);
        adjacent_difference(a.begin(), a.end(), d.begin());
        for (int x : d) cout << x << ' ';
        cout << '\n';
      `, out: R`3 2 0 4` }
  ],
  examples: [
    { title: 'How many intervals cover each point',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n, m;
            cin >> n >> m;                     // points 1..n, m intervals
            vector<int> d(n + 2, 0);
            for (int i = 0; i < m; i++) {
                int l, r;
                cin >> l >> r;
                d[l]++;
                d[r + 1]--;
            }
            int cur = 0;
            for (int i = 1; i <= n; i++) {
                cur += d[i];
                cout << cur << " \n"[i == n];
            }
        }
      `,
      input: R`
        6 3
        1 3
        2 5
        5 6
      `,
      output: R`1 2 2 1 2 1` },
    { title: 'Large coordinates: sweep with a map',
      note: 'When coordinates go up to 10^9, store the +/- events in a `map` and sweep in key order.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<pair<long long, long long>> iv = {{1, 1000000000}, {500, 700}, {600, 2000}};
            map<long long, int> ev;
            for (auto [l, r] : iv) { ev[l]++; ev[r + 1]--; }
            int cur = 0, best = 0;
            long long where = 0;
            for (auto [x, delta] : ev) {
                cur += delta;
                if (cur > best) { best = cur; where = x; }
            }
            cout << "max overlap " << best << " starting at " << where << '\n';
        }
      `,
      output: R`max overlap 3 starting at 600` }
  ],
  mistakes: ["Sizing d as n + 1 and writing `d[r + 1]` with r = n → out of bounds. Use n + 2.", "Querying the array **between** updates — the rebuild is needed first (for online use a [[fenwick]] tree with range update).", "Forgetting long long when many large additions accumulate."],
  alternatives: ["[[fenwick]] tree (range update + point query online).", "[[segment-tree]] with lazy propagation (range update + range query).", "Sorting events (sweep line)."],
  applications: ["Interval coverage, maximum overlap (meeting rooms), applying many operations then printing the array, 2D difference arrays for rectangle additions."],
  practice: [
    { title: 'Apply operations', level: 'Easy',
      task: "Start with an array; apply m operations \"add x to [l, r]\" and print the final array.",
      input: R`
        5 2
        1 1 1 1 1
        2 4 3
        1 2 -1
      `, output: R`0 3 4 4 1`,
      explain: 'Difference array of the operations, then add prefix sums to the initial values.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n, m; cin >> n >> m;
            vector<long long> a(n + 1), d(n + 2, 0);
            for (int i = 1; i <= n; i++) cin >> a[i];
            while (m--) { int l, r; long long x; cin >> l >> r >> x; d[l] += x; d[r + 1] -= x; }
            long long cur = 0;
            for (int i = 1; i <= n; i++) { cur += d[i]; cout << a[i] + cur << " \n"[i == n]; }
        }
      ` }
  ],
  related: ['prefix-sums', 'fenwick', 'segment-tree', 'map-multimap']
});

CP.topic({
  id: 'two-pointers',
  title: 'Two pointers',
  cat: 'techniques', kind: 'technique',
  aliases: ['two pointers', 'two pointer', 'two-pointer technique', 'pair sum sorted', 'two sum sorted', 'meet in the middle pointers', 'left right pointers', 'merge two sorted arrays'],
  tags: ['l and r', 'sorted array', 'pairs with sum', 'opposite ends', 'same direction', 'O(n)', 'merge'],
  summary: 'Two indices moving monotonically over (usually sorted) data so that each moves at most n times → O(n) instead of O(n²).',
  definition: ["The **two pointers** technique keeps two indices that only move forward (or towards each other). Two common forms:", "- **Opposite ends** on a sorted array: l = 0, r = n−1; move l or r depending on the comparison (pair sums).", "- **Same direction** (a window [l, r]): r advances, l catches up when a condition breaks (see [[sliding-window]])."],
  purpose: ["Pairs with a given sum/difference, merging sorted sequences, counting pairs with sum ≤ k, removing duplicates in place, subarrays with a monotone property."],
  intuition: ["In a sorted array, if a[l] + a[r] is too big, a[r] is too big with **every** remaining l, so you can discard r forever. Each step discards one candidate → at most n steps."],
  syntax: R`
    sort(a.begin(), a.end());
    int l = 0, r = n - 1;
    while (l < r) {
        long long s = a[l] + a[r];
        if (s == target) { /* found */ break; }
        else if (s < target) l++;
        else r--;
    }
  `,
  functionsNote: ["Custom technique. Related STL: [[sort]], `std::merge` (merges two sorted ranges in O(n + m))."],
  functions: [
    { name: 'std::merge', kind: 'algorithm', header: '<algorithm>', sig: R`OutputIt merge(InputIt1 f1, InputIt1 l1, InputIt2 f2, InputIt2 l2, OutputIt out);`,
      does: 'Merges two sorted ranges into one sorted output — a two-pointer algorithm in the library.', params: 'Two sorted ranges, output.', returns: 'End of output.', time: 'O(n + m)',
      ex: R`
        vector<int> a = {1, 4, 9}, b = {2, 3, 10}, c;
        merge(a.begin(), a.end(), b.begin(), b.end(), back_inserter(c));
        for (int x : c) cout << x << ' ';
        cout << '\n';
      `, out: R`1 2 3 4 9 10` },
    { name: 'countPairsAtMost(k)', kind: 'customfn', sig: R`long long countPairsAtMost(const vector<long long>& sorted, long long k);`,
      does: 'Number of pairs i < j with a[i] + a[j] ≤ k in a sorted array.', params: 'Sorted array, k.', returns: 'Count.', time: 'O(n)',
      ex: R`
        vector<long long> a = {1, 2, 3, 4, 5};
        long long k = 6, cnt = 0;
        int l = 0, r = a.size() - 1;
        while (l < r) {
            if (a[l] + a[r] <= k) { cnt += r - l; l++; }   // all pairs (l, l+1..r) work
            else r--;
        }
        cout << cnt << '\n';
      `, out: R`6` }
  ],
  examples: [
    { title: 'Pair with a given sum in a sorted array',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> a = {8, 1, 11, 3, 6, 15};
            int target = 14;
            sort(a.begin(), a.end());                 // 1 3 6 8 11 15
            int l = 0, r = a.size() - 1;
            while (l < r) {
                int s = a[l] + a[r];
                if (s == target) { cout << a[l] << " + " << a[r] << '\n'; break; }
                if (s < target) l++; else r--;
            }
            if (l >= r) cout << "none\n";
        }
      `,
      output: R`3 + 11` },
    { title: 'Count pairs with difference exactly k (same direction)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> a = {1, 5, 3, 4, 2};
            int k = 2;
            sort(a.begin(), a.end());                 // 1 2 3 4 5 (distinct values)
            int j = 0, cnt = 0;
            for (int i = 0; i < (int)a.size(); i++) {
                while (j < (int)a.size() && a[j] - a[i] < k) j++;
                if (j < (int)a.size() && a[j] - a[i] == k) cnt++;
            }
            cout << cnt << '\n';                       // (1,3) (2,4) (3,5)
        }
      `,
      output: R`3` }
  ],
  mistakes: ["Applying opposite-end pointers on an **unsorted** array.", "Forgetting duplicates when counting (e.g. equal values on both sides) — handle blocks of equal elements.", "Moving the wrong pointer, or both, and skipping valid pairs.", "Using it when the property is not monotone — then two pointers is incorrect; consider [[binary-search-algo]] or hashing."],
  alternatives: ["Binary search per element (O(n log n)) ([[lower-bound]]).", "Hash set lookups (O(n) average) ([[unordered-set]]).", "Brute force O(n²) for n ≤ 5000."],
  applications: ["2-sum/3-sum (3-sum: fix one element, two pointers on the rest → O(n²)), merging, closest pair sum, container with most water, [[sliding-window]] problems."],
  practice: [
    { title: '3-sum zero count', level: 'Medium',
      task: "Count triples i < j < k with a_i + a_j + a_k = 0 (values distinct).",
      input: R`
        6
        -4 -1 0 1 2 3
      `, output: R`2`,
      explain: 'Sort; for each i, run two pointers on (i+1 .. n−1) looking for a pair with sum −a_i. O(n²) total. The triples are (−4, 1, 3) and (−1, 0, 1).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<long long> a(n);
            for (auto &x : a) cin >> x;
            sort(a.begin(), a.end());
            long long cnt = 0;
            for (int i = 0; i < n; i++) {
                int l = i + 1, r = n - 1;
                while (l < r) {
                    long long s = a[i] + a[l] + a[r];
                    if (s == 0) { cnt++; l++; r--; }
                    else if (s < 0) l++;
                    else r--;
                }
            }
            cout << cnt << '\n';
        }
      ` }
  ],
  related: ['sliding-window', 'sort', 'binary-search-algo', 'lower-bound']
});

CP.topic({
  id: 'sliding-window',
  title: 'Sliding window',
  cat: 'techniques', kind: 'technique',
  aliases: ['sliding window', 'window', 'fixed window', 'variable window', 'longest subarray', 'shortest subarray', 'subarray with at most k', 'window maximum', 'k consecutive'],
  tags: ['l r window', 'at most k distinct', 'sum at most', 'monotonic deque', 'longest substring without repeating', 'O(n)'],
  summary: 'Maintain a contiguous window [l, r] while r scans the array; shrink from the left when the window becomes invalid. O(n) for monotone conditions.',
  definition: ["A **sliding window** is a contiguous segment [l, r] whose summary (sum, counts, max…) is updated incrementally as r moves right and l moves right. Two flavours:", "- **Fixed size k**: add a[r], remove a[r−k].", "- **Variable size**: extend r; while the window violates the condition, remove a[l] and l++."],
  purpose: ["Longest/shortest subarray satisfying a monotone condition (sum ≤ S with non-negative numbers, at most k distinct values, no repeated characters), maximum sum of k consecutive elements, window maximum/minimum (with a monotonic [[deque]])."],
  intuition: ["If a window is valid, every smaller window inside it is valid too (monotonicity). So when r moves right, l never has to move left — both pointers move at most n times."],
  syntax: R`
    // variable window: longest valid subarray
    int l = 0, best = 0;
    for (int r = 0; r < n; r++) {
        add(a[r]);
        while (!valid()) { remove(a[l]); l++; }
        best = max(best, r - l + 1);
    }
    // fixed window of size k
    long long cur = 0;
    for (int i = 0; i < n; i++) {
        cur += a[i];
        if (i >= k) cur -= a[i - k];
        if (i >= k - 1) best = max(best, cur);
    }
  `,
  functionsNote: ["Custom technique. Typical STL helpers: [[deque]] (window max/min), [[map-multimap]] / arrays for counts, [[set-multiset]] for ordered windows."],
  functions: [
    { name: 'maxSumWindow(k)', kind: 'customfn', sig: R`long long maxSumWindow(const vector<long long>& a, int k);`,
      does: 'Maximum sum of k consecutive elements.', params: 'Array, k ≤ n.', returns: 'Max sum.', time: 'O(n)',
      ex: R`
        vector<long long> a = {2, 1, 5, 1, 3, 2};
        int k = 3;
        long long cur = 0, best = LLONG_MIN;
        for (int i = 0; i < (int)a.size(); i++) {
            cur += a[i];
            if (i >= k) cur -= a[i - k];
            if (i >= k - 1) best = max(best, cur);
        }
        cout << best << '\n';
      `, out: R`9` }
  ],
  examples: [
    { title: 'Longest substring without repeating characters',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            string s;
            cin >> s;
            vector<int> cnt(256, 0);
            int l = 0, best = 0, bestL = 0;
            for (int r = 0; r < (int)s.size(); r++) {
                cnt[(unsigned char)s[r]]++;
                while (cnt[(unsigned char)s[r]] > 1) { cnt[(unsigned char)s[l]]--; l++; }   // shrink until valid
                if (r - l + 1 > best) { best = r - l + 1; bestL = l; }
            }
            cout << best << ' ' << s.substr(bestL, best) << '\n';
        }
      `,
      input: R`abcabcbb`,
      output: R`3 abc` },
    { title: 'Shortest subarray with sum ≥ S (non-negative numbers)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> a = {2, 3, 1, 2, 4, 3};
            long long S = 7, sum = 0;
            int l = 0, best = INT_MAX;
            for (int r = 0; r < (int)a.size(); r++) {
                sum += a[r];
                while (sum >= S) {                     // valid: try to shrink
                    best = min(best, r - l + 1);
                    sum -= a[l++];
                }
            }
            cout << (best == INT_MAX ? 0 : best) << '\n';   // [4, 3]
        }
      `,
      output: R`2` },
    { title: 'Number of subarrays with at most k distinct values',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> a = {1, 2, 1, 2, 3};
            int k = 2, l = 0, distinct = 0;
            map<int, int> cnt;
            long long total = 0;
            for (int r = 0; r < (int)a.size(); r++) {
                if (cnt[a[r]]++ == 0) distinct++;
                while (distinct > k) { if (--cnt[a[l]] == 0) distinct--; l++; }
                total += r - l + 1;                    // all subarrays ending at r starting in [l, r]
            }
            cout << total << '\n';
        }
      `,
      output: R`12` }
  ],
  mistakes: ["Using the shrinking window with **negative numbers** for sum conditions — monotonicity breaks (use prefix sums + map or a deque on prefix sums).", "Forgetting to update the answer at the right moment (before vs after shrinking).", "`while` vs `if` for shrinking — usually `while`.", "Counting subarrays: add `r − l + 1` for each r (all valid starts)."],
  alternatives: ["[[prefix-sums]] + binary search (O(n log n)).", "Prefix sums + [[map-multimap]] for exact sums with negatives.", "Monotonic [[deque]] for window max/min.", "[[binary-search-answer]] on the window length when the check is easy."],
  applications: ["Longest substring with ≤ k distinct chars, minimum window containing all characters, maximum average subarray of length k, sliding maximum, counting subarrays with a bounded property."],
  practice: [
    { title: 'Longest subarray with sum ≤ S', level: 'Easy',
      task: "Non-negative numbers; find the longest subarray with sum ≤ S.",
      input: R`
        6 7
        3 1 2 7 4 2
      `, output: R`3`,
      explain: 'Variable window: add a[r]; while sum > S remove a[l]. [3 1 2] has sum 6.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; long long S; cin >> n >> S;
            vector<long long> a(n);
            for (auto &x : a) cin >> x;
            long long sum = 0; int l = 0, best = 0;
            for (int r = 0; r < n; r++) {
                sum += a[r];
                while (sum > S) sum -= a[l++];
                best = max(best, r - l + 1);
            }
            cout << best << '\n';
        }
      ` }
  ],
  related: ['two-pointers', 'deque', 'prefix-sums', 'frequency-counting', 'set-multiset']
});

CP.topic({
  id: 'binary-search-algo',
  title: 'Binary search (algorithm)',
  cat: 'techniques', kind: 'technique',
  aliases: ['binary search', 'bisection', 'search in sorted array', 'first true', 'last true', 'monotonic predicate', 'lo hi mid', 'binary search template'],
  tags: ['log n', 'mid', 'lo + (hi - lo) / 2', 'predicate', 'search space', 'halving', 'real numbers binary search'],
  summary: 'Find the boundary of a **monotone** predicate (F F F T T T) by halving the search interval: O(log range) checks.',
  definition: ["**Binary search** finds, in a sorted space, the first position where a monotone predicate `ok(x)` becomes true (or the last where it is true). Each step tests the middle and discards half of the interval, so it needs ⌈log₂(range)⌉ steps.", "In C++ the library versions are [[lower-bound]], [[upper-bound]] and [[binary-search]] for sorted ranges; for arbitrary predicates (\"binary search on the answer\") you write the loop yourself."],
  purpose: ["Searching sorted arrays, finding thresholds, and the very important [[binary-search-answer]] pattern."],
  intuition: ["Guess a number between 1 and 100 with \"higher/lower\" hints: always guess the middle → at most 7 guesses. The predicate just needs to switch from false to true only once."],
  syntax: R`
    // first x in [lo, hi] with ok(x) == true; returns hi + 1 if none
    long long lo = LO, hi = HI, ans = HI + 1;
    while (lo <= hi) {
        long long mid = lo + (hi - lo) / 2;
        if (ok(mid)) { ans = mid; hi = mid - 1; }   // mid works: try smaller
        else lo = mid + 1;
    }
    // real numbers: fixed number of iterations
    double L = 0, H = 1e9;
    for (int it = 0; it < 100; it++) { double M = (L + H) / 2; if (ok(M)) H = M; else L = M; }
  `,
  functionsNote: ["STL implementations for sorted ranges: [[lower-bound]], [[upper-bound]], [[binary-search]], `equal_range`, `partition_point` (first element where a predicate becomes false on a partitioned range)."],
  functions: [
    { name: 'partition_point', kind: 'algorithm', header: '<algorithm>', std: 'C++11', sig: R`ForwardIt partition_point(ForwardIt first, ForwardIt last, UnaryPred p);`,
      does: 'For a range where all `p`-true elements come before all `p`-false ones, returns the first false. This is a generic binary search over a container.', params: 'Partitioned range, predicate.', returns: 'Iterator.', time: 'O(log n)',
      ex: R`
        vector<int> v = {1, 3, 5, 8, 10, 12};
        auto it = partition_point(v.begin(), v.end(), [](int x) { return x < 7; });
        cout << *it << ' ' << it - v.begin() << '\n';
      `, out: R`8 3` },
    { name: 'firstTrue(lo, hi, ok)', kind: 'customfn', sig: R`long long firstTrue(long long lo, long long hi, function<bool(long long)> ok);`,
      does: 'Generic integer binary search for the first value where `ok` is true.', params: 'Interval and monotone predicate.', returns: 'First true value (hi + 1 if none).', time: 'O(log(hi − lo)) calls to ok',
      ex: R`
        auto firstTrue = [](long long lo, long long hi, auto ok) {
            long long ans = hi + 1;
            while (lo <= hi) { long long mid = lo + (hi - lo) / 2; if (ok(mid)) { ans = mid; hi = mid - 1; } else lo = mid + 1; }
            return ans;
        };
        // smallest x with x*x >= 2*10^12
        cout << firstTrue(0, 2000000, [](long long x) { return x * x >= 2000000000000LL; }) << '\n';
      `, out: R`1414214` }
  ],
  examples: [
    { title: 'Hand-written lower bound on a sorted array',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> a = {2, 4, 4, 7, 9, 13};
            int x = 5;
            int lo = 0, hi = a.size() - 1, ans = a.size();
            while (lo <= hi) {
                int mid = lo + (hi - lo) / 2;
                if (a[mid] >= x) { ans = mid; hi = mid - 1; }
                else lo = mid + 1;
            }
            cout << ans << ' ' << (lower_bound(a.begin(), a.end(), x) - a.begin()) << '\n';   // same result
        }
      `,
      output: R`3 3` },
    { title: 'Binary search on real numbers: cube root',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            double v = 10;
            double lo = 0, hi = max(1.0, v);
            for (int it = 0; it < 100; it++) {
                double mid = (lo + hi) / 2;
                if (mid * mid * mid >= v) hi = mid; else lo = mid;
            }
            cout << fixed << setprecision(6) << hi << '\n';
        }
      `,
      output: R`2.154435` }
  ],
  mistakes: ["`mid = (lo + hi) / 2` overflowing for large ints — use `lo + (hi − lo) / 2`.", "Infinite loops with `lo < hi` variants when updating `lo = mid` (use `mid = lo + (hi − lo + 1) / 2` for \"last true\").", "Predicate not monotone → wrong answer.", "Wrong initial bounds (answer outside [lo, hi]).", "Real-number search with a `while (hi − lo > eps)` that never ends due to precision — use a fixed iteration count."],
  alternatives: ["[[lower-bound]] / [[upper-bound]] for sorted containers.", "Ternary search for unimodal functions.", "[[two-pointers]] when both sides move monotonically."],
  applications: ["[[binary-search-answer]], threshold queries, searching in rotated/sorted arrays, root finding, interactive problems (\"guess the number\")."],
  practice: [
    { title: 'Square root floor', level: 'Easy',
      task: "Print ⌊√n⌋ for n ≤ 10^18 using integer binary search.",
      input: R`99`, output: R`9`,
      explain: 'Last x with x·x ≤ n. Use `x <= n / x` to avoid overflow.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            long long n; cin >> n;
            long long lo = 1, hi = 1000000000LL, ans = 0;
            while (lo <= hi) {
                long long mid = lo + (hi - lo) / 2;
                if (mid <= n / mid) { ans = mid; lo = mid + 1; } else hi = mid - 1;
            }
            cout << ans << '\n';
        }
      ` }
  ],
  related: ['binary-search-answer', 'lower-bound', 'upper-bound', 'binary-search']
});

CP.topic({
  id: 'binary-search-answer',
  title: 'Binary search on the answer',
  cat: 'techniques', kind: 'technique',
  aliases: ['binary search on answer', 'binary search the answer', 'minimize the maximum', 'maximize the minimum', 'parametric search', 'check function', 'aggressive cows', 'minimum time', 'monotone answer'],
  tags: ['check(mid)', 'feasibility', 'min max', 'max min', 'monotonic', 'smallest feasible', 'largest feasible'],
  summary: 'When "is answer ≤ X feasible?" is monotone in X, binary-search X and write a greedy `check(X)`. Turns optimisation into decision.',
  definition: ["**Binary search on the answer** replaces \"find the optimal value\" with \"for a candidate X, can we achieve X?\". If feasibility is monotone (feasible for X ⇒ feasible for every larger X, or every smaller X), binary search finds the optimum with O(log range) calls to `check`."],
  purpose: ["Classic phrases: **minimize the maximum**, **maximize the minimum**, minimum time to finish, minimum capacity, largest possible distance, k-th smallest value in a huge implicit set."],
  intuition: ["Directly computing the best answer is hard, but checking a guess is easy (usually a greedy pass). Since guesses are monotone, guess like in \"higher/lower\"."],
  syntax: R`
    auto check = [&](long long X) -> bool { /* greedy feasibility test */ };
    long long lo = MIN_POSSIBLE, hi = MAX_POSSIBLE, ans = -1;
    while (lo <= hi) {
        long long mid = lo + (hi - lo) / 2;
        if (check(mid)) { ans = mid; hi = mid - 1; }   // minimise: feasible → try smaller
        else lo = mid + 1;
    }
  `,
  functionsNote: ["Custom technique: you write `check`. Total complexity = O(log(range) × cost of check)."],
  functions: [
    { name: 'check(X)', kind: 'customfn', sig: R`bool check(long long X);`,
      does: 'Decides if the answer X is achievable. Must be monotone in X.', params: 'Candidate answer.', returns: 'bool', time: 'Usually O(n)',
      ex: R`
        // can we split {7,2,5,10,8} into at most 2 parts with each part sum <= X ?
        vector<int> a = {7, 2, 5, 10, 8};
        auto check = [&](long long X) {
            int parts = 1; long long cur = 0;
            for (int x : a) { if (x > X) return false; if (cur + x > X) { parts++; cur = 0; } cur += x; }
            return parts <= 2;
        };
        cout << check(17) << check(18) << '\n';
      `, out: R`01` }
  ],
  examples: [
    { title: 'Split array into k parts minimizing the largest sum',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n, k;
            cin >> n >> k;
            vector<long long> a(n);
            for (auto &x : a) cin >> x;

            auto check = [&](long long X) {            // greedy: cut when the sum would exceed X
                int parts = 1; long long cur = 0;
                for (long long x : a) {
                    if (x > X) return false;
                    if (cur + x > X) { parts++; cur = 0; }
                    cur += x;
                }
                return parts <= k;
            };

            long long lo = 0, hi = accumulate(a.begin(), a.end(), 0LL), ans = hi;
            while (lo <= hi) {
                long long mid = lo + (hi - lo) / 2;
                if (check(mid)) { ans = mid; hi = mid - 1; } else lo = mid + 1;
            }
            cout << ans << '\n';
        }
      `,
      input: R`
        5 2
        7 2 5 10 8
      `,
      output: R`18` },
    { title: 'Aggressive cows: maximize the minimum distance',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<long long> x = {1, 2, 8, 4, 9};
            int cows = 3;
            sort(x.begin(), x.end());
            auto check = [&](long long D) {            // place greedily with gaps >= D
                int placed = 1; long long last = x[0];
                for (size_t i = 1; i < x.size(); i++) if (x[i] - last >= D) { placed++; last = x[i]; }
                return placed >= cows;
            };
            long long lo = 0, hi = x.back() - x.front(), ans = 0;
            while (lo <= hi) {
                long long mid = lo + (hi - lo) / 2;
                if (check(mid)) { ans = mid; lo = mid + 1; }   // maximise: feasible → try larger
                else hi = mid - 1;
            }
            cout << ans << '\n';
        }
      `,
      output: R`3` }
  ],
  mistakes: ["Non-monotone `check` → binary search gives garbage. Prove monotonicity first.", "Bounds too small (answer outside [lo, hi]) or `hi` overflowing when computing sums inside `check`.", "Mixing the update direction (minimise vs maximise).", "`check` too slow: total cost is log(range) × check — keep check O(n) or O(n log n)."],
  alternatives: ["Direct greedy or formula if one exists.", "Parallel binary search / DP for advanced variants.", "Ternary search when the function is unimodal rather than monotone."],
  applications: ["Minimum time for machines to produce k items, book allocation, painters partition, minimum capacity of ships, k-th smallest pair distance, median of matrix."],
  practice: [
    { title: 'Factory machines', level: 'Medium',
      task: "n machines, machine i makes one product every t_i seconds. Minimum time to make t products?",
      input: R`
        3 7
        3 2 5
      `, output: R`8`,
      explain: 'In time T, total = Σ ⌊T / t_i⌋ (monotone in T). Binary search the smallest T with total ≥ t. Cap the sum to avoid overflow.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; long long t; cin >> n >> t;
            vector<long long> k(n);
            for (auto &x : k) cin >> x;
            auto check = [&](long long T) {
                long long made = 0;
                for (long long x : k) { made += T / x; if (made >= t) return true; }
                return false;
            };
            long long lo = 1, hi = *min_element(k.begin(), k.end()) * t, ans = hi;
            while (lo <= hi) {
                long long mid = lo + (hi - lo) / 2;
                if (check(mid)) { ans = mid; hi = mid - 1; } else lo = mid + 1;
            }
            cout << ans << '\n';
        }
      ` }
  ],
  related: ['binary-search-algo', 'greedy', 'lower-bound', 'two-pointers']
});

CP.topic({
  id: 'greedy',
  title: 'Greedy algorithms',
  cat: 'techniques', kind: 'technique',
  aliases: ['greedy', 'greedy algorithm', 'locally optimal', 'interval scheduling', 'activity selection', 'exchange argument', 'coin change greedy', 'scheduling', 'deadlines'],
  tags: ['sort then pick', 'earliest end', 'largest first', 'exchange argument', 'priority queue greedy', 'proof'],
  summary: 'Build the answer by repeatedly taking the locally best choice (often after sorting). Fast — but must be **proved** (exchange argument).',
  definition: ["A **greedy algorithm** makes the choice that looks best at each step and never revisits it. It is correct only when the problem has the *greedy-choice property* (some optimal solution starts with the greedy choice) — usually proved by an **exchange argument**: any optimal solution can be transformed to use the greedy choice without getting worse."],
  purpose: ["Many Div 2 A–C problems are greedy: interval scheduling, minimizing waiting time, assigning smallest/largest elements, making change with canonical coins, choosing the cheapest option with a [[priority-queue]]."],
  intuition: ["To fit the most meetings in one room, always choose the meeting that **ends first**: it leaves the most room for the others. Any optimal schedule can swap its first meeting for this one."],
  syntax: R`
    sort(items.begin(), items.end(), by_greedy_key);
    for (auto &it : items)
        if (can_take(it)) take(it);
    // or: priority_queue to always extract the current best choice
  `,
  functionsNote: ["Custom strategy; typical STL tools: [[sort]], [[priority-queue]], [[set-multiset]]."],
  functions: [
    { name: 'sort + scan', kind: 'algorithm', header: '<algorithm>', sig: R`sort(v.begin(), v.end(), cmp);  for (...) { decide }`,
      does: 'Most greedy solutions sort by a key and scan once.', params: '—', returns: '—', time: 'O(n log n)',
      ex: R`
        // minimize total waiting time: shortest job first
        vector<int> t = {3, 1, 2};
        sort(t.begin(), t.end());
        long long wait = 0, elapsed = 0;
        for (int x : t) { wait += elapsed; elapsed += x; }
        cout << wait << '\n';
      `, out: R`4` }
  ],
  examples: [
    { title: 'Maximum number of non-overlapping intervals (earliest end first)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n;
            cin >> n;
            vector<pair<int, int>> v(n);              // (end, start) so that sort uses end first
            for (auto &[e, s] : v) cin >> s >> e;
            sort(v.begin(), v.end());
            int cnt = 0, lastEnd = INT_MIN;
            for (auto [e, s] : v)
                if (s >= lastEnd) { cnt++; lastEnd = e; }
            cout << cnt << '\n';
        }
      `,
      input: R`
        4
        1 3
        2 5
        4 7
        6 8
      `,
      output: R`2` },
    { title: 'Minimum coins (canonical coin system)',
      note: 'Greedy works for systems like {1, 2, 5, 10, 20, 50, 100, 200} but **not** for arbitrary coins (e.g. {1, 3, 4} with amount 6: greedy 4+1+1, optimal 3+3) — then use DP ([[knapsack]]).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> coins = {200, 100, 50, 20, 10, 5, 2, 1};
            int amount = 289, used = 0;
            for (int c : coins) { used += amount / c; amount %= c; }
            cout << used << '\n';    // 200 + 50 + 20 + 10 + 5 + 2 + 2
        }
      `,
      output: R`7` }
  ],
  mistakes: ["Trusting a greedy without proof — test it against brute force on small random cases.", "Sorting by the wrong key (e.g. by start instead of end for interval scheduling).", "Greedy coin change for non-canonical coin sets.", "Ignoring ties that matter."],
  alternatives: ["[[dp-intro]] when choices interact (knapsack, non-canonical coins).", "[[binary-search-answer]] + greedy check.", "Brute force for small n to validate."],
  applications: ["Interval scheduling/partitioning, Huffman-like merging ([[priority-queue]]), task scheduling by deadlines, Kruskal's MST (with [[dsu]]), Dijkstra (greedy on distances)."],
  practice: [
    { title: 'Ferris wheel (pairing)', level: 'Medium',
      task: "Children with weights; each gondola holds at most 2 children with total ≤ x. Minimum gondolas?",
      input: R`
        4 10
        7 2 3 9
      `, output: R`3`,
      explain: 'Sort; pair the heaviest with the lightest if they fit (two pointers), otherwise the heaviest goes alone. Exchange argument proves optimality.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; long long x; cin >> n >> x;
            vector<long long> w(n);
            for (auto &v : w) cin >> v;
            sort(w.begin(), w.end());
            int l = 0, r = n - 1, g = 0;
            while (l <= r) {
                if (l < r && w[l] + w[r] <= x) l++;
                r--; g++;
            }
            cout << g << '\n';
        }
      ` }
  ],
  related: ['sort', 'priority-queue', 'binary-search-answer', 'dp-intro', 'two-pointers']
});

CP.topic({
  id: 'bit-manipulation',
  title: 'Bit manipulation',
  cat: 'techniques', kind: 'technique', std: 'C++98 (std::popcount: C++20)',
  aliases: ['bits', 'bitwise', 'bitmask', 'xor', 'and', 'or', 'shift', 'popcount', '__builtin_popcount', 'subsets with bitmask', 'power of two', 'set bits', 'lowest set bit', 'bitset'],
  tags: ['&', '|', '^', '~', '<<', '>>', '1LL << k', '__builtin_clz', '__builtin_ctz', 'mask', 'xor trick', 'gray code', 'submask'],
  summary: 'Use the binary representation: `&`, `|`, `^`, `<<`, `>>`, masks for subsets, GCC builtins `__builtin_popcount`, xor tricks.',
  definition: ["Integers are stored in binary; **bitwise operators** act on each bit: `&` (and), `|` (or), `^` (xor), `~` (not), `<<` / `>>` (shifts). A **bitmask** is an integer whose bits represent a subset of {0, …, n−1}.", "GCC provides fast builtins (non-standard): `__builtin_popcount` (number of 1 bits), `__builtin_ctz` (trailing zeros), `__builtin_clz` (leading zeros), with `ll` suffix for 64-bit. C++20 standardises `std::popcount`, `countr_zero`, `bit_width` in `<bit>`."],
  purpose: ["Enumerating subsets (n ≤ 20), bitmask DP, xor properties (x ^ x = 0 → find the unique element), checking powers of two, fast parity/multiplication by 2^k, compact boolean arrays (`bitset`)."],
  intuition: ["A mask is a row of light switches: bit i on = element i chosen. `mask >> i & 1` reads switch i, `mask | (1 << i)` turns it on, `mask ^ (1 << i)` flips it."],
  syntax: R`
    (x >> i) & 1            // is bit i set?
    x | (1 << i)            // set bit i
    x & ~(1 << i)           // clear bit i
    x ^ (1 << i)            // toggle bit i
    x & (-x)                // lowest set bit
    x & (x - 1)             // remove lowest set bit; == 0 ⇔ power of two (x > 0)
    1LL << 40               // use 1LL for shifts >= 31!
    for (int mask = 0; mask < (1 << n); mask++) ...          // all subsets
    for (int s = mask; s > 0; s = (s - 1) & mask) ...        // all non-empty submasks
  `,
  functions: [
    { name: '& | ^ ~ << >>', kind: 'operator', sig: R`a & b   a | b   a ^ b   ~a   a << k   a >> k`,
      does: 'Bitwise and / or / xor / not / shifts.', params: 'Integers; shift count must be < bit width.', returns: 'Integer.', time: 'O(1)',
      notes: 'Precedence trap: `x & 1 == 0` parses as `x & (1 == 0)`. Always parenthesise: `(x & 1) == 0`. `1 << 31` overflows `int` → use `1LL << k`.',
      ex: R`
        int a = 12, b = 10;                    // 1100, 1010
        cout << (a & b) << ' ' << (a | b) << ' ' << (a ^ b) << ' ' << (a << 2) << ' ' << (a >> 2) << ' ' << (1LL << 40) << '\n';
      `, out: R`8 14 6 48 3 1099511627776` },
    { name: '__builtin_popcount / __builtin_popcountll', kind: 'builtin', sig: R`int __builtin_popcount(unsigned int x);   int __builtin_popcountll(unsigned long long x);`,
      does: 'Number of set bits (GCC/Clang only).', params: 'Unsigned value.', returns: 'int', time: 'O(1) (hardware instruction)',
      ex: R`
        cout << __builtin_popcount(13) << ' ' << __builtin_popcountll((1LL << 50) - 1) << '\n';
      `, out: R`3 50` },
    { name: '__builtin_ctz / __builtin_clz', kind: 'builtin', sig: R`int __builtin_ctz(unsigned x);  int __builtin_clz(unsigned x);  // + ll versions`,
      does: 'Count trailing / leading zero bits. **Undefined for x = 0.** `31 − __builtin_clz(x)` = ⌊log₂ x⌋.', params: 'x ≠ 0.', returns: 'int', time: 'O(1)',
      ex: R`
        cout << __builtin_ctz(40) << ' ' << __builtin_clz(1) << ' ' << 31 - __builtin_clz(1000) << '\n';
      `, out: R`3 31 9` },
    { name: 'bitset<N>', kind: 'container', header: '<bitset>', sig: R`bitset<N> b(value);   b.count();  b[i];  b.set(i);  b.to_string();  b << k;`,
      does: 'Fixed-size bit array with fast whole-set operations (64 bits per word): counting, shifting, and/or.', params: 'Compile-time N.', returns: '—', time: 'Whole-set ops O(N / 64)',
      ex: R`
        bitset<8> b(13);
        cout << b << ' ' << b.count() << ' ' << (b << 1) << '\n';
      `, out: R`00001101 3 00011010` },
    { name: 'std::popcount / has_single_bit', kind: 'libfn', header: '<bit>', std: 'C++20', sig: R`template<class T> constexpr int popcount(T x) noexcept;   // unsigned T, C++20`,
      does: 'Standard (C++20) versions of the GCC builtins: `popcount`, `countr_zero`, `countl_zero`, `bit_width`, `has_single_bit`.', params: 'Unsigned integer.', returns: 'int / bool', time: 'O(1)',
      ex: R`
        // C++17 equivalent using GCC builtins:
        unsigned x = 64;
        bool single = x && !(x & (x - 1));        // has_single_bit
        cout << __builtin_popcount(x) << ' ' << single << '\n';
      `, out: R`1 1` }
  ],
  examples: [
    { title: 'Enumerate all subsets: subset sums',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> a = {3, 5, 9};
            int n = a.size();
            for (int mask = 0; mask < (1 << n); mask++) {
                int sum = 0;
                for (int i = 0; i < n; i++) if (mask >> i & 1) sum += a[i];
                cout << sum << (mask + 1 < (1 << n) ? ' ' : '\n');
            }
        }
      `,
      output: R`0 3 5 8 9 12 14 17` },
    { title: 'XOR tricks: the element appearing once, xor of 1..n',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        long long xorUpTo(long long n) {          // 1 ^ 2 ^ ... ^ n in O(1)
            switch (n % 4) { case 0: return n; case 1: return 1; case 2: return n + 1; default: return 0; }
        }

        int main() {
            vector<int> a = {4, 7, 2, 7, 4};          // every value twice except one
            int x = 0;
            for (int v : a) x ^= v;
            cout << x << ' ' << xorUpTo(10) << '\n';
        }
      `,
      output: R`2 11` }
  ],
  mistakes: ["`1 << 40` (int overflow) — write `1LL << 40`.", "Operator precedence: `a & b == c` means `a & (b == c)`.", "`__builtin_popcount` on a `long long` truncates — use `__builtin_popcountll`.", "`__builtin_clz(0)` is undefined.", "Right-shifting negative numbers / using `~` on signed values — prefer unsigned types for bit tricks.", "Enumerating 2^n subsets for n > ~25 → TLE."],
  alternatives: ["Recursion for subsets ([[recursion]]).", "`vector<bool>` / `bitset` for boolean arrays.", "Gray codes to visit subsets changing one bit at a time."],
  applications: ["Bitmask DP (TSP, assignment), subset enumeration, xor-basis problems, checking powers of two, prefix xor ([[prefix-sums]]), `bitset` knapsack optimisation."],
  practice: [
    { title: 'Maximum xor pair (brute force small n)', level: 'Easy',
      task: "n ≤ 2000 numbers; print the maximum a_i xor a_j (i < j).",
      input: R`
        4
        3 10 5 25
      `, output: R`28`,
      explain: 'O(n²) pairs. (For large n use a binary trie: O(n · 30).) 5 ^ 25 = 28.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<int> a(n);
            for (auto &x : a) cin >> x;
            int best = 0;
            for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) best = max(best, a[i] ^ a[j]);
            cout << best << '\n';
        }
      ` }
  ],
  related: ['recursion', 'modulo', 'dp-intro', 'sieve']
});

CP.topic({
  id: 'coordinate-compression',
  title: 'Coordinate compression',
  cat: 'techniques', kind: 'technique',
  aliases: ['coordinate compression', 'compress values', 'relabel values', 'rank values', 'discretization', 'big values to small indices', 'compress coordinates'],
  tags: ['sort unique lower_bound', 'ranks', 'index mapping', 'values up to 1e9', 'fenwick with big values'],
  summary: 'Map large/sparse values to ranks 0..k−1 (sort + unique + lower_bound) so they can index arrays, Fenwick trees or segment trees.',
  definition: ["**Coordinate compression** replaces each value by its rank among the distinct values, preserving order: {100, 5, 10^9, 5} → {1, 0, 2, 0}. Only the relative order matters for many problems, so this loses nothing."],
  purpose: ["Use arrays/[[fenwick]]/[[segment-tree]] indexed by value when values go up to 10^9 or are negative: counting inversions, sweep lines over large coordinates, dp over values."],
  intuition: ["Replace exact heights of people by their position in the sorted line-up: who is taller than whom is unchanged, but the numbers become small."],
  syntax: R`
    vector<long long> vals = a;
    sort(vals.begin(), vals.end());
    vals.erase(unique(vals.begin(), vals.end()), vals.end());
    for (auto &x : a) x = lower_bound(vals.begin(), vals.end(), x) - vals.begin();   // 0-based rank
    // original value of rank r: vals[r]
  `,
  functionsNote: ["Built from STL algorithms: [[sort]], [[unique]], [[lower-bound]]."],
  functions: [
    { name: 'compress(a)', kind: 'customfn', sig: R`vector<int> compress(const vector<long long>& a, vector<long long>& vals);`,
      does: 'Returns ranks of a\'s elements; `vals` keeps the sorted distinct values.', params: 'Array.', returns: 'Rank array.', time: 'O(n log n)',
      ex: R`
        vector<long long> a = {100, 5, 1000000000, 5, -3};
        vector<long long> vals = a;
        sort(vals.begin(), vals.end());
        vals.erase(unique(vals.begin(), vals.end()), vals.end());
        for (auto x : a) cout << lower_bound(vals.begin(), vals.end(), x) - vals.begin() << ' ';
        cout << '\n';
      `, out: R`2 1 3 1 0` }
  ],
  examples: [
    { title: 'Counting inversions with compression + Fenwick tree',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<long long> a = {1000000000, 3, 999, 3, -50};
            int n = a.size();
            vector<long long> vals(a);
            sort(vals.begin(), vals.end());
            vals.erase(unique(vals.begin(), vals.end()), vals.end());
            int m = vals.size();
            vector<int> bit(m + 1, 0);
            auto add = [&](int i) { for (++i; i <= m; i += i & -i) bit[i]++; };
            auto sum = [&](int i) { int s = 0; for (++i; i > 0; i -= i & -i) s += bit[i]; return s; };  // count of ranks <= i

            long long inv = 0;
            for (int j = 0; j < n; j++) {
                int r = lower_bound(vals.begin(), vals.end(), a[j]) - vals.begin();
                inv += j - sum(r);           // earlier elements strictly greater than a[j]
                add(r);
            }
            cout << inv << '\n';
        }
      `,
      output: R`8` }
  ],
  mistakes: ["Forgetting `unique` → equal values get different ranks (fine for some uses, wrong for counting).", "Compressing only the array but then querying values not in it — include query values in `vals` (offline).", "Using `map` for compression in a hot loop (slower) — the sorted vector + lower_bound is faster."],
  alternatives: ["`map<long long, int>` assigning ids in sorted order.", "[[unordered-map]] if order doesn't matter.", "Dynamic/sparse segment trees (no compression)."],
  applications: ["Inversions, LIS variants with Fenwick, sweep lines with large coordinates, 2D problems on grids with huge coordinates."],
  practice: [
    { title: 'Replace by rank', level: 'Easy',
      task: "Replace each number by its rank among distinct values (1-based).",
      input: R`
        5
        40 10 40 30 -5
      `, output: R`4 2 4 3 1`,
      explain: 'Sort + unique + lower_bound + 1.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<long long> a(n);
            for (auto &x : a) cin >> x;
            vector<long long> v(a);
            sort(v.begin(), v.end());
            v.erase(unique(v.begin(), v.end()), v.end());
            for (int i = 0; i < n; i++) cout << lower_bound(v.begin(), v.end(), a[i]) - v.begin() + 1 << " \n"[i == n - 1];
        }
      ` }
  ],
  related: ['sort', 'unique', 'lower-bound', 'fenwick', 'segment-tree']
});

CP.topic({
  id: 'kadane',
  title: "Kadane's algorithm",
  cat: 'techniques', kind: 'custom',
  aliases: ['kadane', "kadane's algorithm", 'maximum subarray sum', 'max subarray', 'largest sum contiguous subarray', 'best subarray'],
  tags: ['dp', 'running sum', 'reset negative', 'maximum segment sum', 'max circular subarray'],
  summary: 'Maximum sum of a non-empty contiguous subarray in O(n): best sum ending here = max(a[i], previous + a[i]).',
  definition: ["**Kadane's algorithm** computes the maximum subarray sum with a one-dimensional DP: `cur = max(a[i], cur + a[i])` is the best sum of a subarray **ending at i**; the answer is the maximum `cur` over all i."],
  purpose: ["Maximum subarray sum and its variants (with indices, circular arrays, 2D maximum submatrix in O(n³), maximum gain after one flip)."],
  intuition: ["Walking along the array, carry a running sum. If the carried sum becomes negative, it can only hurt what comes next — drop it and start fresh at the current element."],
  syntax: R`
    long long cur = a[0], best = a[0];
    for (int i = 1; i < n; i++) {
        cur = max(a[i], cur + a[i]);
        best = max(best, cur);
    }
  `,
  functionsNote: ["No standard library function — custom algorithm (a tiny DP)."],
  functions: [
    { name: 'maxSubarray(a)', kind: 'customfn', sig: R`long long maxSubarray(const vector<long long>& a);`,
      does: 'Maximum non-empty subarray sum.', params: 'Non-empty array (negatives allowed).', returns: 'Max sum.', time: 'O(n), O(1) memory',
      ex: R`
        vector<long long> a = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
        long long cur = a[0], best = a[0];
        for (size_t i = 1; i < a.size(); i++) { cur = max(a[i], cur + a[i]); best = max(best, cur); }
        cout << best << '\n';
      `, out: R`6` }
  ],
  examples: [
    { title: 'Maximum subarray with its boundaries',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n;
            cin >> n;
            vector<long long> a(n);
            for (auto &x : a) cin >> x;
            long long cur = 0, best = LLONG_MIN;
            int start = 0, bl = 0, br = 0;
            for (int i = 0; i < n; i++) {
                if (cur <= 0) { cur = a[i]; start = i; }   // start a new subarray
                else cur += a[i];
                if (cur > best) { best = cur; bl = start; br = i; }
            }
            cout << best << " [" << bl + 1 << ", " << br + 1 << "]\n";
        }
      `,
      input: R`
        8
        -2 -3 4 -1 -2 1 5 -3
      `,
      output: R`7 [3, 7]` },
    { title: 'Circular maximum subarray',
      note: 'Either the best subarray does not wrap (plain Kadane), or it wraps: total − (minimum subarray).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<long long> a = {5, -3, 5};
            long long total = 0, curMax = 0, bestMax = LLONG_MIN, curMin = 0, bestMin = LLONG_MAX;
            for (long long x : a) {
                total += x;
                curMax = max(x, curMax + x); bestMax = max(bestMax, curMax);
                curMin = min(x, curMin + x); bestMin = min(bestMin, curMin);
            }
            long long ans = (bestMax < 0) ? bestMax : max(bestMax, total - bestMin);   // all negative: no wrap
            cout << ans << '\n';
        }
      `,
      output: R`10` }
  ],
  mistakes: ["Initialising `best = 0` — wrong when all numbers are negative (unless empty subarray is allowed).", "Using int for sums of large values.", "Circular variant: when all values are negative, total − min = 0 corresponds to an empty subarray — handle separately."],
  alternatives: ["Prefix sums: answer = max over r of P[r] − min_{l<r} P[l] ([[prefix-sums]]).", "Divide and conquer O(n log n).", "Segment tree storing (sum, best prefix, best suffix, best) for range/updated queries."],
  applications: ["Maximum profit segments, best contiguous gain, 2D max-sum rectangle, \"flip one segment to maximize ones\" (transform values to ±1)."],
  practice: [
    { title: 'Maximize ones after one flip', level: 'Medium',
      task: "Binary string; flip (0↔1) exactly one non-empty substring to maximize the number of '1's. Print the maximum.",
      input: R`10010`, output: R`4`,
      explain: 'Flipping gains +1 for each 0 and −1 for each 1 in the substring: Kadane over values (0 → +1, 1 → −1). Answer = ones + max gain (max gain is at least −1 since the flip is mandatory). Here ones = 2, best gain = 2 ("00").',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            string s; cin >> s;
            int ones = count(s.begin(), s.end(), '1');
            int cur = 0, best = INT_MIN;
            for (char c : s) {
                int v = (c == '0') ? 1 : -1;
                cur = max(v, cur + v);
                best = max(best, cur);
            }
            cout << ones + best << '\n';
        }
      ` }
  ],
  related: ['prefix-sums', 'dp-intro', 'sliding-window']
});
