/* =====================  B. STL CONTAINERS (part 2)  ===================== */

CP.topic({
  id: 'deque',
  title: 'deque',
  cat: 'containers', kind: 'container', std: 'C++98', header: '<deque>',
  aliases: ['std::deque', 'double ended queue', 'double-ended queue', 'monotonic deque', '0-1 bfs', 'both ends'],
  tags: ['push_front', 'push_back', 'pop_front', 'pop_back', 'front', 'back', 'sliding window maximum', 'random access'],
  summary: 'Double-ended queue: O(1) insertion/removal at **both** ends plus O(1) random access. Key for sliding-window max/min and 0-1 BFS.',
  definition: [
    "`std::deque<T>` (\"deck\") is a sequence container supporting fast `push_front`, `push_back`, `pop_front`, `pop_back` and indexing `d[i]`. Internally it is a list of fixed-size blocks, so it is not contiguous like `vector` but still offers O(1) random access."
  ],
  purpose: [
    "Whenever you need to add/remove at the front as well as the back: the **monotonic deque** (sliding window maximum/minimum in O(n)), **0-1 BFS** (edges of weight 0 go to the front, weight 1 to the back), simulations of rotating sequences."
  ],
  intuition: ["A line where people may join or leave at either end, and you can still ask \"who is the i-th person?\" instantly."],
  syntax: R`
    #include <deque>
    deque<int> d;
    d.push_back(1);  d.push_front(0);
    d.pop_back();    d.pop_front();
    d.front();  d.back();  d[i];  d.size();  d.empty();
  `,
  functions: [
    { name: 'push_front / push_back', kind: 'method', sig: R`void push_front(const T& v);   void push_back(const T& v);   // + emplace_front/emplace_back`,
      does: 'Insert at the beginning / end.', params: 'Value.', returns: 'void', time: 'O(1)',
      ex: R`
        deque<int> d;
        d.push_back(2); d.push_front(1); d.push_back(3);
        for (int x : d) cout << x << ' ';
        cout << '\n';
      `, out: R`1 2 3` },
    { name: 'pop_front / pop_back', kind: 'method', sig: R`void pop_front();   void pop_back();`,
      does: 'Remove the first / last element.', params: '—', returns: 'void', time: 'O(1)',
      notes: 'Undefined behaviour on an empty deque.',
      ex: R`
        deque<int> d = {1, 2, 3, 4};
        d.pop_front(); d.pop_back();
        cout << d.front() << ' ' << d.back() << '\n';
      `, out: R`2 3` },
    { name: 'operator[] / front / back / size', kind: 'method', sig: R`T& operator[](size_t i);   T& front();   T& back();   size_t size() const;`,
      does: 'Random access and end access.', params: 'Index.', returns: 'Reference / size.', time: 'O(1)',
      ex: R`
        deque<int> d = {5, 6, 7};
        d.push_front(4);
        cout << d[0] << d[3] << ' ' << d.size() << '\n';
      `, out: R`47 4` },
    { name: 'insert / erase', kind: 'method', sig: R`iterator insert(const_iterator pos, const T& v);   iterator erase(const_iterator pos);`,
      does: 'Insert/erase in the middle.', params: 'Iterator position.', returns: 'Iterator.', time: 'O(min(i, n − i))',
      ex: R`
        deque<int> d = {1, 3};
        d.insert(d.begin() + 1, 2);
        d.erase(d.begin());
        cout << d[0] << d[1] << '\n';
      `, out: R`23` }
  ],
  examples: [
    { title: 'Sliding window maximum in O(n)',
      note: 'Keep indices whose values are **decreasing**; the front is the maximum of the current window.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> a = {1, 3, -1, -3, 5, 3, 6, 7};
            int k = 3;
            deque<int> dq;                                      // indices
            for (int i = 0; i < (int)a.size(); i++) {
                while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();   // remove smaller values
                dq.push_back(i);
                if (dq.front() <= i - k) dq.pop_front();                      // out of the window
                if (i >= k - 1) cout << a[dq.front()] << ' ';
            }
            cout << '\n';
        }
      `,
      output: R`3 3 5 5 6 7` },
    { title: '0-1 BFS on a small graph',
      note: 'Edges of weight 0 are pushed to the front, weight 1 to the back → distances in O(V + E).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n = 5;
            vector<vector<pair<int, int>>> adj(n);       // (to, weight 0/1)
            auto add = [&](int u, int v, int w) { adj[u].push_back({v, w}); adj[v].push_back({u, w}); };
            add(0, 1, 1); add(1, 2, 0); add(0, 3, 1); add(3, 4, 1); add(2, 4, 0);

            vector<int> dist(n, INT_MAX);
            deque<int> dq;
            dist[0] = 0; dq.push_back(0);
            while (!dq.empty()) {
                int u = dq.front(); dq.pop_front();
                for (auto [v, w] : adj[u]) if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    if (w == 0) dq.push_front(v); else dq.push_back(v);
                }
            }
            for (int d : dist) cout << d << ' ';
            cout << '\n';
        }
      `,
      output: R`0 1 1 1 1` }
  ],
  mistakes: [
    "Using `vector::insert(v.begin(), x)` repeatedly (O(n) each) when a `deque::push_front` (O(1)) is what you need.",
    "Keeping iterators across `push_front`/`push_back` — all deque iterators are invalidated by insertion at either end (references stay valid).",
    "Using a deque where a vector suffices — deque has a larger memory overhead and is a bit slower for pure back operations."
  ],
  alternatives: ["[[vector]] if you only push/pop at the back.", "[[queue]] / [[stack]] adaptors for restricted access.", "Two stacks to simulate a queue (amortized)."],
  applications: ["Sliding window max/min ([[sliding-window]]).", "0-1 BFS ([[shortest-paths]]).", "Palindrome checking from both ends, rotations."],
  practice: [
    { title: 'Sliding window minimum', level: 'Medium',
      task: "Given n, k and an array, print the minimum of every window of length k.",
      input: R`
        6 2
        4 2 12 3 8 1
      `, output: R`2 2 3 3 1`,
      explain: 'Same as the maximum version with the comparison reversed: pop from the back while `a[back] >= a[i]`.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n, k; cin >> n >> k;
            vector<int> a(n);
            for (auto &x : a) cin >> x;
            deque<int> dq;
            vector<int> res;
            for (int i = 0; i < n; i++) {
                while (!dq.empty() && a[dq.back()] >= a[i]) dq.pop_back();
                dq.push_back(i);
                if (dq.front() <= i - k) dq.pop_front();
                if (i >= k - 1) res.push_back(a[dq.front()]);
            }
            for (size_t i = 0; i < res.size(); i++) cout << res[i] << " \n"[i + 1 == res.size()];
        }
      ` }
  ],
  related: ['queue', 'stack', 'vector', 'sliding-window', 'bfs']
});

CP.topic({
  id: 'priority-queue',
  title: 'priority_queue',
  cat: 'containers', kind: 'adaptor', std: 'C++98', header: '<queue>',
  aliases: ['priority queue', 'heap', 'max heap', 'min heap', 'binary heap', 'pq', 'top k', 'kth largest'],
  tags: ['push', 'pop', 'top', 'greater', 'custom comparator', 'dijkstra', 'k largest', 'merge k sorted', 'scheduling', 'make_heap'],
  summary: 'A binary heap: `top()` is always the **largest** element (or smallest with `greater<>`). Push/pop in O(log n).',
  definition: [
    "`std::priority_queue<T, Container, Compare>` is a **container adaptor** implementing a binary heap. By default it is a **max-heap**: `top()` returns the largest element. With `greater<T>` it becomes a **min-heap**.",
    "Only the top is accessible; no iteration, no search, no decrease-key."
  ],
  purpose: [
    "Repeatedly extract the best element while new elements keep arriving: [[dijkstra]], greedy scheduling (always take the cheapest/earliest), merging k sorted lists, keeping the k largest elements, simulating events in time order."
  ],
  intuition: [
    "A hospital emergency room: patients don't leave in arrival order but by severity — the most urgent (top) is always treated next. Adding a patient or treating one costs O(log n) because the heap is a balanced binary tree of height log n."
  ],
  syntax: R`
    #include <queue>
    priority_queue<int> mx;                                   // max-heap
    priority_queue<int, vector<int>, greater<int>> mn;        // min-heap
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;  // Dijkstra

    pq.push(x);   pq.top();   pq.pop();   pq.size();   pq.empty();

    // custom comparator: returns true if a has LOWER priority than b
    auto cmp = [](const T &a, const T &b) { return a.cost > b.cost; };   // smallest cost on top
    priority_queue<T, vector<T>, decltype(cmp)> q(cmp);
  `,
  functions: [
    { name: 'push / emplace', kind: 'method', sig: R`void push(const T& v);   template<class... Args> void emplace(Args&&...);`,
      does: 'Inserts an element, restoring the heap order.', params: 'Value.', returns: 'void', time: 'O(log n)',
      ex: R`
        priority_queue<int> pq;
        for (int x : {5, 1, 8, 3}) pq.push(x);
        cout << pq.top() << ' ' << pq.size() << '\n';
      `, out: R`8 4` },
    { name: 'top', kind: 'method', sig: R`const T& top() const;`,
      does: 'The highest-priority element (largest for a max-heap).', params: '—', returns: 'Const reference (cannot modify it in place).', time: 'O(1)',
      notes: 'Undefined behaviour on an empty queue.',
      ex: R`
        priority_queue<int, vector<int>, greater<int>> pq;
        for (int x : {5, 1, 8, 3}) pq.push(x);
        cout << pq.top() << '\n';
      `, out: R`1` },
    { name: 'pop', kind: 'method', sig: R`void pop();`,
      does: 'Removes the top element.', params: '—', returns: 'void', time: 'O(log n)',
      ex: R`
        priority_queue<int> pq;
        for (int x : {5, 1, 8, 3}) pq.push(x);
        while (!pq.empty()) { cout << pq.top() << ' '; pq.pop(); }
        cout << '\n';
      `, out: R`8 5 3 1` },
    { name: 'greater<T> / custom comparator', kind: 'libfn', header: '<functional>', sig: R`priority_queue<T, vector<T>, Compare> pq;`,
      does: 'The comparator decides priority: the element that is "largest" according to `Compare` is on top. `less<T>` (default) → max-heap, `greater<T>` → min-heap.',
      params: '`Compare(a, b)` returns true if `a` has **lower** priority than `b`.', returns: '—', time: '—',
      notes: 'The comparator logic is reversed compared to `sort`: a comparator that sorts ascending gives a heap with the **largest** on top.',
      ex: R`
        // pairs ordered by second element, smallest second on top
        auto cmp = [](const pair<int, int> &a, const pair<int, int> &b) { return a.second > b.second; };
        priority_queue<pair<int, int>, vector<pair<int, int>>, decltype(cmp)> pq(cmp);
        pq.push({1, 30}); pq.push({2, 10}); pq.push({3, 20});
        cout << pq.top().first << '\n';
      `, out: R`2` },
    { name: 'make_heap / push_heap / pop_heap', kind: 'algorithm', header: '<algorithm>', sig: R`
        void make_heap(RandomIt first, RandomIt last);
        void push_heap(RandomIt first, RandomIt last);   // after push_back
        void pop_heap(RandomIt first, RandomIt last);    // then pop_back
      `,
      does: 'Heap operations on a plain vector (what priority_queue uses internally). Lets you iterate over the heap\'s elements.',
      params: 'A random-access range.', returns: 'void', time: 'make_heap O(n), push/pop O(log n)',
      ex: R`
        vector<int> h = {3, 1, 4, 1, 5};
        make_heap(h.begin(), h.end());
        cout << h.front() << ' ';
        pop_heap(h.begin(), h.end()); h.pop_back();
        cout << h.front() << '\n';
      `, out: R`5 4` }
  ],
  examples: [
    { title: 'Keep the k largest elements of a stream',
      note: 'A min-heap of size k: its top is the k-th largest so far.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int k = 3;
            vector<int> stream = {5, 12, 3, 8, 20, 7, 15};
            priority_queue<int, vector<int>, greater<int>> pq;
            for (int x : stream) {
                pq.push(x);
                if ((int)pq.size() > k) pq.pop();       // drop the smallest
                if ((int)pq.size() == k) cout << pq.top() << ' ';   // current k-th largest
            }
            cout << '\n';
        }
      `,
      output: R`3 5 8 8 12` },
    { title: 'Greedy: always merge the two smallest (Huffman cost)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<long long> sticks = {4, 3, 2, 6};
            priority_queue<long long, vector<long long>, greater<long long>> pq(sticks.begin(), sticks.end());
            long long cost = 0;
            while (pq.size() > 1) {
                long long a = pq.top(); pq.pop();
                long long b = pq.top(); pq.pop();
                cost += a + b;
                pq.push(a + b);
            }
            cout << cost << '\n';     // 2+3=5, 4+5=9, 6+9=15 → 29
        }
      `,
      output: R`29` }
  ],
  mistakes: [
    "Forgetting the default is a **max**-heap. For Dijkstra you need `greater<>` (or push negative distances).",
    "Writing the custom comparator like for `sort` and getting the opposite order.",
    "Trying to update the priority of an element already inside — impossible. Push a new entry and skip outdated ones when popped (lazy deletion: `if (d != dist[u]) continue;`).",
    "Calling `top()` on an empty heap.",
    "`priority_queue<int, greater<int>>` — the second template argument must be the container: `priority_queue<int, vector<int>, greater<int>>`."
  ],
  alternatives: [
    "[[set-multiset]] — ordered, supports erase of arbitrary elements and access to both min and max (O(log n) but larger constant).",
    "Sorting once when all elements are known in advance.",
    "[[deque]] monotonic queue when elements leave in FIFO order (sliding window)."
  ],
  applications: [
    "[[dijkstra]] and Prim's MST.",
    "Greedy algorithms: scheduling by deadline, minimum cost merging, choosing the best k items ([[greedy]]).",
    "k-th largest/smallest, median maintenance with two heaps.",
    "Event simulation ordered by time."
  ],
  practice: [
    { title: 'Running median', level: 'Hard',
      task: "After each inserted number print the median (for an even count print the smaller middle element).",
      input: R`
        5
        5 15 1 3 8
      `, output: R`5 5 5 3 5`,
      hint: 'Two heaps: a max-heap for the lower half and a min-heap for the upper half, balanced so that `low.size()` is `high.size()` or one more.',
      explain: 'The median is always `low.top()`. Each insertion is O(log n).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            priority_queue<int> low;                                  // max-heap
            priority_queue<int, vector<int>, greater<int>> high;     // min-heap
            for (int i = 0; i < n; i++) {
                int x; cin >> x;
                if (low.empty() || x <= low.top()) low.push(x); else high.push(x);
                if (low.size() > high.size() + 1) { high.push(low.top()); low.pop(); }
                else if (high.size() > low.size()) { low.push(high.top()); high.pop(); }
                cout << low.top() << " \n"[i == n - 1];
            }
        }
      ` },
    { title: 'Minimum number of meeting rooms', level: 'Medium',
      task: "Given n intervals [s, e), print the minimum number of rooms so that no two overlapping meetings share a room.",
      input: R`
        3
        0 30
        5 10
        15 20
      `, output: R`2`,
      explain: 'Sort by start. Keep a min-heap of end times of ongoing meetings; if the earliest end ≤ current start, reuse that room (pop). Push the current end. Answer = maximum heap size.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<pair<int, int>> v(n);
            for (auto &[s, e] : v) cin >> s >> e;
            sort(v.begin(), v.end());
            priority_queue<int, vector<int>, greater<int>> ends;
            size_t best = 0;
            for (auto [s, e] : v) {
                if (!ends.empty() && ends.top() <= s) ends.pop();
                ends.push(e);
                best = max(best, ends.size());
            }
            cout << best << '\n';
        }
      ` }
  ],
  related: ['dijkstra', 'greedy', 'set-multiset', 'queue', 'sort']
});

CP.topic({
  id: 'set-multiset',
  title: 'set / multiset',
  cat: 'containers', kind: 'container', std: 'C++98 (contains: C++20)', header: '<set>',
  aliases: ['set', 'multiset', 'std::set', 'std::multiset', 'ordered set', 'sorted set', 'balanced bst', 'red black tree', 'distinct elements', 'treeset'],
  tags: ['insert', 'erase', 'find', 'count', 'lower_bound', 'upper_bound', 'begin', 'rbegin', 'prev', 'next', 'unique sorted', 'contains', 'smallest greater', 'predecessor', 'successor'],
  summary: 'Sorted containers (balanced BST): insert/erase/find/`lower_bound` in O(log n). `set` keeps unique keys, `multiset` allows duplicates.',
  definition: [
    "`std::set<T>` stores **unique** elements in **sorted order** (implemented as a red-black tree). `std::multiset<T>` is the same but allows **duplicates**.",
    "All main operations — `insert`, `erase`, `find`, `count`, `lower_bound`, `upper_bound` — are **O(log n)**. Iteration visits elements in increasing order. Elements cannot be modified in place (that would break the order); erase and re-insert instead."
  ],
  purpose: [
    "Use a set when you need a **dynamic** collection that stays sorted while you insert and delete: current minimum/maximum, \"smallest element ≥ x\" queries while elements change, removing duplicates, sliding-window medians (multiset), scheduling with free slots."
  ],
  intuition: [
    "A set is an always-sorted bag where each search halves the possibilities (like a dictionary): finding, adding or removing a word costs about log₂(n) steps — about 20 steps for a million elements."
  ],
  syntax: R`
    #include <set>
    set<int> s;                         // unique, ascending
    set<int, greater<int>> sd;          // descending
    multiset<int> ms;                   // duplicates allowed

    s.insert(x);   s.erase(x);   s.count(x);   s.find(x) != s.end();
    *s.begin();                         // minimum
    *s.rbegin();                        // maximum   (or *prev(s.end()))
    auto it = s.lower_bound(x);         // first element >= x
    auto jt = s.upper_bound(x);         // first element >  x
    ms.erase(ms.find(x));               // erase ONE copy from a multiset
  `,
  functions: [
    { name: 'insert / emplace', kind: 'method', sig: R`pair<iterator, bool> insert(const T& v);   // set
