const CURRENCY_LOCALE = {
  GBP: 'en-GB',
  USD: 'en-US',
  EUR: 'de-DE',
  INR: 'en-IN',
};

export function formatCurrency(amount, currency = 'GBP') {
  const locale = CURRENCY_LOCALE[currency] || 'en-GB';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount || 0);
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
