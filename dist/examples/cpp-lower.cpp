#include <algorithm>
#include <iostream>
#include <vector>
int main() {
    int n, x;
    if (!(std::cin >> n >> x) || n < 0 || n > 100 || x < -10000 || x > 10000) return 1;
    std::vector<int> a;
    for (int i = 0; i < n; ++i) {
        int v; if (!(std::cin >> v) || v < -10000 || v > 10000) return 1; a.push_back(v);
    }
    std::sort(a.begin(), a.end());
    auto it = std::lower_bound(a.begin(), a.end(), x);
    std::cout << (it - a.begin()) << '\n';
}
