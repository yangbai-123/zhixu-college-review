#include <iostream>
void swap_ref(int& a, int& b) { int t = a; a = b; b = t; }
void show(const int& a, const int& b) { std::cout << a << ' ' << b << '\n'; }
int main() {
    int a, b;
    if (!(std::cin >> a >> b) || a < -10000 || a > 10000 || b < -10000 || b > 10000) return 1;
    swap_ref(a, b); show(a, b);
}
