/**
 * StockBadge.jsx
 * Badge hien thi trang thai ton kho.
 * Mau sac tuong ung voi CSS variable trong index.css.
 *
 * Props:
 *   status   - 'in_stock' | 'low_stock' | 'out_of_stock'
 *   quantity - So luong (chi hien voi Admin)
 *   showQty  - true = hien so luong cu the
 */
export default function StockBadge({ status, quantity, showQty = false }) {
  const config = {
    in_stock:     { label: 'Còn hàng',  cls: 'bg-green-100 text-green-700 border-green-200' },
    low_stock:    { label: 'Sắp hết',   cls: 'bg-amber-100 text-amber-700 border-amber-200' },
    out_of_stock: { label: 'Hết hàng',  cls: 'bg-red-100   text-red-700   border-red-200'   },
  }

  const { label, cls } = config[status] ?? config.out_of_stock

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${
        status === 'in_stock'     ? 'bg-green-500' :
        status === 'low_stock'    ? 'bg-amber-500' : 'bg-red-500'
      }`} />
      {label}
      {showQty && quantity != null && ` (${quantity})`}
    </span>
  )
}
