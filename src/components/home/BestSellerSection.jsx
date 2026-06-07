/**
 * BestSellerSection.jsx
 * Section "Bán chạy tháng này" — uu tien 2 tren trang chu.
 * Su dung hook useBestSellers() lay du lieu tu v_best_sellers.
 */
import { Link } from 'react-router-dom'
import { useBestSellers } from '../../hooks/useBestSellers'
import ProductCard  from '../product/ProductCard'
import SkeletonCard from '../ui/SkeletonCard'

export default function BestSellerSection() {
  const { items, loading } = useBestSellers()

  if (!loading && items.length === 0) return null

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🔥</span>
          <div>
            <h2 className="text-xl font-bold text-gray-900" style={{ fontFamily: 'var(--font-display)' }}>
              Bán chạy tháng này
            </h2>
            <p className="text-xs text-gray-500">Top sản phẩm duoc mua nhieu nhat 30 ngay qua</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="h-1 w-10 bg-amber-500 rounded-full" />
        <span className="text-xs text-amber-600 font-semibold uppercase tracking-widest">Best Seller</span>
        <div className="h-1 flex-1 bg-gray-100 rounded-full" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : items.map((p) => (
              <div key={p.id} className="relative">
                {/* Badge ban chay */}
                <div className="absolute top-2 right-2 z-10 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  #{items.indexOf(p) + 1} BÁN CHẠY
                </div>
                <ProductCard product={p} />
              </div>
            ))
        }
      </div>
    </section>
  )
}
