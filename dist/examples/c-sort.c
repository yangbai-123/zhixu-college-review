#include <stdio.h>
int main(void) {
    int n, a[100];
    if (scanf("%d", &n) != 1 || n < 0 || n > 100) return 1;
    for (int i = 0; i < n; ++i) if (scanf("%d", &a[i]) != 1 || a[i] < -10000 || a[i] > 10000) return 1;
    for (int i = 1; i < n; ++i) {
        int key = a[i], j = i;
        while (j > 0 && a[j-1] > key) { a[j] = a[j-1]; --j; }
        a[j] = key;
    }
    for (int i = 0; i < n; ++i) printf("%s%d", i ? " " : "", a[i]);
    putchar('\n'); return 0;
}
