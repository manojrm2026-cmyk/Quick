export function isValidIndianMobile(phone) {
  const cleaned = String(phone || '').replace(/[\s\-+]/g, '');
  const digits = cleaned.startsWith('91') && cleaned.length === 12 ? cleaned.slice(2) : cleaned;
  return /^[6-9]\d{9}$/.test(digits);
}

export function normalizeIndianMobile(phone) {
  const cleaned = String(phone || '').replace(/[\s\-+]/g, '');
  if (cleaned.startsWith('91') && cleaned.length === 12) return cleaned.slice(2);
  return cleaned;
}

export function isValidPincode(pincode) {
  return /^[1-9]\d{5}$/.test(String(pincode || '').trim());
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
