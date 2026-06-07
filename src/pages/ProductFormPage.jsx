/**
 * ProductFormPage.jsx
 * Form them moi va chinh sua san pham — chi Editor+.
 * Route: /products/new va /products/:id/edit
 *
 * Supabase method:
 *   supabase.from('products').insert(...)          - Tao moi
 *   supabase.from('products').update(...).eq()     - Cap nhat
 *   supabase.from('products').select('*').eq('id') - Lay du lieu cu de sua
 *   useImageUpload()                               - Hook upload anh
 *   useCategories()                                - Danh sach danh muc
 *
 * Fields:
 *   name, category_id, origin, description, price_sell
 *   is_on_sale, sale_percent, price_original, sale_ends_at
 */
import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase }       from '../lib/supabaseClient'
import { useCategories }  from '../hooks/useCategories'
import { useImageUpload } from '../hooks/useImageUpload'
import { useAuthStore }   from '../stores/authStore'

// 3 chế độ giá
const PRICE_MODES = {
  fixed:   'fixed',    // Giá cố định — nhập price_sell
  range:   'range',    // Giá dao động — nhập price_min + price_max
  contact: 'contact',  // Liên hệ — ẩn hết số
}

const EMPTY_FORM = {
  name: '', category_id: '', origin: '', description: '',
  price_mode:      'fixed',  // 'fixed' | 'range' | 'contact'
  price_sell:      '',       // Chế độ fixed
  price_min:       '',       // Chế độ range — giá từ
  price_max:       '',       // Chế độ range — giá đến
  cost_price:      '',       // Giá gốc nội bộ — mọi chế độ
  stock_quantity:  '',
  price_on_request: false,   // Sync với price_mode === 'contact'
  is_on_sale: false, sale_percent: '', price_original: '', sale_ends_at: '',
}

