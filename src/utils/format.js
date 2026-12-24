// ১৫০০ → "৳ 1,500"
export const taka = (n) => `৳ ${Number(n || 0).toLocaleString("en-US")}`;

export const methodLabel = {
  cash: "নগদ",
  bkash: "bKash",
  nagad: "Nagad",
  bank: "ব্যাংক",
};