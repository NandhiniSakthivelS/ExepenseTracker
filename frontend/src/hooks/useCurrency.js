// useCurrency.js - UPDATED (INR Only)
import { formatIndianRupees, formatWithCommas, formatCompact } from '../utils/currencyUtils';

/**
 * Custom hook for currency formatting (INR only)
 * @returns {object} Currency formatting functions
 */
export const useCurrency = () => {
  return {
    formatCurrency: formatIndianRupees,
    formatWithCommas,
    formatCompact,
    currencySymbol: '₹',
    currencyCode: 'INR',
    currencyName: 'Indian Rupee'
  };
};

export default useCurrency;