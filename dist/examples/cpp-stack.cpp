#include <iostream>
#include <stack>
#include <string>
bool valid(const std::string& s) {
    std::stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else {
            if (st.empty()) return false;
            char left = st.top(); st.pop();
            if (!((left == '(' && c == ')') || (left == '[' && c == ']') || (left == '{' && c == '}'))) return false;
        }
    }
    return st.empty();
}
int main() {
    std::string s; if (!(std::cin >> s) || s.size() > 100) return 1;
    if (s.find_first_not_of("()[]{}") != std::string::npos) return 1;
    std::cout << (valid(s) ? "YES" : "NO") << '\n';
}
