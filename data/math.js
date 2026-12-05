/* =====================  D. MATH & NUMBER THEORY  ===================== */

CP.topic({
  id: 'gcd-lcm',
  title: 'gcd / lcm',
  cat: 'math', kind: 'libfn', std: 'C++17', header: '<numeric>',
  aliases: ['gcd', 'lcm', 'std::gcd', 'std::lcm', '__gcd', 'greatest common divisor', 'least common multiple', 'hcf', 'euclid', 'euclidean algorithm', 'coprime'],
  tags: ['divisor', 'multiple', 'gcd of array', 'reduce fraction', 'extended euclid', 'coprime', 'divisible'],
  summary: '`std::gcd(a, b)` and `std::lcm(a, b)` (C++17, `<numeric>`). Euclid\'s algorithm, O(log min(a, b)).',
  definition: [
    "**gcd(a, b)** is the greatest integer dividing both a and b; **lcm(a, b)** the smallest positive integer divisible by both. They satisfy `gcd(a, b) · lcm(a, b) = |a · b|`.",
    "C++17 provides `std::gcd` and `std::lcm` in `<numeric>` (results are non-negative; `gcd(0, 0) = 0`). GCC also has the older non-standard `__gcd`."
  ],
  purpose: ["Reducing fractions, periodicity problems (when do two cycles meet → lcm), gcd of an array, checking coprimality, number-theory constructions (\"make all elements divisible…\")."],
  intuition: ["Euclid: gcd(a, b) = gcd(b, a mod b) because any common divisor of a and b also divides a − kb. The numbers shrink at least by half every two steps → O(log)."],
  syntax: R`
    #include <numeric>
    long long g = gcd(a, b);           // C++17
    long long l = lcm(a, b);           // C++17 — may overflow!
    long long l2 = a / gcd(a, b) * b;  // safer manual lcm: divide first
    long long ga = 0; for (auto x : v) ga = gcd(ga, x);   // gcd of an array
  `,
  functions: [
    { name: 'gcd', kind: 'libfn', header: '<numeric>', std: 'C++17', sig: R`template<class M, class N> constexpr common_type_t<M, N> gcd(M m, N n);`,
      does: 'Greatest common divisor of |m| and |n|.', params: 'Two integers (not bool).', returns: 'Non-negative gcd; gcd(0, n) = |n|.', time: 'O(log min(m, n))',
      ex: R`
        cout << gcd(48, 18) << ' ' << gcd(0, 7) << ' ' << gcd(-12, 8) << '\n';
      `, out: R`6 7 4` },
    { name: 'lcm', kind: 'libfn', header: '<numeric>', std: 'C++17', sig: R`template<class M, class N> constexpr common_type_t<M, N> lcm(M m, N n);`,
      does: 'Least common multiple of |m| and |n| (0 if one is 0).', params: 'Two integers.', returns: 'lcm; **undefined behaviour if it does not fit the type**.', time: 'O(log min(m, n))',
      notes: 'For `int` arguments the result is an `int` → overflow beyond 2^31. Pass `long long` values.',
      ex: R`
        cout << lcm(4, 6) << ' ' << lcm(100000LL, 99999LL) << '\n';
      `, out: R`12 9999900000` },
    { name: '__gcd', kind: 'builtin', header: '<algorithm>', sig: R`template<class T> T __gcd(T a, T b);   // GCC, non-standard`,
      does: 'GCC internal gcd available before C++17. Prefer `std::gcd`.', params: 'Two values of the same type.', returns: 'gcd (may be negative for negative inputs).', time: 'O(log)',
      ex: R`
        cout << __gcd(84, 36) << '\n';
      `, out: R`12` }
  ],
  examples: [
    { title: 'gcd of an array, reduce a fraction',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<long long> v = {84, 126, 210};
            long long g = 0;
            for (long long x : v) g = gcd(g, x);
            cout << "gcd = " << g << '\n';

            long long num = 150, den = 350;
            long long d = gcd(num, den);
            cout << num / d << "/" << den / d << '\n';

            long long L = 1;
            for (long long x : {4, 6, 10}) L = L / gcd(L, x) * x;   // divide before multiplying
            cout << "lcm = " << L << '\n';
        }
      `,
      output: R`
        gcd = 42
        3/7
        lcm = 60
      ` },
    { title: 'Extended Euclid: a·x + b·y = gcd(a, b) (custom function)',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        long long extgcd(long long a, long long b, long long &x, long long &y) {
            if (b == 0) { x = 1; y = 0; return a; }
            long long x1, y1;
            long long g = extgcd(b, a % b, x1, y1);
            x = y1;
            y = x1 - (a / b) * y1;
            return g;
        }

        int main() {
            long long x, y;
            long long g = extgcd(30, 12, x, y);
            cout << g << ' ' << x << ' ' << y << ' ' << 30 * x + 12 * y << '\n';
        }
      `,
      output: R`6 1 -2 6` }
  ],
  mistakes: ["`lcm(a, b)` overflowing (int arguments or huge values) — use `a / gcd(a, b) * b` in `long long` and check bounds.", "Computing `a * b / gcd(a, b)` — the product overflows first.", "Forgetting `std::gcd` requires `-std=c++17` (older compilers: use `__gcd` or write Euclid).", "Starting an array gcd with 1 instead of 0 (gcd(0, x) = x is the neutral start)."],
  alternatives: ["Hand-written Euclid `g(a, b) = b ? g(b, a % b) : a`.", "Binary GCD (Stein) — rarely needed.", "Extended Euclid for modular inverses with non-prime modulus ([[modular-arithmetic]])."],
  applications: ["Fractions and ratios, periodic events (lcm), gcd of differences (`gcd(|a_i − a_1|)` makes all equal mod m), Bézout / linear Diophantine equations."],
  practice: [
    { title: 'Largest m with equal remainders', level: 'Medium',
      task: "Find the largest m > 0 such that all a_i have the same remainder mod m; print 0 if all are equal (any m works).",
      input: R`
        3
        14 23 32
      `, output: R`9`,
      explain: 'a_i ≡ a_1 (mod m) ⇔ m divides every |a_i − a_1|, so m = gcd of the differences.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<long long> a(n);
            for (auto &x : a) cin >> x;
            long long g = 0;
            for (int i = 1; i < n; i++) g = gcd(g, llabs(a[i] - a[0]));
            cout << g << '\n';
        }
      ` }
  ],
  related: ['primes', 'modular-arithmetic', 'modulo', 'sieve']
});

CP.topic({
  id: 'abs',
  title: 'abs / llabs / fabs',
  cat: 'math', kind: 'libfn', std: 'C++98', header: '<cstdlib>, <cmath>',
  aliases: ['abs', 'absolute value', 'llabs', 'fabs', 'std::abs', 'distance', 'difference', 'manhattan distance'],
  tags: ['absolute difference', 'negative', 'magnitude', 'overflow abs int_min'],
  summary: 'Absolute value. `std::abs` is overloaded for int, long long, double (with `<cstdlib>`/`<cmath>`). Beware of `abs(INT_MIN)`.',
  definition: ["|x| = x if x ≥ 0, else −x. `std::abs` has overloads for `int`, `long`, `long long` (`<cstdlib>`) and floating types (`<cmath>`). C-style `llabs` (long long) and `fabs` (double) also exist."],
  purpose: ["Distances (`|a − b|`), Manhattan distance `|x1−x2| + |y1−y2|`, comparing floating-point values with a tolerance."],
  intuition: ["Distance from zero on the number line."],
  syntax: R`
    int a = abs(-5);
    long long b = abs(x - y);          // std::abs(long long) with <cstdlib> / bits
    double c = fabs(-2.5);
    int manhattan = abs(x1 - x2) + abs(y1 - y2);
    if (fabs(p - q) < 1e-9) { /* equal doubles */ }
  `,
  functions: [
    { name: 'abs', kind: 'libfn', header: '<cstdlib> / <cmath>', sig: R`
        int abs(int n);   long abs(long n);   long long abs(long long n);
        double abs(double x);   // <cmath>
      `,
      does: 'Absolute value with the overload chosen by argument type.', params: 'Number.', returns: 'Same type.', time: 'O(1)',
      notes: '`abs(INT_MIN)` is undefined (overflow: +2^31 doesn\'t fit). Convert to long long first.',
      ex: R`
        long long big = -9000000000LL;
        cout << abs(-7) << ' ' << abs(big) << ' ' << abs(-2.5) << '\n';
      `, out: R`7 9000000000 2.5` },
    { name: 'llabs / fabs', kind: 'libfn', header: '<cstdlib> / <cmath>', sig: R`long long llabs(long long n);   double fabs(double x);`,
      does: 'Explicitly typed versions (useful when an `int`-only `abs` might be picked accidentally).', params: 'Number.', returns: 'Absolute value.', time: 'O(1)',
      ex: R`
        cout << llabs(-123456789012LL) << ' ' << fabs(-0.25) << '\n';
      `, out: R`123456789012 0.25` }
  ],
  examples: [
    { title: 'Manhattan distance and minimum total distance to a meeting point',
      note: 'The sum of |x − a_i| is minimised at the median of a_i.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<long long> a = {1, 9, 3, 7, 4};
            sort(a.begin(), a.end());
            long long med = a[a.size() / 2], total = 0;
            for (long long x : a) total += abs(x - med);
            cout << med << ' ' << total << '\n';
            cout << abs(1 - 4) + abs(2 - (-2)) << '\n';     // Manhattan (1,2)-(4,-2)
        }
      `,
      output: R`
        4 12
        7
      ` }
  ],
  mistakes: ["`abs(INT_MIN)` overflow; `abs(a - b)` where `a - b` overflows int.", "In old C code `abs(long long)` called the int version (truncation). With C++ `<cstdlib>`/bits/stdc++.h the overload is correct; `llabs` is always safe.", "Comparing doubles with `==` instead of `fabs(a - b) < eps`."],
  alternatives: ["`max(x, -x)`.", "Ternary `x < 0 ? -x : x`."],
  applications: ["Distances on lines and grids, minimal adjustments (median trick), floating-point comparisons."],
  practice: [
    { title: 'Closest to zero', level: 'Easy',
      task: "Print the element closest to 0; on ties print the positive one.",
      input: R`
        5
        -4 7 4 -1 1
      `, output: R`1`,
      explain: 'Compare by `abs(x)`, then prefer larger x.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            long long best = LLONG_MAX;
            for (int i = 0; i < n; i++) {
                long long x; cin >> x;
                if (best == LLONG_MAX || abs(x) < abs(best) || (abs(x) == abs(best) && x > best)) best = x;
            }
            cout << best << '\n';
        }
      ` }
  ],
  related: ['min-max', 'data-types', 'sqrt-pow']
});

CP.topic({
  id: 'ceil-floor',
  title: 'ceil / floor / integer division',
  cat: 'math', kind: 'libfn', std: 'C++98', header: '<cmath>',
  aliases: ['ceil', 'floor', 'round', 'ceiling division', 'rounding up', 'round up division', 'integer division', 'divide and round up', 'trunc'],
  tags: ['(a + b - 1) / b', 'negative division', 'rounding', 'precision', 'floor division'],
  summary: 'Rounding. For integers **don\'t use `ceil(a / b)`** — use `(a + b - 1) / b` (for a ≥ 0, b > 0). Know how `/` truncates toward zero.',
  definition: ["`floor(x)` = largest integer ≤ x, `ceil(x)` = smallest integer ≥ x, `round(x)` = nearest (halves away from zero), `trunc(x)` = toward zero. They take and return **floating-point** values.", "Integer division `a / b` in C++ **truncates toward zero**: `7 / 2 = 3`, `-7 / 2 = -3` (not −4)."],
  purpose: ["\"How many boxes of size b to hold a items?\" = ⌈a / b⌉ — appears constantly. Getting it right for large values requires pure integer arithmetic."],
  intuition: ["⌈a/b⌉ = ⌊(a + b − 1)/b⌋: adding b − 1 pushes any non-zero remainder over the next multiple."],
  syntax: R`
    long long up = (a + b - 1) / b;      // ceil(a/b) for a >= 0, b > 0
    long long dn = a / b;                // floor(a/b) for a >= 0, b > 0
    double f = floor(2.7), c = ceil(2.1), r = round(2.5);   // 2 3 3
    // floor division valid for negative a (b > 0):
    long long fd = a / b - ((a % b != 0) && (a < 0));
  `,
  functions: [
    { name: 'ceil / floor', kind: 'libfn', header: '<cmath>', sig: R`double ceil(double x);   double floor(double x);`,
      does: 'Round up / down to an integer value (returned as double).', params: 'Floating value.', returns: 'double', time: 'O(1)',
      notes: '`ceil(a / b)` with integers a, b computes `a / b` in **integer** arithmetic first (already truncated). And doubles lose precision above 2^53 ≈ 9·10^15.',
      ex: R`
        int a = 7, b = 2;
        cout << ceil(a / b) << ' ' << ceil((double)a / b) << ' ' << (a + b - 1) / b << ' ' << floor(-2.5) << '\n';
      `, out: R`3 4 4 -3` },
    { name: 'round / trunc / llround', kind: 'libfn', header: '<cmath>', std: 'C++11', sig: R`double round(double x);   double trunc(double x);   long long llround(double x);`,
      does: '`round`: nearest integer, halves away from zero. `trunc`: toward zero. `llround`: rounds and returns long long.', params: 'Value.', returns: 'double / long long', time: 'O(1)',
      ex: R`
        cout << round(2.5) << ' ' << round(-2.5) << ' ' << trunc(-2.7) << ' ' << llround(1e10 + 0.6) << '\n';
      `, out: R`3 -3 -2 10000000001` }
  ],
  examples: [
    { title: 'Correct ceil/floor division for any signs',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        long long floorDiv(long long a, long long b) { return a / b - ((a % b != 0) && ((a < 0) != (b < 0))); }
        long long ceilDiv(long long a, long long b)  { return a / b + ((a % b != 0) && ((a < 0) == (b < 0))); }

        int main() {
            cout << floorDiv(7, 2) << ' ' << ceilDiv(7, 2) << '\n';
            cout << floorDiv(-7, 2) << ' ' << ceilDiv(-7, 2) << '\n';
            cout << -7 / 2 << ' ' << -7 % 2 << '\n';            // C++ truncation
            long long n = 1000000000000000000LL, k = 3;
            cout << ceilDiv(n, k) << '\n';                       // exact, unlike ceil((double)n / k)
        }
      `,
      output: R`
        3 4
        -4 -3
        -3 -1
        333333333333333334
      ` }
  ],
  mistakes: ["`ceil(a / b)` with ints → integer division happens first.", "`(int)ceil((double)a / b)` for a ~ 10^18 → precision loss.", "Assuming `-7 / 2 == -4` (it is −3 in C++).", "`(a + b - 1) / b` with negative a gives the wrong result — use the sign-aware functions."],
  alternatives: ["`(a - 1) / b + 1` for a > 0.", "`__int128` or long double for intermediate precision."],
  applications: ["Number of pages/boxes/rounds, binary-search bounds, segment counting, time conversions."],
  practice: [
    { title: 'Theatre square', level: 'Easy',
      task: "An n×m square must be covered with a×a flagstones (may exceed the area). How many flagstones? (n, m, a ≤ 10^9)",
      input: R`6 6 4`, output: R`4`,
      explain: '⌈n/a⌉ · ⌈m/a⌉ with integer ceil division and long long product.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            long long n, m, a; cin >> n >> m >> a;
            cout << ((n + a - 1) / a) * ((m + a - 1) / a) << '\n';
        }
      ` }
  ],
  related: ['data-types', 'sqrt-pow', 'modulo', 'binary-search-answer']
});

CP.topic({
  id: 'sqrt-pow',
  title: 'sqrt / pow / cbrt',
  cat: 'math', kind: 'libfn', std: 'C++98 (cbrt: C++11)', header: '<cmath>',
  aliases: ['sqrt', 'pow', 'power', 'square root', 'exponent', 'cbrt', 'cube root', 'perfect square', 'isqrt', 'hypot', 'log2'],
  tags: ['floating point', 'precision', 'integer sqrt', 'exact power', 'binary exponentiation', 'pow overflow', 'log'],
  summary: 'Floating-point `sqrt`, `pow`, `cbrt`, `log2`. For integers they are imprecise: correct `sqrt` with a while loop, write your own integer power.',
  definition: ["`sqrt(x)`, `cbrt(x)`, `pow(b, e)`, `log2(x)`, `hypot(x, y)` in `<cmath>` compute with **doubles**. They are fast but inexact for large integers (doubles have 53 bits of mantissa)."],
  purpose: ["Loops up to √n (divisors, primality), checking perfect squares, distances in geometry, logarithm estimates."],
  intuition: ["`sqrt(10^18)` might give 999999999.9999999 → truncated to 999999999 — off by one. Always adjust the result with integer checks."],
  syntax: R`
    double r = sqrt(2.0);
    long long s = sqrtl(n);                         // then fix:
    while (s * s > n) s--;
    while ((s + 1) * (s + 1) <= n) s++;
    double p = pow(2.0, 10);                        // 1024.0 (double!)
    for (long long d = 1; d * d <= n; d++) ...      // integer-safe loop up to sqrt(n)
  `,
  functions: [
    { name: 'sqrt / sqrtl / cbrt', kind: 'libfn', header: '<cmath>', sig: R`double sqrt(double x);   long double sqrtl(long double x);   double cbrt(double x);`,
      does: 'Square root / cube root.', params: 'x ≥ 0 for sqrt.', returns: 'Floating value.', time: 'O(1)',
      ex: R`
        cout << sqrt(16.0) << ' ' << cbrt(27.0) << ' ' << fixed << setprecision(4) << sqrt(2.0) << '\n';
      `, out: R`4 3 1.4142` },
    { name: 'pow', kind: 'libfn', header: '<cmath>', sig: R`double pow(double base, double exp);`,
      does: 'base^exp in floating point.', params: 'Base and exponent.', returns: 'double', time: 'O(1)',
      notes: '`(int)pow(10, 2)` might be 99 on some compilers due to rounding. For integer powers use a loop or binary exponentiation; for modular powers see [[modular-arithmetic]].',
      ex: R`
        cout << pow(2, 10) << ' ' << (long long)llround(pow(10, 9)) << '\n';
      `, out: R`1024 1000000000` },
    { name: 'log2 / log10 / log / __lg', kind: 'libfn', header: '<cmath>', std: 'C++11 (log2)', sig: R`double log2(double x);   double log10(double x);   double log(double x);   int __lg(int x); // GCC`,
      does: 'Logarithms. GCC\'s `__lg(x)` (non-standard) returns ⌊log₂ x⌋ for integers exactly.', params: 'x > 0.', returns: 'double / int', time: 'O(1)',
      ex: R`
        cout << log2(1024.0) << ' ' << __lg(1000) << ' ' << log10(1e6) << '\n';
      `, out: R`10 9 6` },
    { name: 'hypot', kind: 'libfn', header: '<cmath>', std: 'C++11', sig: R`double hypot(double x, double y);`,
      does: '√(x² + y²) without intermediate overflow.', params: 'Coordinates.', returns: 'double', time: 'O(1)',
      ex: R`
        cout << hypot(3.0, 4.0) << '\n';
      `, out: R`5` }
  ],
  examples: [
    { title: 'Exact integer square root and perfect-square test',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        long long isqrt(long long n) {               // floor(sqrt(n)), exact
            long long s = sqrtl((long double)n);
            while (s * s > n) s--;
            while ((s + 1) * (s + 1) <= n) s++;
            return s;
        }

        long long ipow(long long b, int e) {         // exact integer power (watch overflow)
            long long r = 1;
            while (e--) r *= b;
            return r;
        }

        int main() {
            long long n = 999999999999999999LL;       // 10^18 - 1
            cout << isqrt(n) << ' ' << isqrt(1000000000000000000LL) << '\n';
            for (long long x : {49LL, 50LL}) cout << x << (isqrt(x) * isqrt(x) == x ? " square" : " not square") << '\n';
            cout << ipow(3, 20) << '\n';
        }
      `,
      output: R`
        999999999 1000000000
        49 square
        50 not square
        3486784401
      ` }
  ],
  mistakes: ["Trusting `(long long)sqrt(n)` for n near 10^18.", "Using `pow` for integer powers or inside modular arithmetic (precision + overflow).", "Loop `for (int i = 1; i <= sqrt(n); i++)` recomputes sqrt every iteration and mixes types — prefer `i * i <= n` (with long long i).", "`sqrt` of a negative → NaN."],
  alternatives: ["Binary search for integer roots ([[binary-search-algo]]).", "Binary exponentiation ([[modular-arithmetic]]).", "`long double` for more precision."],
  applications: ["Divisor enumeration, primality tests up to √n ([[primes]]), perfect squares, geometry distances, bit length via `__lg`."],
  practice: [
    { title: 'Count perfect squares in [a, b]', level: 'Easy',
      task: "Count integers x in [a, b] (1 ≤ a ≤ b ≤ 10^18) that are perfect squares.",
      input: R`3 17`, output: R`3`,
      explain: 'Answer = isqrt(b) − isqrt(a − 1) (squares 4, 9, 16).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        long long isqrt(long long n) {
            long long s = sqrtl((long double)n);
            while (s * s > n) s--;
            while ((s + 1) * (s + 1) <= n) s++;
            return s;
        }
        int main() {
            long long a, b; cin >> a >> b;
            cout << isqrt(b) - isqrt(a - 1) << '\n';
        }
      ` }
  ],
  related: ['primes', 'modular-arithmetic', 'ceil-floor', 'binary-search-algo']
});

