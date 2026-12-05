/* =====================  A. C++ FUNDAMENTALS  ===================== */

CP.topic({
  id: 'data-types',
  title: 'Variables & data types',
  cat: 'fundamentals', kind: 'language', std: 'C++98 / C++11', header: '<climits>, <limits>',
  aliases: ['data types', 'variables', 'int', 'long long', 'double', 'char', 'bool', 'types', 'auto', 'casting', 'type conversion'],
  tags: ['integer', 'floating point', 'precision', 'overflow', 'sizeof', 'numeric_limits', 'static_cast', 'setprecision', 'unsigned', 'int64'],
  summary: 'The built-in types you use every contest (`int`, `long long`, `double`, `char`, `bool`), their ranges, conversions and printing.',
  definition: [
    "A **variable** is a named piece of memory that stores a value of a fixed **type**. The type decides how many bytes are used, which values can be stored, and which operations are allowed.",
    "Most important built-in types on Codeforces / GCC (64-bit judges):",
    "- `bool` — `true`/`false` (1 byte).",
    "- `char` — one byte, a small integer used for characters (`'a'` is 97).",
    "- `int` — 32-bit signed, range about ±2.1·10^9 (exactly −2 147 483 648 … 2 147 483 647).",
    "- `long long` — 64-bit signed, about ±9.2·10^18.",
    "- `unsigned long long` — 0 … 1.8·10^19, arithmetic wraps modulo 2^64.",
    "- `double` — 64-bit floating point, ~15–16 significant decimal digits; `long double` is 80-bit on GCC x86 (~18–19 digits).",
    "! `long` is 64-bit on Linux but **32-bit on Windows (MinGW/MSVC)**. Never rely on `long`; use `long long` (or `int64_t`)."
  ],
  purpose: [
    "Choosing the wrong type is the #1 cause of *Wrong Answer* in beginners' submissions. You must decide, for every variable, the maximal value it can reach.",
    "- Values up to ~2·10^9 → `int`.",
    "- Sums, products, answers that can exceed 2·10^9 → `long long`.",
    "- Geometry or averages → `double` / `long double`, printed with fixed precision.",
    "- Flags → `bool`; characters → `char`."
  ],
  intuition: [
    "Think of types as boxes of different sizes. An `int` box holds 10 digits; if you put a 12-digit number in it, the extra digits spill and the value becomes garbage (**overflow**). A `long long` box holds 19 digits.",
    "Arithmetic is done in the type of the operands: `int * int` is computed in an `int` box **even if you store the result in a long long**. So `long long x = a * b;` with `int a, b` can still overflow — convert first: `1LL * a * b`."
  ],
  syntax: R`
    int n = 5;                 // declaration + initialisation
    long long big = 1e18;      // 1e18 is a double literal, converted exactly here
    long long big2 = 1'000'000'000'000LL;   // digit separators (C++14), LL suffix
    double x = 3.14;
    char c = 'z';
    bool flag = false;
    auto y = 10LL;             // auto deduces long long
    const int MOD = 1e9 + 7;   // constant
    int a = static_cast<int>(x);   // explicit conversion (truncates toward 0)
    unsigned int u = 4000000000u;
  `,
  functions: [
    { name: 'sizeof', kind: 'operator', sig: R`sizeof(type)   sizeof expression`,
      does: 'Gives the size in bytes of a type or an expression, computed at compile time.',
      params: 'A type in parentheses or an expression.', returns: 'A `size_t` constant (number of bytes).', time: 'O(1) — compile time',
      ex: R`
        cout << sizeof(int) << ' ' << sizeof(long long) << ' ' << sizeof(char) << '\n';
        int arr[10];
        cout << sizeof(arr) / sizeof(arr[0]) << '\n';   // number of elements of a C array
      `, out: R`
        4 8 1
        10
      ` },
    { name: 'numeric_limits<T>::max / min / lowest', kind: 'libfn', header: '<limits>',
      sig: R`
        static constexpr T numeric_limits<T>::max() noexcept;
        static constexpr T numeric_limits<T>::min() noexcept;      // smallest POSITIVE value for floating types!
        static constexpr T numeric_limits<T>::lowest() noexcept;   // most negative (C++11)
      `,
      does: 'Returns the largest / smallest representable value of a numeric type. Use it to initialise minimums and maximums.',
      params: 'The type `T` as template argument.', returns: 'A value of type `T`.', time: 'O(1)',
      notes: '`numeric_limits<double>::min()` is the smallest **positive** double (~2.2e-308), not the most negative one. Use `lowest()` for that. The macros `INT_MAX`, `INT_MIN`, `LLONG_MAX`, `LLONG_MIN` from `<climits>` give the same values for integers.',
      ex: R`
        cout << numeric_limits<int>::max() << '\n';
        cout << numeric_limits<long long>::max() << '\n';
        cout << (INT_MIN == numeric_limits<int>::min()) << '\n';
      `, out: R`
        2147483647
        9223372036854775807
        1
      ` },
    { name: 'static_cast<T>', kind: 'operator', sig: R`static_cast<new_type>(expression)`,
      does: 'Explicitly converts a value to another type (e.g. `double` → `int`, `int` → `long long`, `char` → `int`).',
      params: 'Target type and the expression to convert.', returns: 'The converted value.', time: 'O(1)',
      notes: 'Converting `double` to `int` truncates toward zero (`-2.7` → `-2`). C-style `(int)x` does the same but is less explicit.',
      ex: R`
        double d = -2.7;
        int a = static_cast<int>(d);
        long long p = static_cast<long long>(100000) * 100000;
        cout << a << ' ' << p << ' ' << static_cast<int>('A') << '\n';
      `, out: R`-2 10000000000 65` },
    { name: 'setprecision / fixed', kind: 'libfn', header: '<iomanip>',
      sig: R`cout << fixed << setprecision(k) << value;`,
      does: 'Controls how floating-point numbers are printed. With `fixed`, `setprecision(k)` prints exactly k digits after the decimal point.',
      params: '`k` — number of digits.', returns: 'A stream manipulator (sticky: stays active for later outputs).', time: 'O(1)',
      ex: R`
        double pi = acos(-1.0);
        cout << pi << '\n';                               // default: 6 significant digits
        cout << fixed << setprecision(10) << pi << '\n';
      `, out: R`
        3.14159
        3.1415926536
      ` },
    { name: 'to_string / stoi / stoll', kind: 'libfn', header: '<string>', std: 'C++11',
      sig: R`
        string to_string(long long value);   // overloads for all arithmetic types
        int stoi(const string& s);
        long long stoll(const string& s);
      `,
      does: 'Convert numbers to strings and strings to numbers.',
      params: 'The value / the string (leading whitespace allowed, then digits).', returns: 'The converted string / number. `stoi` throws `invalid_argument` or `out_of_range` on bad input.', time: 'O(number of digits)',
      ex: R`
        string s = to_string(12345);
        int x = stoi("678");
        long long y = stoll("9000000000");
        cout << s + "!" << ' ' << x + 1 << ' ' << y << '\n';
      `, out: R`12345! 679 9000000000` }
  ],
  examples: [
    { title: 'Types, integer division and printing',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int a = 2147483647;            // INT_MAX
            long long b = 1LL * a * 2;     // 1LL forces 64-bit multiplication
            double c = 7 / 2;              // integer division happens first -> 3
            double d = 7 / 2.0;            // 3.5
            char ch = 'A' + 2;             // 'C'
            bool ok = (b > a);

            cout << a << ' ' << b << '\n';
            cout << c << ' ' << d << '\n';
            cout << ch << ' ' << (int)ch << '\n';
            cout << boolalpha << ok << '\n';
            cout << fixed << setprecision(3) << 1.0 / 3 << '\n';
            return 0;
        }
      `,
      output: R`
        2147483647 4294967294
        3 3.5
        C 67
        true
        0.333
      ` },
    { title: 'Sum of n big numbers (needs long long)',
      note: 'Each value fits in `int`, but their sum does not.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int n;
            cin >> n;
            long long sum = 0;           // the accumulator must be 64-bit
            for (int i = 0; i < n; i++) {
                int x;
                cin >> x;
                sum += x;
            }
            cout << sum << '\n';
        }
      `,
      input: R`
        3
        1000000000 1000000000 1000000000
      `,
      output: R`3000000000` }
  ],
  mistakes: [
    "`int a = 1e5, b = 1e5; long long c = a * b;` — the product is computed in `int` and overflows **before** being stored. Write `1LL * a * b`.",
    "Using `long` and expecting 64 bits — on Windows/Codeforces (MinGW) it is 32 bits.",
    "Comparing doubles with `==`: `0.1 + 0.2 == 0.3` is **false**. Compare with a tolerance: `fabs(a - b) < 1e-9`.",
    "`int x = 1e18;` — silently overflows. Integer literals over 2^31−1 should get the `LL` suffix.",
    "Mixing signed and unsigned: `v.size() - 1` when `v` is empty is a huge number (size_t wraps around). Cast: `(int)v.size() - 1`.",
    "Forgetting `fixed` with `setprecision` — without it, `setprecision(3)` means 3 *significant* digits, e.g. `1234.5` prints as `1.23e+03`.",
    "Uninitialised local variables contain garbage; always initialise sums/counters (`long long sum = 0;`)."
  ],
  alternatives: [
    "`int64_t` / `uint64_t` from `<cstdint>` — exact-width types, same as `long long` on GCC.",
    "`__int128` (GCC extension, non-standard) — 128-bit integer for products of two 64-bit values (e.g. `a * b % m` with 10^18 values). Cannot be read/printed with `cin`/`cout` directly.",
    "`long double` — more precision than `double` for sensitive geometry.",
    "Doing everything in integers (e.g. compare fractions with cross-multiplication) to avoid floating-point errors."
  ],
  applications: [
    "Deciding `int` vs `long long` from the constraints (see [[int-vs-ll]]).",
    "Printing answers with required precision (`fixed << setprecision(9)`).",
    "Using `char` arithmetic: `c - 'a'` gives the letter index 0..25, `c - '0'` the digit value.",
    "Using `LLONG_MAX` / `INT_MAX` as \"infinity\" when computing minimums."
  ],
  practice: [
    { title: 'Big product', level: 'Easy',
      task: "Read two integers `a` and `b` (1 ≤ a, b ≤ 10^9) and print `a·b`.",
      input: R`1000000000 1000000000`, output: R`1000000000000000000`,
      hint: 'The result can be 10^18. Which type holds it?',
      explain: 'Read directly into `long long` (or multiply with `1LL *`). 10^18 < 9.2·10^18 so it fits.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            long long a, b;
            cin >> a >> b;
            cout << a * b << '\n';
        }
      ` },
    { title: 'Average with 2 decimals', level: 'Easy',
      task: "Read `n` and then `n` integers. Print their average with exactly 2 digits after the decimal point.",
      input: R`
        4
        1 2 3 5
      `, output: R`2.75`,
      explain: 'Accumulate in `long long`, then divide as a `double` (`(double)sum / n`). Print with `fixed << setprecision(2)`.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            long long sum = 0;
            for (int i = 0; i < n; i++) { long long x; cin >> x; sum += x; }
            cout << fixed << setprecision(2) << (double)sum / n << '\n';
        }
      ` },
    { title: 'Letter position', level: 'Easy',
      task: "Read a lowercase word and print, for each letter, its position in the alphabet (a=1 … z=26), separated by spaces.",
      input: R`cab`, output: R`3 1 2`,
      explain: "`c - 'a'` converts a character to 0..25 because letters have consecutive codes.",
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            string s; cin >> s;
            for (size_t i = 0; i < s.size(); i++) {
                if (i) cout << ' ';
                cout << s[i] - 'a' + 1;
            }
            cout << '\n';
        }
      ` }
  ],
  related: ['int-vs-ll', 'integer-limits', 'loops-conditions', 'string', 'fast-io']
});

CP.topic({
  id: 'loops-conditions',
  title: 'Loops & conditions',
  cat: 'fundamentals', kind: 'language', std: 'C++98 / C++11 (range-for)',
  aliases: ['loops', 'for loop', 'while loop', 'if else', 'conditions', 'switch', 'range based for', 'control flow', 'ternary', 'test cases loop'],
  tags: ['for', 'while', 'do while', 'break', 'continue', 'if', 'else', 'switch', 'ternary operator', 'nested loops', 'iteration'],
  summary: '`if / else`, `switch`, `for`, range-based `for`, `while`, `do-while`, `break` and `continue` — controlling the flow of a program.',
  definition: [
    "**Conditions** choose which code runs (`if`, `else if`, `else`, `switch`, the ternary `?:`). **Loops** repeat code (`for`, `while`, `do … while`, and the C++11 range-based `for (auto x : container)`).",
    "`break` exits the innermost loop (or switch); `continue` skips to the next iteration."
  ],
  purpose: [
    "Every solution reads input in a loop, processes test cases in a loop (`while (t--)`), and branches on conditions. Writing them correctly and choosing the right bounds is basic but essential.",
    "Loop bounds also decide the **time complexity**: a single loop over n is O(n), two nested loops are O(n²)."
  ],
  intuition: [
    "A `for` loop is a counter: *start; keep going while condition is true; step*. A `while` loop is \"repeat while something holds\" — useful when you don't know the number of iterations in advance (e.g. while a number is > 0, divide it by 10).",
    "Estimate cost: a judge does roughly 10^8–10^9 simple operations per second. With n = 2·10^5, O(n²) = 4·10^10 is far too slow; O(n log n) ≈ 3.5·10^6 is fine."
  ],
  syntax: R`
    if (x > 0) { ... } else if (x == 0) { ... } else { ... }
    int sign = (x > 0) ? 1 : -1;                // ternary operator

    for (int i = 0; i < n; i++) { ... }          // 0..n-1
    for (int i = n - 1; i >= 0; i--) { ... }     // backwards
    for (auto &x : v) { ... }                    // range-based (C++11), & to modify / avoid copies
    while (cond) { ... }
    do { ... } while (cond);                     // body runs at least once

    switch (c) {
        case 'a': ...; break;
        case 'b': ...; break;
        default:  ...;
    }

    int t; cin >> t;
    while (t--) { /* solve one test case */ }    // standard multi-test loop
  `,
  functions: [
    { name: 'for', kind: 'language', sig: R`for (init; condition; step) statement`,
      does: 'Counted loop. `init` runs once, `condition` is checked before each iteration, `step` after each iteration.',
      params: 'Any of the three parts may be empty (`for (;;)` is an infinite loop).', returns: '—', time: 'O(number of iterations × body)',
      ex: R`
        for (int i = 1; i <= 5; i++) cout << i * i << ' ';
        cout << '\n';
      `, out: R`1 4 9 16 25` },
    { name: 'range-based for', kind: 'language', std: 'C++11', sig: R`for (declaration : range) statement`,
      does: 'Iterates over every element of an array or container. Use `auto&` to modify elements or avoid copying, `const auto&` for read-only big objects.',
      params: '`range` — array, vector, string, set, map, … (anything with begin/end).', returns: '—', time: 'O(size)',
      ex: R`
        vector<int> v = {1, 2, 3};
        for (auto &x : v) x *= 10;   // modifies v
        for (int x : v) cout << x << ' ';
        cout << '\n';
      `, out: R`10 20 30` },
    { name: 'while / do-while', kind: 'language', sig: R`
        while (condition) statement
        do statement while (condition);
      `,
      does: '`while` checks the condition first (may run 0 times); `do-while` runs the body once before checking.',
      params: 'A boolean condition.', returns: '—', time: 'O(iterations)',
      ex: R`
        int n = 9071, digits = 0, sum = 0;
        while (n > 0) { sum += n % 10; n /= 10; digits++; }
        cout << digits << ' ' << sum << '\n';
      `, out: R`4 17` },
    { name: 'break / continue', kind: 'language', sig: R`break;   continue;`,
      does: '`break` leaves the innermost loop immediately; `continue` jumps to the next iteration.',
      params: '—', returns: '—', time: 'O(1)',
      notes: 'To exit several nested loops at once, use a flag, put the loops in a function and `return`, or (rarely) `goto`.',
      ex: R`
        for (int i = 1; i <= 10; i++) {
            if (i % 2 == 0) continue;   // skip even
            if (i > 7) break;           // stop at 9
            cout << i << ' ';
        }
        cout << '\n';
      `, out: R`1 3 5 7` },
    { name: 'switch', kind: 'language', sig: R`switch (integral_expr) { case CONST: ...; break; default: ...; }`,
      does: 'Jumps to the matching `case` label of an integer/char/enum value.',
      params: 'An integral expression; case labels must be compile-time constants.', returns: '—', time: 'O(1)',
      notes: 'Without `break`, execution **falls through** into the next case. Cannot switch on `string`.',
      ex: R`
        for (char op : string("+-*")) {
            int a = 6, b = 3, r = 0;
            switch (op) {
                case '+': r = a + b; break;
                case '-': r = a - b; break;
                default:  r = a * b;
            }
            cout << r << ' ';
        }
        cout << '\n';
      `, out: R`9 3 18` },
    { name: '?: (ternary)', kind: 'operator', sig: R`condition ? value_if_true : value_if_false`,
      does: 'An expression that picks one of two values.',
      params: 'Both branches should have compatible types.', returns: 'The selected value.', time: 'O(1)',
      ex: R`
        int x = -5;
        cout << (x >= 0 ? "non-negative" : "negative") << '\n';
      `, out: R`negative` }
  ],
  examples: [
    { title: 'Multiple test cases: count even numbers',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            int t;
            cin >> t;
            while (t--) {                 // runs exactly t times
                int n;
                cin >> n;
                int even = 0;
                for (int i = 0; i < n; i++) {
                    int x;
                    cin >> x;
                    if (x % 2 == 0) even++;
                }
                cout << even << '\n';
            }
        }
      `,
      input: R`
        2
        5
        1 2 3 4 6
        3
        7 9 11
      `,
      output: R`
        3
        0
      ` },
    { title: 'Nested loops: multiplication table and early exit',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            // print a 3x4 table
            for (int i = 1; i <= 3; i++) {
                for (int j = 1; j <= 4; j++) cout << i * j << (j == 4 ? '\n' : ' ');
            }
            // find the first pair (i, j) with i * j == 12 using a flag
            bool found = false;
            for (int i = 1; i <= 12 && !found; i++)
                for (int j = i; j <= 12; j++)
                    if (i * j == 12 && i > 1) { cout << i << " x " << j << '\n'; found = true; break; }
        }
      `,
      output: R`
        1 2 3 4
        2 4 6 8
        3 6 9 12
        2 x 6
      ` }
  ],
  mistakes: [
    "Off-by-one bounds: `for (int i = 0; i <= n; i++)` on an array of size n reads `a[n]` (out of range).",
    "`for (unsigned i = n - 1; i >= 0; i--)` never ends: an unsigned number is always ≥ 0. Use `int`.",
    "`if (x = 5)` assigns instead of comparing — use `==` (compile with `-Wall` to get a warning).",
    "Forgetting `break` in a `switch` case (fall-through).",
    "Not resetting per-test-case variables inside `while (t--)` — declare them inside the loop.",
    "`for (auto x : v) x = 0;` does nothing to `v` because `x` is a copy — use `auto &x`.",
    "Modifying a container (insert/erase) while iterating over it with range-for — invalidates iterators."
  ],
  alternatives: [
    "STL algorithms often replace explicit loops: [[accumulate]] (sum), [[count]], [[find]], [[min-element-max-element]], [[all-any-none-of]].",
    "Recursion instead of loops for tree-like / backtracking processes (see [[recursion]]).",
    "Lookup tables or arrays instead of long `if/else if` chains."
  ],
  applications: [
    "Reading input and handling `t` test cases.",
    "Brute force over all pairs (O(n²)) for small n — and recognising when it is too slow.",
    "Simulation problems (repeat a process until a condition holds).",
    "Digit manipulation with `while (n > 0) { d = n % 10; n /= 10; }`."
  ],
  practice: [
    { title: 'FizzBuzz', level: 'Easy',
      task: "For i = 1..n print `Fizz` if i is divisible by 3, `Buzz` if by 5, `FizzBuzz` if by both, otherwise i. One per line.",
      input: R`5`, output: R`
        1
        2
        Fizz
        4
        Buzz
      `,
      explain: 'Check the most specific condition (divisible by 15) first.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            for (int i = 1; i <= n; i++) {
                if (i % 15 == 0) cout << "FizzBuzz\n";
                else if (i % 3 == 0) cout << "Fizz\n";
                else if (i % 5 == 0) cout << "Buzz\n";
                else cout << i << '\n';
            }
        }
      ` },
    { title: 'Reverse a number', level: 'Easy',
      task: "Print the digits of a positive integer n (≤ 10^18) in reverse order, as a number (leading zeros dropped).",
      input: R`1200`, output: R`21`,
      explain: 'Repeatedly take the last digit `n % 10` and append it to the result `r = r * 10 + d`.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            long long n; cin >> n;
            long long r = 0;
            while (n > 0) { r = r * 10 + n % 10; n /= 10; }
            cout << r << '\n';
        }
      ` },
    { title: 'Count pairs with sum k (brute force)', level: 'Easy',
      task: "Given n ≤ 2000 numbers and k, count pairs i < j with a[i] + a[j] = k.",
      input: R`
        5 6
        1 5 3 3 2
      `, output: R`2`,
      hint: 'Two nested loops with j starting at i + 1. For n up to 2·10^5 see [[two-pointers]] or [[unordered-map]].',
      explain: 'O(n²) = 4·10^6 operations for n = 2000 — fast enough. Pairs: (1,5) and (3,3).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n, k; cin >> n >> k;
            vector<int> a(n);
            for (auto &x : a) cin >> x;
            long long cnt = 0;
            for (int i = 0; i < n; i++)
                for (int j = i + 1; j < n; j++)
                    if (a[i] + a[j] == k) cnt++;
            cout << cnt << '\n';
        }
      ` }
  ],
  related: ['data-types', 'functions', 'complexity', 'arrays-strings']
});

