#include <stdio.h>
#include <string.h>
int main(void) {
    char s[101];
    if (scanf("%100s", s) != 1) return 1;
    size_t n = strlen(s); int ok = 1;
    for (size_t i = 0; i < n/2; ++i) if (s[i] != s[n-1-i]) { ok = 0; break; }
    puts(ok ? "YES" : "NO"); return 0;
}
