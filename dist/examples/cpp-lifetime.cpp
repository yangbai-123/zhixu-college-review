#include <iostream>
struct Trace {
    char id;
    explicit Trace(char name) : id(name) { std::cout << '+' << id << '\n'; }
    ~Trace() { std::cout << '-' << id << '\n'; }
};
int main() {
    Trace a('A');
    { Trace b('B'); }
    std::cout << "end\n";
}
