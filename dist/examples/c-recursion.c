#include <stdio.h>
static unsigned long long fact(unsigned n) { return n <= 1U ? 1ULL : n * fact(n-1U); }
int main(void) {
    unsigned n;
    if (scanf("%u", &n) != 1 || n > 20U) return 1;
    printf("%llu\n", fact(n)); return 0;
}
