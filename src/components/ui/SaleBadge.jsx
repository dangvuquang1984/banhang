/**
 * SaleBadge.jsx
 * Badge "GIAM XX%" hien thi khi sản phẩm dang giam gia.
 * Co animation pulse de noi bat.
 *
 * Props:
 *   percent  - So phan tram giam (VD: 20)
 *   size     - 'sm' | 'md' (default: md)
 */
import { isSaleActive } from '../../utils/saleUtils'

export default function SaleBadge({ product, size = 'md' }) {
  if (!isSaleActive(product)) return null

  const pct = product.sale_percent ?? 0
  const cls = size === 'sm'
    ? 'text-[10px] px-1.5 py-0.5'
    : 'text-xs px-2.5 py-1'

  return (
    <span className={`badge-sale inline-block bg-red-600 text-white font-bold rounded ${cls} leading-none`}>
      GIAM {pct}%
    </span>
  )
}
