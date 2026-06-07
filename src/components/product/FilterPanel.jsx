/**
 * FilterPanel.jsx
 * Bộ lọc sản phẩm: danh muc + khoang gia + con hang + dang giam gia.
 * Tất cả thay doi duoc ghi vao productStore qua setFilter().
 *
 * Props:
 *   categories  - Array danh muc tu useCategories()
 */
import { useProductStore } from '../../stores/productStore'

export default function FilterPanel({ categories = [] }) {
  const { filters, setFilter, resetFilters } = useProductStore()
  const hasActive = filters.categoryId || filters.minPrice || filters.maxPrice
    || filters.inStockOnly || filters.onSaleOnly

  return (
    <aside className="w-full space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-700 text-sm uppercase tracking-wide">Bộ lọc</h3>
        {hasActive && (
          <button onClick={resetFilters} className="text-xs text-blue-600 hover:underline">
            Xoá tất cả
          </button>
        )}
      </div>

      {/* Danh mục */}
      <div className="space-y-1">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Danh mục</p>
        <button
          onClick={() => setFilter('categoryId', null)}
          className={`w-full text-left px-3 py-2 rounded-lg text-sm transition
            ${!filters.categoryId ? 'bg-blue-50 text-blue-700 font-medium' : 'hover:bg-gray-50 text-gray-700'}`}
        >
          Tất cả
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setFilter('categoryId', cat.id)}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition
              ${filters.categoryId === cat.id ? 'bg-blue-50 text-blue-700 font-medium' : 'hover:bg-gray-50 text-gray-700'}`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Khoang gia */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Khoảng giá (VND)</p>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Tu"
            value={filters.minPrice ?? ''}
            onChange={(e) => setFilter('minPrice', e.target.value ? Number(e.target.value) : null)}
            className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <input
            type="number"
            placeholder="Den"
            value={filters.maxPrice ?? ''}
            onChange={(e) => setFilter('maxPrice', e.target.value ? Number(e.target.value) : null)}
            className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>
      </div>

      {/* Toggle */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Trạng thái</p>
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) => setFilter('inStockOnly', e.target.checked)}
            className="w-4 h-4 rounded accent-blue-600"
          />
          <span className="text-sm text-gray-700">Chỉ hiện còn hàng</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={filters.onSaleOnly}
            onChange={(e) => setFilter('onSaleOnly', e.target.checked)}
            className="w-4 h-4 rounded accent-red-500"
          />
          <span className="text-sm text-gray-700">
            <span className="text-red-600 font-medium">Đang giảm giá</span>
          </span>
        </label>
      </div>
    </aside>
  )
}
