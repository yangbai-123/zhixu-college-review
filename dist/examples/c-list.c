#include <stdio.h>
#include <stdlib.h>
struct Node { int value; struct Node *next; };
static void clear(struct Node *p) {
    while (p != NULL) { struct Node *next = p->next; free(p); p = next; }
}
int main(void) {
    int n; struct Node *head = NULL;
    if (scanf("%d", &n) != 1 || n < 0 || n > 100) return 1;
    for (int i = 0; i < n; ++i) {
        int x;
        if (scanf("%d", &x) != 1 || x < -10000 || x > 10000) { clear(head); return 1; }
        struct Node *p = malloc(sizeof *p);
        if (p == NULL) { clear(head); return 1; }
        p->value = x; p->next = head; head = p;
    }
    int first = 1;
    for (struct Node *p = head; p != NULL; p = p->next) { printf("%s%d", first ? "" : " ", p->value); first = 0; }
    putchar('\n'); clear(head); return 0;
}