// Format số tiền VND realtime: "1200000" → "1.200.000"
function formatInputPrice(val) {
  if (!val && val !== 0) return ''
  const num = String(val).replace(/\D/g, '')
  return num.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

// Parse về số: "1.200.000" → 1200000
function parseInputPrice(val) {
  return Number(String(val).replace(/\./g, '')) || 0
}

export default function ProductFormPage() {
  const { id }     = useParams()         // Co id => sua, khong co => them moi
  const isEdit     = Boolean(id)
  const navigate   = useNavigate()
  const { profile } = useAuthStore()

  const { categories } = useCategories()
  const { uploading, uploadImages, deleteImage } = useImageUpload()

  const [form,       setForm]       = useState(EMPTY_FORM)
  const [images,     setImages]     = useState([])    // product_images rows hien tai
  const [newFiles,   setNewFiles]   = useState([])    // File[] chua upload
  const [saving,        setSaving]        = useState(false)
  const [error,         setError]         = useState('')
  const [savedProductId, setSavedProductId] = useState(null)  // ID sau khi lưu thành công — hiện nút View

  // Neu la sua san pham: lay du lieu cu
  useEffect(() => {
    if (!isEdit) return
    async function loadProduct() {
      const { data, error: qErr } = await supabase
        .from('products')
        .select('*, product_images(id, public_url, storage_path, sort_order)')
        .eq('id', id)
        .single()
      if (qErr || !data) { setError('Không tìm thấy sản phẩm.'); return }

      // Xác định price_mode từ dữ liệu DB
      const priceMode = data.price_on_request ? 'contact'
        : (data.price_min != null ? 'range' : 'fixed')

      setForm({
        name:             data.name ?? '',
        category_id:      data.category_id ?? '',
        origin:           data.origin ?? '',
        description:      data.description ?? '',
        price_mode:       priceMode,
        price_sell:       data.price_sell ? formatInputPrice(data.price_sell) : '',
        price_min:        data.price_min  ? formatInputPrice(data.price_min)  : '',
        price_max:        data.price_max  ? formatInputPrice(data.price_max)  : '',
        cost_price:       data.cost_price ? formatInputPrice(data.cost_price) : '',
        stock_quantity:   data.stock_quantity ?? '',
        price_on_request: data.price_on_request ?? false,
        is_on_sale:       data.is_on_sale ?? false,
        sale_percent:     data.sale_percent ?? '',
        price_original:   data.price_original ? formatInputPrice(data.price_original) : '',
        sale_ends_at:     data.sale_ends_at ? data.sale_ends_at.slice(0, 16) : '',
      })
      setImages((data.product_images || []).sort((a, b) => a.sort_order - b.sort_order))
    }
    loadProduct()
  }, [id])

  function setField(key, val) {
    setForm((f) => ({ ...f, [key]: val }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      const isContact = form.price_mode === 'contact'
      const isRange   = form.price_mode === 'range'

      const payload = {
        name:             form.name.trim(),
        category_id:      form.category_id || null,
        origin:           form.origin.trim() || null,
        description:      form.description.trim() || null,
        // Giá theo chế độ
        price_sell:       isContact ? 0 : (isRange ? 0 : parseInputPrice(form.price_sell)),
        price_min:        isRange ? parseInputPrice(form.price_min) : null,
        price_max:        isRange ? parseInputPrice(form.price_max) : null,
        price_on_request: isContact,
        cost_price:       form.cost_price !== '' ? parseInputPrice(form.cost_price) : null,
        stock_quantity:   form.stock_quantity !== '' ? Number(form.stock_quantity) : 0,
        // Giảm giá chỉ áp dụng cho chế độ fixed
        is_on_sale:       form.is_on_sale && !isContact && !isRange,
        sale_percent:     form.is_on_sale && form.sale_percent ? Number(form.sale_percent) : null,
        price_original:   form.is_on_sale && form.price_original ? parseInputPrice(form.price_original) : null,
        sale_ends_at:     form.is_on_sale && form.sale_ends_at ? new Date(form.sale_ends_at).toISOString() : null,
      }

      let productId = id

      if (isEdit) {
        // Cap nhat san pham
        const { error: uErr } = await supabase
          .from('products')
          .update(payload)
          .eq('id', id)
        if (uErr) throw uErr
      } else {
        // Them moi
        payload.created_by = profile?.id
        payload.created_by_name = profile?.display_name  // Log tên Saler tạo sản phẩm
        const { data: newRow, error: iErr } = await supabase
          .from('products')
          .insert(payload)
          .select('id')
          .single()
        if (iErr) throw iErr
        productId = newRow.id
      }

      // Upload ảnh mới nếu có
      if (newFiles.length > 0) {
        await uploadImages(newFiles, productId)
      }

      // Không navigate ngay — hiện nút 👁️ View để Saler kiểm tra trước
      setSavedProductId(productId)
      setNewFiles([])  // Reset file đã chọn
    } catch (err) {
      setError(err.message || 'Có lỗi xảy ra. Vui lòng thử lại.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteImage(img) {
    await deleteImage(img)
    setImages((prev) => prev.filter((i) => i.id !== img.id))
  }

  const totalImages = images.length + newFiles.length
  const canAddMore  = totalImages < 5

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'var(--font-display)' }}>
        {isEdit ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm moi'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Tên sản phẩm */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Tên sản phẩm *</label>
          <input type="text" required value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            placeholder="VD: Son dưỡng môi Shiseido"
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        {/* Danh mục + Xuất xứ */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">Danh mục</label>
            <select value={form.category_id} onChange={(e) => setField('category_id', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              <option value="">-- Chọn danh mục --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">Xuất xứ</label>
            <input type="text" value={form.origin}
              onChange={(e) => setField('origin', e.target.value)}
              placeholder="Nhật Bản, Hàn Quốc..."
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>

        {/* Mo ta */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Mô tả sản phẩm</label>
          <textarea value={form.description} rows={4}
            onChange={(e) => setField('description', e.target.value)}
            placeholder="Công dụng, thành phần, cách dùng..."
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        {/* ── CHỌN CHẾ ĐỘ GIÁ ── */}
        <div className="border border-gray-200 rounded-xl p-4 space-y-4">
          <p className="text-sm font-medium text-gray-700">Chế độ giá hiển thị</p>

          {/* 3 nút chọn chế độ */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { mode: 'fixed',   label: '💰 Giá cố định',  desc: 'Hiện 1 mức giá cụ thể' },
              { mode: 'range',   label: '↕️ Giá dao động', desc: 'Hiện khoảng từ – đến' },
              { mode: 'contact', label: '📞 Liên hệ',       desc: 'Ẩn giá, yêu cầu liên hệ' },
            ].map(({ mode, label, desc }) => (
              <button key={mode} type="button"
                onClick={() => setField('price_mode', mode)}
                className={`px-3 py-2.5 rounded-xl border-2 text-left transition
                  ${form.price_mode === mode
                    ? mode === 'contact' ? 'border-orange-500 bg-orange-50'
                      : mode === 'range' ? 'border-purple-500 bg-purple-50'
                      : 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 bg-white'}`}>
                <p className={`text-sm font-semibold ${
                  form.price_mode === mode
                    ? mode === 'contact' ? 'text-orange-700'
                      : mode === 'range' ? 'text-purple-700'
                      : 'text-blue-700'
                    : 'text-gray-700'
                }`}>{label}</p>
                <p className="text-[11px] text-gray-400 mt-0.5">{desc}</p>
              </button>
            ))}
          </div>

          {/* Input giá theo chế độ */}
          {form.price_mode === 'fixed' && (
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Giá bán (VND) *</label>
              <input type="text" inputMode="numeric" required
                value={form.price_sell}
                onChange={(e) => setField('price_sell', formatInputPrice(e.target.value))}
                placeholder="VD: 1.200.000"
                className="w-full px-4 py-2.5 border border-blue-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          )}

          {form.price_mode === 'range' && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Giá từ (VND) *</label>
                <input type="text" inputMode="numeric" required
                  value={form.price_min}
                  onChange={(e) => setField('price_min', formatInputPrice(e.target.value))}
                  placeholder="VD: 6.000.000"
                  className="w-full px-4 py-2.5 border border-purple-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-400" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Giá đến (VND) *</label>
                <input type="text" inputMode="numeric" required
                  value={form.price_max}
                  onChange={(e) => setField('price_max', formatInputPrice(e.target.value))}
                  placeholder="VD: 8.000.000"
                  className="w-full px-4 py-2.5 border border-purple-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-400" />
              </div>
              <p className="col-span-2 text-xs text-purple-600">
                Viewer sẽ thấy: <strong>{form.price_min || '?'} – {form.price_max || '?'} đ</strong>
              </p>
            </div>
          )}

          {form.price_mode === 'contact' && (
            <div className="bg-orange-50 border border-orange-200 rounded-xl px-4 py-3 text-sm text-orange-700">
              📞 Viewer sẽ thấy: <strong>"Liên hệ tham khảo giá"</strong> — không hiện số tiền nào.
            </div>
          )}
        </div>

        {/* Giá gốc nội bộ + Số lượng */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
              Giá gốc (VND)
              <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-normal">
                🔒 Nội bộ
              </span>
            </label>
            <input type="text" inputMode="numeric"
              value={form.cost_price}
              onChange={(e) => setField('cost_price', formatInputPrice(e.target.value))}
              placeholder="Giá nhập hàng"
              className="w-full px-4 py-2.5 border border-amber-200 bg-amber-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
            <p className="text-xs text-amber-600">Chỉ Saler & Admin thấy</p>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">Số lượng tồn kho *</label>
            <input type="number" required min={0} value={form.stock_quantity}
              onChange={(e) => setField('stock_quantity', e.target.value)}
              placeholder="VD: 10"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <p className="text-xs text-gray-400">0 = hết hàng, ≤3 = sắp hết</p>
          </div>
        </div>

        {/* Toggle giam gia */}
        <div className="border border-gray-200 rounded-xl p-4 space-y-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <div
              onClick={() => setField('is_on_sale', !form.is_on_sale)}
              className={`w-10 h-6 rounded-full transition-colors relative cursor-pointer
                ${form.is_on_sale ? 'bg-red-500' : 'bg-gray-300'}`}>
              <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform
                ${form.is_on_sale ? 'translate-x-5' : 'translate-x-1'}`} />
            </div>
            <span className="text-sm font-medium text-gray-700">
              Đang giảm giá
              {form.is_on_sale && <span className="ml-1 text-red-600">(đang bật)</span>}
            </span>
          </label>

          {form.is_on_sale && (
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-600">Giá gốc (VND)</label>
                <input type="number" min={0} value={form.price_original}
                  onChange={(e) => setField('price_original', e.target.value)}
                  placeholder="VD: 500.000"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-400" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-600">% Giảm</label>
                <input type="number" min={1} max={99} value={form.sale_percent}
                  onChange={(e) => setField('sale_percent', e.target.value)}
                  placeholder="VD: 20"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-400" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-600">Hết hạn (tuỳ chọn)</label>
                <input type="datetime-local" value={form.sale_ends_at}
                  onChange={(e) => setField('sale_ends_at', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-400" />
              </div>
            </div>
          )}
        </div>

        {/* Upload anh */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Ảnh minh hoạ ({totalImages}/5)
          </label>

          {/* Anh da upload */}
          {images.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {images.map((img) => (
                <div key={img.id} className="relative group w-20 h-20">
                  <img src={img.public_url} alt="" className="w-full h-full object-cover rounded-xl" />
                  <button type="button" onClick={() => handleDeleteImage(img)}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs
                               hidden group-hover:flex items-center justify-center shadow">
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Chon file moi */}
          {canAddMore && (
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200
                              rounded-xl p-6 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition text-center">
              <span className="text-2xl mb-1">📷</span>
              <span className="text-sm text-gray-500">
                {newFiles.length > 0 ? `Da chon ${newFiles.length} anh` : `Chọn ảnh (tối đa ${5 - images.length} ảnh)`}
              </span>
              <span className="text-xs text-gray-400 mt-0.5">JPG, PNG, WebP — tự động nén về dưới 1MB</span>
              <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden"
                onChange={(e) => setNewFiles(Array.from(e.target.files || []).slice(0, 5 - images.length))} />
            </label>
          )}
        </div>

        {/* Banner thành công + nút View 👁️ */}
        {savedProductId && (
          <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-4 space-y-3">
            <div className="flex items-center gap-2 text-green-700">
              <span className="text-xl">✅</span>
              <span className="font-semibold text-sm">
                {isEdit ? 'Đã lưu thay đổi thành công!' : 'Đã thêm sản phẩm thành công!'}
              </span>
            </div>
            <div className="flex gap-2">
              {/* Nút View — mở tab mới xem sản phẩm vừa lưu */}
              <a
                href={`/products/${savedProductId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 py-2.5
                           bg-white border border-green-300 text-green-700 font-semibold
                           rounded-xl text-sm hover:bg-green-50 transition"
              >
                <span className="text-lg">👁️</span>
                Xem sản phẩm vừa lưu
              </a>
              {/* Nút thêm sản phẩm mới tiếp */}
              {!isEdit && (
                <button
                  type="button"
                  onClick={() => { setSavedProductId(null); setForm(EMPTY_FORM); setImages([]) }}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5
                             bg-blue-600 text-white font-semibold rounded-xl text-sm
                             hover:bg-blue-700 transition"
                >
                  <span>+</span>
                  Thêm sản phẩm mới
                </button>
              )}
            </div>
          </div>
        )}

        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={saving || uploading}
            className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400
                       text-white font-semibold rounded-xl transition text-sm">
            {saving || uploading ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Thêm sản phẩm'}
          </button>
          <button type="button" onClick={() => navigate(-1)}
            className="px-6 py-3 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition">
            Huỷ
          </button>
        </div>
      </form>
    </div>
  )
}