CP.topic({
  id: 'modulo',
  title: 'Modulo operator %',
  cat: 'math', kind: 'operator', std: 'C++98 (sign rule fixed in C++11)',
  aliases: ['modulo', 'mod', 'remainder', '%', 'negative modulo', 'divisibility', 'even odd', 'cyclic index', 'wrap around'],
  tags: ['remainder', 'divisible', 'parity', 'negative remainder', '(a % m + m) % m', 'circular array'],
  summary: '`a % b` = remainder of integer division, with the **sign of a**. Fix negatives with `((a % m) + m) % m`.',
  definition: ["For integers, `a % b` is the remainder such that `(a / b) * b + a % b == a`. Since C++11 division truncates toward zero, so the remainder has the **same sign as a**: `-7 % 3 == -1`. `%` is not defined for floating types (use `fmod`)."],
  purpose: ["Divisibility checks (`x % k == 0`), parity, cyclic indices (`(i + 1) % n`), digit extraction (`n % 10`), and keeping numbers small in [[modular-arithmetic]] (`% 1000000007`)."],
  intuition: ["Clock arithmetic: 14 o'clock ≡ 2 (mod 12). Going backwards from 1 by 3 hours gives 10, but C++ computes `(1 - 3) % 12 = -2` — add 12 to land on the clock face."],
  syntax: R`
    bool even = (x % 2 == 0);
    int last = n % 10;
    int nxt = (i + 1) % n;              // circular next
    int prv = (i - 1 + n) % n;          // circular previous (avoid negative)
    long long r = ((a % m) + m) % m;    // always in [0, m)
  `,
  functions: [
    { name: '% (remainder)', kind: 'operator', sig: R`a % b    // integers only, b != 0`,
      does: 'Remainder of the truncating integer division.', params: 'Integers a, b (b ≠ 0).', returns: 'Value with the sign of a, |result| < |b|.', time: 'O(1) (but division is ~20–80× slower than addition)',
      ex: R`
        cout << 7 % 3 << ' ' << -7 % 3 << ' ' << 7 % -3 << ' ' << ((-7 % 3) + 3) % 3 << '\n';
      `, out: R`1 -1 1 2` },
    { name: 'fmod', kind: 'libfn', header: '<cmath>', sig: R`double fmod(double x, double y);`,
      does: 'Floating-point remainder (sign of x).', params: 'Doubles.', returns: 'double', time: 'O(1)',
      ex: R`
        cout << fmod(7.5, 2.0) << '\n';
      `, out: R`1.5` }
  ],
  examples: [
    { title: 'Day of week arithmetic and circular arrays',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            vector<string> days = {"Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"};
            int today = 2;                                  // Wed
            for (int shift : {5, -10, 100}) {
                int d = ((today + shift) % 7 + 7) % 7;
                cout << shift << " -> " << days[d] << '\n';
            }
        }
      `,
      output: R`
        5 -> Mon
        -10 -> Sun
        100 -> Fri
      ` }
  ],
  mistakes: ["Expecting a non-negative result for a negative left operand.", "`x % 2 == 1` fails for negative odd x (gives −1) — test `x % 2 != 0`.", "Taking `%` of a value that has already overflowed — reduce **before** multiplying.", "Division/modulo by zero → crash (Runtime Error).", "Using `%` on doubles (compile error) — use `fmod`."],
  alternatives: ["`x & 1` for parity, `x & (m − 1)` when m is a power of two ([[bit-manipulation]]).", "Subtraction instead of `%` when the value is known to be < 2m (faster in hot loops)."],
  applications: ["Divisibility, parity, cyclic structures, hashing, [[modular-arithmetic]] for huge answers."],
  practice: [
    { title: 'Divisible pairs count', level: 'Medium',
      task: "Count pairs i < j such that (a_i + a_j) is divisible by k.",
      input: R`
        5 3
        1 2 3 4 5
      `, output: R`4`,
      explain: 'Count remainders r = a_i mod k; pairs pair remainder r with (k − r) mod k. Loop: for each x add `cnt[(k - x % k) % k]`, then `cnt[x % k]++`. O(n + k).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n, k; cin >> n >> k;
            vector<long long> cnt(k, 0);
            long long ans = 0;
            for (int i = 0; i < n; i++) {
                long long x; cin >> x;
                int r = ((x % k) + k) % k;
                ans += cnt[(k - r) % k];
                cnt[r]++;
            }
            cout << ans << '\n';
        }
      ` }
  ],
  related: ['modular-arithmetic', 'modulo-tricks', 'gcd-lcm', 'bit-manipulation']
});

