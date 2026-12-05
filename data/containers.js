/* =====================  B. STL CONTAINERS (part 1)  ===================== */

CP.topic({
  id: 'vector',
  title: 'vector',
  cat: 'containers', kind: 'container', std: 'C++98 (emplace_back: C++11)', header: '<vector>',
  aliases: ['std::vector', 'dynamic array', 'resizable array', 'arraylist', 'list', '2d vector', 'vector of vectors', 'adjacency list'],
  tags: ['push_back', 'emplace_back', 'pop_back', 'size', 'resize', 'assign', 'insert', 'erase', 'clear', 'reserve', 'front', 'back', 'begin', 'end', 'empty', 'matrix', 'grid'],
  summary: 'The default container of competitive programming: a dynamic array with O(1) random access and amortized O(1) `push_back`.',
  definition: [
    "`std::vector<T>` is a **sequence container** storing elements contiguously in memory, like an array whose size can change at run time. It manages its memory automatically and knows its size.",
    "Elements are accessed by index in O(1). Adding/removing at the **end** is amortized O(1); inserting/erasing in the middle is O(n) because later elements shift."
  ],
  purpose: [
    "Use `vector` by default for any list of values: input arrays, adjacency lists (`vector<vector<int>> adj(n)`), DP tables, results to print. It is safer than C arrays (size is known, can be passed to functions, no stack overflow) and almost as fast."
  ],
  intuition: [
    "Imagine a bookshelf with some spare room. `push_back` puts a book in the next free slot. When the shelf is full, the vector buys a shelf **twice as big** and moves all books — expensive, but it happens so rarely that on average each `push_back` costs O(1) (*amortized*)."
  ],
  syntax: R`
    #include <vector>
    vector<int> v;                         // empty
    vector<int> a(n);                      // n zeros
    vector<long long> b(n, -1);            // n copies of -1
    vector<int> c = {3, 1, 4};             // initializer list
    vector<vector<int>> g(n, vector<int>(m, 0));   // n x m grid
    vector<vector<int>> adj(n);            // adjacency list

    v.push_back(x);  v.pop_back();
    v[i];  v.front();  v.back();  v.size();  v.empty();
    for (int x : v) ...                    // iterate
    sort(v.begin(), v.end());              // STL algorithms use begin()/end()
  `,
  functions: [
    { name: 'push_back / emplace_back', kind: 'method', sig: R`
        void push_back(const T& value);
        template<class... Args> T& emplace_back(Args&&... args);   // C++11 (returns reference since C++17)
      `,
      does: 'Appends an element at the end. `emplace_back` constructs it in place from the arguments (handy for pairs/tuples: `v.emplace_back(a, b)`).',
      params: 'The value (or constructor arguments).', returns: 'void / reference to the new element (C++17).', time: 'Amortized O(1)',
      ex: R`
        vector<pair<int, int>> v;
        v.push_back({1, 2});
        v.emplace_back(3, 4);
        cout << v.size() << ' ' << v[1].first << '\n';
      `, out: R`2 3` },
    { name: 'pop_back', kind: 'method', sig: R`void pop_back();`,
      does: 'Removes the last element.', params: '—', returns: 'void (it does NOT return the element — read `back()` first).', time: 'O(1)',
      notes: 'Calling it on an empty vector is undefined behaviour.',
      ex: R`
        vector<int> v = {1, 2, 3};
        int last = v.back();
        v.pop_back();
        cout << last << ' ' << v.size() << '\n';
      `, out: R`3 2` },
    { name: 'size / empty', kind: 'method', sig: R`
        size_t size() const;
        bool empty() const;
      `,
      does: '`size()` returns the number of elements, `empty()` whether it is 0.',
      params: '—', returns: '`size_t` (unsigned!) / `bool`.', time: 'O(1)',
      notes: '`v.size() - 1` is a huge number when the vector is empty (unsigned wrap-around). Use `(int)v.size() - 1`.',
      ex: R`
        vector<int> v;
        cout << v.size() << ' ' << v.empty() << ' ' << (int)v.size() - 1 << '\n';
      `, out: R`0 1 -1` },
    { name: 'operator[] / at / front / back', kind: 'method', sig: R`
        T& operator[](size_t i);      // no bounds check
        T& at(size_t i);              // throws out_of_range
        T& front();  T& back();
      `,
      does: 'Access elements by index, or the first/last element.',
      params: 'Index `i` in `[0, size())`.', returns: 'Reference to the element.', time: 'O(1)',
      notes: '`at()` is useful while debugging: an out-of-bounds index throws instead of silently corrupting memory.',
      ex: R`
        vector<int> v = {5, 6, 7};
        v[0] = 50;
        cout << v[0] << ' ' << v.front() << ' ' << v.back() << ' ' << v.at(1) << '\n';
      `, out: R`50 50 7 6` },
    { name: 'resize / assign', kind: 'method', sig: R`
        void resize(size_t n);              // new elements value-initialised (0)
        void resize(size_t n, const T& value);
        void assign(size_t n, const T& value);   // replace ALL contents with n copies
      `,
      does: '`resize` changes the size (keeps existing elements, adds or drops at the end). `assign` throws away everything and fills with n copies — perfect to reset a vector per test case.',
      params: 'New size, optional value.', returns: 'void', time: 'O(n)',
      ex: R`
        vector<int> v = {1, 2, 3};
        v.resize(5);          // 1 2 3 0 0
        v.resize(2);          // 1 2
        vector<int> w = {9, 9};
        w.assign(3, 7);       // 7 7 7
        cout << v.size() << ' ' << v[1] << ' ' << w[2] << '\n';
      `, out: R`2 2 7` },
    { name: 'insert / erase', kind: 'method', sig: R`
        iterator insert(const_iterator pos, const T& value);
        iterator erase(const_iterator pos);
        iterator erase(const_iterator first, const_iterator last);
      `,
      does: 'Insert before `pos` / erase the element at `pos` (or a range). Elements after the position are shifted.',
      params: 'Iterators: `v.begin() + i` for index i.', returns: 'Iterator to the inserted element / to the element after the erased ones.', time: 'O(n) — linear in the number of elements after pos',
      notes: 'Avoid in loops over big vectors (O(n²)). Erase-by-value uses the erase-remove idiom (see [[remove]]).',
      ex: R`
        vector<int> v = {1, 2, 4};
        v.insert(v.begin() + 2, 3);       // 1 2 3 4
        v.erase(v.begin());               // 2 3 4
        v.erase(v.begin(), v.begin() + 2);// 4
        cout << v.size() << ' ' << v[0] << '\n';
      `, out: R`1 4` },
    { name: 'clear', kind: 'method', sig: R`void clear();`,
      does: 'Removes all elements (size becomes 0; capacity is kept).', params: '—', returns: 'void', time: 'O(n) (destroys the elements; O(1)-ish for ints)',
      ex: R`
        vector<int> v = {1, 2, 3};
        v.clear();
        cout << v.size() << ' ' << v.empty() << '\n';
      `, out: R`0 1` },
    { name: 'begin / end / rbegin / rend', kind: 'method', sig: R`
        iterator begin();  iterator end();          // [begin, end)
        reverse_iterator rbegin();  reverse_iterator rend();
      `,
      does: 'Iterators to the first element and **one past** the last. Used to pass ranges to STL algorithms.',
      params: '—', returns: 'Iterator.', time: 'O(1)',
      ex: R`
        vector<int> v = {3, 1, 2};
        sort(v.begin(), v.end());              // ascending
        sort(v.rbegin(), v.rend());            // descending (sorts the reversed view)
        cout << v[0] << v[1] << v[2] << ' ' << *v.begin() << '\n';
      `, out: R`321 3` },
    { name: 'reserve / capacity', kind: 'method', sig: R`
        void reserve(size_t n);
        size_t capacity() const;
      `,
      does: '`reserve` pre-allocates memory for n elements so that the next `push_back`s do not reallocate. Does not change `size()`.',
      params: 'Desired capacity.', returns: 'void / current capacity.', time: 'O(n) once',
      ex: R`
        vector<int> v;
        v.reserve(1000);
        cout << v.size() << ' ' << (v.capacity() >= 1000) << '\n';
      `, out: R`0 1` }
  ],
  extra: [
    { h: 'Complexity summary',
      table: { head: ['Operation', 'Complexity'], rows: [
        ['`v[i]`, `front()`, `back()`, `size()`', 'O(1)'],
        ['`push_back`, `emplace_back`', 'amortized O(1)'],
        ['`pop_back`', 'O(1)'],
        ['`insert` / `erase` at position i', 'O(n − i)'],
        ['`find` (linear search)', 'O(n)'],
        ['`sort`', 'O(n log n)'],
        ['Copying a vector / passing by value', 'O(n)']
      ] } }
  ],
  examples: [
    { title: 'Read, sort, deduplicate, print',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n;
            cin >> n;
            vector<int> a(n);
            for (auto &x : a) cin >> x;

            sort(a.begin(), a.end());
            a.erase(unique(a.begin(), a.end()), a.end());   // remove duplicates

            cout << a.size() << '\n';
            for (int i = 0; i < (int)a.size(); i++) cout << a[i] << " \n"[i + 1 == (int)a.size()];
        }
      `,
      input: R`
        7
        5 3 5 1 3 3 9
      `,
      output: R`
        4
        1 3 5 9
      ` },
    { title: 'Adjacency list of a graph',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n, m;
            cin >> n >> m;
            vector<vector<int>> adj(n + 1);            // vertices 1..n
            for (int i = 0; i < m; i++) {
                int u, v;
                cin >> u >> v;
                adj[u].push_back(v);
                adj[v].push_back(u);                   // undirected
            }
            for (int u = 1; u <= n; u++) {
                cout << u << ":";
                for (int v : adj[u]) cout << ' ' << v;
                cout << '\n';
            }
        }
      `,
      input: R`
        4 3
        1 2
        1 3
        3 4
      `,
      output: R`
        1: 2 3
        2: 1
        3: 1 4
        4: 3
      ` }
  ],
  mistakes: [
    "`for (int i = 0; i < v.size() - 1; i++)` with an empty vector → `size()-1` wraps to 2^64−1 → crash. Use `(int)v.size() - 1` or `i + 1 < v.size()`.",
    "Accessing `v[i]` on an empty `vector<int> v;` that was never resized — undefined behaviour. Use `vector<int> v(n)` or `push_back`.",
    "Keeping a reference/iterator (`int &x = v[0];`) and then `push_back` → reallocation → dangling reference.",
    "Erasing inside a range-for loop. Use the erase-remove idiom or an index loop that handles the returned iterator.",
    "`vector<bool>` is a special packed bitset: `auto &b = vb[i]` does not work as usual; slower for heavy use — prefer `vector<char>` or `bitset` when speed matters.",
    "Creating `vector<vector<int>>(n, vector<int>(m))` inside a loop of many test cases where n·m is large — allocate once or size per test."
  ],
  alternatives: [
    "[[array]] — fixed size known at compile time.",
    "[[deque]] — O(1) insertion at both ends.",
    "C arrays (see [[arrays-strings]]) — global, slightly faster to declare, but less safe.",
    "`basic_string<int>` — rarely used trick; vector is clearer."
  ],
  applications: [
    "Storing input arrays, results and answers.",
    "Adjacency lists for graphs ([[bfs]], [[dfs]], [[dijkstra]]).",
    "DP tables `vector<vector<long long>> dp(n + 1, vector<long long>(m + 1))`.",
    "Building the sorted unique list for [[coordinate-compression]]."
  ],
  practice: [
    { title: 'Even numbers first', level: 'Easy',
      task: "Read n numbers; print all even numbers in input order, then all odd numbers in input order.",
      input: R`
        6
        3 8 5 2 7 4
      `, output: R`8 2 4 3 5 7`,
      explain: 'Push into two vectors, then print one after the other. (Equivalent: `stable_partition`.)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<int> ev, od;
            for (int i = 0; i < n; i++) { int x; cin >> x; (x % 2 == 0 ? ev : od).push_back(x); }
            for (int x : od) ev.push_back(x);
            for (int i = 0; i < n; i++) cout << ev[i] << " \n"[i + 1 == n];
        }
      ` },
    { title: 'Process queries on a list', level: 'Easy',
      task: "Start with an empty list. Queries: `1 x` append x, `2` remove last, `3` print the last element (or -1 if empty).",
      input: R`
        6
        1 5
        1 7
        3
        2
        3
        2
      `, output: R`
        7
        5
      `,
      explain: 'A vector used as a stack: `push_back`, `pop_back`, `back`.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int q; cin >> q;
            vector<int> v;
            while (q--) {
                int t; cin >> t;
                if (t == 1) { int x; cin >> x; v.push_back(x); }
                else if (t == 2) { if (!v.empty()) v.pop_back(); }
                else cout << (v.empty() ? -1 : v.back()) << '\n';
            }
        }
      ` }
  ],
  related: ['array', 'deque', 'sort', 'unique', 'remove', 'string']
});