CP.topic({
  id: 'functions',
  title: 'Functions',
  cat: 'fundamentals', kind: 'language', std: 'C++98 / C++11',
  aliases: ['function', 'methods', 'procedures', 'pass by reference', 'pass by value', 'overloading', 'default arguments', 'return value', 'std::function'],
  tags: ['parameters', 'arguments', 'return', 'void', 'reference parameter', 'const reference', 'global variables', 'swap', 'helper function'],
  summary: 'Defining reusable functions: parameters by value vs by reference, return values, overloading, default arguments, `std::function`.',
  definition: [
    "A **function** is a named block of code that takes **parameters**, does some work and optionally **returns** a value. A function must be declared before it is used (define it above `main`, or write a prototype).",
    "Parameters are passed **by value** (the function gets a copy) unless declared as a **reference** `T&` (the function works on the caller's variable) or `const T&` (no copy, read-only)."
  ],
  purpose: [
    "Split a solution into pieces: `check(mid)` for binary search, `solve()` per test case, `dfs(u)` for graphs, `power(a, b)` for math.",
    "Choosing by-reference for big objects is a **performance** matter: passing a `vector<int>` of 10^5 elements by value inside a recursive function copies it every call and causes TLE/MLE."
  ],
  intuition: [
    "A function is a small machine: inputs go in (parameters), an output comes out (`return`). By-value means you hand the machine a photocopy; by-reference means you hand it the original document — any writing on it is visible to you."
  ],
  syntax: R`
    return_type name(type1 param1, type2 param2) {
        // body
        return value;              // not needed for void
    }

    long long square(long long x) { return x * x; }
    void increment(int &x) { x++; }                     // by reference: modifies the caller
    long long sum(const vector<int> &v) { ... }         // const reference: no copy, read-only
    int power(int b, int e = 2) { ... }                 // default argument
    int  maxOf(int a, int b);                           // prototype (declaration)
    double maxOf(double a, double b);                   // overload: same name, other params
  `,
  functions: [
    { name: 'return', kind: 'language', sig: R`return expression;   return;`,
      does: 'Ends the function and gives a value back to the caller. In `void` functions use `return;` to exit early.',
      params: 'Expression convertible to the return type.', returns: '—', time: 'O(1)',
      notes: 'A non-void function that reaches its end without `return` has **undefined behaviour** (often a crash or random answer). `-Wall` warns about it.',
      ex: R`
        auto sign = [](int x) { if (x > 0) return 1; if (x < 0) return -1; return 0; };
        cout << sign(-7) << ' ' << sign(0) << ' ' << sign(3) << '\n';
      `, out: R`-1 0 1` },
    { name: 'swap', kind: 'libfn', header: '<utility>', sig: R`template<class T> void swap(T& a, T& b);`,
      does: 'Exchanges the values of two variables (works for containers too, in O(1) for vectors/strings).',
      params: 'Two variables of the same type, by reference.', returns: 'void', time: 'O(1) for builtins and most containers (std::array: O(n))',
      ex: R`
        int a = 1, b = 2;
        swap(a, b);
        vector<int> x = {1, 2, 3}, y = {9};
        swap(x, y);
        cout << a << b << ' ' << x.size() << y.size() << '\n';
      `, out: R`21 13` },
    { name: 'std::function', kind: 'libfn', header: '<functional>', std: 'C++11',
      sig: R`function<ReturnType(ArgTypes...)> f = callable;`,
      does: 'A wrapper that can hold any callable (function, lambda, functor) with a given signature. Commonly used to write **recursive lambdas**.',
      params: 'The signature as template argument.', returns: 'A callable object.', time: 'O(1) per call, but slower than a plain function (indirect call, no inlining)',
      ex: R`
        function<long long(int)> fact = [&](int n) -> long long { return n <= 1 ? 1 : n * fact(n - 1); };
        cout << fact(10) << '\n';
      `, out: R`3628800` },
    { name: 'inline / overloading / default arguments', kind: 'language',
      sig: R`
        int f(int x);  double f(double x);      // overloads
        int g(int x, int step = 1);             // default argument (only at the end)
      `,
      does: 'Overloading lets several functions share a name if their parameter lists differ. Default arguments can be omitted at the call.',
      params: '—', returns: '—', time: 'Resolved at compile time',
      ex: R`
        struct H {
            static int twice(int x) { return 2 * x; }
            static string twice(const string &s) { return s + s; }
        };
        cout << H::twice(21) << ' ' << H::twice("ab") << '\n';
      `, out: R`42 abab` }
  ],
  examples: [
    { title: 'By value vs by reference',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        void byValue(int x) { x = 100; }          // changes a copy
        void byRef(int &x) { x = 100; }           // changes the original

        long long sumOf(const vector<int> &v) {  // no copy, read-only
            long long s = 0;
            for (int x : v) s += x;
            return s;
        }

        int main() {
            int a = 1, b = 1;
            byValue(a);
            byRef(b);
            cout << a << ' ' << b << '\n';
            cout << sumOf({1, 2, 3, 4}) << '\n';
        }
      `,
      output: R`
        1 100
        10
      ` },
    { title: 'Typical contest structure with solve()',
      note: 'Putting one test case in `solve()` makes early exits easy: just `return`.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        bool isPrime(long long n) {
            if (n < 2) return false;
            for (long long d = 2; d * d <= n; d++)
                if (n % d == 0) return false;
            return true;
        }

        void solve() {
            long long n;
            cin >> n;
            if (n == 1) { cout << "ONE\n"; return; }   // early exit
            cout << (isPrime(n) ? "PRIME" : "COMPOSITE") << '\n';
        }

        int main() {
            int t;
            cin >> t;
            while (t--) solve();
        }
      `,
      input: R`
        3
        1
        97
        91
      `,
      output: R`
        ONE
        PRIME
        COMPOSITE
      ` }
  ],
  mistakes: [
    "Passing big containers by value to recursive functions (`void dfs(int u, vector<vector<int>> g)`) — copies on every call → TLE/MLE. Use `const vector<vector<int>>& g` or a global.",
    "Forgetting `return` in a non-void function (undefined behaviour).",
    "Using a function before it is declared (compile error) — define it above `main` or add a prototype.",
    "Returning a reference to a local variable (dangling reference).",
    "Shadowing: a local variable with the same name as a global hides the global, so updates go to the wrong one.",
    "Very deep recursion (10^6 levels) can overflow the stack; Codeforces gives 256 MB stack, but other judges may not."
  ],
  alternatives: [
    "[[lambdas]] — short functions defined inline, ideal for comparators and helpers inside `main`.",
    "Global variables/arrays — common in CP to avoid passing many parameters to `dfs`.",
    "Macros (`#define`) — avoid for logic; prefer `inline` functions or lambdas (macros have no type checking)."
  ],
  applications: [
    "`bool check(long long mid)` in [[binary-search-answer]].",
    "`long long power(long long a, long long b, long long mod)` — fast exponentiation ([[modular-arithmetic]]).",
    "`void dfs(int u, int parent)` in graphs/trees ([[dfs]]).",
    "`solve()` per test case."
  ],
  practice: [
    { title: 'Write gcd yourself', level: 'Easy',
      task: "Write a recursive function `long long g(long long a, long long b)` returning gcd(a, b) and print gcd of two numbers.",
      input: R`48 18`, output: R`6`,
      explain: 'Euclid: gcd(a, b) = gcd(b, a mod b), gcd(a, 0) = a. (The library already has `std::gcd` in C++17 — see [[gcd-lcm]].)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        long long g(long long a, long long b) { return b == 0 ? a : g(b, a % b); }
        int main() {
            long long a, b; cin >> a >> b;
            cout << g(a, b) << '\n';
        }
      ` },
    { title: 'Swap via reference', level: 'Easy',
      task: "Write `void mySwap(int &a, int &b)` and use it to sort three numbers in non-decreasing order (no `sort`).",
      input: R`3 1 2`, output: R`1 2 3`,
      explain: 'Three compare-and-swap steps sort 3 numbers (a small sorting network).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        void mySwap(int &a, int &b) { int t = a; a = b; b = t; }
        int main() {
            int a, b, c; cin >> a >> b >> c;
            if (a > b) mySwap(a, b);
            if (b > c) mySwap(b, c);
            if (a > b) mySwap(a, b);
            cout << a << ' ' << b << ' ' << c << '\n';
        }
      ` }
  ],
  related: ['lambdas', 'recursion', 'pointers-references']
});

