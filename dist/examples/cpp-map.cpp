#include <iostream>
#include <map>
#include <string>
int main() {
    int n;
    if (!(std::cin >> n) || n < 0 || n > 100) return 1;
    std::map<std::string, int> freq;
    for (int i = 0; i < n; ++i) {
        std::string s; if (!(std::cin >> s) || s.size() > 30) return 1;
        for (char c : s) if (c < 'a' || c > 'z') return 1;
        ++freq[s];
    }
    for (const auto& entry : freq) std::cout << entry.first << ' ' << entry.second << '\n';
}
