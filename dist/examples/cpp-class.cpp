#include <iostream>
class Account {
    int balance_;
public:
    explicit Account(int balance) : balance_(balance) {}
    bool withdraw(int amount) {
        if (amount < 0 || amount > balance_) return false;
        balance_ -= amount; return true;
    }
    int balance() const { return balance_; }
};
int main() {
    int b, amount;
    if (!(std::cin >> b >> amount) || b < 0 || b > 10000 || amount < 0 || amount > 10000) return 1;
    Account a(b);
    if (!a.withdraw(amount)) std::cout << "REJECT ";
    std::cout << a.balance() << '\n';
}
