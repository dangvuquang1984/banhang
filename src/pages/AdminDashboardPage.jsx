/**
 * AdminDashboardPage.jsx
 * Dashboard quan tri — chi Admin (role_level = 3).
 * Route: /admin
 *
 * Supabase method:
 *   supabase.from('products').select('id', {count:'exact'})      - Tong sản phẩm
 *   supabase.from('products').select().eq('stock_status','low')  - Sắp hết hang
 *   supabase.from('categories').select('id', {count:'exact'})    - Tong danh muc
 *   supabase.from('v_best_sellers').select()                     - Ban chay
 *   supabase.from('v_trending_keywords').select()                - Top tu khoa
 *   supabase.from('products').update({stock_quantity}).eq()      - Cap nhat kho
 *   supabase.from('price_history').insert()                      - Ghi lich su gia
 */
import { useState, useEffect } from 'react'
import { supabase }      from '../lib/supabaseClient'
import { useAuthStore }  from '../stores/authStore'
import { formatVND }     from '../utils/formatPrice'

export default function AdminDashboardPage() {
  const { profile } = useAuthStore()
  const [stats,       setStats]       = useState({ products: 0, categories: 0, lowStock: 0, contacts: 0 })
  const [bestSellers, setBestSellers] = useState([])
  const [keywords,    setKeywords]    = useState([])
  const [lowStockList, setLowStockList] = useState([])
  const [loading,     setLoading]     = useState(true)

  // Cap nhat ton kho inline
  const [editQty,  setEditQty]  = useState({})   // { productId: newQty }
  const [saving,   setSaving]   = useState({})

  useEffect(() => {
    async function loadAll() {
      const [
        { count: pCount },
        { count: cCount },
        { count: lCount },
        { count: qCount },
        { data: bsData },
        { data: kwData },
        { data: lsData },
      ] = await Promise.all([
        supabase.from('products').select('id', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('categories').select('id', { count: 'exact', head: true }),
        supabase.from('products').select('id', { count: 'exact', head: true }).eq('stock_status', 'low_stock'),
        supabase.from('contact_inquiries').select('id', { count: 'exact', head: true }),
        supabase.from('v_best_sellers').select('id, name, total_sold, stock_status').limit(5),
        supabase.from('v_trending_keywords').select('keyword, search_count').limit(8),
        supabase.from('products').select('id, name, stock_quantity, price_sell, price_import')
          .in('stock_status', ['low_stock', 'out_of_stock']).order('stock_quantity'),
      ])

      setStats({ products: pCount ?? 0, categories: cCount ?? 0, lowStock: lCount ?? 0, contacts: qCount ?? 0 })
      setBestSellers(bsData ?? [])
      setKeywords(kwData ?? [])
      setLowStockList(lsData ?? [])
      setLoading(false)
    }
    loadAll()
  }, [])

  async function handleSaveStock(product) {
    const qty = editQty[product.id]
    if (qty === undefined || qty === '') return
    setSaving((s) => ({ ...s, [product.id]: true }))

    // Cap nhat stock_quantity trong products
    await supabase.from('products')
      .update({ stock_quantity: Number(qty) })
      .eq('id', product.id)

    setLowStockList((list) =>
      list.map((p) => p.id === product.id ? { ...p, stock_quantity: Number(qty) } : p)
    )
    setSaving((s) => ({ ...s, [product.id]: false }))
    setEditQty((e) => { const n = {...e}; delete n[product.id]; return n })
  }

  const StatCard = ({ icon, label, value, color = 'blue' }) => (
    <div className={`bg-white border border-gray-100 rounded-2xl p-5 flex items-center gap-4 shadow-sm`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-${color}-50`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-xs text-gray-500">{label}</p>
      </div>
    </div>
  )

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="skeleton h-24 rounded-2xl" />)}
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'var(--font-display)' }}>
          Admin Dashboard
        </h1>
        <p className="text-sm text-gray-500">Xin chao, {profile?.display_name}</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="📦" label="Tong sản phẩm" value={stats.products}  color="blue" />
        <StatCard icon="🏷️" label="Danh mục"       value={stats.categories} color="purple" />
        <StatCard icon="⚠️" label="Sắp hết hang"  value={stats.lowStock}  color="amber" />
        <StatCard icon="💬" label="Lượt hỏi mua"  value={stats.contacts}  color="green" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Cap nhat ton kho */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-4">
          <h2 className="font-semibold text-gray-800 flex items-center gap-2">
            <span>⚠️</span> Sản phẩm sắp hết / hết hàng
          </h2>
          {lowStockList.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">Khong co sản phẩm nao sap het.</p>
          ) : (
            <div className="space-y-3">
              {lowStockList.map((p) => (
                <div key={p.id} className="flex items-center gap-3 text-sm">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate">{p.name}</p>
                    <p className="text-xs text-gray-400">Hiện còn: {p.stock_quantity}</p>
                  </div>
                  <input
                    type="number" min={0} placeholder="SL moi"
                    value={editQty[p.id] ?? ''}
                    onChange={(e) => setEditQty((q) => ({ ...q, [p.id]: e.target.value }))}
                    className="w-20 px-2 py-1 border border-gray-200 rounded-lg text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <button
                    onClick={() => handleSaveStock(p)}
                    disabled={saving[p.id] || editQty[p.id] === undefined}
                    className="px-3 py-1 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 disabled:bg-blue-300 transition"
                  >
                    {saving[p.id] ? '...' : 'Luu'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Ban chay */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-4">
          <h2 className="font-semibold text-gray-800 flex items-center gap-2">
            <span>🔥</span> Top bán chạy tháng này
          </h2>
          {bestSellers.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">Chưa có dữ liệu bán hàng.</p>
          ) : (
            <div className="space-y-3">
              {bestSellers.map((p, i) => (
                <div key={p.id} className="flex items-center gap-3 text-sm">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white
                    ${i === 0 ? 'bg-amber-500' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-amber-700' : 'bg-gray-200 text-gray-600'}`}>
                    {i + 1}
                  </span>
                  <p className="flex-1 text-gray-800 font-medium truncate">{p.name}</p>
                  <span className="text-amber-700 font-semibold">{p.total_sold} đã bán</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top tu khoa tim kiem */}
      <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-4">
        <h2 className="font-semibold text-gray-800 flex items-center gap-2">
          <span>🔍</span> Top từ khoá tìm kiếm (30 ngày)
        </h2>
        {keywords.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">Chưa có dữ liệu tìm kiếm.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {keywords.map(({ keyword, search_count }) => (
              <div key={keyword}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 rounded-full text-sm">
                <span className="text-blue-700 font-medium">{keyword}</span>
                <span className="text-blue-400 text-xs">{search_count} lượt</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
