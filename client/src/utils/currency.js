const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrFormatterDecimal = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

/** Format amount in Indian Rupees (₹) */
export function formatINR(amount, { decimals = false } = {}) {
  const value = Number(amount) || 0;
  return decimals ? inrFormatterDecimal.format(value) : inrFormatter.format(value);
}

/** Format hourly rate in INR */
export function formatINRPerHour(amount) {
  return `${formatINR(amount)}/hr`;
}
