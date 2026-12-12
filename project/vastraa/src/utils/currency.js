export const CURRENCIES = {
  INR: { code: 'INR', symbol: '₹', rate: 1, locale: 'en-IN', label: 'India (INR ₹)' },
};

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatPrice(amountInINR) {
  const numeric = Number(amountInINR || 0);
  if (!Number.isFinite(numeric)) return inrFormatter.format(0);
  return inrFormatter.format(Math.round(numeric));
}
