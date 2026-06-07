/**
 * removeAccents.js
 * Chuyen tieng Viet co dau sang khong dau de ho tro tim kiem.
 * Vi du: "my pham" khop voi "My Pham"
 *
 * Ham su dung:
 *   removeAccents(str)        - Tra ve string khong dau, lowercase
 *   matchesSearch(text, q)    - Kiem tra text co khop query khong
 */

export function removeAccents(str) {
  if (!str) return ''
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')  // Xoa dau
    .replace(/[đĐ]/g, (m) => m === 'đ' ? 'd' : 'D')
    .toLowerCase()
    .trim()
}

export function matchesSearch(text, query) {
  if (!query) return true
  return removeAccents(text).includes(removeAccents(query))
}
