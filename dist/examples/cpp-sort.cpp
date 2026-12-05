#include <algorithm>
#include <iostream>
#include <vector>
struct Item { int id, score; };
int main() {
    int n;
    if (!(std::cin >> n) || n < 0 || n > 100) return 1;
    std::vector<Item> a;
    for (int i = 0; i < n; ++i) {
        Item x;
        if (!(std::cin >> x.id >> x.score) || x.id < 0 || x.id > 10000 || x.score < 0 || x.score > 10000) return 1;
        a.push_back(x);
    }
    std::sort(a.begin(), a.end(), [](const Item& x, const Item& y) {
        return x.score != y.score ? x.score > y.score : x.id < y.id;
    });
    for (const auto& x : a) std::cout << x.id << ' ' << x.score << '\n';
}
