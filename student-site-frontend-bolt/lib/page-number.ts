export function pageIndex(value: string | undefined): number {
 if (!value || !/^[1-9]\d{0,5}$/.test(value)) return 0;
 return Math.min(100000, Number(value) - 1);
}
