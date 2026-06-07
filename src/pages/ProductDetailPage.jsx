/**
 * ProductDetailPage.jsx
 * Trang chi tiet sản phẩm — gallery anh, mo ta, gia, nut lien he.
 *
 * Supabase method:
 *   supabase.from('products').select('*, categories(name), product_images(*)').eq('id', id).single()
 *   supabase.from('contact_inquiries').insert(...)  — ghi khi nhan "Hoi mua"
 *
 * Su dung:
 *   useParams()           — lay :id tu URL /products/:id
 *   SaleBadge, StockBadge — badge trang thai
 *   formatVND             — format gia tien
 *   isSaleActive / getSaleDisplayPrice / getSaleOriginalPrice — tinh gia
 */
import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase }    from '../lib/supabaseClient'
import SaleBadge       from '../components/ui/SaleBadge'
import ContactButtons  from '../components/product/ContactButtons'
import StockBadge      from '../components/ui/StockBadge'
import { formatVND }   from '../utils/formatPrice'
import { isSaleActive, getSaleDisplayPrice, getSaleOriginalPrice } from '../utils/saleUtils'
import { useIsEditor } from '../stores/authStore'


export default function ProductDetailPage() {
  const { id }     = useParams()
  const isEditor   = useIsEditor()
  const [product, setProduct]       = useState(null)
  const [loading,  setLoading]      = useState(true)
  const [activeImg, setActiveImg]   = useState(0)
  const [contacted, setContacted]   = useState(false)

  useEffect(() => {
    async function fetchProduct() {
      const { data, error } = await supabase
        .from('products')
        .select(`
          id, name, origin, description, price_sell, price_original,
          is_on_sale, sale_percent, sale_ends_at, stock_status, created_at,
          categories(id, name),
          product_images(id, public_url, sort_order)
        `)
        .eq('id', id)
        .eq('is_active', true)
        .single()

      if (!error && data) {
        // Sap xep anh theo sort_order
        data.product_images = (data.product_images || [])
          .sort((a, b) => a.sort_order - b.sort_order)
        setProduct(data)
      }
      setLoading(false)
    }
    fetchProduct()
  }, [id])

  async function handleContact(channel) {
    if (!product) return
    // Ghi vao bang contact_inquiries
    await supabase.from('contact_inquiries').insert({
      product_id:      product.id,
      product_name:    product.name,
      contact_channel: channel,
    })
    setContacted(true)

    // Mo Zalo hoac WhatsApp
    const msg = encodeURIComponent(`Xin chao, toi muon hoi mua sản phẩm: ${product.name}`)
    if (channel === 'zalo') {
      window.open(`https://zalo.me/${ZALO_PHONE}?text=${msg}`, '_blank')
    } else {
      window.open(`https://wa.me/${WA_PHONE}?text=${msg}`, '_blank')
    }
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10 grid md:grid-cols-2 gap-8">
        <div className="skeleton aspect-square rounded-2xl" />
        <div className="space-y-4">
          <div className="skeleton h-8 w-3/4 rounded" />
          <div className="skeleton h-5 w-1/4 rounded" />
          <div className="skeleton h-6 w-1/2 rounded" />
          <div className="skeleton h-24 rounded" />
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="text-center py-24 text-gray-400">
        <div className="text-5xl mb-3">😕</div>
        <p className="font-medium">Khong tim thay sản phẩm nay.</p>
        <Link to="/" className="text-blue-600 text-sm hover:underline mt-2 inline-block">Về trang chủ</Link>
      </div>
    )
  }

  const saleActive    = isSaleActive(product)
  const displayPrice  = getSaleDisplayPrice(product)
  const originalPrice = getSaleOriginalPrice(product)
  const images        = product.product_images ?? []

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="text-xs text-gray-400 mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-blue-600">Trang chủ</Link>
        <span>/</span>
        {product.categories?.name && (
          <><span>{product.categories.name}</span><span>/</span></>
        )}
        <span className="text-gray-700 font-medium">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Gallery anh */}
        <div className="space-y-3">
          <div className="aspect-square rounded-2xl overflow-hidden bg-gray-50 border border-gray-100">
            {images[activeImg] ? (
              <img
                src={images[activeImg].public_url}
                alt={product.name}
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300 text-8xl">📦</div>
            )}
          </div>
          {/* Thumbnail row */}
          {images.length > 1 && (
            <div className="flex gap-2">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImg(i)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition
                    ${i === activeImg ? 'border-blue-500' : 'border-transparent hover:border-gray-300'}`}
                >
                  <img src={img.public_url} alt="" className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Thong tin sản phẩm */}
        <div className="space-y-4">
          {/* Ten + badge */}
          <div className="flex items-start gap-3">
            <h1 className="text-2xl font-bold text-gray-900 flex-1 leading-snug"
              style={{ fontFamily: 'var(--font-display)' }}>
              {product.name}
            </h1>
            {saleActive && <SaleBadge product={product} />}
          </div>

          {/* Danh mục + xuat xu */}
          <div className="flex flex-wrap gap-2 text-sm">
            {product.categories?.name && (
              <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-medium">
                {product.categories.name}
              </span>
            )}
            {product.origin && (
              <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
                Xuất xứ: {product.origin}
              </span>
            )}
          </div>

          {/* Giá — 3 chế độ */}
          <div className="space-y-1">
            {product.price_on_request ? (
              <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-xl px-4 py-3">
                <span className="text-xl">📞</span>
                <div>
                  <p className="font-bold text-orange-700 text-lg">Liên hệ tham khảo giá</p>
                  <p className="text-xs text-orange-500">Giá sản phẩm dao động theo thị trường</p>
                </div>
              </div>
            ) : product.price_min != null ? (
              <div className="bg-purple-50 border border-purple-200 rounded-xl px-4 py-3">
                <p className="text-xs text-purple-500 font-medium mb-1">Giá dao động theo thị trường</p>
                <p className="text-2xl font-bold text-purple-700"
                  style={{ fontFamily: 'var(--font-mono)' }}>
                  {formatVND(product.price_min)}
                  <span className="text-lg text-purple-400 mx-2">–</span>
                  {formatVND(product.price_max)}
                </p>
                <p className="text-xs text-purple-400 mt-1">Liên hệ để xác nhận giá chính xác</p>
              </div>
            ) : (
              <>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-blue-700"
                    style={{ fontFamily: 'var(--font-mono)' }}>
                    {formatVND(displayPrice)}
                  </span>
                  {saleActive && originalPrice !== displayPrice && (
                    <span className="text-lg text-gray-400 line-through">
                      {formatVND(originalPrice)}
                    </span>
                  )}
                </div>
                {saleActive && product.sale_ends_at && (
                  <p className="text-xs text-red-500">
                    Kết thúc giảm giá: {new Date(product.sale_ends_at).toLocaleDateString('vi-VN')}
                  </p>
                )}
              </>
            )}
          </div>

          {/* Trạng thái tồn kho */}
          <StockBadge status={product.stock_status} />

          {/* Giá gốc — chỉ Saler & Admin thấy */}
          {isEditor && product.cost_price != null && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
              <span className="text-sm">🔒</span>
              <div>
                <p className="text-xs text-amber-600 font-medium">Giá gốc (nội bộ)</p>
                <p className="text-base font-bold text-amber-700">
                  {formatVND(product.cost_price)}
                </p>
              </div>
              {product.cost_price > 0 && product.price_sell > 0 && (
                <div className="ml-auto text-right">
                  <p className="text-xs text-amber-600">Lợi nhuận</p>
                  <p className="text-sm font-bold text-green-600">
                    +{Math.round((product.price_sell - product.cost_price) / product.cost_price * 100)}%
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Mo ta */}
          {product.description && (
            <div className="prose prose-sm max-w-none text-gray-600 border-t border-gray-100 pt-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Mo ta sản phẩm</p>
              <p className="whitespace-pre-line leading-relaxed">{product.description}</p>
            </div>
          )}

          {/* Nút liên hệ động từ contact_channels */}
          {product.stock_status !== 'out_of_stock' ? (
            <div className="pt-2">
              <ContactButtons product={product} />
            </div>
          ) : (
            <div className="py-4 text-center text-red-600 font-medium bg-red-50 rounded-xl">
              Sản phẩm hiện đã hết hàng
            </div>
          )}

          {/* Editor: nut chinh sua */}
          {isEditor && (
            <Link
              to={`/products/${product.id}/edit`}
              className="block text-center text-sm text-gray-400 hover:text-blue-600 border border-dashed border-gray-200 hover:border-blue-300 rounded-xl py-2 mt-2 transition"
            >
              ✏️ Chinh sua sản phẩm nay
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