CP.topic({
  id: 'array',
  title: 'array',
  cat: 'containers', kind: 'container', std: 'C++11', header: '<array>',
  aliases: ['std::array', 'fixed size array', 'static array container'],
  tags: ['fill', 'size', 'fixed', 'array of arrays', 'map key array', 'compile time size'],
  summary: '`std::array<T, N>` — a fixed-size array with value semantics, `.size()`, comparison operators and STL compatibility.',
  definition: [
    "`std::array<T, N>` wraps a C array of exactly N elements (N known at compile time). Unlike a C array it can be copied, assigned, compared with `==`/`<`, returned from functions, and used as a key in `map`/`set`."
  ],
  purpose: [
    "Small fixed-size records: `array<int, 3>` for (x, y, z) or (dist, row, col) in BFS/Dijkstra, letter counts `array<int, 26>` that can be compared directly (anagram checks), DP states.",
    "Zero overhead compared to C arrays, so it is fast."
  ],
  intuition: [
    "It is just a C array in a box: the box adds a label with the size and lets you copy or compare whole boxes at once."
  ],
  syntax: R`
    #include <array>
    array<int, 5> a{};                 // all zeros (the {} matters for locals!)
    array<int, 3> p = {1, 2, 3};
    array<int, 26> cnt{};              // letter counts
    a.size();  a[0];  a.fill(7);
    vector<array<int, 3>> edges;       // (w, u, v) triples, sortable
    map<array<int, 26>, int> groups;   // usable as a key
  `,
  functions: [
    { name: 'fill', kind: 'method', sig: R`void fill(const T& value);`,
      does: 'Sets all N elements to `value`.', params: 'Value.', returns: 'void', time: 'O(N)',
      ex: R`
        array<int, 4> a;
        a.fill(3);
        cout << a[0] + a[3] << '\n';
      `, out: R`6` },
    { name: 'size / operator[] / front / back / data', kind: 'method', sig: R`
        constexpr size_t size() const noexcept;
        T& operator[](size_t i);   T& at(size_t i);
        T& front();   T& back();   T* data();
      `,
      does: 'Number of elements (always N) and element access.', params: 'Index.', returns: 'Size / references.', time: 'O(1)',
      ex: R`
        array<int, 3> a = {4, 5, 6};
        cout << a.size() << ' ' << a.front() << ' ' << a.back() << '\n';
      `, out: R`3 4 6` },
    { name: 'operator== / operator<', kind: 'operator', sig: R`bool operator==(const array& a, const array& b);  // also <, >, <=, >=, !=`,
      does: 'Compare two arrays element-wise (lexicographically for `<`).', params: 'Two arrays of the same type and size.', returns: 'bool', time: 'O(N)',
      ex: R`
        array<int, 3> a = {1, 2, 3}, b = {1, 2, 4};
        cout << (a == b) << ' ' << (a < b) << '\n';
      `, out: R`0 1` }
  ],
  examples: [
    { title: 'Group anagrams using array<int, 26> as a map key',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<string> words = {"listen", "silent", "enlist", "google", "gogole", "cat"};
            map<array<int, 26>, vector<string>> groups;
            for (auto &w : words) {
                array<int, 26> cnt{};               // {} → zero-initialised
                for (char c : w) cnt[c - 'a']++;
                groups[cnt].push_back(w);
            }
            for (auto &[key, list] : groups) {
                for (auto &w : list) cout << w << ' ';
                cout << '\n';
            }
        }
      `,
      output: R`
        listen silent enlist
        google gogole
        cat
      `,
      after: ["Groups are printed in the order of their **keys** (count arrays compared lexicographically, index 0 = `a` first). `cat` is the only key with a non-zero count for `a`, so its key is the largest and it comes last."] },
    { title: 'Sorting edges stored as array<int, 3>',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<array<int, 3>> edges = {{5, 1, 2}, {1, 2, 3}, {3, 1, 3}};   // {weight, u, v}
            sort(edges.begin(), edges.end());                                 // by weight first
            for (auto [w, u, v] : edges) cout << u << '-' << v << " (" << w << ")\n";
        }
      `,
      output: R`
        2-3 (1)
        1-3 (3)
        1-2 (5)
      ` }
  ],
  mistakes: [
    "`array<int, 26> cnt;` as a **local** variable is NOT zero-initialised — write `array<int, 26> cnt{};`.",
    "The size must be a compile-time constant: `array<int, n>` with a runtime `n` does not compile — use `vector`.",
    "Passing big arrays by value copies them (O(N)); pass by reference."
  ],
  alternatives: ["[[vector]] for runtime sizes.", "C arrays (see [[arrays-strings]]).", "[[tuple]] / [[pair]] / a `struct` for heterogeneous fields."],
  applications: [
    "BFS / Dijkstra states `array<int, 3>{dist, r, c}` inside a `priority_queue`.",
    "Letter frequency signatures (anagram grouping, comparing windows in [[sliding-window]]).",
    "Small matrices for matrix exponentiation (`array<array<long long, 2>, 2>`)."
  ],
  practice: [
    { title: 'Are two strings anagrams?', level: 'Easy',
      task: "Read two lowercase strings; print YES if one is a permutation of the other.",
      input: R`
        listen
        silent
      `, output: R`YES`,
      explain: 'Build two `array<int, 26>` counts and compare them with `==` — O(n + 26).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            string a, b; cin >> a >> b;
            array<int, 26> ca{}, cb{};
            for (char c : a) ca[c - 'a']++;
            for (char c : b) cb[c - 'a']++;
            cout << (ca == cb ? "YES" : "NO") << '\n';
        }
      ` }
  ],
  related: ['vector', 'arrays-strings', 'tuple', 'frequency-counting']
});

CP.topic({
  id: 'string',
  title: 'string',
  cat: 'containers', kind: 'container', std: 'C++98 (some members C++11/17/20)', header: '<string>',
  aliases: ['std::string', 'strings', 'text', 'substring', 'substr', 'getline', 'char', 'palindrome', 'string manipulation', 'split string', 'stringstream'],
  tags: ['length', 'size', 'substr', 'find', 'rfind', 'npos', 'append', 'push_back', 'pop_back', 'insert', 'erase', 'replace', 'compare', 'to_string', 'stoi', 'getline', 'reverse', 'tolower', 'toupper', 'isdigit', 'isalpha', 'concatenation', 'starts_with', 'ends_with'],
  summary: 'Dynamic text: concatenation, `substr`, `find`, comparison, `getline`, character tricks (`c - \'a\'`), and the `npos` sentinel.',
  definition: [
    "`std::string` is a container of `char` that behaves like `vector<char>` with extra text operations: `+` concatenation, `find`, `substr`, comparison operators (lexicographic), I/O with `cin >>` (reads one word) and `getline` (reads a whole line)."
  ],
  purpose: [
    "Most problems have string input (words, binary strings, grids). Knowing the member functions and their complexities avoids TLE (e.g. `s = s + c` in a loop is O(n²), while `s += c` is amortized O(1))."
  ],
  intuition: [
    "A string is a vector of characters, and characters are small numbers: `'a'` = 97 … `'z'` = 122, `'0'` = 48. So `c - 'a'` is a letter index 0..25 and `c - '0'` is a digit's value."
  ],
  syntax: R`
    #include <string>
    string s = "hello", t;
    cin >> t;                     // reads one word (stops at whitespace)
    getline(cin, t);              // reads a whole line (beware of a leftover '\n')
    s.size();  s.length();  s[0];  s.back();
    s += "!";  s.push_back('x');  s.pop_back();
    string sub = s.substr(1, 3);  // from index 1, length 3
    size_t p = s.find("ll");      // index or string::npos
    if (s.find('z') == string::npos) { /* not found */ }
    sort(s.begin(), s.end());   reverse(s.begin(), s.end());
    int d = s[0] - '0';   char c = 'a' + 2;
  `,
  functions: [
    { name: 'size / length', kind: 'method', sig: R`size_t size() const;   size_t length() const;`,
      does: 'Number of characters (both are identical).', params: '—', returns: '`size_t` (unsigned).', time: 'O(1)',
      ex: R`
        string s = "abc";
        cout << s.size() << ' ' << s.length() << '\n';
      `, out: R`3 3` },
    { name: 'substr', kind: 'method', sig: R`string substr(size_t pos = 0, size_t len = npos) const;`,
      does: 'Returns a **new** string with `len` characters starting at `pos` (or until the end).',
      params: '`pos` — start index (≤ size, else throws `out_of_range`); `len` — length, clipped to the end.', returns: 'New string.', time: 'O(len) — it copies!',
      notes: 'The second parameter is a **length**, not an end index (unlike Python/Java).',
      ex: R`
        string s = "competitive";
        cout << s.substr(3, 4) << ' ' << s.substr(7) << '\n';
      `, out: R`peti tive` },
    { name: 'find / rfind', kind: 'method', sig: R`
        size_t find(const string& str, size_t pos = 0) const;   // also find(char c, pos)
        size_t rfind(const string& str, size_t pos = npos) const;
      `,
      does: 'Index of the first (`find`) / last (`rfind`) occurrence of a substring or character, or `string::npos` if absent.',
      params: 'What to search, optional starting position.', returns: '`size_t` index or `string::npos`.', time: 'O(n·m) worst case (naive), usually fast in practice',
      notes: 'Always compare with `string::npos`, never with `-1` stored in an `int` variable of different type. For heavy pattern matching use KMP / Z-function.',
      ex: R`
        string s = "abracadabra";
        cout << s.find("bra") << ' ' << s.rfind("bra") << ' ' << (s.find("xyz") == string::npos) << '\n';
        // count all (overlapping) occurrences
        int cnt = 0;
        for (size_t p = s.find("a"); p != string::npos; p = s.find("a", p + 1)) cnt++;
        cout << cnt << '\n';
      `, out: R`
        1 8 1
        5
      ` },
    { name: 'operator+ / += / append / push_back / pop_back', kind: 'method', sig: R`
        string& operator+=(const string& s);   // also += char
        void push_back(char c);   void pop_back();
        string operator+(const string& a, const string& b);
      `,
      does: 'Concatenation and adding/removing characters at the end.', params: '—', returns: '—', time: '`+=`/`push_back`: amortized O(length added); `a + b`: O(|a| + |b|) (creates a new string)',
      notes: '`s = s + c;` inside a loop copies the whole string each time → O(n²). Use `s += c;`.',
      ex: R`
        string s = "ab";
        s += 'c';
        s += "de";
        s.pop_back();
        string t = s + "-" + s;
        cout << s << ' ' << t << '\n';
      `, out: R`abcd abcd-abcd` },
    { name: 'insert / erase / replace', kind: 'method', sig: R`
        string& insert(size_t pos, const string& str);
        string& erase(size_t pos = 0, size_t len = npos);
        string& replace(size_t pos, size_t len, const string& str);
      `,
      does: 'Insert a string at `pos`, erase `len` characters from `pos`, replace a part by another string.', params: 'Positions/lengths as for `substr`.', returns: 'Reference to the string.', time: 'O(n)',
      ex: R`
        string s = "hello world";
        s.insert(5, ",");          // "hello, world"
        s.erase(0, 1);             // "ello, world"
        s.replace(0, 4, "HELL");   // "HELL, world"
        cout << s << '\n';
      `, out: R`HELL, world` },
    { name: 'compare / operator< / ==', kind: 'operator', sig: R`bool operator<(const string& a, const string& b);   // ==, !=, <=, >, >=`,
      does: 'Lexicographic comparison (dictionary order, by character codes: all uppercase letters come before lowercase).', params: '—', returns: 'bool', time: 'O(min(|a|, |b|))',
      notes: '"10" < "9" is true for strings! Compare numeric strings by length first, then lexicographically.',
      ex: R`
        cout << (string("apple") < "banana") << ' ' << (string("10") < "9") << ' ' << (string("Zoo") < "apple") << '\n';
      `, out: R`1 1 1` },
    { name: 'getline', kind: 'libfn', header: '<string>', sig: R`istream& getline(istream& in, string& str, char delim = '\n');`,
      does: 'Reads characters until the delimiter (default newline) into `str`, including spaces.',
      params: 'Input stream, target string, optional delimiter.', returns: 'The stream (false when nothing could be read).', time: 'O(line length)',
      notes: "After `cin >> n;` the newline is still in the buffer, so the next `getline` returns an empty line. Call `cin.ignore();` (or `getline` once more) first.",
      ex: R`
        istringstream in("3\nhello big world\n");
        int n; in >> n;
        in.ignore();                    // skip the '\n' after 3
        string line; getline(in, line);
        cout << n << " [" << line << "]\n";
      `, out: R`3 [hello big world]` },
    { name: 'stringstream (split by spaces)', kind: 'libfn', header: '<sstream>', sig: R`
        stringstream ss(line);   string word;
        while (ss >> word) { ... }
      `,
      does: 'Treats a string as an input/output stream: easy way to split a line into words or parse numbers.',
      params: 'The string.', returns: 'A stream object.', time: 'O(length), but slower than manual parsing',
      ex: R`
        string line = "12 apples and 7 pears";
        stringstream ss(line);
        string w; int words = 0;
        while (ss >> w) words++;
        cout << words << '\n';
      `, out: R`5` },
    { name: 'tolower / toupper / isdigit / isalpha / isupper / islower', kind: 'libfn', header: '<cctype>', sig: R`
        int tolower(int c);  int toupper(int c);
        int isdigit(int c);  int isalpha(int c);  int isalnum(int c);  int isspace(int c);
      `,
      does: 'Character classification and case conversion (they work on single characters).',
      params: 'A character (as int).', returns: 'Converted character as `int` / non-zero if true.', time: 'O(1)',
      notes: 'They return `int`: write `char c2 = tolower(c);` or cast before printing.',
      ex: R`
        string s = "Hello2U";
        int digits = 0;
        for (char &c : s) { if (isdigit(c)) digits++; c = toupper(c); }
        cout << s << ' ' << digits << '\n';
      `, out: R`HELLO2U 1` },
    { name: 'starts_with / ends_with', kind: 'method', std: 'C++20', sig: R`
        bool starts_with(string_view prefix) const;   // C++20
        bool ends_with(string_view suffix) const;      // C++20
      `,
      does: 'Check prefix / suffix. **C++20 only** — in C++17 use `s.rfind(p, 0) == 0` (prefix) or `s.compare(...)` / `substr`.',
      params: 'Prefix/suffix.', returns: 'bool', time: 'O(length of prefix/suffix)',
      ex: R`
        // C++17 equivalent (works everywhere):
        string s = "codeforces";
        bool pre = s.rfind("code", 0) == 0;
        bool suf = s.size() >= 6 && s.compare(s.size() - 6, 6, "forces") == 0;
        cout << pre << ' ' << suf << '\n';
      `, out: R`1 1` }
  ],
  examples: [
    { title: 'Palindrome check, reversing and counting letters',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            string s;
            cin >> s;
            string r(s.rbegin(), s.rend());               // reversed copy
            cout << (s == r ? "palindrome" : "not palindrome") << '\n';

            int cnt[26] = {};
            for (char c : s) cnt[c - 'a']++;
            for (int i = 0; i < 26; i++)
                if (cnt[i]) cout << char('a' + i) << cnt[i] << ' ';
            cout << '\n';
        }
      `,
      input: R`racecar`,
      output: R`
        palindrome
        a2 c2 e1 r2
      ` },
    { title: 'Reading lines and splitting words',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n;
            cin >> n;
            cin.ignore();                       // consume the end of the first line
            for (int i = 0; i < n; i++) {
                string line;
                getline(cin, line);
                stringstream ss(line);
                string w, longest;
                while (ss >> w) if (w.size() > longest.size()) longest = w;
                cout << longest << '\n';
            }
        }
      `,
      input: R`
        2
        the quick brown fox
        learning programming is fun
      `,
      output: R`
        quick
        programming
      ` }
  ],
  mistakes: [
    "`s = s + c` in a loop is O(n²) — use `s += c`.",
    "Treating the second argument of `substr` as an end index.",
    "Comparing `find` result with `-1` stored in an `int` and mixing types, or forgetting to check `npos` before using the index.",
    "Mixing `cin >>` and `getline` without `cin.ignore()` — reads an empty line.",
    "Calling `s.size() - 1` on an empty string (unsigned wrap-around).",
    "Comparing numeric strings lexicographically (\"10\" < \"9\").",
    "Using `s.find()` in a loop for pattern matching on 10^5-length strings — may be O(n·m). Use KMP / Z-function / hashing.",
    "Printing `toupper(c)` directly prints a number (it returns `int`) — cast to `char`."
  ],
  alternatives: [
    "`string_view` (C++17) — non-owning view, substrings in O(1) without copying.",
    "`char[]` C-strings with `scanf` for extreme I/O speed.",
    "`vector<char>` — same performance, fewer text helpers.",
    "Rolling hash / KMP / Z-function for advanced pattern matching (custom algorithms)."
  ],
  applications: [
    "Palindromes, anagrams, frequency of letters ([[frequency-counting]]).",
    "Binary strings: counting 0/1, flipping, prefix sums over characters.",
    "Big numbers given as strings (digit sums, divisibility by 3/9 via digit sum).",
    "Grids given as `vector<string>`."
  ],
  practice: [
    { title: 'Compress runs', level: 'Easy',
      task: "Compress a string by replacing runs of equal letters with letter + count: `aaabcc` → `a3b1c2`.",
      input: R`aaabcc`, output: R`a3b1c2`,
      explain: 'Walk with index i, extend j while `s[j] == s[i]`, append `s[i]` and `j - i`, jump i = j. O(n).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            string s; cin >> s;
            string out;
            for (size_t i = 0; i < s.size();) {
                size_t j = i;
                while (j < s.size() && s[j] == s[i]) j++;
                out += s[i];
                out += to_string(j - i);
                i = j;
            }
            cout << out << '\n';
        }
      ` },
    { title: 'Count occurrences of a word', level: 'Easy',
      task: "Given text s and pattern p (no spaces), count (possibly overlapping) occurrences of p in s.",
      input: R`
        aaaa
        aa
      `, output: R`3`,
      explain: 'Loop `pos = s.find(p, pos + 1)` until `npos`. Starting the next search at `pos + 1` allows overlaps.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            string s, p; cin >> s >> p;
            int cnt = 0;
            for (size_t pos = s.find(p); pos != string::npos; pos = s.find(p, pos + 1)) cnt++;
            cout << cnt << '\n';
        }
      ` },
    { title: 'Sum of digits of a huge number', level: 'Easy',
      task: "A number has up to 10^5 digits. Print YES if it is divisible by 3.",
      input: R`123456789123456789`, output: R`YES`,
      explain: 'A number is divisible by 3 iff its digit sum is. Read it as a string; sum `c - \'0\'`.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            string s; cin >> s;
            long long sum = 0;
            for (char c : s) sum += c - '0';
            cout << (sum % 3 == 0 ? "YES" : "NO") << '\n';
        }
      ` }
  ],
  related: ['vector', 'reverse', 'frequency-counting', 'data-types', 'fast-io']
});

CP.topic({
  id: 'pair',
  title: 'pair',
  cat: 'containers', kind: 'container', std: 'C++98 (structured bindings: C++17)', header: '<utility>',
  aliases: ['std::pair', 'make_pair', 'first second', 'two values', 'coordinate pair', 'pii', 'return two values'],
  tags: ['first', 'second', 'make_pair', 'structured binding', 'compare pairs', 'sort pairs', 'tie'],
  summary: 'A struct of two values `first` and `second`, compared lexicographically — ideal for (value, index), (x, y), (dist, node).',
  definition: [
    "`std::pair<A, B>` holds two values, `first` (type A) and `second` (type B). Pairs compare **lexicographically**: first by `first`, and if equal by `second`."
  ],
  purpose: [
    "Store related values together and sort them easily: (value, original index), (start, end) intervals, (distance, vertex) in Dijkstra's priority queue, (x, y) points, map entries."
  ],
  intuition: [
    "A pair is a two-slot box. Sorting boxes compares the first slot, and only looks at the second slot to break ties — exactly like sorting names by last name, then by first name."
  ],
  syntax: R`
    #include <utility>
    pair<int, int> p = {3, 4};
    pair<string, int> q("bob", 7);
    auto r = make_pair(1, 2.5);           // pair<int, double>
    p.first;  p.second;
    auto [x, y] = p;                      // structured binding (C++17)
    vector<pair<int, int>> v;  v.push_back({a, i});
    sort(v.begin(), v.end());             // by first, then second
    using pii = pair<int, int>;           // common alias
  `,
  functions: [
    { name: 'make_pair', kind: 'libfn', header: '<utility>', sig: R`template<class T1, class T2> pair<V1, V2> make_pair(T1&& a, T2&& b);`,
      does: 'Creates a pair, deducing the types. In modern C++ `{a, b}` or `pair(a, b)` (C++17 CTAD) are usually shorter.',
      params: 'The two values.', returns: 'A pair.', time: 'O(1)',
      ex: R`
        auto p = make_pair(5, string("five"));
        cout << p.first << ' ' << p.second << '\n';
      `, out: R`5 five` },
    { name: 'first / second', kind: 'method', sig: R`T1 first;   T2 second;   // public data members`,
      does: 'The two stored values (public members, not functions — no parentheses).', params: '—', returns: '—', time: 'O(1)',
      ex: R`
        pair<int, int> p = {1, 2};
        p.second += 10;
        cout << p.first << ' ' << p.second << '\n';
      `, out: R`1 12` },
    { name: 'comparison operators', kind: 'operator', sig: R`bool operator<(const pair& a, const pair& b);  // ==, !=, <, <=, >, >=`,
      does: 'Lexicographic comparison: `a < b` iff `a.first < b.first`, or they are equal and `a.second < b.second`.',
      params: '—', returns: 'bool', time: 'O(1) for simple types',
      ex: R`
        cout << (make_pair(1, 9) < make_pair(2, 0)) << ' ' << (make_pair(1, 2) < make_pair(1, 3)) << '\n';
      `, out: R`1 1` },
    { name: 'structured bindings', kind: 'language', std: 'C++17', sig: R`auto [a, b] = p;    for (auto &[key, val] : m) ...`,
      does: 'Unpack a pair/tuple/array/struct into named variables.', params: '—', returns: '—', time: 'O(1)',
      ex: R`
        vector<pair<string, int>> v = {{"x", 1}, {"y", 2}};
        for (auto &[name, val] : v) val *= 10;
        auto [n0, v0] = v[0];
        cout << n0 << v0 << ' ' << v[1].second << '\n';
      `, out: R`x10 20` }
  ],
  examples: [
    { title: 'Sort values but remember their original positions',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n;
            cin >> n;
            vector<pair<int, int>> v(n);          // (value, index)
            for (int i = 0; i < n; i++) { cin >> v[i].first; v[i].second = i + 1; }
            sort(v.begin(), v.end());
            for (auto [val, idx] : v) cout << val << "@" << idx << ' ';
            cout << '\n';
        }
      `,
      input: R`
        4
        30 10 20 10
      `,
      output: R`10@2 10@4 20@3 30@1` },
    { title: 'Sort by second element, descending',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<pair<string, int>> score = {{"ann", 70}, {"bob", 95}, {"cid", 80}};
            sort(score.begin(), score.end(), [](const auto &a, const auto &b) {
                return a.second > b.second;
            });
            for (auto &[name, s] : score) cout << name << ' ' << s << '\n';
        }
      `,
      output: R`
        bob 95
        cid 80
        ann 70
      ` }
  ],
  mistakes: [
    "Writing `p.first()` — `first`/`second` are data members, not functions.",
    "Forgetting that default sort uses `first` THEN `second`; if you want ties kept in input order use [[stable-sort]] with a comparator on `first` only.",
    "Deeply nested pairs (`pair<int, pair<int, int>>`) are hard to read: use `array<int, 3>`, `tuple` or a `struct`.",
    "Reading `cin >> p` doesn't work — read `p.first` and `p.second` separately."
  ],
  alternatives: ["[[tuple]] — three or more values.", "`array<int, 3>` — several values of the same type.", "A named `struct` with `operator<` — most readable for complex records."],
  applications: [
    "(value, index) to sort while remembering positions.",
    "Intervals (l, r) sorted by start or end ([[greedy]] interval scheduling).",
    "`priority_queue<pair<long long, int>, vector<...>, greater<...>>` in [[dijkstra]].",
    "Grid coordinates (r, c) in [[bfs]] queues; map/set entries."
  ],
  practice: [
    { title: 'Closest pair of values', level: 'Easy',
      task: "Given n numbers, print the 1-based indices (smaller index first) of two elements with the minimum absolute difference.",
      input: R`
        5
        10 3 21 9 30
      `, output: R`1 4`,
      explain: 'Sort (value, index) pairs; the closest values are adjacent after sorting. O(n log n). Here 9 and 10 (indices 4 and 1).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<pair<long long, int>> v(n);
            for (int i = 0; i < n; i++) { cin >> v[i].first; v[i].second = i + 1; }
            sort(v.begin(), v.end());
            int best = 1;
            for (int i = 1; i < n; i++)
                if (v[i].first - v[i - 1].first < v[best].first - v[best - 1].first) best = i;
            int a = v[best - 1].second, b = v[best].second;
            cout << min(a, b) << ' ' << max(a, b) << '\n';
        }
      ` }
  ],
  related: ['tuple', 'sort', 'map-multimap', 'priority-queue', 'dijkstra']
});

CP.topic({
  id: 'tuple',
  title: 'tuple',
  cat: 'containers', kind: 'container', std: 'C++11 (structured bindings: C++17)', header: '<tuple>',
  aliases: ['std::tuple', 'make_tuple', 'tie', 'get', 'triple', 'multiple return values'],
  tags: ['get<0>', 'tie', 'make_tuple', 'structured binding', 'compare tuples', 'three values'],
  summary: 'A fixed-size group of values of possibly different types, accessed with `get<i>` or structured bindings; compared lexicographically.',
  definition: [
    "`std::tuple<T1, T2, ..., Tn>` generalises `pair` to any number of elements. Elements are accessed with `get<index>(t)` (index must be a compile-time constant) or unpacked with `auto [a, b, c] = t;`. Comparison is lexicographic."
  ],
  purpose: [
    "Sorting records by several keys at once, returning several values from a function, storing states like (dist, x, y) in queues.",
    "`tie` creates a tuple of references, handy to compare by multiple keys in a comparator: `return tie(a.x, a.y) < tie(b.x, b.y);`."
  ],
  intuition: ["A pair with more slots. The comparison checks slot 0, then slot 1, then slot 2 … like sorting by year, then month, then day."],
  syntax: R`
    #include <tuple>
    tuple<int, string, double> t = {1, "a", 2.5};
    auto u = make_tuple(3, 'x', 7LL);
    get<0>(t) = 5;                        // access by compile-time index
    auto [id, name, val] = t;             // C++17
    int a; string b; double c;
    tie(a, b, c) = t;                     // unpack into existing variables
    tie(a, ignore, c) = t;                // skip a field
  `,
  functions: [
    { name: 'make_tuple', kind: 'libfn', header: '<tuple>', sig: R`template<class... Types> tuple<VTypes...> make_tuple(Types&&... args);`,
      does: 'Builds a tuple deducing the element types.', params: 'Values.', returns: 'A tuple.', time: 'O(1)',
      ex: R`
        auto t = make_tuple(1, 2.5, string("x"));
        cout << get<0>(t) << ' ' << get<1>(t) << ' ' << get<2>(t) << '\n';
      `, out: R`1 2.5 x` },
    { name: 'get<i>', kind: 'libfn', header: '<tuple>', sig: R`template<size_t I, class... Types> auto& get(tuple<Types...>& t);`,
      does: 'Access the I-th element (also works on `pair` and `array`).', params: 'Compile-time index I.', returns: 'Reference to the element.', time: 'O(1)',
      notes: '`get<i>(t)` with a runtime variable `i` does not compile.',
      ex: R`
        tuple<int, int, int> t = {1, 2, 3};
        get<2>(t) = 30;
        cout << get<0>(t) + get<2>(t) << '\n';
      `, out: R`31` },
    { name: 'tie', kind: 'libfn', header: '<tuple>', sig: R`template<class... Types> tuple<Types&...> tie(Types&... args) noexcept;`,
      does: 'Creates a tuple of **references**: unpack a tuple/pair into existing variables, or compare several fields lexicographically.',
      params: 'Variables (lvalues).', returns: 'Tuple of references.', time: 'O(1)',
      ex: R`
        struct P { int x, y; };
        vector<P> v = {{2, 1}, {1, 5}, {1, 2}};
        sort(v.begin(), v.end(), [](const P &a, const P &b) { return tie(a.x, a.y) < tie(b.x, b.y); });
        for (auto &p : v) cout << p.x << p.y << ' ';
        cout << '\n';
      `, out: R`12 15 21` }
  ],
  examples: [
    { title: 'Sort students by (grade desc, age asc, name asc)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<tuple<int, int, string>> v = {
                {90, 20, "eve"}, {85, 19, "dan"}, {90, 19, "bob"}, {90, 19, "amy"}};
            // negate the grade so that ascending tuple order = grade descending
            for (auto &t : v) get<0>(t) = -get<0>(t);
            sort(v.begin(), v.end());
            for (auto &[g, age, name] : v) cout << name << ' ' << -g << ' ' << age << '\n';
        }
      `,
      output: R`
        amy 90 19
        bob 90 19
        eve 90 20
        dan 85 19
      ` },
    { title: 'Returning several values from a function',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        tuple<int, int, long long> stats(const vector<int> &a) {
            int mn = *min_element(a.begin(), a.end());
            int mx = *max_element(a.begin(), a.end());
            long long sum = accumulate(a.begin(), a.end(), 0LL);
            return {mn, mx, sum};
        }

        int main() {
            auto [mn, mx, sum] = stats({4, -2, 9, 1});
            cout << mn << ' ' << mx << ' ' << sum << '\n';
        }
      `,
      output: R`-2 9 12` }
  ],
  mistakes: [
    "Using a runtime index with `get<i>` — must be a constant.",
    "`tie` on temporaries (`tie(f(), g())`) does not compile: it needs variables.",
    "Readability: `get<2>(t)` is cryptic; with more than 3 fields a `struct` is clearer."
  ],
  alternatives: ["[[pair]] for two values.", "`array<T, N>` when all types are the same.", "A `struct` with named fields."],
  applications: [
    "Edges `(w, u, v)` for Kruskal sorted by weight.",
    "States `(dist, row, col)` in Dijkstra on grids.",
    "Multi-key comparators using `tie(...)`."
  ],
  practice: [
    { title: 'Sort events', level: 'Easy',
      task: "Each event has (day, priority, name). Sort by day ascending, then priority descending, then name ascending. Print names.",
      input: R`
        4
        2 1 cleanup
        1 5 deploy
        2 3 review
        1 5 backup
      `, output: R`
        backup
        deploy
        review
        cleanup
      `,
      explain: 'Store `tuple<int,int,string>` with priority negated, then default sort.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<tuple<int, int, string>> e(n);
            for (auto &[d, p, s] : e) { cin >> d >> p >> s; p = -p; }
            sort(e.begin(), e.end());
            for (auto &[d, p, s] : e) cout << s << '\n';
        }
      ` }
  ],
  related: ['pair', 'array', 'sort', 'lambdas']
});