CP.topic({
  id: 'arrays-strings',
  title: 'Arrays & C-strings',
  cat: 'fundamentals', kind: 'language', std: 'C++98 (std::size: C++17)', header: '<cstring>, <algorithm>',
  aliases: ['arrays', 'array', 'c array', '2d array', 'matrix', 'char array', 'c string', 'memset', 'global array', 'static array'],
  tags: ['index', 'fill', 'memset', 'multidimensional', 'grid', 'strlen', 'zero initialization', 'out of bounds'],
  summary: 'Built-in fixed-size arrays (`int a[N]`), 2D grids, `memset`/`fill`, char arrays — and when to prefer `vector`/`string`.',
  definition: [
    "A **C-style array** `T a[N]` is a fixed-size block of N consecutive elements of type T, indexed from `0` to `N-1`. Its size must be a compile-time constant (variable-length arrays are a GCC extension, not standard C++).",
    "A **C-string** is a `char` array terminated by `'\\0'`. In C++ you normally use `std::string` instead (see [[string]]).",
    "Global arrays are automatically **zero-initialised**; local arrays are **not** (they contain garbage)."
  ],
  purpose: [
    "In competitive programming global arrays like `int a[200005];` are popular: zero-initialised, fast, no stack-size problems (local arrays of 10^6 ints can overflow the stack).",
    "2D arrays represent grids and DP tables: `int dp[1005][1005];`."
  ],
  intuition: [
    "An array is a row of numbered lockers. `a[i]` opens locker i in O(1) because the address is computed directly: start + i × size of one element. There is no bounds check — opening locker N or −1 reads someone else's memory."
  ],
  syntax: R`
    const int N = 200005;
    int a[N];                      // global: all zeros
    long long dp[1005][1005];      // 2D table
    int b[5] = {1, 2, 3};          // remaining elements are 0
    int c[5] = {};                 // all zeros (works for local arrays too)
    char s[105];                   // C-string buffer
    char grid[1005][1005];         // grid of characters

    memset(a, 0, sizeof a);        // fill bytes with 0 (only 0 and -1 are safe for int)
    fill(a, a + n, 7);             // fill first n elements with 7
    sort(a, a + n);                // STL algorithms take pointer ranges
  `,
  functions: [
    { name: 'memset', kind: 'libfn', header: '<cstring>', sig: R`void* memset(void* dest, int byte, size_t count);`,
      does: 'Sets `count` **bytes** starting at `dest` to the value `byte`.',
      params: '`dest` — the array, `byte` — value of each byte, `count` — number of bytes (usually `sizeof arr`).', returns: '`dest`.', time: 'O(count), very fast',
      notes: 'Because it works per byte, only `0` (all bits 0) and `-1` (all bits 1) give the expected `int` values. `memset(a, 0x3f, sizeof a)` gives ≈1.06·10^9 in every int — a classic "infinity" trick. Use `fill` for any other value.',
      ex: R`
        int a[5];
        memset(a, -1, sizeof a);
        int b[3];
        memset(b, 0x3f, sizeof b);
        cout << a[0] << ' ' << a[4] << ' ' << b[0] << '\n';
      `, out: R`-1 -1 1061109567` },
    { name: 'fill / fill_n', kind: 'algorithm', header: '<algorithm>', sig: R`
        void fill(ForwardIt first, ForwardIt last, const T& value);
        OutputIt fill_n(OutputIt first, Size count, const T& value);
      `,
      does: 'Assigns `value` to every element in the range (works for any value and any type).',
      params: 'A range `[first, last)` (or start + count) and the value.', returns: '`fill`: void; `fill_n`: iterator past the last element written.', time: 'O(n)',
      ex: R`
        int a[6];
        fill(a, a + 6, 7);
        fill_n(a, 2, 0);
        for (int x : a) cout << x << ' ';
        cout << '\n';
      `, out: R`0 0 7 7 7 7` },
    { name: 'std::size', kind: 'libfn', header: '<iterator>', std: 'C++17', sig: R`template<class T, size_t N> constexpr size_t size(const T (&array)[N]) noexcept;`,
      does: 'Returns the number of elements of a C array (or calls `.size()` for a container).',
      params: 'The array/container.', returns: 'Number of elements.', time: 'O(1)',
      ex: R`
        int primes[] = {2, 3, 5, 7, 11};
        cout << size(primes) << '\n';
      `, out: R`5` },
    { name: 'strlen', kind: 'libfn', header: '<cstring>', sig: R`size_t strlen(const char* s);`,
      does: "Length of a C-string (counts characters until `'\\0'`).",
      params: 'Null-terminated char array.', returns: 'Number of characters.', time: 'O(length) — do NOT call it in a loop condition',
      notes: '`for (int i = 0; i < strlen(s); i++)` is O(n²). Store the length in a variable first.',
      ex: R`
        char s[20] = "hello";
        int n = strlen(s);
        cout << n << ' ' << s[0] << s[n - 1] << '\n';
      `, out: R`5 ho` }
  ],
  examples: [
    { title: 'Global arrays and a 2D grid',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        const int MAXN = 1005;
        char grid[MAXN][MAXN];   // global → zero-initialised
        int rowCount[MAXN];

        int main() {
            int n, m;
            cin >> n >> m;
            for (int i = 0; i < n; i++) cin >> grid[i];        // read each row as a C-string
            int total = 0;
            for (int i = 0; i < n; i++)
                for (int j = 0; j < m; j++)
                    if (grid[i][j] == '#') { rowCount[i]++; total++; }
            for (int i = 0; i < n; i++) cout << rowCount[i] << ' ';
            cout << "\ntotal = " << total << '\n';
        }
      `,
      input: R`
        3 4
        #..#
        ....
        ###.
      `,
      output: R`
        2 0 3
        total = 5
      ` },
    { title: 'Sorting and summing a C array with STL algorithms',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int a[100];

        int main() {
            int n = 6;
            int init[] = {5, 2, 9, 1, 5, 6};
            copy(init, init + n, a);
            sort(a, a + n);                               // pointer range [a, a+n)
            cout << accumulate(a, a + n, 0LL) << '\n';    // 28
            for (int i = 0; i < n; i++) cout << a[i] << ' ';
            cout << '\n';
        }
      `,
      output: R`
        28
        1 2 5 5 6 9
      ` }
  ],
  mistakes: [
    "Declaring a huge local array (`int a[1000000];` inside `main`) → stack overflow on many systems. Make it global or use `vector`.",
    "Reading a local array without initialising it — garbage values.",
    "`memset(a, 1, sizeof a)` does NOT set ints to 1 (it gives 16843009). Use `fill`.",
    "`memset(a, 0, n)` clears only n **bytes**, not n ints. Use `sizeof(int) * n` or `sizeof a`.",
    "Out-of-bounds access (`a[n]`, `a[-1]`) — undefined behaviour, often silent wrong answers. Size arrays with a margin: `N = 2e5 + 5`.",
    "`sizeof(arr)` inside a function where `arr` is a parameter gives the pointer size, not the array size.",
    "Clearing a big global array in every test case (O(MAXN) per test) → TLE when there are 10^4 tests. Clear only the first n elements."
  ],
  alternatives: [
    "[[vector]] — dynamic size, knows its size, can be passed around safely. `vector<vector<int>> g(n, vector<int>(m))` for 2D.",
    "[[array]] (`std::array<int, N>`) — fixed size like a C array but with `.size()`, copy semantics and STL methods.",
    "[[string]] instead of `char[]` for text."
  ],
  applications: [
    "Frequency arrays `cnt[x]++` for small value ranges ([[frequency-counting]]).",
    "DP tables `dp[i][j]`, grids for BFS/DFS ([[grid-dp]], [[bfs]]).",
    "Sieve arrays `isPrime[N]` ([[sieve]])."
  ],
  practice: [
    { title: 'Rotate an array by one', level: 'Easy',
      task: "Read n and an array; print it rotated one position to the right (last element becomes first).",
      input: R`
        5
        1 2 3 4 5
      `, output: R`5 1 2 3 4`,
      explain: 'Save the last element, shift everything right by one from the end, put the saved element at index 0. (Or use `std::rotate`.)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int a[200005];
        int main() {
            int n; cin >> n;
            for (int i = 0; i < n; i++) cin >> a[i];
            int last = a[n - 1];
            for (int i = n - 1; i > 0; i--) a[i] = a[i - 1];
            a[0] = last;
            for (int i = 0; i < n; i++) cout << a[i] << " \n"[i == n - 1];
        }
      ` },
    { title: 'Transpose a matrix', level: 'Easy',
      task: "Read an n×m matrix and print its transpose (m×n).",
      input: R`
        2 3
        1 2 3
        4 5 6
      `, output: R`
        1 4
        2 5
        3 6
      `,
      explain: 'Element (i, j) goes to (j, i). Loop over the columns first when printing.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int a[105][105];
        int main() {
            int n, m; cin >> n >> m;
            for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) cin >> a[i][j];
            for (int j = 0; j < m; j++) {
                for (int i = 0; i < n; i++) cout << a[i][j] << (i + 1 < n ? ' ' : '\n');
            }
        }
      ` }
  ],
  related: ['vector', 'array', 'string', 'frequency-counting']
});