CP.topic({
  id: 'primes',
  title: 'Prime numbers & factorization',
  cat: 'math', kind: 'custom', std: 'C++98',
  aliases: ['prime', 'primes', 'is prime', 'primality test', 'trial division', 'prime factorization', 'factorize', 'divisors', 'number of divisors', 'sum of divisors', 'prime factors'],
  tags: ['sqrt n', 'divisor enumeration', 'factor', 'composite', 'coprime', 'euler phi', 'totient'],
  summary: 'Primality test, factorization and divisor enumeration by trial division up to √n — O(√n). No predefined C++ function exists.',
  definition: ["A **prime** is an integer > 1 whose only positive divisors are 1 and itself. Every integer > 1 factors uniquely into primes (n = p₁^e₁ · … · p_k^e_k).", "**There is no standard C++ function for primality or factorization** — you write them (trial division, or a [[sieve]] for many numbers)."],
  purpose: ["Primality checks, counting/enumerating divisors, factorization for gcd/lcm reasoning, Euler's totient, number-of-divisors formulas (∏(eᵢ + 1))."],
  intuition: ["If n = a·b with a ≤ b then a ≤ √n. So it is enough to try divisors up to √n: about 10^9 → 31 623 tries, fast."],
  syntax: R`
    bool isPrime(long long n) {
        if (n < 2) return false;
        for (long long d = 2; d * d <= n; d++) if (n % d == 0) return false;
        return true;
    }
    // factorize: divide out each d while d*d <= n; leftover n > 1 is a prime
  `,
  functionsNote: ["These are **custom functions** you write yourself (no STL equivalent)."],
  functions: [
    { name: 'isPrime(n)', kind: 'customfn', sig: R`bool isPrime(long long n);`,
      does: 'Trial division primality test.', params: 'n ≤ ~10^12 comfortably (10^6 iterations).', returns: 'bool', time: 'O(√n)',
      ex: R`
        auto isPrime = [](long long n) {
            if (n < 2) return false;
            for (long long d = 2; d * d <= n; d++) if (n % d == 0) return false;
            return true;
        };
        cout << isPrime(1) << isPrime(2) << isPrime(97) << isPrime(1000000007) << isPrime(91) << '\n';
      `, out: R`01110` },
    { name: 'factorize(n)', kind: 'customfn', sig: R`vector<pair<long long, int>> factorize(long long n);`,
      does: 'Returns the prime factorization as (prime, exponent) pairs.', params: 'n ≥ 1.', returns: 'vector of pairs.', time: 'O(√n)',
      ex: R`
        long long n = 360;
        vector<pair<long long, int>> f;
        for (long long d = 2; d * d <= n; d++)
            if (n % d == 0) { int e = 0; while (n % d == 0) { n /= d; e++; } f.push_back({d, e}); }
        if (n > 1) f.push_back({n, 1});
        for (auto [p, e] : f) cout << p << '^' << e << ' ';
        cout << '\n';
      `, out: R`2^3 3^2 5^1` },
    { name: 'divisors(n)', kind: 'customfn', sig: R`vector<long long> divisors(long long n);`,
      does: 'All divisors, by pairing d with n/d.', params: 'n ≥ 1.', returns: 'Sorted divisors.', time: 'O(√n) (+ sorting)',
      ex: R`
        long long n = 36;
        vector<long long> ds;
        for (long long d = 1; d * d <= n; d++) if (n % d == 0) { ds.push_back(d); if (d != n / d) ds.push_back(n / d); }
        sort(ds.begin(), ds.end());
        for (auto d : ds) cout << d << ' ';
        cout << '\n';
      `, out: R`1 2 3 4 6 9 12 18 36` }
  ],
  examples: [
    { title: 'Number and sum of divisors from the factorization; Euler phi',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            long long n = 720, m = n;
            long long numDiv = 1, sumDiv = 1, phi = n;
            for (long long p = 2; p * p <= m; p++) {
                if (m % p) continue;
                int e = 0; long long pk = 1, s = 1;
                while (m % p == 0) { m /= p; e++; pk *= p; s += pk; }
                numDiv *= e + 1;
                sumDiv *= s;
                phi = phi / p * (p - 1);
            }
            if (m > 1) { numDiv *= 2; sumDiv *= 1 + m; phi = phi / m * (m - 1); }
            cout << numDiv << ' ' << sumDiv << ' ' << phi << '\n';
        }
      `,
      output: R`30 2418 192` }
  ],
  mistakes: ["Treating 1 as prime, or 2 as composite.", "Loop condition `d <= sqrt(n)` with floating error, or `d * d <= n` overflowing when d is `int` and n ~ 10^18 (use long long d).", "Forgetting the leftover prime factor `n > 1` after the loop.", "Running trial division for 10^5 numbers up to 10^9 (10^5 × 3·10^4 = 3·10^9) → TLE; use a [[sieve]] (smallest prime factor) or precomputed primes up to √max."],
  alternatives: ["[[sieve]] of Eratosthenes / smallest-prime-factor sieve for many queries.", "Miller–Rabin (deterministic for 64-bit) + Pollard's rho for huge numbers (advanced, custom)."],
  applications: ["Primality checks, divisor-count problems, gcd/lcm reasoning, totient, factor-based constructions."],
  practice: [
    { title: 'Smallest prime factor', level: 'Easy',
      task: "For each query n (2 ≤ n ≤ 10^12) print its smallest prime factor.",
      input: R`
        3
        15
        97
        1000000000000
      `, output: R`
        3
        97
        2
      `,
      explain: 'First d from 2 with n % d == 0; if none up to √n, n itself is prime.',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int q; cin >> q;
            while (q--) {
                long long n; cin >> n;
                long long ans = n;
                for (long long d = 2; d * d <= n; d++) if (n % d == 0) { ans = d; break; }
                cout << ans << '\n';
            }
        }
      ` }
  ],
  related: ['sieve', 'gcd-lcm', 'sqrt-pow', 'modular-arithmetic']
});