CP.topic({
  id: 'stack',
  title: 'stack',
  cat: 'containers', kind: 'adaptor', std: 'C++98', header: '<stack>',
  aliases: ['std::stack', 'lifo', 'last in first out', 'monotonic stack', 'balanced parentheses', 'brackets', 'undo'],
  tags: ['push', 'pop', 'top', 'empty', 'size', 'next greater element', 'parentheses matching', 'expression evaluation', 'monotone stack'],
  summary: 'LIFO container adaptor: `push`, `pop`, `top` in O(1). Used for bracket matching, monotonic stacks (next greater element) and iterative DFS.',
  definition: [
    "`std::stack<T>` is a **container adaptor** providing Last-In-First-Out access: you can only see and remove the most recently added element. By default it is built on a `deque<T>`.",
    "It offers `push`, `pop`, `top`, `empty`, `size` — no iteration, no random access."
  ],
  purpose: [
    "Whenever the most recent unfinished item must be handled first: matching brackets, undo operations, evaluating expressions, simulating recursion (iterative DFS), and the very important **monotonic stack** technique (nearest smaller/greater element in O(n))."
  ],
  intuition: [
    "A stack of plates: you put plates on top and take from the top. The plate you put last is the first one you take."
  ],
  syntax: R`
    #include <stack>
    stack<int> st;
    st.push(5);          // add on top
    st.top();            // read top (must not be empty)
    st.pop();            // remove top (returns nothing)
    st.empty();  st.size();
    while (!st.empty()) { int x = st.top(); st.pop(); ... }
  `,
  functions: [
    { name: 'push / emplace', kind: 'method', sig: R`void push(const T& value);   template<class... Args> void emplace(Args&&... args);`,
      does: 'Adds an element on top.', params: 'Value / constructor arguments.', returns: 'void (emplace returns reference since C++17)', time: 'O(1) amortized',
      ex: R`
        stack<pair<int, int>> st;
        st.push({1, 2});
        st.emplace(3, 4);
        cout << st.top().first << ' ' << st.size() << '\n';
      `, out: R`3 2` },
    { name: 'top', kind: 'method', sig: R`T& top();`,
      does: 'Returns a reference to the top element.', params: '—', returns: 'Reference.', time: 'O(1)',
      notes: 'Undefined behaviour (usually crash) on an empty stack — always check `empty()` first.',
      ex: R`
        stack<int> st;
        st.push(1); st.push(2);
        st.top() = 20;
        cout << st.top() << '\n';
      `, out: R`20` },
    { name: 'pop', kind: 'method', sig: R`void pop();`,
      does: 'Removes the top element.', params: '—', returns: 'void — read `top()` before popping.', time: 'O(1)',
      ex: R`
        stack<int> st;
        for (int i = 1; i <= 3; i++) st.push(i);
        while (!st.empty()) { cout << st.top() << ' '; st.pop(); }
        cout << '\n';
      `, out: R`3 2 1` },
    { name: 'empty / size', kind: 'method', sig: R`bool empty() const;   size_t size() const;`,
      does: 'Whether the stack is empty / number of elements.', params: '—', returns: 'bool / size_t', time: 'O(1)',
      ex: R`
        stack<int> st;
        cout << st.empty() << ' ' << st.size() << '\n';
      `, out: R`1 0` }
  ],
  examples: [
    { title: 'Balanced brackets',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        bool balanced(const string &s) {
            stack<char> st;
            for (char c : s) {
                if (c == '(' || c == '[' || c == '{') st.push(c);
                else {
                    if (st.empty()) return false;
                    char o = st.top(); st.pop();
                    if ((c == ')' && o != '(') || (c == ']' && o != '[') || (c == '}' && o != '{')) return false;
                }
            }
            return st.empty();          // nothing left open
        }

        int main() {
            for (string s : {"([]{})", "([)]", "((", "{[()()]}"})
                cout << s << " -> " << (balanced(s) ? "YES" : "NO") << '\n';
        }
      `,
      output: R`
        ([]{}) -> YES
        ([)] -> NO
        (( -> NO
        {[()()]} -> YES
      ` },
    { title: 'Monotonic stack: next greater element in O(n)',
      note: 'Keep indices whose next greater element has not been found yet; their values are decreasing from bottom to top.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> a = {2, 7, 3, 5, 4, 6, 8};
            int n = a.size();
            vector<int> nge(n, -1);
            stack<int> st;                              // indices
            for (int i = 0; i < n; i++) {
                while (!st.empty() && a[st.top()] < a[i]) {
                    nge[st.top()] = a[i];               // a[i] is the answer for st.top()
                    st.pop();
                }
                st.push(i);
            }
            for (int x : nge) cout << x << ' ';
            cout << '\n';
        }
      `,
      output: R`7 8 5 6 6 8 -1`,
      after: ['Each index is pushed and popped at most once → **O(n)** total, even though there is a nested `while`.'] }
  ],
  mistakes: [
    "Calling `top()` or `pop()` on an empty stack — always check `empty()`.",
    "Expecting `pop()` to return the value.",
    "Trying to iterate over a stack — not possible; use a `vector` with `push_back`/`pop_back`/`back` if you also need iteration.",
    "In monotonic-stack problems, mixing up `<` and `<=` changes how equal elements are handled (strictly greater vs greater-or-equal)."
  ],
  alternatives: [
    "`vector` used as a stack (`push_back`, `pop_back`, `back`) — same speed, plus iteration and indexing. Many CP coders prefer it.",
    "Recursion — uses the call stack implicitly ([[recursion]])."
  ],
  applications: [
    "Bracket sequences, valid parentheses, longest valid substring.",
    "Next/previous greater/smaller element; largest rectangle in histogram; stock span.",
    "Iterative DFS ([[dfs]]); expression evaluation (shunting-yard).",
    "Undo/rollback (e.g. DSU with rollback)."
  ],
  practice: [
    { title: 'Remove adjacent duplicates', level: 'Easy',
      task: "Repeatedly delete two adjacent equal letters until impossible. Print the result (or `EMPTY`).",
      input: R`abbaca`, output: R`ca`,
      explain: 'Scan with a stack: if the top equals the current letter, pop; otherwise push. The stack content is the answer. O(n).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            string s; cin >> s;
            string st;                            // string used as a stack
            for (char c : s) {
                if (!st.empty() && st.back() == c) st.pop_back();
                else st.push_back(c);
            }
            cout << (st.empty() ? "EMPTY" : st) << '\n';
        }
      ` },
    { title: 'Previous smaller element', level: 'Medium',
      task: "For each element print the nearest element to its LEFT that is strictly smaller (or -1).",
      input: R`
        6
        4 5 2 10 8 9
      `, output: R`-1 4 -1 2 2 8`,
      explain: 'Keep a stack of values increasing from bottom to top; pop while top ≥ current; the remaining top (if any) is the answer; then push the current value.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<int> a(n);
            for (auto &x : a) cin >> x;
            stack<int> st;
            for (int i = 0; i < n; i++) {
                while (!st.empty() && st.top() >= a[i]) st.pop();
                cout << (st.empty() ? -1 : st.top()) << " \n"[i == n - 1];
                st.push(a[i]);
            }
        }
      ` }
  ],
  related: ['queue', 'deque', 'vector', 'dfs', 'recursion']
});

CP.topic({
  id: 'queue',
  title: 'queue',
  cat: 'containers', kind: 'adaptor', std: 'C++98', header: '<queue>',
  aliases: ['std::queue', 'fifo', 'first in first out', 'bfs queue', 'waiting line'],
  tags: ['push', 'pop', 'front', 'back', 'empty', 'size', 'bfs', 'level order', 'simulation'],
  summary: 'FIFO container adaptor: `push` at the back, `pop`/`front` at the front, all O(1). The engine of BFS.',
  definition: [
    "`std::queue<T>` is a **container adaptor** giving First-In-First-Out access: elements are added at the back and removed from the front. Built on `deque<T>` by default. No iteration or indexing."
  ],
  purpose: [
    "Process items in the order they arrive: [[bfs]] (shortest paths in unweighted graphs, level-order traversal), simulations of lines/round-robin, topological sort with Kahn's algorithm."
  ],
  intuition: ["A line at a ticket office: newcomers join the back, the person at the front is served first."],
  syntax: R`
    #include <queue>
    queue<int> q;
    q.push(x);         // enqueue at the back
    q.front();         // first element
    q.back();          // last element
    q.pop();           // remove the front (returns nothing)
    q.empty();  q.size();
    while (!q.empty()) { int u = q.front(); q.pop(); ... }
  `,
  functions: [
    { name: 'push / emplace', kind: 'method', sig: R`void push(const T& value);   template<class... Args> void emplace(Args&&...);`,
      does: 'Adds an element at the back.', params: 'Value / constructor args.', returns: 'void', time: 'O(1)',
      ex: R`
        queue<pair<int, int>> q;
        q.push({0, 0});
        q.emplace(1, 2);
        cout << q.size() << ' ' << q.back().second << '\n';
      `, out: R`2 2` },
    { name: 'front / back', kind: 'method', sig: R`T& front();   T& back();`,
      does: 'Reference to the first / last element.', params: '—', returns: 'Reference.', time: 'O(1)',
      notes: 'Undefined behaviour on an empty queue.',
      ex: R`
        queue<int> q;
        q.push(4); q.push(9);
        cout << q.front() << ' ' << q.back() << '\n';
      `, out: R`4 9` },
    { name: 'pop', kind: 'method', sig: R`void pop();`,
      does: 'Removes the front element.', params: '—', returns: 'void', time: 'O(1)',
      ex: R`
        queue<int> q;
        for (int i = 1; i <= 3; i++) q.push(i * 10);
        while (!q.empty()) { cout << q.front() << ' '; q.pop(); }
        cout << '\n';
      `, out: R`10 20 30` },
    { name: 'empty / size', kind: 'method', sig: R`bool empty() const;   size_t size() const;`,
      does: 'Emptiness / number of elements.', params: '—', returns: 'bool / size_t', time: 'O(1)',
      ex: R`
        queue<int> q;
        q.push(1);
        cout << q.empty() << ' ' << q.size() << '\n';
      `, out: R`0 1` }
  ],
  examples: [
    { title: 'BFS distances in an unweighted graph',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n = 6;
            vector<vector<int>> adj(n);
            auto add = [&](int u, int v) { adj[u].push_back(v); adj[v].push_back(u); };
            add(0, 1); add(0, 2); add(1, 3); add(2, 4); add(4, 5);

            vector<int> dist(n, -1);
            queue<int> q;
            dist[0] = 0; q.push(0);
            while (!q.empty()) {
                int u = q.front(); q.pop();
                for (int v : adj[u]) if (dist[v] == -1) {
                    dist[v] = dist[u] + 1;
                    q.push(v);
                }
            }
            for (int d : dist) cout << d << ' ';
            cout << '\n';
        }
      `,
      output: R`0 1 1 2 2 3` },
    { title: 'Round-robin simulation (Josephus-style)',
      note: 'People stand in a circle; every k-th is removed. Print the removal order.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n = 7, k = 3;
            queue<int> q;
            for (int i = 1; i <= n; i++) q.push(i);
            while (!q.empty()) {
                for (int s = 1; s < k; s++) { q.push(q.front()); q.pop(); }   // move k-1 people to the back
                cout << q.front() << ' ';
                q.pop();
            }
            cout << '\n';
        }
      `,
      output: R`3 6 2 7 5 1 4`,
      after: ['This simulation is O(n·k). For large n use an ordered-statistics tree or the Josephus recurrence.'] }
  ],
  mistakes: [
    "Calling `front()`/`pop()` on an empty queue.",
    "In BFS, marking a node as visited when it is **popped** instead of when it is **pushed** → the same node is pushed many times (TLE/MLE).",
    "Trying to iterate or index a queue — not supported.",
    "Using `queue` for Dijkstra (weighted graphs) — you need a `priority_queue`."
  ],
  alternatives: [
    "[[deque]] — push/pop at both ends (needed for 0-1 BFS and sliding window maximum).",
    "[[priority-queue]] — always pops the smallest/largest instead of the oldest.",
    "A `vector` with a head index (`q[head++]`) — fast and allows iterating over all pushed elements."
  ],
  applications: ["[[bfs]] on graphs and grids, multi-source BFS.", "Kahn's [[topological-sort]].", "Simulations (queues at counters, card games)."],
  practice: [
    { title: 'Recent calls counter', level: 'Easy',
      task: "Timestamps arrive in increasing order. For each timestamp t print how many timestamps lie in [t − 3000, t].",
      input: R`
        4
        1 100 3001 3002
      `, output: R`
        1
        2
        3
        3
      `,
      explain: 'Push t, then pop from the front while front < t − 3000. Queue size is the answer. Each element is pushed/popped once → O(n).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            queue<long long> q;
            for (int i = 0; i < n; i++) {
                long long t; cin >> t;
                q.push(t);
                while (q.front() < t - 3000) q.pop();
                cout << q.size() << '\n';
            }
        }
      ` }
  ],
  related: ['bfs', 'deque', 'priority-queue', 'stack', 'topological-sort']
});
