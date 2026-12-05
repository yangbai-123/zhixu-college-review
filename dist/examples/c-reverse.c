#include <stdio.h>
int main(void) {
    int n, a[100];
    if (scanf("%d", &n) != 1 || n < 0 || n > 100) return 1;
    for (int i = 0; i < n; ++i) if (scanf("%d", &a[i]) != 1 || a[i] < -10000 || a[i] > 10000) return 1;
    for (int i = 0; i < n / 2; ++i) { int t = a[i]; a[i] = a[n-1-i]; a[n-1-i] = t; }
    for (int i = 0; i < n; ++i) printf("%s%d", i ? " " : "", a[i]);
    putchar('\n'); return 0;
}