CP.topic({
  id: 'pointers-references',
  title: 'Pointers & references',
  cat: 'fundamentals', kind: 'language', std: 'C++98 (nullptr: C++11)',
  aliases: ['pointer', 'reference', 'references', 'address', 'dereference', 'nullptr', 'ampersand', 'iterators and pointers', 'alias'],
  tags: ['&', '*', 'address of', 'reference variable', 'const reference', 'pass by reference', 'pointer arithmetic', 'dangling'],
  summary: 'What `&` and `*` mean, references as aliases, pointers as addresses, and why `auto&` matters in loops.',
  definition: [
    "A **reference** `T& r = x;` is another name (alias) for an existing variable. It must be initialised and can never be re-bound. Everything done to `r` happens to `x`.",
    "A **pointer** `T* p = &x;` is a variable that stores a memory **address**. `*p` (dereference) accesses the pointed-to object; `p + k` moves k elements forward. `nullptr` means \"points to nothing\".",
    "**Iterators** of STL containers behave like generalised pointers (`*it`, `++it`)."
  ],
  purpose: [
    "References are everywhere in CP: function parameters (`vector<int>& a`), loops (`for (auto &x : v)`), and to shorten code (`auto &row = grid[i];`).",
    "Pointers appear with C arrays (`sort(a, a + n)`), pointer-based structures (tries, treaps) and when reading STL algorithm results (`lower_bound(a, a + n, x) - a` gives an index)."
  ],
  intuition: [
    "A reference is a nickname: \"Bob\" and \"Robert\" are the same person. A pointer is a note with Robert's home address written on it — you can change the note to point to another house, and you have to *go to* the address (`*p`) to meet him."
  ],
  syntax: R`
    int x = 5;
    int &r = x;          // reference: r IS x
    r = 7;               // x == 7
    int *p = &x;         // pointer holding x's address
    *p = 9;              // x == 9
    int *q = nullptr;    // points nowhere
    const int &cr = x;   // read-only alias

    int a[5] = {1, 2, 3, 4, 5};
    int *it = a + 2;     // points to a[2]
    int idx = it - a;    // 2  (pointer difference = index)

    for (auto &v : vec) v++;              // reference in range-for
    auto &cell = grid[i][j];              // alias to avoid repeating indices
  `,
  functions: [
    { name: '& (address-of / reference)', kind: 'operator', sig: R`
        T& name = variable;   // in a declaration: reference
        &variable             // in an expression: address of the variable (T*)
      `,
      does: 'In a declaration, `&` creates a reference. In an expression, `&x` gives the address of `x`.',
      params: '—', returns: 'Reference / pointer.', time: 'O(1)',
      ex: R`
        int x = 1;
        int &r = x;
        r += 10;
        int *p = &x;
        cout << x << ' ' << (p == &r) << '\n';
      `, out: R`11 1` },
    { name: '* (dereference)', kind: 'operator', sig: R`
        T* name;      // in a declaration: pointer type
        *pointer      // in an expression: the object pointed to
      `,
      does: 'Accesses the object a pointer (or iterator) points to. `p->m` is shorthand for `(*p).m`.',
      params: '—', returns: 'Reference to the pointed-to object.', time: 'O(1)',
      notes: 'Dereferencing `nullptr`, a dangling pointer or an end iterator is undefined behaviour (usually a crash).',
      ex: R`
        vector<int> v = {4, 8, 15};
        int *p = &v[1];
        *p = 16;
        pair<int, int> pr = {1, 2};
        pair<int, int> *pp = &pr;
        cout << v[1] << ' ' << pp->second << '\n';
      `, out: R`16 2` },
    { name: 'pointer arithmetic', kind: 'language', sig: R`p + k,  p - q,  p[k]  (same as *(p + k))`,
      does: 'Moves a pointer by k elements; the difference of two pointers into the same array is the number of elements between them.',
      params: '—', returns: 'Pointer / ptrdiff_t.', time: 'O(1)',
      ex: R`
        int a[] = {10, 20, 30, 40, 50};
        int *pos = lower_bound(a, a + 5, 30);   // STL returns a pointer for C arrays
        cout << pos - a << ' ' << *(pos + 1) << '\n';
      `, out: R`2 40` }
  ],
  examples: [
    { title: 'References to avoid copies and to modify in place',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        void addOne(vector<int> &v) { for (auto &x : v) x++; }

        int main() {
            vector<int> v = {1, 2, 3};
            addOne(v);
            for (int x : v) cout << x << ' ';
            cout << '\n';

            vector<vector<int>> grid(2, vector<int>(3, 0));
            auto &row = grid[1];     // alias to the second row (no copy)
            row[2] = 7;
            cout << grid[1][2] << '\n';

            auto copyRow = grid[1];  // WITHOUT & this is a copy
            copyRow[0] = 99;
            cout << grid[1][0] << '\n';
        }
      `,
      output: R`
        2 3 4
        7
        0
      ` },
    { title: 'Pointers in a tiny linked list',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        struct Node {
            int val;
            Node *next;
        };

        int main() {
            Node c{3, nullptr}, b{2, &c}, a{1, &b};
            for (Node *p = &a; p != nullptr; p = p->next) cout << p->val << ' ';
            cout << '\n';
        }
      `,
      output: R`1 2 3` }
  ],
  mistakes: [
    "`for (auto x : v) x = 0;` — `x` is a copy. Use `auto &x`.",
    "Keeping a reference/pointer/iterator to a `vector` element and then calling `push_back`: the vector may reallocate and the reference becomes **dangling**.",
    "Returning a reference or pointer to a local variable.",
    "Confusing `int* a, b;` — only `a` is a pointer, `b` is an `int`.",
    "Dereferencing `end()` or a `nullptr`.",
    "Using pointers where an index would be simpler — in CP, indices into vectors are usually clearer and safer."
  ],
  alternatives: [
    "Indices (`int`) instead of pointers — easier to debug and survive reallocation.",
    "Smart pointers (`unique_ptr`, `shared_ptr`) — rarely needed in CP.",
    "Iterators for STL containers (`set<int>::iterator it`)."
  ],
  applications: [
    "Converting algorithm results to indices: `lower_bound(a, a + n, x) - a`.",
    "Pointer-based tries / treaps / linked lists.",
    "Modifying elements in range-for loops; aliasing rows of grids/DP tables."
  ],
  practice: [
    { title: 'Swap two values through pointers', level: 'Easy',
      task: "Implement `void swapPtr(int *a, int *b)` and use it on two integers read from input.",
      input: R`3 8`, output: R`8 3`,
      explain: 'Pass addresses `&x, &y` and dereference inside the function.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        void swapPtr(int *a, int *b) { int t = *a; *a = *b; *b = t; }
        int main() {
            int x, y; cin >> x >> y;
            swapPtr(&x, &y);
            cout << x << ' ' << y << '\n';
        }
      ` },
    { title: 'Double every element in place', level: 'Easy',
      task: "Read n and n numbers into a vector; double each element using a range-based for with a reference, then print.",
      input: R`
        3
        1 5 -2
      `, output: R`2 10 -4`,
      explain: '`for (auto &x : v) x *= 2;` modifies the elements themselves.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<int> v(n);
            for (auto &x : v) cin >> x;
            for (auto &x : v) x *= 2;
            for (int i = 0; i < n; i++) cout << v[i] << " \n"[i + 1 == n];
        }
      ` }
  ],
  related: ['functions', 'vector', 'lambdas', 'arrays-strings']
});

