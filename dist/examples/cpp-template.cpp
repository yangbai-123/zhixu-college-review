#include <iostream>
template<class T> T max_value(T a, T b) { return a < b ? b : a; }
int main() {
    std::cout << max_value(3, 8) << '\n';
    std::cout << max_value(2.5, 1.5) << '\n';
}
