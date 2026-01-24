export function formatMoney(amount: number): string {
  // Keep it simple for now; swap to Intl.NumberFormat when you add currencies/locales.
  return `$${amount.toFixed(2)}`;
}