iterator insert(const T& v);                 // multiset`,
      does: 'Inserts an element. For `set`, nothing happens if it already exists (`.second` tells whether it was inserted).',
      params: 'Value.', returns: 'set: pair(iterator, inserted?) — multiset: iterator.', time: 'O(log n)',
      ex: R`
        set<int> s;
        s.insert(5); s.insert(1);
        bool added = s.insert(5).second;          // duplicate → false
        multiset<int> ms = {5, 5};
        ms.insert(5);
        cout << s.size() << ' ' << added << ' ' << ms.size() << '\n';
      `, out: R`2 0 3` },
    { name: 'erase', kind: 'method', sig: R`
        size_t erase(const T& key);      // removes ALL elements equal to key, returns how many
        iterator erase(iterator pos);    // removes exactly one element
      `,
      does: 'Removes elements by value or by iterator.', params: 'Key or iterator.', returns: 'Number erased / iterator to the next element.', time: 'O(log n) (+ number erased)',
      notes: '**Multiset trap:** `ms.erase(x)` deletes *all* copies of x. To delete one copy: `ms.erase(ms.find(x))` (check `find` ≠ `end()` first).',
      ex: R`
        multiset<int> ms = {1, 2, 2, 2, 3};
        ms.erase(ms.find(2));     // one copy removed
        cout << ms.count(2) << ' ';
        ms.erase(2);              // all copies removed
        cout << ms.count(2) << ' ' << ms.size() << '\n';
      `, out: R`2 0 2` },
    { name: 'find / count / contains', kind: 'method', sig: R`
        iterator find(const T& key);
        size_t count(const T& key) const;
        bool contains(const T& key) const;   // C++20
      `,
      does: '`find` returns an iterator to the element or `end()`. `count` returns 0/1 for set, number of copies for multiset. `contains` (C++20) returns bool.',
      params: 'Key.', returns: 'Iterator / count / bool.', time: 'find: O(log n); count: O(log n + number of copies)',
      notes: 'Never use `std::find(s.begin(), s.end(), x)` on a set — it is O(n). Use the member `s.find(x)`. In C++17 use `s.count(x)` instead of `contains`.',
      ex: R`
        set<string> s = {"ant", "bee"};
        cout << s.count("bee") << ' ' << (s.find("cat") == s.end()) << '\n';
      `, out: R`1 1` },
    { name: 'lower_bound / upper_bound', kind: 'method', sig: R`
        iterator lower_bound(const T& x);   // first element >= x
        iterator upper_bound(const T& x);   // first element >  x
      `,
      does: 'Binary search inside the tree. Answers "smallest element ≥ x" / "smallest element > x". Use `prev(it)` for "largest element < x" (or ≤ x with upper_bound).',
      params: 'Value x.', returns: 'Iterator (may be `end()` if no such element).', time: 'O(log n)',
      notes: 'Use the **member** `s.lower_bound(x)`. The free function `lower_bound(s.begin(), s.end(), x)` is O(n) on sets because set iterators are not random-access.',
      ex: R`
        set<int> s = {10, 20, 30};
        auto it = s.lower_bound(20);   // 20
        auto jt = s.upper_bound(20);   // 30
        auto kt = s.lower_bound(25);   // 30
        cout << *it << ' ' << *jt << ' ' << *kt << ' ' << *prev(kt) << ' ' << (s.upper_bound(30) == s.end()) << '\n';
      `, out: R`20 30 30 20 1` },
    { name: 'begin / rbegin / prev / next', kind: 'method', sig: R`
        iterator begin();   reverse_iterator rbegin();
        template<class It> It prev(It it, n = 1);   template<class It> It next(It it, n = 1);   // <iterator>
      `,
      does: '`*s.begin()` is the minimum, `*s.rbegin()` the maximum. `prev`/`next` move bidirectional iterators by one step.',
      params: '—', returns: 'Iterators.', time: 'begin/rbegin O(1); next/prev O(1) amortized per step (O(log n) worst)',
      ex: R`
        set<int> s = {7, 2, 9, 4};
        cout << *s.begin() << ' ' << *s.rbegin() << ' ' << *next(s.begin()) << ' ' << *prev(s.end()) << '\n';
      `, out: R`2 9 4 9` },
    { name: 'size / empty / clear', kind: 'method', sig: R`size_t size() const;   bool empty() const;   void clear();`,
      does: 'Size queries and removing all elements.', params: '—', returns: '—', time: 'size/empty O(1), clear O(n)',
      ex: R`
        set<int> s = {1, 2, 3};
        s.clear();
        cout << s.size() << s.empty() << '\n';
      `, out: R`01` }
  ],
  extra: [
    { h: 'Choosing set vs other containers',
      table: { head: ['Need', 'Use'], rows: [
        ['Distinct values, sorted, dynamic', '`set`'],
        ['Values with duplicates, sorted, dynamic, remove one copy', '`multiset` + `erase(find(x))`'],
        ['Only membership tests, no order', '`unordered_set` (average O(1))'],
        ['Static data: sort once and query', 'sorted `vector` + `lower_bound` (faster, less memory)'],
        ['Only min or max repeatedly', '`priority_queue`'],
        ['k-th smallest / index of an element', 'GCC `__gnu_pbds` ordered_set (non-standard) or Fenwick tree']
      ] } }
  ],
  examples: [
    { title: 'Smallest element greater than x, while inserting and deleting',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int q;
            cin >> q;
            set<int> s;
            while (q--) {
                char op; int x;
                cin >> op >> x;
                if (op == '+') s.insert(x);
                else if (op == '-') s.erase(x);
                else {                                       // '?' : smallest element > x
                    auto it = s.upper_bound(x);
                    if (it == s.end()) cout << "none\n";
                    else cout << *it << '\n';
                }
            }
        }
      `,
      input: R`
        7
        + 5
        + 10
        + 1
        ? 4
        - 5
        ? 4
        ? 10
      `,
      output: R`
        5
        10
        none
      ` },
    { title: 'Sliding window: max − min ≤ k with a multiset',
      note: 'Longest subarray whose max − min ≤ k. The multiset holds the current window.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> a = {8, 2, 4, 7, 5, 6, 1};
            int k = 3, best = 0, l = 0;
            multiset<int> win;
            for (int r = 0; r < (int)a.size(); r++) {
                win.insert(a[r]);
                while (*win.rbegin() - *win.begin() > k) {
                    win.erase(win.find(a[l]));          // remove ONE copy
                    l++;
                }
                best = max(best, r - l + 1);
            }
            cout << best << '\n';     // [4 7 5 6]
        }
      `,
      output: R`4` }
  ],
  mistakes: [
    "`ms.erase(x)` on a multiset removes **all** copies — use `ms.erase(ms.find(x))`.",
    "Using `std::lower_bound(s.begin(), s.end(), x)` — O(n) on sets. Use `s.lower_bound(x)`.",
    "Dereferencing `s.end()` or `prev(s.begin())` — check for `end()` / `begin()` first.",
    "Modifying an element through an iterator — elements are const; erase and insert the new value.",
    "Erasing an iterator inside a loop and then using it: write `it = s.erase(it);`.",
    "Using a set when a sorted vector would do: sets are ~5–10× slower and use ~40 bytes per element."
  ],
  alternatives: [
    "[[unordered-set]] — average O(1) membership, no order.",
    "Sorted [[vector]] + [[lower-bound]] for static data.",
    "[[priority-queue]] if only the min/max is needed.",
    "[[fenwick]] / [[segment-tree]] over compressed values for order statistics and counting."
  ],
  applications: [
    "Dynamic predecessor/successor queries (\"closest available seat/slot\").",
    "Maintaining the set of distinct values, MEX with a set of missing values ([[mex]]).",
    "Sliding window with max/min/median using multiset.",
    "Dijkstra with a set (erase old entries) instead of a priority queue."
  ],
  practice: [
    { title: 'Count distinct values', level: 'Easy',
      task: "Print the number of distinct values among n integers.",
      input: R`
        5
        2 3 2 2 3
      `, output: R`2`,
      explain: 'Insert all into a `set` and print `size()`. O(n log n). (Alternative: sort + unique.)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            set<int> s;
            for (int i = 0; i < n; i++) { int x; cin >> x; s.insert(x); }
            cout << s.size() << '\n';
        }
      ` },
    { title: 'Concert tickets', level: 'Medium',
      task: "There are n tickets with prices. Each of m customers, in order, offers a maximum price t and buys the most expensive ticket with price ≤ t (removed afterwards). Print the price paid or -1.",
      input: R`
        5 3
        5 3 7 8 5
        4 8 3
      `, output: R`
        3
        8
        -1
      `,
      explain: 'Multiset of prices. For t: `it = ms.upper_bound(t)`; if `it == begin()` → -1; else take `prev(it)`, print and erase that one copy. O((n + m) log n).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n, m; cin >> n >> m;
            multiset<int> ms;
            for (int i = 0; i < n; i++) { int h; cin >> h; ms.insert(h); }
            for (int i = 0; i < m; i++) {
                int t; cin >> t;
                auto it = ms.upper_bound(t);
                if (it == ms.begin()) { cout << -1 << '\n'; continue; }
                --it;
                cout << *it << '\n';
                ms.erase(it);
            }
        }
      ` }
  ],
  related: ['map-multimap', 'unordered-set', 'lower-bound', 'upper-bound', 'priority-queue', 'mex']
});

