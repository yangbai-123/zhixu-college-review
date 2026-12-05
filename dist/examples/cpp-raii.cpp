#include <iostream>
#include <memory>
#include <utility>
int main() {
    int x; if (!(std::cin >> x) || x < -10000 || x > 10000) return 1;
    auto p = std::make_unique<int>(x);
    auto q = std::move(p);
    std::cout << (p == nullptr) << ' ' << *q << '\n';
}
