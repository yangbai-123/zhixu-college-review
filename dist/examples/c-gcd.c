#include <stdio.h>
int main(void) {
    unsigned a, b;
    if (scanf("%u%u", &a, &b) != 2 || a > 1000000U || b > 1000000U) return 1;
    while (b != 0U) { unsigned r = a % b; a = b; b = r; }
    printf("%u\n", a);
    return 0;
}
