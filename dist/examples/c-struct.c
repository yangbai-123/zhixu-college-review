#include <stdio.h>
struct Student { int id, score; };
int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n < 1 || n > 100) return 1;
    struct Student best = {0, 0};
    for (int i = 0; i < n; ++i) {
        struct Student s;
        if (scanf("%d%d", &s.id, &s.score) != 2 || s.id < 0 || s.id > 10000 || s.score < 0 || s.score > 100) return 1;
        if (i == 0 || s.score > best.score || (s.score == best.score && s.id < best.id)) best = s;
    }
    printf("%d %d\n", best.id, best.score); return 0;
}
