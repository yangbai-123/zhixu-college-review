#include <iostream>
#include <vector>
struct Box { std::vector<int> values; };
int main() {
    int x;
    if (!(std::cin >> x) || x < -10000 || x > 10000) return 1;
    Box a{{x}}; Box b = a;
    b.values[0] += 1;
    std::cout << a.values[0] << ' ' << b.values[0] << '\n';
}