CP.topic({
  id: 'map-multimap',
  title: 'map / multimap',
  cat: 'containers', kind: 'container', std: 'C++98 (contains: C++20)', header: '<map>',
  aliases: ['map', 'multimap', 'std::map', 'ordered map', 'dictionary', 'key value', 'associative array', 'treemap', 'frequency map', 'count occurrences'],
  tags: ['operator[]', 'insert', 'erase', 'find', 'count', 'lower_bound', 'upper_bound', 'first second', 'iteration sorted keys', 'frequency', 'occurrences', 'histogram'],
  summary: 'Sorted key → value dictionary (balanced BST): `m[key]`, `find`, `erase`, `lower_bound` in O(log n), iteration in key order.',
  definition: [
    "`std::map<K, V>` stores **key–value pairs** with **unique keys**, sorted by key. Each element is a `pair<const K, V>` (`it->first` is the key, `it->second` the value). `std::multimap` allows equal keys.",
    "`m[key]` returns a reference to the value, **creating it with a default value (0 for numbers) if the key is absent**."
  ],
  purpose: [
    "Count occurrences of values that are too large or not integers for an array (`map<int,int> cnt; cnt[x]++`), map strings to ids, store sparse data, and do ordered queries on keys (`lower_bound`) — e.g. \"the event just before time t\"."
  ],
  intuition: [
    "A real dictionary: words (keys) are kept in alphabetical order and each has a definition (value). Looking up a word is fast because you can jump to the right page (binary search) — O(log n)."
  ],
  syntax: R`
    #include <map>
    map<string, int> m;
    m["apple"] = 3;              // insert or overwrite
    m["pear"]++;                 // creates "pear" with 0, then 1
    if (m.count("kiwi")) ...     // test existence WITHOUT inserting
    auto it = m.find("apple");   // iterator or m.end()
    if (it != m.end()) cout << it->first << ' ' << it->second;
    m.erase("apple");
    for (auto &[key, val] : m) ...   // keys in increasing order (C++17 bindings)
    auto lb = m.lower_bound(k);      // first key >= k
  `,
  functions: [
    { name: 'operator[]', kind: 'method', sig: R`V& operator[](const K& key);`,
      does: 'Returns a reference to the value for `key`; **inserts** `key` with a value-initialised `V` (0, "", empty vector) if absent.',
      params: 'Key.', returns: 'Reference to the value.', time: 'O(log n)',
      notes: 'Merely reading `m[x]` to check existence inserts x → the map grows and iteration/size change. Use `count`/`find` to test.',
      ex: R`
        map<string, int> m;
        m["a"] += 5;
        int v = m["zzz"];         // inserts "zzz" -> 0 !
        cout << m["a"] << ' ' << v << ' ' << m.size() << '\n';
      `, out: R`5 0 2` },
    { name: 'insert / emplace / insert_or_assign', kind: 'method', sig: R`
        pair<iterator, bool> insert(const pair<const K, V>& kv);   // does NOT overwrite
        pair<iterator, bool> insert_or_assign(const K& k, V&& v); // C++17, overwrites
      `,
      does: '`insert` adds a pair if the key is absent (keeps the old value otherwise). `insert_or_assign` (C++17) always sets the value.',
      params: 'Key/value.', returns: 'pair(iterator, inserted?).', time: 'O(log n)',
      ex: R`
        map<int, string> m;
        m.insert({1, "one"});
        m.insert({1, "uno"});            // ignored: key exists
        m.insert_or_assign(2, "two");
        cout << m[1] << ' ' << m[2] << '\n';
      `, out: R`one two` },
    { name: 'find / count / contains', kind: 'method', sig: R`
        iterator find(const K& key);
        size_t count(const K& key) const;
        bool contains(const K& key) const;   // C++20
      `,
      does: 'Look up a key without inserting it.', params: 'Key.', returns: 'Iterator (or `end()`) / 0-1 count / bool.', time: 'O(log n)',
      ex: R`
        map<string, int> age = {{"ann", 20}, {"bob", 31}};
        auto it = age.find("bob");
        if (it != age.end()) cout << it->first << '=' << it->second << ' ';
        cout << age.count("cid") << ' ' << age.size() << '\n';
      `, out: R`bob=31 0 2` },
    { name: 'erase', kind: 'method', sig: R`size_t erase(const K& key);   iterator erase(iterator pos);`,
      does: 'Removes by key (all equal keys for multimap) or by iterator.', params: 'Key / iterator.', returns: 'Count / next iterator.', time: 'O(log n)',
      notes: 'Pattern for frequency maps: `if (--cnt[x] == 0) cnt.erase(x);` keeps `cnt.size()` equal to the number of distinct values.',
      ex: R`
        map<int, int> cnt = {{1, 2}, {5, 1}};
        if (--cnt[5] == 0) cnt.erase(5);
        cout << cnt.size() << '\n';
      `, out: R`1` },
    { name: 'lower_bound / upper_bound', kind: 'method', sig: R`iterator lower_bound(const K& k);   iterator upper_bound(const K& k);`,
      does: 'First key ≥ k / first key > k. With `prev(...)` you get the last key < k / ≤ k.', params: 'Key.', returns: 'Iterator (maybe `end()`).', time: 'O(log n)',
      ex: R`
        map<int, string> ev = {{10, "start"}, {20, "lunch"}, {30, "end"}};
        auto it = ev.upper_bound(25);           // key 30
        cout << prev(it)->second << ' ' << it->second << '\n';   // last event at time <= 25, next one
      `, out: R`lunch end` },
    { name: 'begin / rbegin (min / max key)', kind: 'method', sig: R`iterator begin();   reverse_iterator rbegin();`,
      does: 'Smallest key at `begin()`, largest at `rbegin()`.', params: '—', returns: 'Iterators.', time: 'O(1)',
      ex: R`
        map<int, int> m = {{4, 1}, {2, 7}, {9, 3}};
        cout << m.begin()->first << ' ' << m.rbegin()->first << ' ' << m.rbegin()->second << '\n';
      `, out: R`2 9 3` }
  ],
  examples: [
    { title: 'Count occurrences and print them in sorted order',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n;
            cin >> n;
            map<long long, int> cnt;
            for (int i = 0; i < n; i++) {
                long long x;
                cin >> x;
                cnt[x]++;                       // missing keys start at 0
            }
            for (auto &[value, c] : cnt) cout << value << ": " << c << '\n';

            // most frequent value (smallest on ties)
            auto best = max_element(cnt.begin(), cnt.end(),
                                    [](const auto &a, const auto &b) { return a.second < b.second; });
            cout << "mode = " << best->first << '\n';
        }
      `,
      input: R`
        7
        1000000000000 3 3 -2 1000000000000 3 7
      `,
      output: R`
        -2: 1
        3: 3
        7: 1
        1000000000000: 2
        mode = 3
      ` },
    { title: 'Map strings to ids, then use arrays',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<string> names = {"tom", "ana", "tom", "zed", "ana", "tom"};
            map<string, int> id;
            vector<int> visits;
            for (auto &s : names) {
                if (!id.count(s)) { int nid = id.size(); id[s] = nid; visits.push_back(0); }
                visits[id[s]]++;
            }
            for (auto &[s, i] : id) cout << s << " id=" << i << " visits=" << visits[i] << '\n';
        }
      `,
      output: R`
        ana id=1 visits=2
        tom id=0 visits=3
        zed id=2 visits=1
      ` }
  ],
  mistakes: [
    "Checking existence with `if (m[x])` — inserts x. Use `m.count(x)` or `m.find(x) != m.end()`.",
    "Writing `int id = m.size(); m[s] = id;` as `m[s] = m.size();` — the evaluation order may insert first (since C++17 the right side is evaluated first, but older compilers differ). Compute the size first.",
    "Assuming `map` is O(1) — it is O(log n) with a big constant; for 10^6 operations consider `unordered_map` or sorting.",
    "Iterating and erasing: use `it = m.erase(it);`.",
    "Using `map<int,int>` as a frequency array when values are small (≤ 10^6): a plain array/vector is much faster."
  ],
  alternatives: [
    "[[unordered-map]] — average O(1), unordered (beware of anti-hash tests).",
    "Frequency array/vector when keys are small integers ([[frequency-counting]]).",
    "Sorting + scanning runs of equal values to count occurrences offline.",
    "[[coordinate-compression]] then arrays."
  ],
  applications: [
    "Counting occurrences of large values or strings ([[frequency-counting]]).",
    "Prefix-sum counting: number of subarrays with sum k (`cnt[prefix - k]`) ([[prefix-sums]]).",
    "Sweep line events: `map<int, int> delta; delta[l]++; delta[r+1]--;` then iterate in order.",
    "Ordered lookups: \"the latest value set before time t\"."
  ],
  practice: [
    { title: 'Subarrays with sum k', level: 'Medium',
      task: "Count subarrays whose sum equals k (values may be negative).",
      input: R`
        5 3
        1 2 1 2 1
      `, output: R`4`,
      hint: 'sum(l..r) = P[r] − P[l−1]. For each r count earlier prefixes equal to P[r] − k.',
      explain: 'Keep `map<long long,int> cnt` of prefix sums seen so far, starting with `cnt[0] = 1`. O(n log n).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; long long k; cin >> n >> k;
            map<long long, int> cnt;
            cnt[0] = 1;
            long long pre = 0, ans = 0;
            for (int i = 0; i < n; i++) {
                long long x; cin >> x;
                pre += x;
                auto it = cnt.find(pre - k);
                if (it != cnt.end()) ans += it->second;
                cnt[pre]++;
            }
            cout << ans << '\n';
        }
      ` },
    { title: 'First unique character', level: 'Easy',
      task: "Print the index (0-based) of the first character of a string that appears exactly once, or -1.",
      input: R`loveleetcode`, output: R`2`,
      explain: 'Count with a map (or an array of 26), then scan again.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            string s; cin >> s;
            map<char, int> cnt;
            for (char c : s) cnt[c]++;
            int ans = -1;
            for (int i = 0; i < (int)s.size(); i++) if (cnt[s[i]] == 1) { ans = i; break; }
            cout << ans << '\n';
        }
      ` }
  ],
  related: ['unordered-map', 'set-multiset', 'frequency-counting', 'pair', 'prefix-sums']
});