CP.topic({
  id: 'sieve',
  title: 'Sieve of Eratosthenes',
  cat: 'math', kind: 'custom', std: 'C++98',
  aliases: ['sieve', 'eratosthenes', 'primes up to n', 'all primes', 'smallest prime factor', 'spf', 'linear sieve', 'prime sieve', 'list of primes'],
  tags: ['n log log n', 'is_prime array', 'factorization queries', 'vector<bool>', 'bitset', 'precompute primes'],
  summary: 'Mark all primes up to N in O(N log log N); the SPF variant gives O(log n) factorization of every number ≤ N.',
  definition: ["The **Sieve of Eratosthenes** finds all primes ≤ N: start with all numbers marked prime, and for each prime p (from 2), mark its multiples p², p² + p, … as composite. A variant stores the **smallest prime factor** (SPF) of each number, enabling fast factorization."],
  purpose: ["Many primality queries, listing primes, factorizing many numbers ≤ 10^7, counting primes in ranges (with prefix sums), multiplicative functions."],
  intuition: ["Cross out every second number after 2, every third after 3, every fifth after 5… what survives is prime. Starting at p² is enough because smaller multiples were crossed out by smaller primes."],
  syntax: R`
    const int N = 1000000;
    vector<bool> isPrime(N + 1, true);
    isPrime[0] = isPrime[1] = false;
    for (int p = 2; (long long)p * p <= N; p++)
        if (isPrime[p])
            for (int j = p * p; j <= N; j += p) isPrime[j] = false;
  `,
  functionsNote: ["Custom algorithm. Building blocks: `vector<bool>` / `bitset` (STL) to store the marks."],
  functions: [
    { name: 'sieve(N)', kind: 'customfn', sig: R`vector<bool> sieve(int N);`,
      does: 'Boolean primality table for 0..N.', params: 'N up to ~10^7–10^8 (memory: N bits with vector<bool>).', returns: 'Table.', time: 'O(N log log N)',
      ex: R`
        int N = 30;
        vector<bool> pr(N + 1, true);
        pr[0] = pr[1] = false;
        for (int p = 2; p * p <= N; p++) if (pr[p]) for (int j = p * p; j <= N; j += p) pr[j] = false;
        for (int i = 0; i <= N; i++) if (pr[i]) cout << i << ' ';
        cout << '\n';
      `, out: R`2 3 5 7 11 13 17 19 23 29` },
    { name: 'spf sieve + factor(x)', kind: 'customfn', sig: R`vector<int> spf(N + 1);   // spf[x] = smallest prime factor of x`,
      does: 'Stores the smallest prime factor; factorize any x ≤ N by repeatedly dividing by spf[x].', params: 'N.', returns: 'SPF table.', time: 'Build O(N log log N); factorization O(log x)',
      ex: R`
        const int N = 100;
        vector<int> spf(N + 1, 0);
        for (int i = 2; i <= N; i++) if (spf[i] == 0) for (int j = i; j <= N; j += i) if (spf[j] == 0) spf[j] = i;
        for (int x = 84; x > 1; x /= spf[x]) cout << spf[x] << ' ';
        cout << '\n';
      `, out: R`2 2 3 7` },
    { name: 'bitset<N>', kind: 'container', header: '<bitset>', sig: R`bitset<N> b;   b.set();   b[i] = 0;   b.count();`,
      does: 'Fixed-size bit array (N compile-time). 8× less memory than `vector<char>`, `count()` gives number of set bits.', params: 'Compile-time N.', returns: '—', time: 'Single bit O(1); count O(N/64)',
      ex: R`
        bitset<50> comp;               // composite marks
        for (int p = 2; p * p < 50; p++) if (!comp[p]) for (int j = p * p; j < 50; j += p) comp[j] = 1;
        int primes = 0;
        for (int i = 2; i < 50; i++) primes += !comp[i];
        cout << primes << '\n';
      `, out: R`15` }
  ],
  examples: [
    { title: 'Prime counting queries with a sieve + prefix sums',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        int main() {
            const int N = 1000000;
            vector<bool> pr(N + 1, true);
            pr[0] = pr[1] = false;
            for (int p = 2; (long long)p * p <= N; p++)
                if (pr[p]) for (int j = p * p; j <= N; j += p) pr[j] = false;
            vector<int> cnt(N + 1, 0);                    // cnt[i] = primes <= i
            for (int i = 1; i <= N; i++) cnt[i] = cnt[i - 1] + pr[i];

            int q; cin >> q;
            while (q--) {
                int l, r; cin >> l >> r;
                cout << cnt[r] - cnt[l - 1] << '\n';
            }
        }
      `,
      input: R`
        3
        1 10
        10 20
        1 1000000
      `,
      output: R`
        4
        4
        78498
      ` }
  ],
  mistakes: ["`p * p` overflowing int when N is large → use `(long long)p * p <= N`.", "Starting the inner loop at `2 * p` (correct but slower) vs `p * p` (optimal).", "Allocating `int` arrays of size 10^8 → 400 MB, Memory Limit. Use `vector<bool>`/`bitset` or reduce N.", "Sieving up to n = 10^12 — impossible; sieve up to √n and trial-divide, or use a segmented sieve."],
  alternatives: ["Trial division ([[primes]]) for a few numbers.", "Linear sieve (O(N), also computes SPF and multiplicative functions).", "Segmented sieve for ranges [L, R] with large R."],
  applications: ["Counting primes, Goldbach-type checks, factorizing up to 10^6–10^7 numbers, computing divisor counts/totients for all n ≤ N."],
  practice: [
    { title: 'Twin primes ≤ n', level: 'Easy',
      task: "Count pairs (p, p + 2) of primes with p + 2 ≤ n.",
      input: R`100`, output: R`8`,
      explain: 'Sieve then scan: (3,5)(5,7)(11,13)(17,19)(29,31)(41,43)(59,61)(71,73).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        int main() {
            int n; cin >> n;
            vector<bool> pr(n + 1, true);
            pr[0] = pr[1] = false;
            for (int p = 2; (long long)p * p <= n; p++) if (pr[p]) for (int j = p * p; j <= n; j += p) pr[j] = false;
            int c = 0;
            for (int p = 2; p + 2 <= n; p++) if (pr[p] && pr[p + 2]) c++;
            cout << c << '\n';
        }
      ` }
  ],
  related: ['primes', 'prefix-sums', 'gcd-lcm']
});

