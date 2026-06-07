/**
 * ProductCard.jsx
 * Card hien thi sản phẩm trong grid.
 *
 * Props:
 *   product  - Object sản phẩm (co truong thumbnail, stock_status, is_on_sale...)
 *
 * Su dung:
 *   - StockBadge    : hien trang thai ton kho
 *   - SaleBadge     : hien badge giam gia
 *   - isSaleActive  : kiem tra con han giam gia
 *   - formatVND     : format gia tien
 *   - getSaleDisplayPrice / getSaleOriginalPrice: gia hien thi
 */
import { Link } from 'react-router-dom'
import StockBadge from '../ui/StockBadge'
import SaleBadge  from '../ui/SaleBadge'
import { formatVND } from '../../utils/formatPrice'
import { isSaleActive, getSaleDisplayPrice, getSaleOriginalPrice } from '../../utils/saleUtils'
import { useIsEditor } from '../../stores/authStore'

export default function ProductCard({ product }) {
  const saleActive    = isSaleActive(product)
  const displayPrice  = getSaleDisplayPrice(product)
  const originalPrice = getSaleOriginalPrice(product)
  const isOutOfStock  = product.stock_status === 'out_of_stock'
  const isEditor      = useIsEditor()  // true = Saler hoặc Admin

  return (
    <Link
      to={`/products/${product.id}`}
      className={`card-lift block bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm group ${isOutOfStock ? 'opacity-60' : ''}`}
    >
      {/* Ảnh sản phẩm */}
      <div className="relative aspect-square bg-gray-50 overflow-hidden">
        {product.thumbnail ? (
          <img
            src={product.thumbnail}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300 text-5xl">
            📦
          </div>
        )}

        {/* Badge giảm giá — góc trên trái */}
        {saleActive && (
          <div className="absolute top-2 left-2">
            <SaleBadge product={product} size="sm" />
          </div>
        )}

        {/* Badge hết hàng */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
            <span className="text-red-600 font-bold text-sm bg-white px-3 py-1 rounded-full border border-red-200">
              Hết hàng
            </span>
          </div>
        )}
      </div>

      {/* Nội dung card */}
      <div className="p-3 space-y-2">
        {/* Danh mục */}
        {product.categories?.name && (
          <span className="text-[11px] text-blue-600 font-medium uppercase tracking-wide">
            {product.categories.name}
          </span>
        )}

        {/* Tên sản phẩm */}
        <h3 className="text-sm font-semibold text-gray-800 line-clamp-2 leading-snug">
          {product.name}
        </h3>

        {/* Giá — 3 chế độ */}
        {product.price_on_request ? (
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-orange-600 bg-orange-50 border border-orange-200 px-2.5 py-1 rounded-lg">
              📞 Liên hệ tham khảo giá
            </span>
          </div>
        ) : product.price_min != null ? (
          <div className="space-y-0.5">
            <p className="text-[11px] text-purple-500 font-medium">Giá dao động</p>
            <p className="text-sm font-bold text-purple-700">
              {formatVND(product.price_min)} – {formatVND(product.price_max)}
            </p>
          </div>
        ) : (
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-blue-700">
              {formatVND(displayPrice)}
            </span>
            {saleActive && originalPrice !== displayPrice && (
              <span className="text-xs text-gray-400 line-through">
                {formatVND(originalPrice)}
              </span>
            )}
          </div>
        )}

        {/* Giá gốc — chỉ Saler & Admin thấy */}
        {isEditor && product.cost_price != null && (
          <div className="flex items-center gap-1 bg-amber-50 border border-amber-100 rounded-lg px-2 py-1">
            <span className="text-[10px] text-amber-600">🔒 Giá gốc:</span>
            <span className="text-xs font-semibold text-amber-700">
              {formatVND(product.cost_price)}
            </span>
          </div>
        )}

        {/* Trạng thái tồn kho */}
        <StockBadge status={product.stock_status} />
      </div>
    </Link>
  )
}
