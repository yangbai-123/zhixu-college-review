#include <iostream>
struct Shape {
    virtual int area() const = 0;
    virtual ~Shape() = default;
};
class Rectangle : public Shape {
    int w_, h_;
public:
    Rectangle(int w, int h) : w_(w), h_(h) {}
    int area() const override { return w_ * h_; }
};
int measure(const Shape& s) { return s.area(); }
int main() {
    int w, h;
    if (!(std::cin >> w >> h) || w < 1 || w > 100 || h < 1 || h > 100) return 1;
    Rectangle r(w, h); std::cout << measure(r) << '\n';
}