CP.topic({
  id: 'recursion',
  title: 'Recursion',
  cat: 'fundamentals', kind: 'language', std: 'C++98',
  aliases: ['recursive function', 'backtracking', 'base case', 'divide and conquer', 'generate subsets', 'generate permutations', 'call stack'],
  tags: ['factorial', 'fibonacci', 'subsets', 'permutations', 'tree traversal', 'stack overflow', 'brute force', 'complete search'],
  summary: 'A function that calls itself on smaller inputs: base case + recursive step. Basis of DFS, backtracking, divide & conquer and memoized DP.',
  definition: [
    "**Recursion** is when a function calls itself. Every recursive function needs:",
    "1. A **base case** that is answered directly (stops the recursion).",
    "2. A **recursive step** that reduces the problem to smaller instances of itself.",
    "Each call gets its own local variables on the **call stack**; the stack depth equals the recursion depth."
  ],
  purpose: [
    "Natural for problems defined in terms of smaller versions of themselves: trees, graphs ([[dfs]]), divide & conquer (merge sort), generating all subsets/permutations (**backtracking / complete search**), and top-down DP ([[memoization]]).",
    "Complete search with recursion is the right tool when n is small (n ≤ 20 for 2^n subsets, n ≤ 10 for n! permutations)."
  ],
  intuition: [
    "Trust the function: assume `solve(n-1)` already works, and only think about how to build `solve(n)` from it — plus when to stop. Like a stack of Russian dolls: open one, there's a smaller one inside, until the smallest doll (base case)."
  ],
  syntax: R`
    ReturnType f(params) {
        if (base_condition) return base_value;     // 1. base case
        // 2. reduce to smaller sub-problems
        return combine(f(smaller1), f(smaller2));
    }

    // backtracking skeleton
    void rec(int i) {
        if (i == n) { /* process one complete candidate */ return; }
        choose option A;  rec(i + 1);  undo A;
        choose option B;  rec(i + 1);  undo B;
    }
  `,
  functionsNote: [
    "Recursion is a **language feature**, not a library function. The related library helpers are [[next-permutation]] (iterate permutations without recursion) and `std::function` for recursive lambdas (see [[lambdas]])."
  ],
  functions: [
    { name: 'recursive call', kind: 'language', sig: R`int f(int n) { return n == 0 ? 0 : n + f(n - 1); }`,
      does: 'A call of the function from inside itself. Each call has its own copy of parameters and local variables.',
      params: '—', returns: '—', time: 'Number of calls × work per call',
      notes: 'Time is the size of the **recursion tree**: naive Fibonacci makes ~φ^n calls (exponential); with memoization it becomes O(n).',
      ex: R`
        function<long long(int)> fib = [&](int n) -> long long { return n < 2 ? n : fib(n - 1) + fib(n - 2); };
        cout << fib(20) << '\n';
      `, out: R`6765` }
  ],
  examples: [
    { title: 'Generate all subsets (backtracking)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int n;
        vector<int> a, cur;

        void rec(int i) {
            if (i == n) {                       // a complete choice
                cout << "{";
                for (size_t k = 0; k < cur.size(); k++) cout << (k ? " " : "") << cur[k];
                cout << "}\n";
                return;
            }
            rec(i + 1);                         // skip a[i]
            cur.push_back(a[i]);                // take a[i]
            rec(i + 1);
            cur.pop_back();                     // undo (backtrack)
        }

        int main() {
            a = {1, 2, 3};
            n = a.size();
            rec(0);                             // 2^3 = 8 subsets
        }
      `,
      output: R`
        {}
        {3}
        {2}
        {2 3}
        {1}
        {1 3}
        {1 2}
        {1 2 3}
      ` },
    { title: 'Fast power by divide & conquer',
      note: 'a^b = (a^(b/2))² (× a if b is odd). Depth is log₂ b.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        long long power(long long a, long long b, long long mod) {
            if (b == 0) return 1 % mod;                 // base case
            long long half = power(a, b / 2, mod);      // solve smaller problem once
            long long res = half * half % mod;
            if (b % 2 == 1) res = res * (a % mod) % mod;
            return res;
        }

        int main() {
            cout << power(2, 10, 1000000007) << '\n';
            cout << power(3, 1000000000000LL, 1000000007) << '\n';
        }
      `,
      output: R`
        1024
        570188345
      ` }
  ],
  mistakes: [
    "Missing or unreachable base case → infinite recursion → stack overflow (Runtime Error).",
    "Recomputing the same sub-problem many times (naive Fibonacci is O(φ^n)). Add [[memoization]].",
    "Calling `power(a, b/2)` **twice** instead of storing it — turns O(log b) into O(b).",
    "Forgetting to undo a choice when backtracking (`pop_back`, reset `visited`).",
    "Passing big containers by value at every level.",
    "Recursion depth ~10^6 (DFS on a path graph) may overflow the stack on judges with small stacks; convert to an iterative version with an explicit stack if needed."
  ],
  alternatives: [
    "Iterative loops / explicit `stack` ([[stack]]) — no stack-overflow risk.",
    "Bitmask enumeration of subsets: `for (int mask = 0; mask < (1 << n); mask++)` ([[bit-manipulation]]).",
    "[[next-permutation]] for permutations.",
    "Bottom-up DP ([[tabulation]]) instead of recursive memoization."
  ],
  applications: [
    "Complete search over subsets/permutations for n ≤ 20 / n ≤ 10.",
    "DFS on graphs and trees, computing subtree sizes ([[dfs]]).",
    "Divide & conquer: merge sort, fast power, binary search.",
    "Top-down DP ([[memoization]])."
  ],
  practice: [
    { title: 'All permutations of 1..n', level: 'Easy',
      task: "Print all permutations of 1..n (n ≤ 8) in lexicographic order, one per line.",
      input: R`3`, output: R`
        1 2 3
        1 3 2
        2 1 3
        2 3 1
        3 1 2
        3 2 1
      `,
      explain: 'Choose the next number among the unused ones in increasing order, recurse, then mark it unused again. Complexity O(n · n!).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int n;
        vector<int> perm;
        vector<bool> used;
        void rec() {
            if ((int)perm.size() == n) {
                for (int i = 0; i < n; i++) cout << perm[i] << " \n"[i == n - 1];
                return;
            }
            for (int v = 1; v <= n; v++) if (!used[v]) {
                used[v] = true; perm.push_back(v);
                rec();
                perm.pop_back(); used[v] = false;
            }
        }
        int main() {
            cin >> n;
            used.assign(n + 1, false);
            rec();
        }
      ` },
    { title: 'Subset sum (n ≤ 20)', level: 'Medium',
      task: "Given n ≤ 20 numbers and a target S, print YES if some subset sums to S, else NO.",
      input: R`
        4 9
        3 34 4 5
      `, output: R`YES`,
      explain: 'Each element is taken or skipped: 2^n ≤ ~10^6 leaves. 4 + 5 = 9.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int n; long long S; vector<long long> a;
        bool rec(int i, long long sum) {
            if (i == n) return sum == S;
            return rec(i + 1, sum) || rec(i + 1, sum + a[i]);
        }
        int main() {
            cin >> n >> S;
            a.resize(n);
            for (auto &x : a) cin >> x;
            cout << (rec(0, 0) ? "YES" : "NO") << '\n';
        }
      ` }
  ],
  related: ['dfs', 'memoization', 'dp-intro', 'next-permutation', 'bit-manipulation', 'lambdas']
});

