#include <iostream>
#include <vector>
int main() {
    int n;
    if (!(std::cin >> n) || n < 0 || n > 100) return 1;
    std::vector<int> v; v.reserve(static_cast<std::size_t>(n));
    for (int i = 0; i < n; ++i) {
        int x; if (!(std::cin >> x) || x < -10000 || x > 10000) return 1;
        v.push_back(x);
    }
    long long sum = 0; for (int x : v) sum += x;
    std::cout << v.size() << ' ' << sum << '\n';
}
