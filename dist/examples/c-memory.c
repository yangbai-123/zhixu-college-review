#include <stdio.h>
#include <stdlib.h>
int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n < 0 || n > 100) return 1;
    if (n == 0) { puts("0"); return 0; }
    int *a = malloc((size_t)n * sizeof *a);
    if (a == NULL) return 1;
    long long sum = 0;
    for (int i = 0; i < n; ++i) {
        if (scanf("%d", &a[i]) != 1 || a[i] < -10000 || a[i] > 10000) { free(a); return 1; }
        sum += a[i];
    }
    printf("%lld\n", sum); free(a); return 0;
}
