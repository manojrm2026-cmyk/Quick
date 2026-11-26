/**
 * Format numeric amount in Indian Rupees (INR) using Indian numbering system (en-IN).
 * @param {number|string} amount
 * @returns {string}
 */
export function formatINR(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
}

/**
 * Calculate discount percentage and savings from original and discounted price.
 */
export function calculateDiscount(originalPrice, discountedPrice) {
  const orig = Number(originalPrice) || 0;
  const disc = Number(discountedPrice) || 0;
  if (orig <= 0 || disc <= 0 || disc >= orig) {
    return {
      finalPrice: orig > 0 ? orig : disc,
      originalPrice: orig,
      discountPercent: 0,
      savings: 0,
    };
  }
  const savings = Number((orig - disc).toFixed(2));
  const discountPercent = Math.round((savings / orig) * 100);
  return {
    finalPrice: disc,
    originalPrice: orig,
    discountPercent,
    savings,
  };
}
