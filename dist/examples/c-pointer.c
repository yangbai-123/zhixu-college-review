#include <stdio.h>
static void swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }
int main(void) {
    int x, y;
    if (scanf("%d%d", &x, &y) != 2 || x < -10000 || x > 10000 || y < -10000 || y > 10000) return 1;
    swap(&x, &y); printf("%d %d\n", x, y); return 0;
}
