/**
 * OnSaleSection.jsx
 * Section "Đang giảm giá" — uu tien 1 tren trang chu.
 * Lay sản phẩm tu View v_on_sale_products.
 *
 * Supabase method:
 *   supabase.from('v_on_sale_products').select('*').limit(6)
 */
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import ProductCard   from '../product/ProductCard'
import SkeletonCard  from '../ui/SkeletonCard'

export default function OnSaleSection() {
  const [products, setProducts] = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    async function fetch() {
      const { data } = await supabase
        .from('v_on_sale_products')   // View: sản phẩm dang giam gia con han
        .select('id, name, category_id, price_sell, price_original, sale_percent, sale_ends_at, stock_status, is_on_sale')
        .limit(6)

      if (data) {
        // Lay thumbnail cho tung sản phẩm
        const withImages = await Promise.all(
          data.map(async (p) => {
            const { data: imgs } = await supabase
              .from('product_images')
              .select('public_url, sort_order')
              .eq('product_id', p.id)
              .order('sort_order')
              .limit(1)
            return { ...p, thumbnail: imgs?.[0]?.public_url ?? null }
          })
        )
        setProducts(withImages)
      }
      setLoading(false)
    }
    fetch()
  }, [])

  if (!loading && products.length === 0) return null

  return (
    <section className="space-y-4">
      {/* Header section */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🏷️</span>
          <div>
            <h2 className="text-xl font-bold text-gray-900" style={{ fontFamily: 'var(--font-display)' }}>
              Đang giảm giá
            </h2>
            <p className="text-xs text-gray-500">Sản phẩm đang được giảm giá hôm nay</p>
          </div>
        </div>
        <Link to="/?onSaleOnly=true" className="text-sm text-blue-600 hover:underline font-medium">
          Xem tất cả →
        </Link>
      </div>

      {/* Label do noi bat */}
      <div className="flex items-center gap-2">
        <div className="h-1 w-10 bg-red-500 rounded-full" />
        <span className="text-xs text-red-600 font-semibold uppercase tracking-widest">Flash Sale</span>
        <div className="h-1 flex-1 bg-gray-100 rounded-full" />
      </div>

      {/* Grid sản phẩm */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : products.map((p) => <ProductCard key={p.id} product={p} />)
        }
      </div>
    </section>
  )
}
