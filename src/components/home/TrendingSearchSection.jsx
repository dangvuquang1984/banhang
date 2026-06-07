/**
 * TrendingSearchSection.jsx
 * Section "Đang được tìm nhiều" — uu tien 3 tren trang chu.
 * Hien thi tag cloud tu khoa. Customer click de loc sản phẩm ngay.
 * Lay du lieu tu hook useTrendingKeywords() -> view v_trending_keywords.
 * Neu Customer khong co quyen doc view => hien section an di (khong bao loi).
 */
import { useTrendingKeywords } from '../../hooks/useSearchLog'
import { useProductStore } from '../../stores/productStore'

export default function TrendingSearchSection() {
  const { keywords, loading } = useTrendingKeywords()
  const setFilter = useProductStore((s) => s.setFilter)

  if (loading || keywords.length === 0) return null

  function handleClick(keyword) {
    setFilter('search', keyword)
    window.scrollTo({ top: document.getElementById('product-grid')?.offsetTop - 80, behavior: 'smooth' })
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-xl">🔍</span>
        <h2 className="text-lg font-bold text-gray-900" style={{ fontFamily: 'var(--font-display)' }}>
          Đang được tìm nhiều
        </h2>
      </div>

      <div className="flex flex-wrap gap-2">
        {keywords.map(({ keyword, search_count }) => (
          <button
            key={keyword}
            onClick={() => handleClick(keyword)}
            className="px-4 py-1.5 rounded-full border border-gray-200 bg-white
                       text-sm text-gray-700 font-medium hover:border-blue-400
                       hover:text-blue-700 hover:bg-blue-50 transition-all"
          >
            {keyword}
            <span className="ml-1.5 text-[10px] text-gray-400">{search_count}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
