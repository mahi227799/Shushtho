const D = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

/** Convert ASCII digits to Bangla digits: bn(18) -> "১৮" */
export function bn(v: number | string): string {
  return String(v).replace(/[0-9]/g, (d) => D[Number(d)]);
}

/** Bangla number with lakh-style grouping for prices: tk(8000) -> "৮,০০০" */
export function tk(v: number): string {
  return bn(v.toLocaleString("en-IN"));
}