CP.topic({
  id: 'unordered-set',
  title: 'unordered_set',
  cat: 'containers', kind: 'container', std: 'C++11', header: '<unordered_set>',
  aliases: ['std::unordered_set', 'hash set', 'hashset', 'unordered multiset', 'membership', 'contains', 'seen set'],
  tags: ['insert', 'erase', 'count', 'find', 'reserve', 'hash', 'average O(1)', 'anti hash', 'custom hash'],
  summary: 'Hash table of unique keys: average O(1) `insert`, `erase`, `count`, but no order and O(n) worst case.',
  definition: [
    "`std::unordered_set<T>` stores unique elements in a **hash table**. Operations are **average O(1)** but worst-case O(n) (when many keys collide). There is no ordering: iteration order is unspecified and no `lower_bound` exists. `unordered_multiset` allows duplicates."
  ],
  purpose: [
    "Fast \"have I seen this value?\" checks for large or non-integer values when order doesn't matter: duplicates detection, visited states, two-sum style lookups."
  ],
  intuition: [
    "A hash table is a wall of mailboxes. A hash function turns each value into a mailbox number, so you go straight to the right box instead of searching. If many values land in the same box (collisions), that box becomes a slow list."
  ],
  syntax: R`
    #include <unordered_set>
    unordered_set<int> us;
    us.reserve(1 << 20);       // optional: avoid rehashing
    us.insert(x);   us.erase(x);   us.count(x);   us.find(x) != us.end();
    us.size();   us.empty();
  `,
  functions: [
    { name: 'insert / emplace', kind: 'method', sig: R`pair<iterator, bool> insert(const T& v);`,
      does: 'Adds the value if absent.', params: 'Value.', returns: 'pair(iterator, inserted?).', time: 'Average O(1), worst O(n)',
      ex: R`
        unordered_set<int> s;
        s.insert(3); s.insert(3); s.insert(4);
        cout << s.size() << '\n';
      `, out: R`2` },
    { name: 'count / find / contains', kind: 'method', sig: R`size_t count(const T& k) const;   iterator find(const T& k);   bool contains(const T& k) const; // C++20`,
      does: 'Membership tests.', params: 'Key.', returns: '0/1, iterator or bool.', time: 'Average O(1)',
      ex: R`
        unordered_set<string> seen = {"a", "b"};
        cout << seen.count("a") << seen.count("z") << '\n';
      `, out: R`10` },
    { name: 'erase', kind: 'method', sig: R`size_t erase(const T& k);   iterator erase(iterator pos);`,
      does: 'Removes an element.', params: 'Key / iterator.', returns: 'Count / next iterator.', time: 'Average O(1)',
      ex: R`
        unordered_set<int> s = {1, 2, 3};
        cout << s.erase(2) << s.erase(9) << ' ' << s.size() << '\n';
      `, out: R`10 2` },
    { name: 'reserve / max_load_factor', kind: 'method', sig: R`void reserve(size_t n);   void max_load_factor(float z);`,
      does: 'Pre-size the table for n elements to avoid repeated rehashing (speeds up large inputs).', params: 'Expected number of elements / load factor.', returns: 'void', time: 'O(n)',
      ex: R`
        unordered_set<int> s;
        s.reserve(1000);
        for (int i = 0; i < 1000; i++) s.insert(i * 7);
        cout << s.size() << ' ' << (s.bucket_count() >= 1000) << '\n';
      `, out: R`1000 1` }
  ],
  examples: [
    { title: 'First repeated value',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<long long> a = {7, 1000000000000LL, 3, 7, 3};
            unordered_set<long long> seen;
            for (long long x : a) {
                if (seen.count(x)) { cout << "first repeat: " << x << '\n'; break; }
                seen.insert(x);
            }
        }
      `,
      output: R`first repeat: 7` },
    { title: 'Anti-hack: custom hash (splitmix64)',
      note: 'Codeforces hackers can craft inputs that make the default `std::hash<int>` collide → O(n²). A randomized hash prevents this.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        struct SplitMix {
            static uint64_t splitmix64(uint64_t x) {
                x += 0x9e3779b97f4a7c15ULL;
                x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL;
                x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL;
                return x ^ (x >> 31);
            }
            size_t operator()(uint64_t x) const {
                static const uint64_t SEED = chrono::steady_clock::now().time_since_epoch().count();
                return splitmix64(x + SEED);
            }
        };

        int main() {
            unordered_set<long long, SplitMix> s;
            for (long long x : {5LL, 10LL, 5LL, 1LL << 40}) s.insert(x);
            cout << s.size() << ' ' << s.count(10) << '\n';
        }
      `,
      output: R`3 1` }
  ],
  mistakes: [
    "Assuming iteration order — it is unspecified and may differ between compilers.",
    "No `lower_bound`/`upper_bound`, no min/max — use `set` if you need order.",
    "`unordered_set<pair<int,int>>` does not compile: there is no default hash for pairs. Encode as `long long` (`x * BIG + y`) or write a hash.",
    "Getting hacked on Codeforces with anti-hash tests — use a custom randomized hash.",
    "Forgetting that the constant factor is high; for small integer ranges a `vector<bool>`/array is much faster."
  ],
  alternatives: ["[[set-multiset]] — ordered, guaranteed O(log n).", "Boolean/visited arrays for small ranges.", "Sort + `binary_search` for static data.", "GCC `__gnu_pbds::gp_hash_table` (non-standard, faster)."],
  applications: ["Duplicate detection, visited states in BFS over large state spaces.", "Two-sum lookups (does `k − x` exist?).", "Distinct elements count when order is irrelevant."],
  practice: [
    { title: 'Pair with given sum', level: 'Easy',
      task: "Print YES if two different positions i < j have a[i] + a[j] = k.",
      input: R`
        4 9
        2 7 11 15
      `, output: R`YES`,
      explain: 'Scan left to right; before inserting x check if `k − x` was already seen. O(n) average.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; long long k; cin >> n >> k;
            unordered_set<long long> seen;
            bool ok = false;
            for (int i = 0; i < n; i++) {
                long long x; cin >> x;
                if (seen.count(k - x)) ok = true;
                seen.insert(x);
            }
            cout << (ok ? "YES" : "NO") << '\n';
        }
      ` }
  ],
  related: ['set-multiset', 'unordered-map', 'frequency-counting']
});

CP.topic({
  id: 'unordered-map',
  title: 'unordered_map',
  cat: 'containers', kind: 'container', std: 'C++11', header: '<unordered_map>',
  aliases: ['std::unordered_map', 'hash map', 'hashmap', 'hash table', 'dictionary', 'unordered multimap', 'count occurrences'],
  tags: ['operator[]', 'insert', 'find', 'count', 'erase', 'reserve', 'frequency', 'occurrences', 'two sum', 'custom hash', 'anti hash'],
  summary: 'Hash-table dictionary: average O(1) `m[key]`, `find`, `count`, `erase`. Unordered; vulnerable to anti-hash tests.',
  definition: [
    "`std::unordered_map<K, V>` maps unique keys to values using a **hash table**: average O(1) per operation, worst case O(n). Same interface as `map` (`[]`, `find`, `count`, `erase`, iteration over `pair<const K, V>`) but without ordering or `lower_bound`."
  ],
  purpose: [
    "Fast counting/lookup when keys are big integers or strings and order is irrelevant: frequency of values, prefix-sum counts, memoization of states that don't fit in arrays."
  ],
  intuition: ["Same mailbox wall as `unordered_set`, but each mailbox holds a value next to the key."],
  syntax: R`
    #include <unordered_map>
    unordered_map<long long, int> cnt;
    cnt.reserve(1 << 18);
    cnt[x]++;                         // insert with 0 if missing
    if (cnt.count(x)) ...             // existence without inserting
    auto it = cnt.find(x);
    for (auto &[key, c] : cnt) ...    // arbitrary order
  `,
  functions: [
    { name: 'operator[]', kind: 'method', sig: R`V& operator[](const K& key);`,
      does: 'Access/insert the value of a key (inserts a default value if absent).', params: 'Key.', returns: 'Reference.', time: 'Average O(1)',
      ex: R`
        unordered_map<string, int> m;
        m["x"] += 2; m["x"] += 3;
        cout << m["x"] << ' ' << m.size() << '\n';
      `, out: R`5 1` },
    { name: 'find / count / contains', kind: 'method', sig: R`iterator find(const K& k);   size_t count(const K& k) const;   bool contains(const K& k) const; // C++20`,
      does: 'Lookup without insertion.', params: 'Key.', returns: 'Iterator/count/bool.', time: 'Average O(1)',
      ex: R`
        unordered_map<int, string> m = {{1, "one"}};
        auto it = m.find(1);
        cout << (it != m.end() ? it->second : "?") << ' ' << m.count(2) << '\n';
      `, out: R`one 0` },
    { name: 'erase', kind: 'method', sig: R`size_t erase(const K& k);   iterator erase(iterator pos);`,
      does: 'Removes a key.', params: 'Key / iterator.', returns: 'Count / next iterator.', time: 'Average O(1)',
      ex: R`
        unordered_map<int, int> m = {{1, 1}, {2, 2}};
        m.erase(1);
        cout << m.size() << ' ' << m.count(1) << '\n';
      `, out: R`1 0` },
    { name: 'reserve', kind: 'method', sig: R`void reserve(size_t n);`,
      does: 'Allocate buckets for at least n elements up front — fewer rehashes, noticeably faster for 10^5–10^6 insertions.', params: 'Expected size.', returns: 'void', time: 'O(n)',
      ex: R`
        unordered_map<int, int> m;
        m.reserve(100);
        for (int i = 0; i < 100; i++) m[i] = i * i;
        cout << m[9] << '\n';
      `, out: R`81` }
  ],
  examples: [
    { title: 'Two-sum: indices of two numbers adding to target',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> a = {3, 8, 11, 4, 7};
            int target = 15;
            unordered_map<int, int> pos;               // value → index
            for (int i = 0; i < (int)a.size(); i++) {
                auto it = pos.find(target - a[i]);
                if (it != pos.end()) { cout << it->second << ' ' << i << '\n'; break; }
                pos[a[i]] = i;
            }
        }
      `,
      output: R`2 3` },
    { title: 'Count occurrences (unordered) and sort the answer if needed',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<string> words = {"b", "a", "b", "c", "b", "a"};
            unordered_map<string, int> cnt;
            for (auto &w : words) cnt[w]++;
            vector<pair<string, int>> v(cnt.begin(), cnt.end());
            sort(v.begin(), v.end());                 // deterministic order for printing
            for (auto &[w, c] : v) cout << w << ' ' << c << '\n';
        }
      `,
      output: R`
        a 2
        b 3
        c 1
      ` }
  ],
  mistakes: [
    "Getting TLE on Codeforces due to anti-hash tests — add a randomized custom hash (see [[unordered-set]]) or use `map`.",
    "`unordered_map<pair<int,int>, int>` — no default hash for pair; encode the pair into a `long long` or provide a hash.",
    "Printing in iteration order and expecting sorted output.",
    "Checking existence with `m[x]` (inserts).",
    "Using it with small integer keys — an array is 10–50× faster."
  ],
  alternatives: ["[[map-multimap]] — ordered, O(log n) guaranteed.", "Arrays/vectors for dense small keys.", "Sort + group for offline counting.", "[[coordinate-compression]]."],
  applications: [
    "Frequency counting of big values ([[frequency-counting]]).",
    "Two-sum and complement lookups.",
    "Counting subarrays with a given sum/xor via prefix values.",
    "Memoization with large/sparse states ([[memoization]])."
  ],
  practice: [
    { title: 'Longest subarray with sum 0', level: 'Medium',
      task: "Find the length of the longest subarray with sum 0.",
      input: R`
        8
        15 -2 2 -8 1 7 10 23
      `, output: R`5`,
      explain: 'Equal prefix sums at positions i < j mean the subarray (i, j] sums to 0. Store the **first** index of every prefix value; answer = max j − first[P[j]]. Here −2 2 −8 1 7.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            unordered_map<long long, int> first;
            first[0] = 0;
            long long pre = 0; int best = 0;
            for (int i = 1; i <= n; i++) {
                long long x; cin >> x;
                pre += x;
                auto it = first.find(pre);
                if (it != first.end()) best = max(best, i - it->second);
                else first[pre] = i;
            }
            cout << best << '\n';
        }
      ` }
  ],
  related: ['map-multimap', 'unordered-set', 'frequency-counting', 'prefix-sums', 'memoization']
});
