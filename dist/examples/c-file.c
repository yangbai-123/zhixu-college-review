#include <stdio.h>
int main(void) {
    FILE *fp = tmpfile();
    if (fp == NULL) return 1;
    if (fprintf(fp, "10 20 30\n") < 0 || fflush(fp) != 0 || fseek(fp, 0L, SEEK_SET) != 0) { fclose(fp); return 1; }
    int x, rc, sum = 0;
    while ((rc = fscanf(fp, "%d", &x)) == 1) sum += x;
    if (rc != EOF || ferror(fp)) { fclose(fp); return 1; }
    if (fclose(fp) != 0) return 1;
    printf("%d\n", sum); return 0;
}