CP.topic({
  id: 'modular-arithmetic',
  title: 'Modular arithmetic',
  cat: 'math', kind: 'technique', std: 'C++98',
  aliases: ['modular arithmetic', 'mod 1e9+7', '1000000007', '998244353', 'modular exponentiation', 'binary exponentiation', 'fast power', 'modpow', 'modular inverse', 'fermat little theorem', 'ncr mod p', 'binomial coefficient', 'combinations', 'factorial mod'],
  tags: ['power mod', 'inverse', 'nCr', 'factorials', 'fermat', 'mint', 'answer modulo', 'large answer'],
  summary: 'Compute huge answers modulo m (usually 10^9+7): add/sub/mul with reduction, fast power O(log e), inverses via Fermat, nCr with factorials.',
  definition: ["Working **modulo m** means keeping only remainders in [0, m). Addition, subtraction and multiplication are compatible with `%`: (a + b) mod m = ((a mod m) + (b mod m)) mod m, same for ×. Division is replaced by multiplication by the **modular inverse** a⁻¹ (exists iff gcd(a, m) = 1). For prime m, Fermat: a⁻¹ ≡ a^(m−2) (mod m)."],
  purpose: ["When the problem says \"print the answer modulo 10^9 + 7\": counting paths, combinations, DP with huge numbers. You must reduce after **every** operation to avoid overflow."],
  intuition: ["With m ≈ 10^9 every reduced value is < 2^30, so a product of two of them is < 2^60 and fits in `long long`. Reduce immediately after each multiplication and you never overflow."],
  syntax: R`
    const long long MOD = 1000000007;
    long long add(long long a, long long b) { return (a + b) % MOD; }
    long long sub(long long a, long long b) { return ((a - b) % MOD + MOD) % MOD; }
    long long mul(long long a, long long b) { return a % MOD * (b % MOD) % MOD; }
    long long power(long long a, long long e) {          // binary exponentiation
        long long r = 1; a %= MOD;
        while (e > 0) { if (e & 1) r = r * a % MOD; a = a * a % MOD; e >>= 1; }
        return r;
    }
    long long inv(long long a) { return power(a, MOD - 2); }   // MOD prime, a % MOD != 0
  `,
  functionsNote: ["No standard modular functions exist in C++ — these are custom helpers used in almost every contest."],
  functions: [
    { name: 'power(a, e) — binary exponentiation', kind: 'customfn', sig: R`long long power(long long a, long long e, long long mod);`,
      does: 'a^e mod m using squaring: processes the bits of e.', params: 'Base, exponent ≥ 0, modulus (< ~3·10^9 so products fit).', returns: 'a^e mod m', time: 'O(log e)',
      ex: R`
        auto power = [](long long a, long long e, long long m) {
            long long r = 1 % m; a %= m;
            while (e > 0) { if (e & 1) r = r * a % m; a = a * a % m; e >>= 1; }
            return r;
        };
        cout << power(2, 10, 1000) << ' ' << power(2, 1000000006, 1000000007) << '\n';
      `, out: R`24 1` },
    { name: 'inverse(a) — Fermat', kind: 'customfn', sig: R`long long inv(long long a) { return power(a, MOD - 2, MOD); }`,
      does: 'Modular inverse for prime MOD: a · inv(a) ≡ 1.', params: 'a not divisible by MOD.', returns: 'Inverse.', time: 'O(log MOD)',
      notes: 'For a non-prime modulus use extended Euclid (see [[gcd-lcm]]), valid when gcd(a, m) = 1.',
      ex: R`
        const long long M = 1000000007;
        auto power = [&](long long a, long long e) { long long r = 1; a %= M; while (e) { if (e & 1) r = r * a % M; a = a * a % M; e >>= 1; } return r; };
        long long i3 = power(3, M - 2);
        cout << i3 << ' ' << 3 * i3 % M << ' ' << 10 * i3 % M << '\n';   // 10/3 mod M
      `, out: R`333333336 1 333333339` },
    { name: 'nCr with factorials', kind: 'customfn', sig: R`long long C(int n, int r);   // precomputed fact[], invfact[]`,
      does: 'Binomial coefficient mod p in O(1) after O(N) precomputation.', params: '0 ≤ r ≤ n ≤ N.', returns: 'C(n, r) mod p (0 if r out of range).', time: 'O(N + log p) precompute, O(1) per query',
      ex: R`
        const long long M = 1000000007; const int N = 100;
        vector<long long> f(N + 1, 1), inf(N + 1, 1);
        for (int i = 1; i <= N; i++) f[i] = f[i - 1] * i % M;
        auto power = [&](long long a, long long e) { long long r = 1; a %= M; while (e) { if (e & 1) r = r * a % M; a = a * a % M; e >>= 1; } return r; };
        inf[N] = power(f[N], M - 2);
        for (int i = N; i > 0; i--) inf[i - 1] = inf[i] * i % M;
        auto C = [&](int n, int r) { return (r < 0 || r > n) ? 0LL : f[n] * inf[r] % M * inf[n - r] % M; };
        cout << C(5, 2) << ' ' << C(10, 5) << ' ' << C(100, 50) << '\n';
      `, out: R`10 252 538992043` }
  ],
  examples: [
    { title: 'Number of grid paths (n−1 rights, m−1 downs) modulo 1e9+7',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;

        const long long MOD = 1000000007;
        const int MAXN = 2000005;
        long long fact[MAXN], invf[MAXN];

        long long power(long long a, long long e) {
            long long r = 1; a %= MOD;
            while (e > 0) { if (e & 1) r = r * a % MOD; a = a * a % MOD; e >>= 1; }
            return r;
        }
        long long C(int n, int r) {
            if (r < 0 || r > n) return 0;
            return fact[n] * invf[r] % MOD * invf[n - r] % MOD;
        }

        int main() {
            fact[0] = 1;
            for (int i = 1; i < MAXN; i++) fact[i] = fact[i - 1] * i % MOD;
            invf[MAXN - 1] = power(fact[MAXN - 1], MOD - 2);
            for (int i = MAXN - 1; i > 0; i--) invf[i - 1] = invf[i] * i % MOD;

            int n, m;
            cin >> n >> m;
            cout << C(n + m - 2, n - 1) << '\n';
        }
      `,
      input: R`1000000 1000000`,
      output: R`541097174` }
  ],
  mistakes: ["Reducing only at the end — intermediate products overflow long long.", "`a * b % MOD` with a, b already up to 10^18 (not reduced) → overflow.", "Subtraction giving negatives: `(a - b) % MOD` can be negative — add MOD.", "Dividing normally (`a / b % MOD`) — wrong; multiply by the inverse.", "Using Fermat's inverse with a non-prime modulus, or for a ≡ 0.", "Writing `1e9 + 7` as a `double` constant in `%` → compile error (`%` needs integers): `const long long MOD = 1e9 + 7;` is fine (converted)."],
  alternatives: ["A `Mint` struct overloading `+ - * /` to avoid forgetting reductions.", "`__int128` for products when the modulus is up to 10^18.", "Pascal's triangle DP `C[n][k] = C[n−1][k−1] + C[n−1][k]` for n ≤ ~5000 or non-prime moduli."],
  applications: ["Counting problems (paths, subsets, arrangements), DP answers modulo p, hashing, probabilities as p·q⁻¹ mod M."],
  practice: [
    { title: 'Sum of geometric series mod p', level: 'Medium',
      task: "Compute (1 + a + a² + … + a^(n−1)) mod 10^9+7 for a ≥ 2, a mod p ≠ 1, n ≤ 10^18.",
      input: R`2 10`, output: R`1023`,
      explain: 'Sum = (a^n − 1) / (a − 1) → multiply by the inverse of (a − 1).',
      code: R`
        #include <bits/stdc++.h>
        using namespace std;
        const long long MOD = 1000000007;
        long long power(long long a, long long e) {
            long long r = 1; a %= MOD;
            while (e > 0) { if (e & 1) r = r * a % MOD; a = a * a % MOD; e >>= 1; }
            return r;
        }
        int main() {
            long long a, n; cin >> a >> n;
            long long num = (power(a, n) - 1 + MOD) % MOD;
            cout << num * power((a - 1) % MOD, MOD - 2) % MOD << '\n';
        }
      ` }
  ],
  related: ['modulo', 'modulo-tricks', 'gcd-lcm', 'primes', 'dp-intro']
});
