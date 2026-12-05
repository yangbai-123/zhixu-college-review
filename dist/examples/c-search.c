#include <stdio.h>
int main(void) {
    int n, x, a[100];
    if (scanf("%d%d", &n, &x) != 2 || n < 0 || n > 100 || x < -10000 || x > 10000) return 1;
    for (int i = 0; i < n; ++i) {
        if (scanf("%d", &a[i]) != 1 || a[i] < -10000 || a[i] > 10000) return 1;
        if (i > 0 && a[i] < a[i-1]) return 1;
    }
    int l = 0, r = n;
    while (l < r) { int m = l + (r-l)/2; if (a[m] < x) l = m+1; else r = m; }
    printf("%d\n", l < n && a[l] == x ? l : -1);
    return 0;
}
