/**
 * saleUtils.js
 * Cac tien ich lien quan den tinh nang giam gia.
 *
 * Ham su dung:
 *   isSaleActive(product)           - Kiem tra con han giam gia khong
 *   getSaleDisplayPrice(product)    - Tra ve gia hien thi (da giam neu active)
 *   getSaleOriginalPrice(product)   - Tra ve gia goc
 */

export function isSaleActive(product) {
  if (!product?.is_on_sale) return false
  if (!product.sale_ends_at) return true   // Khong dat han => luon active
  return new Date(product.sale_ends_at) > new Date()
}

export function getSaleDisplayPrice(product) {
  if (!isSaleActive(product)) return product?.price_sell ?? 0
  const original = product.price_original ?? product.price_sell
  const percent  = product.sale_percent ?? 0
  return Math.round(original * (1 - percent / 100))
}

export function getSaleOriginalPrice(product) {
  return product?.price_original ?? product?.price_sell ?? 0
}
