/* =====================  C. STL ALGORITHMS  ===================== */

CP.topic({
  id: 'sort',
  title: 'sort',
  cat: 'algorithms', kind: 'algorithm', std: 'C++98', header: '<algorithm>',
  aliases: ['std::sort', 'sorting', 'sort array', 'sort vector', 'sort descending', 'custom comparator', 'order', 'sort by second', 'partial_sort', 'nth_element'],
  tags: ['ascending', 'descending', 'greater', 'comparator', 'introsort', 'n log n', 'sort pairs', 'sort strings', 'kth smallest'],
  summary: 'Sorts a range in O(n log n). Ascending by default; descending with `greater<>()`; any order with a comparator.',
  definition: [
    "`std::sort(first, last, comp)` rearranges the elements of the random-access range `[first, last)` so they are in non-decreasing order according to `comp` (default `operator<`). It is **not stable**: equal elements may change their relative order (see [[stable-sort]]).",
    "GCC implements it as *introsort* (quicksort + heapsort + insertion sort): guaranteed O(n log n)."
  ],
  purpose: [
    "Sorting is the first step of a huge number of solutions: it enables [[two-pointers]], [[binary-search-algo]], greedy choices, grouping of equal values, removing duplicates, and coordinate compression."
  ],
  intuition: ["Once data is sorted, \"neighbours are similar\": the closest values are adjacent, equal values are grouped, and you can binary-search. Paying O(n log n) once often turns an O(n²) problem into O(n)."],
  syntax: R`
    sort(v.begin(), v.end());                         // ascending
    sort(v.begin(), v.end(), greater<int>());         // descending
    sort(v.rbegin(), v.rend());                       // descending (trick)
    sort(a, a + n);                                   // C array
    sort(v.begin(), v.end(), [](const T &x, const T &y) { return /* x before y */; });
    partial_sort(v.begin(), v.begin() + k, v.end());  // only first k sorted
    nth_element(v.begin(), v.begin() + k, v.end());   // k-th element in place
  `,
  functions: [
    { name: 'sort', kind: 'algorithm', header: '<algorithm>', sig: R`
        template<class RandomIt> void sort(RandomIt first, RandomIt last);
        template<class RandomIt, class Compare> void sort(RandomIt first, RandomIt last, Compare comp);
      `,
      does: 'Sorts `[first, last)` in non-decreasing order (according to `comp`).',
      params: 'Random-access iterators (vector, array, string, deque, pointers). `comp(a, b)` returns true if `a` must come before `b` (strict weak ordering).',
      returns: 'void', time: 'O(n log n) comparisons',
      notes: 'Does not work on `list`, `set`, `map` (not random access).',
      ex: R`
        vector<int> v = {5, 2, 8, 1};
        sort(v.begin(), v.end());
        for (int x : v) cout << x << ' ';
        sort(v.begin(), v.end(), greater<int>());
        for (int x : v) cout << x << ' ';
        cout << '\n';
      `, out: R`1 2 5 8 8 5 2 1` },
    { name: 'partial_sort', kind: 'algorithm', header: '<algorithm>', sig: R`void partial_sort(RandomIt first, RandomIt middle, RandomIt last);`,
      does: 'Puts the smallest `middle − first` elements, sorted, at the beginning. The rest is in unspecified order.',
      params: 'Range and the split point.', returns: 'void', time: 'O(n log k)',
      ex: R`
        vector<int> v = {9, 4, 7, 1, 8, 2};
        partial_sort(v.begin(), v.begin() + 3, v.end());
        cout << v[0] << v[1] << v[2] << '\n';
      `, out: R`124` },
    { name: 'nth_element', kind: 'algorithm', header: '<algorithm>', sig: R`void nth_element(RandomIt first, RandomIt nth, RandomIt last);`,
      does: 'Rearranges so that `*nth` is the element that would be there after sorting; smaller elements before it, larger after (not sorted).',
      params: 'Range and target position.', returns: 'void', time: 'O(n) on average',
      ex: R`
        vector<int> v = {9, 4, 7, 1, 8, 2};
        nth_element(v.begin(), v.begin() + 2, v.end());   // 3rd smallest
        cout << v[2] << '\n';
      `, out: R`4` },
    { name: 'is_sorted', kind: 'algorithm', header: '<algorithm>', std: 'C++11', sig: R`bool is_sorted(ForwardIt first, ForwardIt last);`,
      does: 'Checks whether the range is sorted in non-decreasing order.', params: 'Range (+ optional comparator).', returns: 'bool', time: 'O(n)',
      ex: R`
        vector<int> a = {1, 2, 2, 5}, b = {3, 1};
        cout << is_sorted(a.begin(), a.end()) << is_sorted(b.begin(), b.end()) << '\n';
      `, out: R`10` }
  ],
  examples: [
    { title: 'Sort intervals by end, then greedy selection',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<pair<int, int>> iv = {{1, 4}, {3, 5}, {0, 6}, {5, 7}, {3, 9}, {5, 9}, {6, 10}, {8, 11}};
            sort(iv.begin(), iv.end(), [](auto &a, auto &b) { return a.second < b.second; });
            int cnt = 0, lastEnd = INT_MIN;
            for (auto [s, e] : iv) if (s >= lastEnd) { cnt++; lastEnd = e; }
            cout << cnt << '\n';      // maximum number of non-overlapping intervals
        }
      `,
      output: R`3` },
    { title: 'Sort strings by length, then alphabetically',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<string> w = {"pear", "fig", "apple", "kiwi", "date"};
            sort(w.begin(), w.end(), [](const string &a, const string &b) {
                if (a.size() != b.size()) return a.size() < b.size();
                return a < b;
            });
            for (auto &s : w) cout << s << ' ';
            cout << '\n';
        }
      `,
      output: R`fig date kiwi pear apple` }
  ],
  mistakes: [
    "Comparator with `<=` (not a strict weak ordering) → undefined behaviour, may crash with many equal elements.",
    "Sorting inside a loop that runs n times → O(n² log n).",
    "Expecting stability (order of equal elements kept) — use [[stable-sort]].",
    "Passing big objects by value in the comparator (`[](T a, T b)`) — copies on every comparison; use `const T&`.",
    "Calling `sort` on a `list` (use `list::sort`) or a `set` (already sorted)."
  ],
  alternatives: ["[[stable-sort]] when equal elements must keep their order.", "Counting sort for small value ranges (O(n + V)).", "[[set-multiset]] / [[priority-queue]] when elements arrive dynamically.", "`nth_element` when you only need the k-th element."],
  applications: ["Greedy (intervals, deadlines) ([[greedy]]).", "Preparing for [[two-pointers]] and [[binary-search-algo]].", "Removing duplicates with [[unique]]; [[coordinate-compression]].", "Median, k-th order statistics."],
  practice: [
    { title: 'Minimum difference between max and min of k chosen', level: 'Easy',
      task: "Choose k of n numbers so that max − min is minimal. Print that difference.",
      input: R`
        5 3
        10 100 300 200 1000
      `, output: R`190`,
      explain: 'After sorting, an optimal choice is k consecutive elements: answer = min over i of `a[i+k-1] - a[i]`. O(n log n).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n, k; cin >> n >> k;
            vector<long long> a(n);
            for (auto &x : a) cin >> x;
            sort(a.begin(), a.end());
            long long best = LLONG_MAX;
            for (int i = 0; i + k - 1 < n; i++) best = min(best, a[i + k - 1] - a[i]);
            cout << best << '\n';
        }
      ` }
  ],
  related: ['stable-sort', 'lambdas', 'unique', 'greedy', 'two-pointers', 'binary-search-algo']
});

CP.topic({
  id: 'stable-sort',
  title: 'stable_sort',
  cat: 'algorithms', kind: 'algorithm', std: 'C++98', header: '<algorithm>',
  aliases: ['std::stable_sort', 'stable sorting', 'keep order of equal', 'merge sort', 'stable_partition'],
  tags: ['stable', 'equal elements order', 'multiple keys', 'merge sort'],
  summary: 'Like `sort` but **equal elements keep their original relative order**. O(n log n) (with extra memory).',
  definition: ["`std::stable_sort(first, last, comp)` sorts the range while preserving the relative order of equivalent elements. Implemented as a merge sort; O(n log n) if extra memory is available, O(n log² n) otherwise."],
  purpose: ["When the problem says \"if equal, keep input order\" or when sorting by several keys in passes (sort by secondary key, then stable-sort by primary key)."],
  intuition: ["Students already sorted by name; stable-sort by grade: within each grade they stay in name order."],
  syntax: R`
    stable_sort(v.begin(), v.end());
    stable_sort(v.begin(), v.end(), [](const T &a, const T &b) { return a.key < b.key; });
    stable_partition(v.begin(), v.end(), pred);   // pred-true elements first, order kept
  `,
  functions: [
    { name: 'stable_sort', kind: 'algorithm', header: '<algorithm>', sig: R`template<class RandomIt, class Compare> void stable_sort(RandomIt first, RandomIt last, Compare comp);`,
      does: 'Stable sort of the range.', params: 'Range, optional comparator.', returns: 'void', time: 'O(n log n) with enough memory, else O(n log² n)',
      ex: R`
        vector<pair<int, char>> v = {{2, 'a'}, {1, 'b'}, {2, 'c'}, {1, 'd'}};
        stable_sort(v.begin(), v.end(), [](auto &x, auto &y) { return x.first < y.first; });
        for (auto [k, c] : v) cout << c;
        cout << '\n';
      `, out: R`bdac` },
    { name: 'stable_partition', kind: 'algorithm', header: '<algorithm>', sig: R`BidirIt stable_partition(BidirIt first, BidirIt last, UnaryPred p);`,
      does: 'Moves elements satisfying `p` before the others, keeping relative order in both groups.', params: 'Range and predicate.', returns: 'Iterator to the first element of the second group.', time: 'O(n) with extra memory (O(n log n) otherwise)',
      ex: R`
        vector<int> v = {1, 2, 3, 4, 5, 6};
        stable_partition(v.begin(), v.end(), [](int x) { return x % 2 == 0; });
        for (int x : v) cout << x;
        cout << '\n';
      `, out: R`246135` }
  ],
  examples: [
    { title: 'Rank by score, ties in input order',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n;
            cin >> n;
            vector<pair<string, int>> v(n);
            for (auto &[name, s] : v) cin >> name >> s;
            stable_sort(v.begin(), v.end(), [](auto &a, auto &b) { return a.second > b.second; });
            for (auto &[name, s] : v) cout << name << ' ' << s << '\n';
        }
      `,
      input: R`
        4
        zoe 80
        al 95
        max 80
        bo 95
      `,
      output: R`
        al 95
        bo 95
        zoe 80
        max 80
      ` }
  ],
  mistakes: ["Using `sort` where the statement requires keeping input order for ties.", "Thinking `stable_sort` is required when ties are broken by another key anyway — then `sort` with a full comparator is enough (and faster)."],
  alternatives: ["`sort` with the original index as a tie-breaker (`pair(key, index)`).", "Counting sort (stable by nature)."],
  applications: ["Multi-key sorting in passes.", "Output order rules with ties.", "Stable grouping with `stable_partition`."],
  practice: [
    { title: 'Sort by last digit, stable', level: 'Easy',
      task: "Sort numbers by their last digit; numbers with the same last digit keep input order.",
      input: R`
        5
        21 13 11 30 43
      `, output: R`30 21 11 13 43`,
      explain: 'Comparator `a % 10 < b % 10` with `stable_sort`.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<int> a(n);
            for (auto &x : a) cin >> x;
            stable_sort(a.begin(), a.end(), [](int x, int y) { return x % 10 < y % 10; });
            for (int i = 0; i < n; i++) cout << a[i] << " \n"[i == n - 1];
        }
      ` }
  ],
  related: ['sort', 'pair', 'lambdas']
});

CP.topic({
  id: 'reverse',
  title: 'reverse',
  cat: 'algorithms', kind: 'algorithm', std: 'C++98', header: '<algorithm>',
  aliases: ['std::reverse', 'reverse array', 'reverse string', 'reverse vector', 'palindrome', 'rotate', 'reverse_copy'],
  tags: ['reverse order', 'rbegin', 'rend', 'rotate', 'palindrome check', 'backwards'],
  summary: 'Reverses the order of a range in place in O(n). Also: `rotate`, reversed copies with `rbegin/rend`.',
  definition: ["`std::reverse(first, last)` swaps elements symmetrically so that the range is in reverse order. Works on any bidirectional range (vector, string, array, deque, list)."],
  purpose: ["Palindrome checks, building numbers digit by digit then reversing, processing from the end, reversing parts of arrays (rotation via three reversals)."],
  intuition: ["Swap the first with the last, the second with the second-to-last… until the two ends meet: n/2 swaps."],
  syntax: R`
    reverse(v.begin(), v.end());
    reverse(s.begin(), s.end());
    reverse(a, a + n);
    reverse(v.begin() + l, v.begin() + r + 1);    // reverse sub-range [l, r]
    string r(s.rbegin(), s.rend());                // reversed copy
    rotate(v.begin(), v.begin() + k, v.end());     // left rotation by k
  `,
  functions: [
    { name: 'reverse', kind: 'algorithm', header: '<algorithm>', sig: R`template<class BidirIt> void reverse(BidirIt first, BidirIt last);`,
      does: 'Reverses `[first, last)` in place.', params: 'Bidirectional iterators.', returns: 'void', time: 'O(n)',
      ex: R`
        string s = "stressed";
        reverse(s.begin(), s.end());
        vector<int> v = {1, 2, 3, 4, 5};
        reverse(v.begin() + 1, v.begin() + 4);
        cout << s << ' ' << v[1] << v[2] << v[3] << '\n';
      `, out: R`desserts 432` },
    { name: 'rotate', kind: 'algorithm', header: '<algorithm>', sig: R`ForwardIt rotate(ForwardIt first, ForwardIt middle, ForwardIt last);`,
      does: 'Rotates left so that `middle` becomes the first element.', params: 'Range and new first element.', returns: 'Iterator to the new position of the old first element (C++11).', time: 'O(n)',
      ex: R`
        vector<int> v = {1, 2, 3, 4, 5};
        rotate(v.begin(), v.begin() + 2, v.end());
        for (int x : v) cout << x;
        cout << '\n';
      `, out: R`34512` },
    { name: 'reverse_copy', kind: 'algorithm', header: '<algorithm>', sig: R`OutputIt reverse_copy(BidirIt first, BidirIt last, OutputIt d_first);`,
      does: 'Copies the range in reverse order to another destination.', params: 'Source range, destination.', returns: 'End of destination.', time: 'O(n)',
      ex: R`
        vector<int> a = {1, 2, 3}, b(3);
        reverse_copy(a.begin(), a.end(), b.begin());
        cout << b[0] << b[1] << b[2] << '\n';
      `, out: R`321` }
  ],
  examples: [
    { title: 'Is the number a palindrome? Convert to binary',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            long long n = 37;
            string bin;
            for (long long x = n; x > 0; x /= 2) bin += char('0' + x % 2);   // digits come out reversed
            reverse(bin.begin(), bin.end());
            string r(bin.rbegin(), bin.rend());
            cout << bin << ' ' << (bin == r ? "palindrome" : "not palindrome") << '\n';
        }
      `,
      output: R`100101 not palindrome` }
  ],
  mistakes: ["`reverse(v.begin() + l, v.begin() + r)` reverses `[l, r)` — r is excluded. Use `r + 1` for an inclusive range.", "Reversing a string to compare, inside a loop over all substrings → O(n³)."],
  alternatives: ["Iterate backwards with `rbegin()/rend()` without modifying.", "Two-pointer swap loop (same thing manually)."],
  applications: ["Palindromes, building numbers/strings backwards.", "Array rotation (three reversals).", "Reversing paths reconstructed from parent arrays (BFS/Dijkstra path)."],
  practice: [
    { title: 'Reverse each word', level: 'Easy',
      task: "Read words until end of input and print each word reversed, keeping word order.",
      input: R`hello competitive world`, output: R`olleh evititepmoc dlrow`,
      explain: 'Read word by word with `cin >> w`, reverse each.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            string w; bool first = true;
            while (cin >> w) {
                reverse(w.begin(), w.end());
                cout << (first ? "" : " ") << w;
                first = false;
            }
            cout << '\n';
        }
      ` }
  ],
  related: ['string', 'vector', 'two-pointers']
});

CP.topic({
  id: 'min-max',
  title: 'min / max / minmax / clamp',
  cat: 'algorithms', kind: 'algorithm', std: 'C++98 (initializer_list: C++11, clamp: C++17)', header: '<algorithm>',
  aliases: ['min', 'max', 'std::min', 'std::max', 'minmax', 'clamp', 'minimum of two', 'maximum of two', 'chmin', 'chmax'],
  tags: ['smaller', 'larger', 'minimum', 'maximum', 'update best', 'initializer list'],
  summary: '`min(a, b)`, `max(a, b)`, `min({a, b, c})`, `minmax`, `clamp` — compare values of the **same type**.',
  definition: ["`std::min` / `std::max` return the smaller / larger of two values (or of an initializer list). Both arguments must have the **same type**. `std::minmax` returns both, `std::clamp(v, lo, hi)` (C++17) limits a value to a range."],
  purpose: ["Updating best answers (`ans = max(ans, cur)`), DP transitions (`dp[i] = min(dp[i], dp[j] + c)`), bounding indices."],
  intuition: ["Two values enter, the winner comes out. Using it in a loop keeps the \"best so far\"."],
  syntax: R`
    int a = min(x, y);
    long long b = max(p, 0LL);            // both long long!
    int c = min({x, y, z});               // C++11 initializer list
    auto [lo, hi] = minmax(x, y);
    int d = clamp(v, 0, n - 1);           // C++17
    ans = max(ans, cur);                  // "chmax"
  `,
  functions: [
    { name: 'min / max', kind: 'algorithm', header: '<algorithm>', sig: R`
        template<class T> const T& min(const T& a, const T& b);
        template<class T> T min(initializer_list<T> il);   // C++11
      `,
      does: 'Smaller/larger of the arguments (the first one if equal).', params: 'Values of the same type T (or comparator).', returns: 'The value (a reference for two args).', time: 'O(1) (O(k) for k values)',
      notes: '`max(x, 0)` with `long long x` fails to compile ("no matching function"): write `max(x, 0LL)` or `max<long long>(x, 0)`.',
      ex: R`
        long long x = -5;
        cout << min(3, 7) << ' ' << max(x, 0LL) << ' ' << min({4, 1, 9}) << ' ' << max<long long>(2, 10) << '\n';
      `, out: R`3 0 1 10` },
    { name: 'minmax', kind: 'algorithm', header: '<algorithm>', std: 'C++11', sig: R`template<class T> pair<const T&, const T&> minmax(const T& a, const T& b);`,
      does: 'Returns the pair (smaller, larger).', params: 'Two values (or an initializer list).', returns: 'pair', time: 'O(1)',
      notes: 'With two temporaries the returned references dangle — use it with variables or the initializer-list version (returns values).',
      ex: R`
        int a = 9, b = 4;
        auto [lo, hi] = minmax(a, b);
        cout << lo << ' ' << hi << '\n';
      `, out: R`4 9` },
    { name: 'clamp', kind: 'algorithm', header: '<algorithm>', std: 'C++17', sig: R`template<class T> const T& clamp(const T& v, const T& lo, const T& hi);`,
      does: 'Returns `lo` if v < lo, `hi` if v > hi, otherwise v.', params: 'Value and bounds (lo ≤ hi).', returns: 'Clamped value.', time: 'O(1)',
      ex: R`
        cout << clamp(15, 0, 10) << ' ' << clamp(-3, 0, 10) << ' ' << clamp(5, 0, 10) << '\n';
      `, out: R`10 0 5` }
  ],
  examples: [
    { title: 'chmin / chmax helpers in a DP',
      note: 'Minimum cost to reach step n when you can jump 1 or 2 steps, cost = |h[i] − h[j]|.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        template<class T> bool chmin(T &a, const T &b) { if (b < a) { a = b; return true; } return false; }

        int main() {
            vector<int> h = {10, 30, 40, 20};
            int n = h.size();
            vector<long long> dp(n, LLONG_MAX);
            dp[0] = 0;
            for (int i = 1; i < n; i++) {
                chmin(dp[i], dp[i - 1] + abs(h[i] - h[i - 1]));
                if (i >= 2) chmin(dp[i], dp[i - 2] + abs(h[i] - h[i - 2]));
            }
            cout << dp[n - 1] << '\n';
        }
      `,
      output: R`30` }
  ],
  mistakes: ["Mixing types: `max(a.size(), 5)` (size_t vs int) or `min(x, 1)` with `long long x` → compile error.", "Initialising a running minimum with 0 instead of a large value (`INT_MAX`, `LLONG_MAX`, or the first element).", "`min(a, b)` with `a` an `int` and `b` = `1e9` (a double) → compile error; write `(int)1e9`."],
  alternatives: ["[[min-element-max-element]] for whole ranges.", "Ternary operator `a < b ? a : b`."],
  applications: ["Best-so-far updates, DP transitions, bounding coordinates in grids."],
  practice: [
    { title: 'Max of three, min of three', level: 'Easy',
      task: "Read three integers; print the minimum and the maximum.",
      input: R`7 -2 5`, output: R`-2 7`,
      explain: 'Initializer-list overloads: `min({a, b, c})`, `max({a, b, c})`.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            long long a, b, c; cin >> a >> b >> c;
            cout << min({a, b, c}) << ' ' << max({a, b, c}) << '\n';
        }
      ` }
  ],
  related: ['min-element-max-element', 'abs', 'dp-intro']
});

CP.topic({
  id: 'min-element-max-element',
  title: 'min_element / max_element',
  cat: 'algorithms', kind: 'algorithm', std: 'C++98 (minmax_element: C++11)', header: '<algorithm>',
  aliases: ['min_element', 'max_element', 'minmax_element', 'minimum of array', 'maximum of array', 'argmax', 'argmin', 'position of maximum', 'index of minimum', 'largest element', 'smallest element'],
  tags: ['iterator', 'index of max', 'array maximum', 'vector minimum', 'distance'],
  summary: 'Iterator to the smallest / largest element of a range in O(n). Dereference for the value, subtract `begin()` for the index.',
  definition: ["`min_element(first, last)` and `max_element(first, last)` return an **iterator** to the first smallest / first largest element (or `last` if the range is empty). `minmax_element` returns both in one pass (the *last* largest)."],
  purpose: ["Getting the maximum/minimum value of an array and its position (argmax/argmin) in one line."],
  intuition: ["A single scan keeping the best position so far — it returns *where* the best is, not just its value."],
  syntax: R`
    int mx = *max_element(v.begin(), v.end());
    int pos = min_element(v.begin(), v.end()) - v.begin();   // index
    auto [itMin, itMax] = minmax_element(v.begin(), v.end());
    auto it = max_element(v.begin(), v.end(), cmp);           // custom comparator ("less than")
  `,
  functions: [
    { name: 'min_element / max_element', kind: 'algorithm', header: '<algorithm>', sig: R`
        template<class ForwardIt> ForwardIt min_element(ForwardIt first, ForwardIt last);
        template<class ForwardIt, class Compare> ForwardIt max_element(ForwardIt first, ForwardIt last, Compare comp);
      `,
      does: 'Iterator to the (first) minimum / maximum element.', params: 'Range; optional comparator meaning "less than".', returns: 'Iterator; `last` if empty.', time: 'O(n)',
      notes: 'Dereferencing the result for an empty range is undefined behaviour.',
      ex: R`
        vector<int> v = {3, 9, 2, 9, 1};
        auto it = max_element(v.begin(), v.end());
        cout << *it << " at " << it - v.begin() << ", min " << *min_element(v.begin(), v.end()) << '\n';
      `, out: R`9 at 1, min 1` },
    { name: 'minmax_element', kind: 'algorithm', header: '<algorithm>', std: 'C++11', sig: R`pair<ForwardIt, ForwardIt> minmax_element(ForwardIt first, ForwardIt last);`,
      does: 'Both iterators at once: first smallest and **last** largest.', params: 'Range.', returns: 'pair of iterators.', time: 'O(n), ~1.5n comparisons',
      ex: R`
        vector<int> v = {3, 9, 2, 9, 1};
        auto [mn, mx] = minmax_element(v.begin(), v.end());
        cout << *mn << ' ' << *mx << ' ' << mx - v.begin() << '\n';
      `, out: R`1 9 3` }
  ],
  examples: [
    { title: 'Element with the largest digit sum (custom comparator)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int digitSum(int x) { int s = 0; while (x) { s += x % 10; x /= 10; } return s; }

        int main() {
            vector<int> v = {123, 99, 405, 18};
            auto it = max_element(v.begin(), v.end(), [](int a, int b) { return digitSum(a) < digitSum(b); });
            cout << *it << " (index " << it - v.begin() << ")\n";
        }
      `,
      output: R`99 (index 1)` }
  ],
  mistakes: ["Forgetting the `*` (printing an iterator doesn't compile).", "Calling on an empty container and dereferencing.", "Using it repeatedly inside a loop over the same data (O(n²)) — use prefix maxima or a sparse table/segment tree instead.", "On a `set`, just use `*s.begin()` / `*s.rbegin()` — O(1)."],
  alternatives: ["[[min-max]] for a few values.", "A manual loop when you also need other statistics.", "[[segment-tree]] for range min/max queries."],
  applications: ["argmax/argmin, \"remove the largest element\", greedy steps that pick the best candidate."],
  practice: [
    { title: 'Swap min and max', level: 'Easy',
      task: "Swap the first minimum and the first maximum of an array and print it.",
      input: R`
        5
        4 1 7 3 7
      `, output: R`4 7 1 3 7`,
      explain: '`iter_swap(min_element(...), max_element(...))`.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<int> a(n);
            for (auto &x : a) cin >> x;
            iter_swap(min_element(a.begin(), a.end()), max_element(a.begin(), a.end()));
            for (int i = 0; i < n; i++) cout << a[i] << " \n"[i == n - 1];
        }
      ` }
  ],
  related: ['min-max', 'sort', 'segment-tree']
});

CP.topic({
  id: 'find',
  title: 'find / find_if',
  cat: 'algorithms', kind: 'algorithm', std: 'C++98 (find_if_not: C++11)', header: '<algorithm>',
  aliases: ['std::find', 'find_if', 'find_if_not', 'search element', 'linear search', 'index of element', 'contains', 'exists'],
  tags: ['position', 'iterator', 'predicate', 'search vector', 'first occurrence', 'search'],
  summary: 'Linear search: iterator to the first element equal to a value (`find`) or satisfying a predicate (`find_if`). O(n).',
  definition: ["`find(first, last, value)` returns an iterator to the first element `== value`, or `last` if none. `find_if(first, last, pred)` finds the first element with `pred(x) == true`; `find_if_not` the first with false."],
  purpose: ["Check presence or position in unsorted data. For sorted data use [[binary-search]] / [[lower-bound]]; for sets/maps use their member `find` (O(log n))."],
  intuition: ["Read the list from left to right until you see what you're looking for."],
  syntax: R`
    auto it = find(v.begin(), v.end(), x);
    if (it != v.end()) { int idx = it - v.begin(); }
    auto jt = find_if(v.begin(), v.end(), [](int y) { return y > 10; });
    bool has = find(v.begin(), v.end(), x) != v.end();
  `,
  functions: [
    { name: 'find', kind: 'algorithm', header: '<algorithm>', sig: R`template<class InputIt, class T> InputIt find(InputIt first, InputIt last, const T& value);`,
      does: 'First element equal to `value`.', params: 'Range and value.', returns: 'Iterator or `last`.', time: 'O(n)',
      ex: R`
        vector<int> v = {4, 8, 15, 16};
        auto it = find(v.begin(), v.end(), 15);
        cout << (it - v.begin()) << ' ' << (find(v.begin(), v.end(), 99) == v.end()) << '\n';
      `, out: R`2 1` },
    { name: 'find_if / find_if_not', kind: 'algorithm', header: '<algorithm>', sig: R`template<class InputIt, class UnaryPred> InputIt find_if(InputIt first, InputIt last, UnaryPred p);`,
      does: 'First element for which the predicate is true (find_if) / false (find_if_not).', params: 'Range and predicate.', returns: 'Iterator or `last`.', time: 'O(n)',
      ex: R`
        vector<int> v = {2, 4, 7, 8};
        auto odd = find_if(v.begin(), v.end(), [](int x) { return x % 2; });
        auto notSmall = find_if_not(v.begin(), v.end(), [](int x) { return x < 5; });
        cout << *odd << ' ' << *notSmall << '\n';
      `, out: R`7 7` },
    { name: 'string::find (member)', kind: 'method', sig: R`size_t string::find(const string& s, size_t pos = 0) const;`,
      does: 'For strings, the member `find` searches substrings and returns an index or `string::npos` (see [[string]]).', params: 'Pattern.', returns: 'Index / npos.', time: 'O(n·m) worst',
      ex: R`
        string s = "banana";
        cout << s.find("an") << ' ' << s.find("an", 2) << '\n';
      `, out: R`1 3` }
  ],
  examples: [
    { title: 'Position of the first negative number',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> v = {5, 3, -2, 8, -7};
            auto it = find_if(v.begin(), v.end(), [](int x) { return x < 0; });
            if (it == v.end()) cout << "none\n";
            else cout << "value " << *it << " at index " << distance(v.begin(), it) << '\n';
        }
      `,
      output: R`value -2 at index 2` }
  ],
  mistakes: ["Dereferencing the result without checking `!= end()`.", "Using `std::find` on a `set`/`map` (O(n)) instead of the member `find` (O(log n)).", "Calling `find` inside a loop over n elements → O(n²); use a set/hash set or sort + binary search."],
  alternatives: ["[[binary-search]] / [[lower-bound]] on sorted data — O(log n).", "[[unordered-set]] / [[set-multiset]] membership.", "[[count]] if you need the number of occurrences."],
  applications: ["Small searches, finding the first element with a property, presence checks in small arrays."],
  practice: [
    { title: 'First repeated word', level: 'Easy',
      task: "Given n words, print the first word that appeared before (n ≤ 1000), or NONE.",
      input: R`
        5
        to be or not to
      `, output: R`to`,
      explain: 'For each word check with `find` among previous words. O(n²) is fine for n ≤ 1000 (use a set for larger n).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<string> seen;
            for (int i = 0; i < n; i++) {
                string w; cin >> w;
                if (find(seen.begin(), seen.end(), w) != seen.end()) { cout << w << '\n'; return 0; }
                seen.push_back(w);
            }
            cout << "NONE\n";
        }
      ` }
  ],
  related: ['count', 'binary-search', 'lower-bound', 'set-multiset', 'string']
});

CP.topic({
  id: 'count',
  title: 'count / count_if',
  cat: 'algorithms', kind: 'algorithm', std: 'C++98', header: '<algorithm>',
  aliases: ['std::count', 'count_if', 'count occurrences', 'number of occurrences', 'how many times', 'frequency of value'],
  tags: ['occurrences', 'predicate', 'how many', 'number of elements equal', 'count characters'],
  summary: 'Number of elements equal to a value (`count`) or satisfying a predicate (`count_if`). O(n).',
  definition: ["`count(first, last, value)` returns how many elements are `== value`; `count_if(first, last, pred)` how many satisfy `pred`. Return type is `ptrdiff_t` (a signed integer)."],
  purpose: ["Quick one-off counting: number of '1's in a binary string, number of even numbers, occurrences of a value. For many queries use a [[frequency-counting]] array/map or `upper_bound − lower_bound` on sorted data."],
  intuition: ["Walk the list and click a counter each time the element matches."],
  syntax: R`
    int c = count(v.begin(), v.end(), x);
    int ones = count(s.begin(), s.end(), '1');
    int evens = count_if(v.begin(), v.end(), [](int y) { return y % 2 == 0; });
    // container members: set.count(x) O(log n), map.count(k), unordered_map.count(k) O(1)
  `,
  functions: [
    { name: 'count', kind: 'algorithm', header: '<algorithm>', sig: R`template<class InputIt, class T> ptrdiff_t count(InputIt first, InputIt last, const T& value);`,
      does: 'Counts elements equal to `value`.', params: 'Range and value.', returns: 'Count (`ptrdiff_t`).', time: 'O(n)',
      ex: R`
        string s = "1011101";
        vector<int> v = {1, 2, 2, 3, 2};
        cout << count(s.begin(), s.end(), '1') << ' ' << count(v.begin(), v.end(), 2) << '\n';
      `, out: R`5 3` },
    { name: 'count_if', kind: 'algorithm', header: '<algorithm>', sig: R`template<class InputIt, class UnaryPred> ptrdiff_t count_if(InputIt first, InputIt last, UnaryPred p);`,
      does: 'Counts elements for which `p(x)` is true.', params: 'Range and predicate.', returns: 'Count.', time: 'O(n)',
      ex: R`
        vector<int> v = {-3, 4, 0, 7, -1};
        cout << count_if(v.begin(), v.end(), [](int x) { return x > 0; }) << '\n';
      `, out: R`2` },
    { name: 'set::count / map::count (member)', kind: 'method', sig: R`size_t count(const Key& k) const;`,
      does: 'Associative containers have their own `count` (0/1 for set/map, multiplicity for multiset).', params: 'Key.', returns: 'Count.', time: 'O(log n + k) (multiset) / average O(1) (unordered)',
      ex: R`
        multiset<int> ms = {1, 2, 2, 2, 3};
        cout << ms.count(2) << '\n';
      `, out: R`3` }
  ],
  examples: [
    { title: 'Count occurrences for many queries (sorted + bounds)',
      note: 'With q queries, `count` would be O(n·q). Sort once, then each query is O(log n).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> a = {5, 1, 5, 3, 5, 1};
            sort(a.begin(), a.end());
            for (int x : {5, 1, 4}) {
                int c = upper_bound(a.begin(), a.end(), x) - lower_bound(a.begin(), a.end(), x);
                cout << x << " appears " << c << " times\n";
            }
        }
      `,
      output: R`
        5 appears 3 times
        1 appears 2 times
        4 appears 0 times
      ` }
  ],
  mistakes: ["Calling `count` inside a loop over all elements → O(n²).", "Using `std::count` on a multiset instead of the member `count` (O(n) vs O(log n + k)).", "Comparing a `char` string with an `int` value: `count(s.begin(), s.end(), 1)` counts byte value 1, not `'1'`."],
  alternatives: ["[[frequency-counting]] array / [[map-multimap]] / [[unordered-map]] for repeated queries.", "`upper_bound − lower_bound` on sorted data ([[lower-bound]], [[upper-bound]]).", "[[prefix-sums]] for counting in ranges."],
  applications: ["Counting characters, parity checks, simple statistics in one line."],
  practice: [
    { title: 'Balanced binary string?', level: 'Easy',
      task: "Print YES if a binary string has as many '0' as '1'.",
      input: R`110100`, output: R`YES`,
      explain: 'Two `count` calls, O(n).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            string s; cin >> s;
            cout << (count(s.begin(), s.end(), '0') == count(s.begin(), s.end(), '1') ? "YES" : "NO") << '\n';
        }
      ` }
  ],
  related: ['frequency-counting', 'map-multimap', 'unordered-map', 'lower-bound', 'upper-bound', 'find']
});

CP.topic({
  id: 'binary-search',
  title: 'binary_search',
  cat: 'algorithms', kind: 'algorithm', std: 'C++98', header: '<algorithm>',
  aliases: ['std::binary_search', 'binary search stl', 'exists in sorted array', 'is present', 'contains sorted', 'equal_range'],
  tags: ['sorted', 'log n', 'membership', 'exists', 'equal_range'],
  summary: '`binary_search(first, last, x)` → `true`/`false`: does a **sorted** range contain x? O(log n). Use `lower_bound` when you need the position.',
  definition: ["`std::binary_search` checks whether a value is present in a range **sorted** by the same comparator. It returns only a `bool` — no position. `equal_range` returns the pair (lower_bound, upper_bound)."],
  purpose: ["Fast membership tests in static sorted data (e.g. \"is x one of the given numbers?\" for 10^5 queries)."],
  intuition: ["Look at the middle: if x is smaller, discard the right half, else the left half. Each step halves the range → about log₂ n ≈ 17 steps for 10^5 elements. See [[binary-search-algo]] for the general idea."],
  syntax: R`
    sort(v.begin(), v.end());                          // REQUIRED first
    bool ok = binary_search(v.begin(), v.end(), x);
    auto [lo, hi] = equal_range(v.begin(), v.end(), x); // all copies of x: [lo, hi)
  `,
  functions: [
    { name: 'binary_search', kind: 'algorithm', header: '<algorithm>', sig: R`template<class ForwardIt, class T> bool binary_search(ForwardIt first, ForwardIt last, const T& value);`,
      does: 'Returns true if an element equivalent to `value` exists.', params: 'Sorted range, value, optional comparator (same as used for sorting).', returns: 'bool', time: 'O(log n) comparisons (random-access iterators)',
      ex: R`
        vector<int> v = {1, 3, 5, 7, 9};
        cout << binary_search(v.begin(), v.end(), 7) << binary_search(v.begin(), v.end(), 4) << '\n';
      `, out: R`10` },
    { name: 'equal_range', kind: 'algorithm', header: '<algorithm>', sig: R`pair<ForwardIt, ForwardIt> equal_range(ForwardIt first, ForwardIt last, const T& value);`,
      does: 'Returns `{lower_bound, upper_bound}` — the sub-range of elements equal to value.', params: 'Sorted range, value.', returns: 'pair of iterators.', time: 'O(log n)',
      ex: R`
        vector<int> v = {1, 2, 2, 2, 5};
        auto [lo, hi] = equal_range(v.begin(), v.end(), 2);
        cout << lo - v.begin() << ' ' << hi - v.begin() << ' ' << hi - lo << '\n';
      `, out: R`1 4 3` }
  ],
  examples: [
    { title: 'Answer membership queries',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n, q;
            cin >> n >> q;
            vector<long long> a(n);
            for (auto &x : a) cin >> x;
            sort(a.begin(), a.end());
            while (q--) {
                long long x;
                cin >> x;
                cout << (binary_search(a.begin(), a.end(), x) ? "YES" : "NO") << '\n';
            }
        }
      `,
      input: R`
        5 3
        10 2 8 4 6
        4
        5
        10
      `,
      output: R`
        YES
        NO
        YES
      ` }
  ],
  mistakes: ["Using it on an **unsorted** range — result is meaningless.", "Sorting with a custom comparator but searching without it (or vice versa).", "Needing the index but using `binary_search` — use [[lower-bound]].", "Using it on `set` iterators — O(n) steps; use `s.count(x)`."],
  alternatives: ["[[lower-bound]] / [[upper-bound]] (positions).", "[[set-multiset]] / [[unordered-set]] for dynamic data.", "Hand-written binary search ([[binary-search-algo]]) for monotonic predicates."],
  applications: ["Membership queries on static data; checking if a needed complement exists after sorting."],
  practice: [
    { title: 'Common elements count', level: 'Easy',
      task: "Two arrays A (size n) and B (size m) with distinct values each. Count values of B present in A.",
      input: R`
        4 3
        1 5 9 13
        5 6 13
      `, output: R`2`,
      explain: 'Sort A; for each b do `binary_search`. O((n + m) log n).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n, m; cin >> n >> m;
            vector<int> a(n);
            for (auto &x : a) cin >> x;
            sort(a.begin(), a.end());
            int c = 0;
            for (int i = 0; i < m; i++) { int b; cin >> b; c += binary_search(a.begin(), a.end(), b); }
            cout << c << '\n';
        }
      ` }
  ],
  related: ['lower-bound', 'upper-bound', 'binary-search-algo', 'binary-search-answer', 'sort']
});

CP.topic({
  id: 'lower-bound',
  title: 'lower_bound',
  cat: 'algorithms', kind: 'algorithm', std: 'C++98', header: '<algorithm>',
  aliases: ['std::lower_bound', 'lb', 'first element not less than', 'first element greater or equal', 'smallest element >= x', 'ceiling', 'insertion position', 'search sorted array'],
  tags: ['>=', 'greater or equal', 'at least x', 'sorted', 'position', 'index', 'binary search', 'closest value', 'nearest', 'largest smaller than x'],
  summary: 'Iterator to the **first element ≥ x** in a sorted range, O(log n). The workhorse of binary search in C++.',
  definition: [
    "`lower_bound(first, last, x)` returns an iterator to the first element that is **not less than** x (i.e. ≥ x) in a range sorted ascending; returns `last` if all elements are < x.",
    "Equivalently, it returns the **first position where x could be inserted** keeping the order. `it - v.begin()` = number of elements **< x**."
  ],
  purpose: [
    "Answer in O(log n): \"smallest element ≥ x\", \"how many elements < x\", \"index of x (if present)\", \"closest element to x\", and \"largest element < x\" (`prev` of lower_bound). Also used in LIS O(n log n) and coordinate compression."
  ],
  intuition: [
    "Sorted array `1 3 3 5 8`: `lower_bound(3)` points at the **first 3** (index 1); `lower_bound(4)` points at 5 (index 3) — the place where 4 would go."
  ],
  syntax: R`
    auto it = lower_bound(v.begin(), v.end(), x);       // first >= x
    int idx = it - v.begin();                            // also = count of elements < x
    if (it != v.end() && *it == x) { /* x found at idx */ }
    if (it != v.begin()) { int smaller = *prev(it); }    // largest element < x
    int pos = lower_bound(a, a + n, x) - a;              // C array
    auto jt = s.lower_bound(x);                          // set/map: use the MEMBER version
    // descending vector: lower_bound(v.begin(), v.end(), x, greater<int>())  → first element <= x
  `,
  functions: [
    { name: 'lower_bound', kind: 'algorithm', header: '<algorithm>', sig: R`
        template<class ForwardIt, class T> ForwardIt lower_bound(ForwardIt first, ForwardIt last, const T& value);
        template<class ForwardIt, class T, class Compare> ForwardIt lower_bound(ForwardIt first, ForwardIt last, const T& value, Compare comp);
      `,
      does: 'First position `i` such that `!(a[i] < value)`, i.e. `a[i] >= value`.', params: 'Range sorted w.r.t. `comp` (default `<`), the value. With comp: first element for which `comp(element, value)` is false.', returns: 'Iterator (possibly `last`).', time: 'O(log n) comparisons for random-access iterators (O(n) steps for set/list iterators)',
      ex: R`
        vector<int> v = {1, 3, 3, 5, 8};
        cout << lower_bound(v.begin(), v.end(), 3) - v.begin() << ' '
             << lower_bound(v.begin(), v.end(), 4) - v.begin() << ' '
             << lower_bound(v.begin(), v.end(), 9) - v.begin() << '\n';
      `, out: R`1 3 5` },
    { name: 'set::lower_bound / map::lower_bound', kind: 'method', sig: R`iterator lower_bound(const Key& k);`,
      does: 'Member version for ordered associative containers.', params: 'Key.', returns: 'Iterator to first key ≥ k.', time: 'O(log n)',
      ex: R`
        set<int> s = {2, 4, 6};
        auto it = s.lower_bound(5);
        cout << *it << ' ' << *prev(it) << '\n';
      `, out: R`6 4` }
  ],
  examples: [
    { title: 'Closest value to x in a sorted array',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> a = {2, 5, 9, 14, 20};
            for (int x : {1, 10, 12, 25}) {
                auto it = lower_bound(a.begin(), a.end(), x);
                int best = INT_MAX, val = 0;
                if (it != a.end() && *it - x < best) { best = *it - x; val = *it; }          // candidate >= x
                if (it != a.begin() && x - *prev(it) <= best) { best = x - *prev(it); val = *prev(it); } // candidate < x
                cout << x << " -> " << val << '\n';
            }
        }
      `,
      output: R`
        1 -> 2
        10 -> 9
        12 -> 14
        25 -> 20
      ` },
    { title: 'Count elements in a value range [L, R]',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> a = {7, 1, 4, 9, 4, 12, 3};
            sort(a.begin(), a.end());                     // 1 3 4 4 7 9 12
            int L = 4, R = 9;
            int cnt = upper_bound(a.begin(), a.end(), R) - lower_bound(a.begin(), a.end(), L);
            cout << cnt << '\n';                           // 4 4 7 9
        }
      `,
      output: R`4` }
  ],
  extra: [
    { h: 'Cheat table: which bound answers which question?',
      table: { head: ['Question (sorted ascending)', 'Expression'], rows: [
        ['First element **≥ x**', '`lower_bound(x)`'],
        ['First element **> x** (smallest greater than x)', '`upper_bound(x)`'],
        ['Last element **< x** (largest smaller than x)', '`prev(lower_bound(x))` (if not begin)'],
        ['Last element **≤ x**', '`prev(upper_bound(x))` (if not begin)'],
        ['Number of elements **< x**', '`lower_bound(x) - begin`'],
        ['Number of elements **≤ x**', '`upper_bound(x) - begin`'],
        ['Number of elements **== x**', '`upper_bound(x) - lower_bound(x)`'],
        ['Number in **[L, R]**', '`upper_bound(R) - lower_bound(L)`']
      ] } }
  ],
  mistakes: [
    "Range not sorted (or sorted with another comparator) → wrong answers.",
    "Dereferencing the result without checking `!= end()`.",
    "Calling `prev(it)` when `it == begin()`.",
    "`lower_bound(s.begin(), s.end(), x)` on a `set` → O(n). Use `s.lower_bound(x)`.",
    "Confusing lower (≥) and upper (>) bound. Remember: lower_bound = **first ≥**, upper_bound = **first >**.",
    "On a descending array, pass `greater<>()` as comparator (then lower_bound finds the first element ≤ x)."
  ],
  alternatives: ["[[upper-bound]] for strict >.", "[[binary-search]] for a yes/no answer.", "Hand-written binary search on a predicate ([[binary-search-algo]], [[binary-search-answer]]).", "[[set-multiset]] when data changes dynamically."],
  applications: ["LIS in O(n log n) ([[lis]]).", "[[coordinate-compression]]: `lower_bound(vals, x) - vals.begin()`.", "Counting elements in ranges, nearest value queries, two-sum on sorted arrays.", "Scheduling: next available time ≥ t."],
  practice: [
    { title: 'How many are ≤ each query', level: 'Easy',
      task: "Given array A and queries x, print for each query how many elements of A are ≤ x.",
      input: R`
        5 3
        1 4 2 4 3
        3
        0
        4
      `, output: R`
        3
        0
        5
      `,
      explain: 'Sort A; answer = `upper_bound(x) - begin`. (Use lower_bound for strictly less.)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n, q; cin >> n >> q;
            vector<int> a(n);
            for (auto &x : a) cin >> x;
            sort(a.begin(), a.end());
            while (q--) { int x; cin >> x; cout << upper_bound(a.begin(), a.end(), x) - a.begin() << '\n'; }
        }
      ` },
    { title: 'Pairs with sum at most k', level: 'Medium',
      task: "Count pairs i < j with a[i] + a[j] ≤ k.",
      input: R`
        5 6
        1 2 3 4 5
      `, output: R`6`,
      explain: 'Sort; for each i count j > i with a[j] ≤ k − a[i] via `upper_bound` on `[i+1, n)`. O(n log n). Pairs: (1,2)(1,3)(1,4)(1,5)(2,3)(2,4).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; long long k; cin >> n >> k;
            vector<long long> a(n);
            for (auto &x : a) cin >> x;
            sort(a.begin(), a.end());
            long long ans = 0;
            for (int i = 0; i < n; i++)
                ans += upper_bound(a.begin() + i + 1, a.end(), k - a[i]) - (a.begin() + i + 1);
            cout << ans << '\n';
        }
      ` }
  ],
  related: ['upper-bound', 'binary-search', 'binary-search-algo', 'set-multiset', 'lis', 'coordinate-compression']
});

CP.topic({
  id: 'upper-bound',
  title: 'upper_bound',
  cat: 'algorithms', kind: 'algorithm', std: 'C++98', header: '<algorithm>',
  aliases: ['std::upper_bound', 'ub', 'first element greater than', 'smallest element greater than x', 'strictly greater', 'successor', 'next greater value'],
  tags: ['>', 'greater than', 'strictly', 'sorted', 'count less or equal', 'last element <= x', 'binary search'],
  summary: 'Iterator to the **first element > x** in a sorted range, O(log n). `upper_bound − begin` = number of elements ≤ x.',
  definition: ["`upper_bound(first, last, x)` returns an iterator to the first element **strictly greater** than x in an ascending range, or `last` if none. `prev(upper_bound(x))` is the last element ≤ x."],
  purpose: ["\"Smallest element greater than x\", \"how many elements ≤ x\", \"last occurrence of x\" (`prev(upper_bound(x))`), and with [[lower-bound]] the number of copies of x."],
  intuition: ["Sorted `1 3 3 5 8`: `upper_bound(3)` skips all the 3's and points at 5 (index 3). It is the position *after* the last 3."],
  syntax: R`
    auto it = upper_bound(v.begin(), v.end(), x);     // first > x
    int cntLE = it - v.begin();                       // elements <= x
    if (it != v.end()) int nextGreater = *it;
    if (it != v.begin()) int lastLE = *prev(it);      // largest element <= x
    auto jt = s.upper_bound(x);                       // member for set/map
  `,
  functions: [
    { name: 'upper_bound', kind: 'algorithm', header: '<algorithm>', sig: R`
        template<class ForwardIt, class T> ForwardIt upper_bound(ForwardIt first, ForwardIt last, const T& value);
        template<class ForwardIt, class T, class Compare> ForwardIt upper_bound(ForwardIt first, ForwardIt last, const T& value, Compare comp);
      `,
      does: 'First position i with `value < a[i]`.', params: 'Sorted range, value, optional comparator (`comp(value, element)` is checked).', returns: 'Iterator (possibly `last`).', time: 'O(log n) for random-access iterators',
      ex: R`
        vector<int> v = {1, 3, 3, 5, 8};
        cout << upper_bound(v.begin(), v.end(), 3) - v.begin() << ' '
             << *upper_bound(v.begin(), v.end(), 4) << ' '
             << (upper_bound(v.begin(), v.end(), 8) == v.end()) << '\n';
      `, out: R`3 5 1` },
    { name: 'set::upper_bound / map::upper_bound', kind: 'method', sig: R`iterator upper_bound(const Key& k);`,
      does: 'Member version: first key > k.', params: 'Key.', returns: 'Iterator.', time: 'O(log n)',
      ex: R`
        map<int, string> m = {{1, "a"}, {5, "b"}, {9, "c"}};
        cout << m.upper_bound(5)->second << ' ' << prev(m.upper_bound(6))->second << '\n';
      `, out: R`c b` }
  ],
  examples: [
    { title: 'Smallest element strictly greater than x',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> a = {10, 4, 7, 15, 7};
            sort(a.begin(), a.end());                // 4 7 7 10 15
            for (int x : {7, 3, 15}) {
                auto it = upper_bound(a.begin(), a.end(), x);
                if (it == a.end()) cout << x << ": no greater element\n";
                else cout << x << ": " << *it << '\n';
            }
        }
      `,
      output: R`
        7: 10
        3: 4
        15: no greater element
      ` }
  ],
  mistakes: ["Using upper_bound when ≥ was needed (or vice versa).", "Forgetting the range must be sorted.", "Dereferencing `end()`.", "With a custom comparator, remember upper_bound calls `comp(value, element)` (value first)."],
  alternatives: ["[[lower-bound]] (≥).", "`set::upper_bound` for dynamic data ([[set-multiset]]).", "[[binary-search-algo]] by hand."],
  applications: ["Counting elements ≤ x, next greater value queries, last occurrence index, LIS non-strict variant (longest non-decreasing subsequence uses upper_bound)."],
  practice: [
    { title: 'Last occurrence', level: 'Easy',
      task: "Given a sorted array and x, print the 0-based index of the last occurrence of x, or -1.",
      input: R`
        6 2
        1 2 2 2 3 5
      `, output: R`3`,
      explain: '`it = upper_bound(x)`; if `it != begin()` and `*prev(it) == x` → index `prev(it) - begin`.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n, x; cin >> n >> x;
            vector<int> a(n);
            for (auto &v : a) cin >> v;
            auto it = upper_bound(a.begin(), a.end(), x);
            if (it != a.begin() && *prev(it) == x) cout << prev(it) - a.begin() << '\n';
            else cout << -1 << '\n';
        }
      ` }
  ],
  related: ['lower-bound', 'binary-search', 'set-multiset', 'binary-search-algo']
});

CP.topic({
  id: 'next-permutation',
  title: 'next_permutation',
  cat: 'algorithms', kind: 'algorithm', std: 'C++98', header: '<algorithm>',
  aliases: ['std::next_permutation', 'prev_permutation', 'permutations', 'all permutations', 'all orderings', 'arrangements', 'brute force permutations'],
  tags: ['lexicographic', 'permute', 'n!', 'complete search', 'is_permutation'],
  summary: 'Transforms a range into the next lexicographic permutation; returns false after the last one. Loop over all n! orderings.',
  definition: ["`next_permutation(first, last)` rearranges the range into the next greater permutation in lexicographic order and returns `true`; if it was the last (descending) permutation it wraps to the first (ascending) and returns `false`. `prev_permutation` goes backwards. Duplicates are handled (each distinct arrangement appears once)."],
  purpose: ["Brute force over all orderings when n ≤ 8–10 (10! ≈ 3.6·10^6): try every order of tasks, every assignment, check a property."],
  intuition: ["Like counting with an odometer, but on arrangements: 123 → 132 → 213 → 231 → 312 → 321. **Start from the sorted order**, otherwise you miss the permutations before the starting one."],
  syntax: R`
    sort(v.begin(), v.end());                  // start with the smallest permutation!
    do {
        // use v
    } while (next_permutation(v.begin(), v.end()));
  `,
  functions: [
    { name: 'next_permutation', kind: 'algorithm', header: '<algorithm>', sig: R`template<class BidirIt> bool next_permutation(BidirIt first, BidirIt last);`,
      does: 'Moves to the next lexicographic permutation.', params: 'Bidirectional range (+ optional comparator).', returns: '`true` if a next permutation existed, else `false` (and range becomes sorted ascending).', time: 'O(n) worst per call, amortized O(1); full loop O(n!·n) total work in the body',
      ex: R`
        string s = "abc";
        do cout << s << ' '; while (next_permutation(s.begin(), s.end()));
        cout << '\n';
      `, out: R`abc acb bac bca cab cba` },
    { name: 'prev_permutation', kind: 'algorithm', header: '<algorithm>', sig: R`template<class BidirIt> bool prev_permutation(BidirIt first, BidirIt last);`,
      does: 'Previous lexicographic permutation (start from descending order to enumerate all).', params: 'Range.', returns: 'bool', time: 'O(n)',
      ex: R`
        vector<int> v = {3, 2, 1};
        int cnt = 0;
        do cnt++; while (prev_permutation(v.begin(), v.end()));
        cout << cnt << '\n';
      `, out: R`6` },
    { name: 'is_permutation', kind: 'algorithm', header: '<algorithm>', std: 'C++11', sig: R`bool is_permutation(ForwardIt1 first1, ForwardIt1 last1, ForwardIt2 first2);`,
      does: 'Whether the second range is a rearrangement of the first.', params: 'Two ranges of the same length.', returns: 'bool', time: 'O(n²) worst — for large inputs sort both or count frequencies',
      ex: R`
        vector<int> a = {1, 2, 3}, b = {3, 1, 2};
        cout << is_permutation(a.begin(), a.end(), b.begin()) << '\n';
      `, out: R`1` }
  ],
  examples: [
    { title: 'Travelling salesman by brute force (n ≤ 8)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n = 4;
            int d[4][4] = {{0, 10, 15, 20}, {10, 0, 35, 25}, {15, 35, 0, 30}, {20, 25, 30, 0}};
            vector<int> order = {1, 2, 3};             // city 0 is fixed as start
            int best = INT_MAX;
            do {
                int cost = d[0][order[0]];
                for (int i = 0; i + 1 < n - 1; i++) cost += d[order[i]][order[i + 1]];
                cost += d[order.back()][0];
                best = min(best, cost);
            } while (next_permutation(order.begin(), order.end()));
            cout << best << '\n';
        }
      `,
      output: R`80` },
    { title: 'Distinct permutations of a word with repeated letters',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            string s = "aab";
            sort(s.begin(), s.end());
            int cnt = 0;
            do { cout << s << ' '; cnt++; } while (next_permutation(s.begin(), s.end()));
            cout << "\n" << cnt << " distinct\n";
        }
      `,
      output: R`
        aab aba baa
        3 distinct
      ` }
  ],
  mistakes: ["Not sorting first — enumeration starts at the current arrangement.", "Using `while (next_permutation(...)) {}` instead of `do { } while` — skips the first permutation.", "Using it for n ≥ 11 (11! ≈ 4·10^7 permutations × n work) — too slow; think DP over subsets (bitmask DP)."],
  alternatives: ["Recursive backtracking ([[recursion]]) — allows pruning.", "Bitmask DP (e.g. TSP in O(2^n · n²)) for n ≤ 20."],
  applications: ["Brute-force checking small cases, trying all orders/assignments, generating the k-th permutation for small n."],
  practice: [
    { title: 'Next arrangement of digits', level: 'Easy',
      task: "Given a number (as a string), print the next larger number with the same digits, or -1.",
      input: R`534976`, output: R`536479`,
      explain: 'Exactly what `next_permutation` computes; if it returns false there is no larger arrangement.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            string s; cin >> s;
            if (next_permutation(s.begin(), s.end())) cout << s << '\n';
            else cout << -1 << '\n';
        }
      ` }
  ],
  related: ['recursion', 'sort', 'bit-manipulation']
});

