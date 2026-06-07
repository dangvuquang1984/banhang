/**
 * HomePage.jsx
 * Trang chủ — hien thi 3 section uu tien + grid sản phẩm day du.
 *
 * Thu tu hien thi:
 *   1. OnSaleSection      — Hang dang giam gia (Editor danh dau)
 *   2. BestSellerSection  — Hang ban chay 30 ngay (tu sales_log)
 *   3. TrendingSearchSection — Tu khoa dang duoc tim nhieu
 *   4. Grid sản phẩm + SearchBar + FilterPanel
 *
 * Data hooks:
 *   useProducts()      — Lay sản phẩm co bo loc + pagination
 *   useCategories()    — Lay danh muc cho FilterPanel
 */
import { useState } from 'react'
import OnSaleSection        from '../components/home/OnSaleSection'
import BestSellerSection    from '../components/home/BestSellerSection'
import TrendingSearchSection from '../components/home/TrendingSearchSection'
import SearchBar            from '../components/product/SearchBar'
import FilterPanel          from '../components/product/FilterPanel'
import ProductCard          from '../components/product/ProductCard'
import SkeletonCard         from '../components/ui/SkeletonCard'
import { useProducts }      from '../hooks/useProducts'
import { useCategories }    from '../hooks/useCategories'
import { useProductStore, PAGE_SIZE } from '../stores/productStore'

export default function HomePage() {
  const { products, totalCount, loading, error } = useProducts()
  const { categories } = useCategories()
  const { page, setPage } = useProductStore()
  const [showFilter, setShowFilter] = useState(false)  // Mobile toggle

  const totalPages = Math.ceil(totalCount / PAGE_SIZE)

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-10">

      {/* 1. HANG DANG GIAM GIA */}
      <OnSaleSection />

      {/* 2. HANG BÁN CHẠY */}
      <BestSellerSection />

      {/* 3. TRENDING SEARCH */}
      <TrendingSearchSection />

      {/* Divider */}
      <div className="border-t border-gray-100" />

      {/* 4. GRID SAN PHAM DAY DU */}
      <div id="product-grid">
        {/* Thanh tim kiem + toggle filter mobile */}
        <div className="flex gap-3 items-center mb-5">
          <SearchBar />
          <button
            onClick={() => setShowFilter(!showFilter)}
            className="lg:hidden flex-shrink-0 px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50"
          >
            ☰ Bộ lọc
          </button>
        </div>

        <div className="flex gap-6">
          {/* Filter sidebar — desktop always visible, mobile toggle */}
          <div className={`${showFilter ? 'block' : 'hidden'} lg:block w-full lg:w-52 flex-shrink-0`}>
            <FilterPanel categories={categories} />
          </div>

          {/* San pham */}
          <div className="flex-1 min-w-0">
            {/* So ket qua */}
            <div className="text-sm text-gray-500 mb-4">
              {loading ? 'Đang tải...' : `${totalCount} sản phẩm`}
            </div>

            {error && (
              <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-4">
                Lỗi tải dữ liệu: {error}
              </div>
            )}

            {/* Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {loading
                ? Array.from({ length: PAGE_SIZE }).map((_, i) => <SkeletonCard key={i} />)
                : products.length > 0
                  ? products.map((p) => <ProductCard key={p.id} product={p} />)
                  : (
                    <div className="col-span-full text-center py-16 text-gray-400">
                      <div className="text-5xl mb-3">🔍</div>
                      <p className="font-medium">Khong tim thay sản phẩm nao.</p>
                      <p className="text-sm mt-1">Thử thay đổi bộ lọc hoặc từ khoá tìm kiếm.</p>
                    </div>
                  )
              }
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-8">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-lg border border-gray-200 text-sm disabled:opacity-40 hover:bg-gray-50 transition"
                >
                  ← Truoc
                </button>
                <span className="text-sm text-gray-500 px-2">
                  Trang {page} / {totalPages}
                </span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page === totalPages}
                  className="px-4 py-2 rounded-lg border border-gray-200 text-sm disabled:opacity-40 hover:bg-gray-50 transition"
                >
                  Sau →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
