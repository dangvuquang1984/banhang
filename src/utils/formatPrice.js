/**
 * formatPrice.js
 * Format so tien VND ra dang hien thi dep.
 *
 * Ham su dung:
 *   formatVND(number)         - "1.500.000 d"
 *   formatVNDShort(number)    - "1,5tr" hoac "500k"
 *   calcSalePrice(original, percent) - Tinh gia sau khi giam %
 */

export function formatVND(amount) {
  if (amount == null || isNaN(amount)) return '—'
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatVNDShort(amount) {
  if (amount == null || isNaN(amount)) return '—'
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(1).replace('.0','')  }tr`
  if (amount >= 1_000)     return `${Math.round(amount / 1_000)}k`
  return `${amount}d`
}

export function calcSalePrice(original, percent) {
  if (!original || !percent) return original
  return Math.round(original * (1 - percent / 100))
}