CP.topic({
  id: 'lambdas',
  title: 'Lambda expressions',
  cat: 'fundamentals', kind: 'language', std: 'C++11 (generic lambdas: C++14)',
  aliases: ['lambda', 'anonymous function', 'closure', 'custom comparator', 'comparator', 'recursive lambda', 'capture'],
  tags: ['[&]', '[=]', 'capture by reference', 'sort comparator', 'auto parameter', 'std::function', 'inline function', 'y combinator'],
  summary: 'Inline anonymous functions `[capture](params) { body }` — perfect for sort comparators, predicates and helpers inside `main`.',
  definition: [
    "A **lambda expression** creates an unnamed function object (a *closure*) right where it is needed:",
    "`[capture](parameters) -> return_type { body }`",
    "- **capture** says which outside variables the lambda can use: `[]` none, `[&]` all by reference, `[=]` all by copy, `[&x, y]` specific ones.",
    "- The return type is usually deduced; write `-> T` when needed (e.g. recursive lambdas)."
  ],
  purpose: [
    "Custom ordering for `sort`, `priority_queue`, `set` (via a comparator), predicates for `count_if`, `find_if`, `all_of`, and small helper functions that need local variables (`n`, `grid`, …) without making them global."
  ],
  intuition: [
    "A lambda is a sticky note with a tiny function written on it that you can hand to an algorithm: \"sort these, and here's how to compare two of them\". The capture list is what the note is allowed to look at from the room around it."
  ],
  syntax: R`
    auto add = [](int a, int b) { return a + b; };
    auto inGrid = [&](int r, int c) { return r >= 0 && r < n && c >= 0 && c < m; };   // uses n, m
    sort(v.begin(), v.end(), [](const auto &a, const auto &b) { return a.second < b.second; }); // C++14 auto params
    auto cnt = count_if(v.begin(), v.end(), [](int x) { return x % 2 == 0; });

    // recursive lambda, option 1: std::function
    function<int(int)> f = [&](int x) { return x <= 1 ? 1 : x * f(x - 1); };
    // recursive lambda, option 2 (faster): pass itself as a parameter (C++14)
    auto g = [&](auto &&self, int x) -> int { return x <= 1 ? 1 : x * self(self, x - 1); };
    g(g, 5);
  `,
  functions: [
    { name: '[capture](params){ body }', kind: 'language', std: 'C++11',
      sig: R`[captures](parameters) mutable(optional) -> ret(optional) { body }`,
      does: 'Defines an anonymous function object. Can be stored in an `auto` variable or passed directly to an algorithm.',
      params: 'Capture list, parameter list (may use `auto` since C++14), optional return type.', returns: 'A closure object (callable).', time: 'Calling it: O(body). Usually inlined — as fast as a normal function.',
      notes: '`[=]` captures copies at the moment of creation; later changes to the outside variable are not seen. Variables captured by copy are const inside unless the lambda is `mutable`.',
      ex: R`
        int base = 10;
        auto addBase = [base](int x) { return x + base; };
        auto incr = [&base]() { base++; };
        incr();
        cout << addBase(1) << ' ' << base << '\n';   // addBase captured the old value 10
      `, out: R`11 11` },
    { name: 'comparator lambda', kind: 'language', std: 'C++11',
      sig: R`[](const T& a, const T& b) { return /* true if a must come before b */; }`,
      does: 'A function telling an algorithm whether `a` should come **before** `b`. Must be a *strict weak ordering* (irreflexive: `cmp(x, x)` is false).',
      params: 'Two elements.', returns: '`bool`.', time: 'O(1) per comparison typically',
      notes: 'Using `<=` instead of `<` breaks the strict-weak-ordering rule and can crash `std::sort`.',
      ex: R`
        vector<pair<string, int>> v = {{"bob", 25}, {"amy", 31}, {"cat", 25}};
        sort(v.begin(), v.end(), [](const auto &a, const auto &b) {
            if (a.second != b.second) return a.second > b.second;   // age descending
            return a.first < b.first;                                // then name ascending
        });
        for (auto &[name, age] : v) cout << name << ' ';
        cout << '\n';
      `, out: R`amy bob cat` }
  ],
  examples: [
    { title: 'Sort indices by value, count with a predicate',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<int> a = {40, 10, 30, 20};
            vector<int> idx(a.size());
            iota(idx.begin(), idx.end(), 0);                         // 0 1 2 3
            sort(idx.begin(), idx.end(), [&](int i, int j) { return a[i] < a[j]; });
            for (int i : idx) cout << i << ' ';                       // positions in sorted order
            cout << '\n';

            int limit = 25;
            auto big = count_if(a.begin(), a.end(), [limit](int x) { return x > limit; });
            cout << big << '\n';
        }
      `,
      output: R`
        1 3 2 0
        2
      ` },
    { title: 'Recursive lambda: DFS over a grid',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<string> g = {"##..", "#..#", "...#"};
            int n = g.size(), m = g[0].size();
            vector<vector<bool>> seen(n, vector<bool>(m, false));
            auto inside = [&](int r, int c) { return r >= 0 && r < n && c >= 0 && c < m; };

            function<int(int, int)> dfs = [&](int r, int c) -> int {
                if (!inside(r, c) || seen[r][c] || g[r][c] != '#') return 0;
                seen[r][c] = true;
                return 1 + dfs(r + 1, c) + dfs(r - 1, c) + dfs(r, c + 1) + dfs(r, c - 1);
            };

            vector<int> sizes;
            for (int r = 0; r < n; r++)
                for (int c = 0; c < m; c++)
                    if (g[r][c] == '#' && !seen[r][c]) sizes.push_back(dfs(r, c));
            for (int s : sizes) cout << s << ' ';
            cout << '\n';
        }
      `,
      output: R`3 2` }
  ],
  mistakes: [
    "Recursive lambda declared with `auto f = [&](...) { ... f(...) ... };` — does not compile (f is used before its type is known). Use `std::function` or the `self` parameter trick.",
    "Capturing by reference `[&]` a local that dies before the lambda is called (e.g. returning the lambda from a function).",
    "Comparator using `<=` or that is not consistent → undefined behaviour in `sort` (possible crash).",
    "Expecting `[=]` captures to see later updates of a variable — they hold a copy.",
    "`std::function` recursion is ~2–3× slower than a normal function; for 10^7 calls prefer a normal function or the `self` trick."
  ],
  alternatives: [
    "Normal named functions (see [[functions]]).",
    "Function objects (`struct Cmp { bool operator()(int a, int b) const { ... } };`) — needed as a *type* for `set<int, Cmp>` / `priority_queue` (C++20 allows lambdas with `decltype` more easily).",
    "Library comparators: `greater<int>()`, `less<>()`."
  ],
  applications: [
    "Custom sorting (by second element, by distance, by ratio).",
    "Predicates for [[count]] (`count_if`), [[find]] (`find_if`), [[all-any-none-of]], [[remove]] (`remove_if`).",
    "Helpers that use local data: `inside(r, c)`, `check(mid)` for [[binary-search-answer]].",
    "Recursive DFS inside `main` with access to local graph variables."
  ],
  practice: [
    { title: 'Sort by number of divisors', level: 'Medium',
      task: "Sort numbers by their count of divisors (ascending); ties by value ascending.",
      input: R`
        5
        12 7 9 1 6
      `, output: R`1 7 9 6 12`,
      explain: 'Precompute divisor counts in a map (or compute in the comparator, slower). Divisors: 1→1, 7→2, 9→3, 6→4, 12→6.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int divisors(int x) {
            int c = 0;
            for (int d = 1; d * d <= x; d++) if (x % d == 0) c += (d * d == x) ? 1 : 2;
            return c;
        }
        int main() {
            int n; cin >> n;
            vector<int> a(n);
            for (auto &x : a) cin >> x;
            map<int, int> dc;
            for (int x : a) dc[x] = divisors(x);
            sort(a.begin(), a.end(), [&](int x, int y) {
                if (dc[x] != dc[y]) return dc[x] < dc[y];
                return x < y;
            });
            for (int i = 0; i < n; i++) cout << a[i] << " \n"[i == n - 1];
        }
      ` },
    { title: 'Count words longer than k', level: 'Easy',
      task: "Read k, n and then n words; using `count_if` and a lambda that captures k, print how many words are longer than k.",
      input: R`
        3 3
        tree ok algorithm
      `, output: R`2`,
      explain: 'The first line is k and the number of words. The lambda `[k](const string &w) { return (int)w.size() > k; }` captures k by value.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int k, n; cin >> k >> n;
            vector<string> w(n);
            for (auto &s : w) cin >> s;
            cout << count_if(w.begin(), w.end(), [k](const string &s) { return (int)s.size() > k; }) << '\n';
        }
      ` }
  ],
  related: ['sort', 'functions', 'recursion', 'priority-queue', 'set-multiset']
});