CP.topic({
  id: 'accumulate',
  title: 'accumulate / partial_sum',
  cat: 'algorithms', kind: 'algorithm', std: 'C++98 (reduce: C++17)', header: '<numeric>',
  aliases: ['std::accumulate', 'sum of array', 'sum of vector', 'total', 'partial_sum', 'prefix sum stl', 'product of array', 'reduce', 'inner_product'],
  tags: ['sum', 'fold', 'cumulative', 'initial value', '0LL', 'product', 'running total'],
  summary: '`accumulate(first, last, init)` folds a range (sum by default). **The type of `init` is the result type** → use `0LL` for big sums.',
  definition: ["`accumulate(first, last, init, op)` computes `init op a0 op a1 ...` from left to right; default `op` is `+`. `partial_sum(first, last, out)` writes running totals (prefix sums). Both in `<numeric>`."],
  purpose: ["One-line sums, products, string concatenations; building prefix sums with `partial_sum`."],
  intuition: ["Start with `init` in your hand and absorb each element one by one."],
  syntax: R`
    #include <numeric>
    long long s = accumulate(v.begin(), v.end(), 0LL);           // 0LL → long long result
    long long p = accumulate(v.begin(), v.end(), 1LL, multiplies<long long>());
    vector<long long> pre(n);
    partial_sum(v.begin(), v.end(), pre.begin());                // pre[i] = v[0] + ... + v[i]
  `,
  functions: [
    { name: 'accumulate', kind: 'algorithm', header: '<numeric>', sig: R`
        template<class InputIt, class T> T accumulate(InputIt first, InputIt last, T init);
        template<class InputIt, class T, class BinaryOp> T accumulate(InputIt first, InputIt last, T init, BinaryOp op);
      `,
      does: 'Left fold of the range starting from `init`.', params: 'Range, initial value (decides the result type!), optional binary operation.', returns: 'Value of type T.', time: 'O(n)',
      notes: '`accumulate(v.begin(), v.end(), 0)` returns an `int` and overflows for big sums even if v contains `long long`! Use `0LL`. With doubles use `0.0`.',
      ex: R`
        vector<int> v = {1000000000, 1000000000, 1000000000};
        cout << accumulate(v.begin(), v.end(), 0LL) << '\n';
        vector<int> w = {1, 2, 3, 4};
        cout << accumulate(w.begin(), w.end(), 1, multiplies<int>()) << '\n';
      `, out: R`
        3000000000
        24
      ` },
    { name: 'partial_sum', kind: 'algorithm', header: '<numeric>', sig: R`template<class InputIt, class OutputIt> OutputIt partial_sum(InputIt first, InputIt last, OutputIt d_first);`,
      does: 'Writes prefix sums: out[i] = a[0] + … + a[i].', params: 'Source range and destination (may be the same range).', returns: 'Iterator past the last written.', time: 'O(n)',
      notes: 'Accumulation uses the element type of the source range: for big sums copy into a `vector<long long>` first.',
      ex: R`
        vector<long long> a = {3, 1, 4, 1, 5};
        partial_sum(a.begin(), a.end(), a.begin());
        for (auto x : a) cout << x << ' ';
        cout << '\n';
      `, out: R`3 4 8 9 14` },
    { name: 'inner_product / adjacent_difference', kind: 'algorithm', header: '<numeric>', sig: R`
        T inner_product(InputIt1 first1, InputIt1 last1, InputIt2 first2, T init);
        OutputIt adjacent_difference(InputIt first, InputIt last, OutputIt d_first);
      `,
      does: '`inner_product`: sum of a[i]·b[i] + init. `adjacent_difference`: out[0] = a[0], out[i] = a[i] − a[i−1] (inverse of partial_sum).', params: 'Ranges, init.', returns: 'Value / iterator.', time: 'O(n)',
      ex: R`
        vector<int> a = {1, 2, 3}, b = {4, 5, 6};
        cout << inner_product(a.begin(), a.end(), b.begin(), 0) << '\n';
        vector<int> c = {2, 5, 9}, d(3);
        adjacent_difference(c.begin(), c.end(), d.begin());
        cout << d[0] << d[1] << d[2] << '\n';
      `, out: R`
        32
        234
      ` }
  ],
  examples: [
    { title: 'Average and prefix sums for range queries',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<long long> a = {5, 8, 2, 7, 3};
            long long total = accumulate(a.begin(), a.end(), 0LL);
            cout << fixed << setprecision(2) << (double)total / a.size() << '\n';

            vector<long long> pre(a.size() + 1, 0);
            partial_sum(a.begin(), a.end(), pre.begin() + 1);       // pre[i] = sum of first i
            int l = 1, r = 3;                                       // sum of a[1..3]
            cout << pre[r + 1] - pre[l] << '\n';
        }
      `,
      output: R`
        5.00
        17
      ` }
  ],
  mistakes: ["`accumulate(..., 0)` → int result → overflow. Use `0LL`.", "Forgetting `#include <numeric>` when not using bits/stdc++.h.", "Calling accumulate inside a loop for range sums (O(n·q)) — use [[prefix-sums]]."],
  alternatives: ["Manual loop.", "`reduce` (C++17, unordered fold, can be parallel).", "[[prefix-sums]] arrays for many range queries."],
  applications: ["Total sums, products, checks like \"is the sum even\", building prefix sums."],
  practice: [
    { title: 'Missing number', level: 'Easy',
      task: "Numbers 1..n appear once except one missing. Given the n−1 others, find the missing number.",
      input: R`
        5
        2 3 1 5
      `, output: R`4`,
      explain: 'Missing = n(n+1)/2 − sum. Use `long long`.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            long long n; cin >> n;
            vector<long long> a(n - 1);
            for (auto &x : a) cin >> x;
            cout << n * (n + 1) / 2 - accumulate(a.begin(), a.end(), 0LL) << '\n';
        }
      ` }
  ],
  related: ['prefix-sums', 'iota', 'difference-array', 'data-types']
});

CP.topic({
  id: 'iota',
  title: 'iota',
  cat: 'algorithms', kind: 'algorithm', std: 'C++11', header: '<numeric>',
  aliases: ['std::iota', 'fill increasing', 'fill 0 to n-1', 'indices', 'sequence', 'range of numbers', 'identity permutation'],
  tags: ['0 1 2 3', 'increasing sequence', 'index array', 'dsu parent init', 'sort indices'],
  summary: 'Fills a range with `v, v+1, v+2, …`. Classic uses: index arrays to sort by value, DSU parent initialisation.',
  definition: ["`iota(first, last, value)` assigns `value`, `value+1`, `value+2`, … to the successive elements (named after the APL ι function)."],
  purpose: ["Create the identity permutation `0..n-1` (sort indices by a key, permutations brute force) and initialise DSU parents `p[i] = i`."],
  intuition: ["Number the seats of a row: 0, 1, 2, …"],
  syntax: R`
    #include <numeric>
    vector<int> idx(n);
    iota(idx.begin(), idx.end(), 0);     // 0 1 2 ... n-1
    iota(par.begin(), par.end(), 0);     // DSU
    iota(p.begin(), p.end(), 1);         // 1 2 ... n
  `,
  functions: [
    { name: 'iota', kind: 'algorithm', header: '<numeric>', sig: R`template<class ForwardIt, class T> void iota(ForwardIt first, ForwardIt last, T value);`,
      does: 'Fills with consecutive increasing values starting at `value` (using `++value`).', params: 'Range and starting value.', returns: 'void', time: 'O(n)',
      ex: R`
        vector<int> v(5);
        iota(v.begin(), v.end(), 3);
        for (int x : v) cout << x << ' ';
        string s(4, ' ');
        iota(s.begin(), s.end(), 'a');
        cout << s << '\n';
      `, out: R`3 4 5 6 7 abcd` }
  ],
  examples: [
    { title: 'Argsort: original positions in sorted order',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> score = {70, 95, 60, 95, 80};
            vector<int> idx(score.size());
            iota(idx.begin(), idx.end(), 0);
            sort(idx.begin(), idx.end(), [&](int i, int j) {
                if (score[i] != score[j]) return score[i] > score[j];   // high score first
                return i < j;                                           // tie: smaller index first
            });
            for (int i : idx) cout << i << ' ';
            cout << '\n';
        }
      `,
      output: R`1 3 4 0 2` }
  ],
  mistakes: ["Forgetting to size the vector before calling `iota` (`vector<int> idx;` is empty → nothing is written).", "Including only `<algorithm>`: `iota` lives in `<numeric>`."],
  alternatives: ["A simple loop `for (int i = 0; i < n; i++) idx[i] = i;`.", "C++20 `views::iota` ranges (C++20 only)."],
  applications: ["Argsort, DSU initialisation ([[dsu]]), permutation brute force ([[next-permutation]])."],
  practice: [
    { title: 'Rank of each element', level: 'Easy',
      task: "Print for each element its rank (1 = smallest) in the array; values are distinct.",
      input: R`
        4
        40 10 30 20
      `, output: R`4 1 3 2`,
      explain: 'Argsort with iota + sort, then rank[idx[k]] = k + 1.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<int> a(n), idx(n), rnk(n);
            for (auto &x : a) cin >> x;
            iota(idx.begin(), idx.end(), 0);
            sort(idx.begin(), idx.end(), [&](int i, int j) { return a[i] < a[j]; });
            for (int k = 0; k < n; k++) rnk[idx[k]] = k + 1;
            for (int i = 0; i < n; i++) cout << rnk[i] << " \n"[i == n - 1];
        }
      ` }
  ],
  related: ['sort', 'dsu', 'accumulate', 'coordinate-compression']
});

CP.topic({
  id: 'unique',
  title: 'unique',
  cat: 'algorithms', kind: 'algorithm', std: 'C++98', header: '<algorithm>',
  aliases: ['std::unique', 'remove duplicates', 'distinct values', 'deduplicate', 'erase unique idiom', 'sort unique erase'],
  tags: ['duplicates', 'consecutive', 'distinct', 'sort unique', 'compress', 'unique_copy'],
  summary: 'Removes **consecutive** duplicates by shifting; returns the new logical end. Idiom: `sort` + `unique` + `erase`.',
  definition: ["`unique(first, last)` removes all but the first element of every group of **consecutive** equal elements, moving kept elements forward. It does **not** change the container size: it returns an iterator to the new end; the tail contains unspecified values. Combine with `erase`."],
  purpose: ["Getting the sorted list of distinct values (coordinate compression), counting distinct elements, collapsing runs (e.g. `aaabbb` → `ab`)."],
  intuition: ["Walk through the list keeping an element only when it differs from the last one kept. After sorting, equal values are adjacent, so this removes all duplicates."],
  syntax: R`
    sort(v.begin(), v.end());
    v.erase(unique(v.begin(), v.end()), v.end());     // the idiom
    int distinct = unique(a, a + n) - a;              // C array: new length
  `,
  functions: [
    { name: 'unique', kind: 'algorithm', header: '<algorithm>', sig: R`
        template<class ForwardIt> ForwardIt unique(ForwardIt first, ForwardIt last);
        template<class ForwardIt, class BinaryPred> ForwardIt unique(ForwardIt first, ForwardIt last, BinaryPred p);
      `,
      does: 'Eliminates consecutive equivalent elements.', params: 'Range; optional equality predicate.', returns: 'Iterator to the new logical end.', time: 'O(n)',
      ex: R`
        vector<int> v = {1, 1, 2, 2, 2, 3, 1};
        auto it = unique(v.begin(), v.end());       // 1 2 3 1 | ? ? ?
        v.erase(it, v.end());
        for (int x : v) cout << x << ' ';
        cout << '\n';
      `, out: R`1 2 3 1` },
    { name: 'unique_copy', kind: 'algorithm', header: '<algorithm>', sig: R`OutputIt unique_copy(InputIt first, InputIt last, OutputIt d_first);`,
      does: 'Copies the range to `d_first` skipping consecutive duplicates (source unchanged).', params: 'Source, destination.', returns: 'End of destination.', time: 'O(n)',
      ex: R`
        string s = "aaabccdd", t;
        unique_copy(s.begin(), s.end(), back_inserter(t));
        cout << t << '\n';
      `, out: R`abcd` }
  ],
  examples: [
    { title: 'Distinct sorted values and their count',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> v = {5, 3, 5, 1, 3, 3, 9};
            sort(v.begin(), v.end());                          // 1 3 3 3 5 5 9
            v.erase(unique(v.begin(), v.end()), v.end());      // 1 3 5 9
            cout << v.size() << ":";
            for (int x : v) cout << ' ' << x;
            cout << '\n';
        }
      `,
      output: R`4: 1 3 5 9` }
  ],
  mistakes: ["Forgetting to sort first — only adjacent duplicates are removed.", "Forgetting the `erase` — `v.size()` doesn't change and garbage remains at the end.", "Using the elements after the returned iterator."],
  alternatives: ["Insert into a [[set-multiset]] (O(n log n), more memory).", "[[unordered-set]] for counting distinct values without order."],
  applications: ["[[coordinate-compression]], counting distinct values, collapsing runs in strings."],
  practice: [
    { title: 'Number of runs', level: 'Easy',
      task: "Count the number of maximal blocks of equal consecutive characters in a string.",
      input: R`aaabbaac`, output: R`4`,
      explain: 'The length after `unique` (without sorting!) equals the number of runs.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            string s; cin >> s;
            cout << unique(s.begin(), s.end()) - s.begin() << '\n';
        }
      ` }
  ],
  related: ['sort', 'remove', 'coordinate-compression', 'set-multiset', 'vector']
});

CP.topic({
  id: 'remove',
  title: 'remove / remove_if (erase-remove)',
  cat: 'algorithms', kind: 'algorithm', std: 'C++98 (erase/erase_if free functions: C++20)', header: '<algorithm>',
  aliases: ['std::remove', 'remove_if', 'erase remove idiom', 'delete elements', 'remove value from vector', 'filter', 'erase_if', 'delete by value'],
  tags: ['erase', 'filter', 'predicate', 'remove all occurrences', 'compact'],
  summary: 'Shifts the elements to keep to the front and returns the new end; pair it with `erase` to actually delete (erase-remove idiom).',
  definition: ["`remove(first, last, value)` / `remove_if(first, last, pred)` move all elements **not** to be removed to the beginning (keeping their order) and return an iterator to the new logical end. Like `unique`, they don't change the container size — call `erase` afterwards. C++20 adds `std::erase(v, value)` / `std::erase_if(v, pred)`."],
  purpose: ["Delete all occurrences of a value or all elements matching a condition in O(n) instead of O(n²) with repeated `erase`."],
  intuition: ["Two fingers: one reads every element, the other writes only the ones you keep. At the end, everything after the writer is junk to cut off."],
  syntax: R`
    v.erase(remove(v.begin(), v.end(), x), v.end());                         // remove all x
    v.erase(remove_if(v.begin(), v.end(), [](int y) { return y < 0; }), v.end());
    s.erase(remove(s.begin(), s.end(), ' '), s.end());                       // strip spaces
    // C++20: erase(v, x);  erase_if(v, pred);
  `,
  functions: [
    { name: 'remove', kind: 'algorithm', header: '<algorithm>', sig: R`template<class ForwardIt, class T> ForwardIt remove(ForwardIt first, ForwardIt last, const T& value);`,
      does: 'Moves elements != value forward; returns the new end.', params: 'Range and value.', returns: 'Iterator (new end).', time: 'O(n)',
      ex: R`
        vector<int> v = {1, 0, 2, 0, 3};
        v.erase(remove(v.begin(), v.end(), 0), v.end());
        for (int x : v) cout << x;
        cout << ' ' << v.size() << '\n';
      `, out: R`123 3` },
    { name: 'remove_if', kind: 'algorithm', header: '<algorithm>', sig: R`template<class ForwardIt, class UnaryPred> ForwardIt remove_if(ForwardIt first, ForwardIt last, UnaryPred p);`,
      does: 'Same with a predicate (removes elements where `p(x)` is true).', params: 'Range, predicate.', returns: 'Iterator (new end).', time: 'O(n)',
      ex: R`
        string s = "C0d3f0rc3s";
        s.erase(remove_if(s.begin(), s.end(), [](char c) { return isdigit(c); }), s.end());
        cout << s << '\n';
      `, out: R`Cdfrcs` },
    { name: 'std::erase / std::erase_if', kind: 'libfn', std: 'C++20', sig: R`template<class T, class U> size_t erase(vector<T>& c, const U& value);   // C++20`,
      does: 'One-call version of the idiom (also for string, deque, list, maps/sets with erase_if). **C++20 only.**', params: 'Container and value/predicate.', returns: 'Number of removed elements.', time: 'O(n)',
      ex: R`
        // C++17-compatible equivalent of C++20 erase(v, 2):
        vector<int> v = {2, 1, 2, 3};
        auto newEnd = remove(v.begin(), v.end(), 2);
        size_t removed = v.end() - newEnd;
        v.erase(newEnd, v.end());
        cout << removed << ' ' << v.size() << '\n';
      `, out: R`2 2` }
  ],
  examples: [
    { title: 'Keep only words of length ≥ 3',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<string> w = {"a", "tree", "is", "big", "ok", "forest"};
            w.erase(remove_if(w.begin(), w.end(), [](const string &s) { return s.size() < 3; }), w.end());
            for (auto &s : w) cout << s << ' ';
            cout << '\n';
        }
      `,
      output: R`tree big forest` }
  ],
  mistakes: ["Calling `remove` without `erase` — size unchanged, junk at the end.", "Erasing in a loop one by one (`v.erase(v.begin() + i)`) → O(n²).", "Using `remove` on `set`/`map` — use their `erase` methods.", "Confusing `std::remove` (algorithm) with the C function `remove(const char*)` that deletes a file."],
  alternatives: ["Build a new vector with the kept elements (also O(n), often clearest).", "`list::remove_if` for linked lists.", "C++20 `std::erase_if`."],
  applications: ["Filtering arrays/strings, removing spaces or punctuation, deleting marked elements after processing."],
  practice: [
    { title: 'Remove vowels', level: 'Easy',
      task: "Delete all vowels (aeiou) from a lowercase string.",
      input: R`competitive`, output: R`cmpttv`,
      explain: 'remove_if with a predicate using `string(\"aeiou\").find(c)`.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            string s; cin >> s;
            const string vow = "aeiou";
            s.erase(remove_if(s.begin(), s.end(), [&](char c) { return vow.find(c) != string::npos; }), s.end());
            cout << s << '\n';
        }
      ` }
  ],
  related: ['unique', 'vector', 'lambdas', 'find']
});

CP.topic({
  id: 'all-any-none-of',
  title: 'all_of / any_of / none_of',
  cat: 'algorithms', kind: 'algorithm', std: 'C++11', header: '<algorithm>',
  aliases: ['all_of', 'any_of', 'none_of', 'check all elements', 'every element', 'some element', 'exists element', 'for all', 'there exists'],
  tags: ['predicate', 'bool', 'condition on all', 'all positive', 'any negative', 'validation'],
  summary: 'Test a predicate over a range: all true? at least one true? none true? Short-circuit, O(n).',
  definition: ["`all_of(first, last, p)` → true if `p` is true for every element (true for an empty range). `any_of` → true if at least one element satisfies `p` (false for empty). `none_of` → true if no element satisfies `p` (true for empty)."],
  purpose: ["Readable checks: \"are all numbers even?\", \"is any cell blocked?\", \"does the string contain no digits?\". Stop at the first counter-example."],
  intuition: ["∀ (for all), ∃ (exists), ¬∃ (none) from logic, as one-line functions."],
  syntax: R`
    bool allPos = all_of(v.begin(), v.end(), [](int x) { return x > 0; });
    bool hasZero = any_of(v.begin(), v.end(), [](int x) { return x == 0; });
    bool noUpper = none_of(s.begin(), s.end(), ::isupper);
  `,
  functions: [
    { name: 'all_of', kind: 'algorithm', header: '<algorithm>', std: 'C++11', sig: R`template<class InputIt, class UnaryPred> bool all_of(InputIt first, InputIt last, UnaryPred p);`,
      does: 'True if `p` holds for all elements (vacuously true if empty).', params: 'Range, predicate.', returns: 'bool', time: 'O(n), stops at first false',
      ex: R`
        vector<int> v = {2, 4, 6};
        cout << all_of(v.begin(), v.end(), [](int x) { return x % 2 == 0; }) << '\n';
      `, out: R`1` },
    { name: 'any_of', kind: 'algorithm', header: '<algorithm>', std: 'C++11', sig: R`template<class InputIt, class UnaryPred> bool any_of(InputIt first, InputIt last, UnaryPred p);`,
      does: 'True if at least one element satisfies `p` (false if empty).', params: 'Range, predicate.', returns: 'bool', time: 'O(n), stops at first true',
      ex: R`
        vector<int> v = {1, 3, 8};
        cout << any_of(v.begin(), v.end(), [](int x) { return x > 5; }) << '\n';
      `, out: R`1` },
    { name: 'none_of', kind: 'algorithm', header: '<algorithm>', std: 'C++11', sig: R`template<class InputIt, class UnaryPred> bool none_of(InputIt first, InputIt last, UnaryPred p);`,
      does: 'True if no element satisfies `p` (true if empty).', params: 'Range, predicate.', returns: 'bool', time: 'O(n)',
      ex: R`
        string s = "hello";
        cout << none_of(s.begin(), s.end(), [](char c) { return isdigit(c); }) << '\n';
      `, out: R`1` }
  ],
  examples: [
    { title: 'Validate input properties',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<vector<int>> tests = {{1, 2, 3}, {4, -1, 2}, {}};
            for (auto &v : tests) {
                bool sortedAsc = is_sorted(v.begin(), v.end());
                bool allPos = all_of(v.begin(), v.end(), [](int x) { return x > 0; });
                bool anyNeg = any_of(v.begin(), v.end(), [](int x) { return x < 0; });
                cout << sortedAsc << allPos << anyNeg << '\n';
            }
        }
      `,
      output: R`
        110
        001
        110
      `,
      after: ['Note the empty range: `all_of` is **true** and `any_of` is **false**.'] }
  ],
  mistakes: ["Forgetting the empty-range convention (all_of → true).", "Passing `isupper` directly can be ambiguous with `<locale>` overloads; wrap it in a lambda or use `::isupper`.", "Calling these inside loops on the same data repeatedly (O(n²))."],
  alternatives: ["[[count]] / `count_if` (`count_if(...) == n`).", "[[find]] / `find_if` (`find_if(...) == end()`).", "A manual loop with a flag and `break`."],
  applications: ["Checking conditions for YES/NO answers, validating that all elements are equal (`all_of(..., x == v[0])`), early termination checks."],
  practice: [
    { title: 'All elements equal?', level: 'Easy',
      task: "Print YES if all n numbers are equal.",
      input: R`
        4
        7 7 7 7
      `, output: R`YES`,
      explain: '`all_of(a.begin(), a.end(), [&](int x) { return x == a[0]; })`.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<int> a(n);
            for (auto &x : a) cin >> x;
            cout << (all_of(a.begin(), a.end(), [&](int x) { return x == a[0]; }) ? "YES" : "NO") << '\n';
        }
      ` }
  ],
  related: ['count', 'find', 'lambdas']
});
