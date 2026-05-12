// utils/currencyUtils.js
export const parseCurrencyInput = (value) => {
  if (!value) return '';
  const cleanValue = value.toString().replace(/[^0-9.]/g, '');
  const parts = cleanValue.split('.');
  if (parts.length > 2) {
    return parts[0] + '.' + parts.slice(1).join('');
  }
  return cleanValue;
};

export const formatIndianRupees = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

export const formatWithCommas = (amount) => {
  return new Intl.NumberFormat('en-IN').format(amount);
};

export const formatCompact = (amount) => {
  if (amount >= 10000000) {
    return (amount / 10000000).toFixed(1) + 'Cr';
  }
  if (amount >= 100000) {
    return (amount / 100000).toFixed(1) + 'L';
  }
  if (amount >= 1000) {
    return (amount / 1000).toFixed(1) + 'K';
  }
  return amount.toString();
};