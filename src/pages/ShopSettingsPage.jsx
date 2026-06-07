/**
 * ShopSettingsPage.jsx
 * Trang cài đặt shop — chỉ Admin (Level 3).
 * Route: /settings
 *
 * Tabs:
 *   1. Giao diện    — tên shop, logo, màu sắc, ảnh nền
 *   2. Liên hệ      — quản lý kênh liên hệ (Zalo, WhatsApp, Messenger...)
 *   3. Quản lý Saler — tạo tài khoản Saler, xem danh sách
 *
 * Supabase method:
 *   shop_settings: useShopSettings().updateSettings(patch)
 *   contact_channels: useContactChannels(false) — cả inactive
 *   profiles: supabase.from('profiles').select().eq('role_level', 2)
 *   Tạo Saler: supabase.auth.admin.createUser — chỉ dùng được qua Service Role
 *              => Hướng dẫn dùng Supabase Dashboard hoặc Edge Function
 */
import { useState, useEffect } from 'react'
import { useShopSettings, applyTheme } from '../hooks/useShopSettings'
import { useContactChannels } from '../hooks/useContactChannels'
import { useShopStore } from '../stores/shopStore'
import { supabase } from '../lib/supabaseClient'

const TABS = ['🎨 Giao diện', '📞 Liên hệ', '👥 Quản lý Saler']

const COLOR_PRESETS = [
  { name: 'Navy (mặc định)', primary: '#1E3A5F', accent: '#2563EB', surface: '#F8FAFC', text: '#1A1A1A' },
  { name: 'Tím sang trọng',  primary: '#4C1D95', accent: '#7C3AED', surface: '#FAF5FF', text: '#1A1A1A' },
  { name: 'Đỏ năng động',    primary: '#7F1D1D', accent: '#DC2626', surface: '#FFF5F5', text: '#1A1A1A' },
  { name: 'Xanh lá tươi',   primary: '#14532D', accent: '#16A34A', surface: '#F0FDF4', text: '#1A1A1A' },
  { name: 'Cam ấm áp',      primary: '#7C2D12', accent: '#EA580C', surface: '#FFF7ED', text: '#1A1A1A' },
  { name: 'Hồng nữ tính',   primary: '#831843', accent: '#DB2777', surface: '#FDF2F8', text: '#1A1A1A' },
  { name: 'Đen tối giản',   primary: '#111827', accent: '#374151', surface: '#F9FAFB', text: '#111827' },
  { name: 'Vàng sang',      primary: '#78350F', accent: '#D97706', surface: '#FFFBEB', text: '#1A1A1A' },
]

const LOGO_OPTIONS = ['🛍️','🏪','🎀','💄','👗','👜','💍','🌸','🌺','⭐','✨','💎','🦋','🌈','🎁','🍀']

export default function ShopSettingsPage() {
  const [activeTab, setActiveTab] = useState(0)
  const { settings, updateSettings } = useShopSettings()
  const { setSettings: setStoreSettings } = useShopStore()
  const { channels, addChannel, updateChannel, deleteChannel } = useContactChannels(false)

  // Local form state cho tab Giao diện
  const [form, setForm] = useState(settings)
  const [saving, setSaving] = useState(false)
  const [saved,  setSaved]  = useState(false)

  useEffect(() => { setForm(settings) }, [settings])

  function setField(key, val) {
    const updated = { ...form, [key]: val }
    setForm(updated)
    // Preview trực tiếp
    applyTheme(updated)
  }

  async function handleSaveAppearance() {
    setSaving(true)
    const patch = {
      shop_name:     form.shop_name?.slice(0, 30),
      shop_logo:     form.shop_logo,
      tagline:       form.tagline,
      color_primary: form.color_primary,
      color_accent:  form.color_accent,
      color_surface: form.color_surface,
      color_text:    form.color_text,
      bg_image_url:  form.bg_image_url || null,
    }
    const { error } = await updateSettings(patch)
    if (!error) {
      setStoreSettings({ ...settings, ...patch })
      applyTheme(patch)
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    }
    setSaving(false)
  }

  function applyPreset(preset) {
    // Cập nhật tất cả màu cùng lúc trong 1 setState — tránh lỗi React batching
    const updated = {
      ...form,
      color_primary: preset.primary,
      color_accent:  preset.accent,
      color_surface: preset.surface,
      color_text:    preset.text,
    }
    setForm(updated)
    applyTheme(updated)  // Preview ngay lập tức
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2"
        style={{ fontFamily: 'var(--font-display)' }}>
        ⚙️ Cài đặt Shop
      </h1>
      <p className="text-sm text-gray-500 mb-6">Tuỳ chỉnh giao diện, kênh liên hệ và quản lý Saler</p>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6">
        {TABS.map((tab, i) => (
          <button key={i} onClick={() => setActiveTab(i)}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition
              ${activeTab === i ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}>
            {tab}
          </button>
        ))}
      </div>

      {/* ── TAB 1: GIAO DIỆN ─────────────────────────────────────── */}
      {activeTab === 0 && (
        <div className="space-y-6">

          {/* Tên shop + Logo */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
            <h2 className="font-semibold text-gray-700">Thông tin shop</h2>

            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-600">
                Tên shop <span className="text-gray-400">(tối đa 30 ký tự)</span>
              </label>
              <div className="flex gap-2 items-center">
                <input type="text" maxLength={30} value={form.shop_name || ''}
                  onChange={(e) => setField('shop_name', e.target.value)}
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <span className="text-xs text-gray-400 w-12 text-right">
                  {(form.shop_name || '').length}/30
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-600">Slogan (tuỳ chọn)</label>
              <input type="text" maxLength={60} value={form.tagline || ''}
                onChange={(e) => setField('tagline', e.target.value)}
                placeholder="VD: Hàng xách tay chính hãng, giá tốt nhất"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>

            {/* Chọn Logo emoji */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-600">Logo / Icon shop</label>
              <div className="flex flex-wrap gap-2">
                {LOGO_OPTIONS.map((emoji) => (
                  <button key={emoji} onClick={() => setField('shop_logo', emoji)}
                    className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border-2 transition
                      ${form.shop_logo === emoji ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                    {emoji}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-400">Hoặc nhập emoji/ký tự khác:</p>
              <input type="text" maxLength={4} value={form.shop_logo || ''}
                onChange={(e) => setField('shop_logo', e.target.value)}
                className="w-24 px-3 py-2 border border-gray-200 rounded-xl text-center text-xl focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          {/* Màu sắc — Preset */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
            <h2 className="font-semibold text-gray-700">Màu sắc & Giao diện</h2>

            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-600">Bộ màu có sẵn</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {COLOR_PRESETS.map((preset) => (
                  <button key={preset.name} onClick={() => applyPreset(preset)}
                    className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-xl hover:border-gray-400 transition text-left"
                    title={preset.name}>
                    <div className="flex gap-0.5 flex-shrink-0">
                      <div className="w-3 h-6 rounded-l-full" style={{ backgroundColor: preset.primary }} />
                      <div className="w-3 h-6 rounded-r-full" style={{ backgroundColor: preset.accent }} />
                    </div>
                    <span className="text-xs text-gray-600 leading-tight">{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Tuỳ chỉnh màu thủ công */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { key: 'color_primary', label: 'Màu chủ đạo (header, tiêu đề)' },
                { key: 'color_accent',  label: 'Màu nhấn (nút, link)' },
                { key: 'color_surface', label: 'Màu nền trang' },
                { key: 'color_text',    label: 'Màu chữ chính' },
              ].map(({ key, label }) => (
                <div key={key} className="space-y-1">
                  <label className="text-xs font-medium text-gray-600">{label}</label>
                  <div className="flex gap-2 items-center">
                    <input type="color" value={form[key] || '#000000'}
                      onChange={(e) => setField(key, e.target.value)}
                      className="w-9 h-9 rounded-lg border border-gray-200 cursor-pointer p-0.5" />
                    <input type="text" value={form[key] || ''}
                      onChange={(e) => setField(key, e.target.value)}
                      className="flex-1 px-2 py-1.5 border border-gray-200 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ảnh nền */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3">
            <h2 className="font-semibold text-gray-700">Ảnh nền trang chủ (tuỳ chọn)</h2>
            <input type="url" value={form.bg_image_url || ''}
              onChange={(e) => setField('bg_image_url', e.target.value)}
              placeholder="https://... (URL ảnh công khai)"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            {form.bg_image_url && (
              <div className="relative h-24 rounded-xl overflow-hidden border border-gray-200">
                <img src={form.bg_image_url} alt="Xem trước" className="w-full h-full object-cover"
                  onError={(e) => { e.target.style.display='none' }} />
              </div>
            )}
            <button onClick={() => setField('bg_image_url', '')}
              className="text-xs text-red-500 hover:underline">
              Xoá ảnh nền
            </button>
          </div>

          {/* Preview + Lưu */}
          <div className="flex items-center gap-3">
            <button onClick={handleSaveAppearance} disabled={saving}
              className="flex-1 py-3 text-white font-semibold rounded-xl transition text-sm disabled:opacity-60"
              style={{ backgroundColor: form.color_accent || '#2563EB' }}>
              {saving ? 'Đang lưu...' : saved ? '✅ Đã lưu!' : 'Lưu cài đặt giao diện'}
            </button>
          </div>
        </div>
      )}

      {/* ── TAB 2: LIÊN HỆ ───────────────────────────────────────── */}
      {activeTab === 1 && (
        <ContactChannelsTab
          channels={channels}
          onAdd={addChannel}
          onUpdate={updateChannel}
          onDelete={deleteChannel}
        />
      )}

      {/* ── TAB 3: QUẢN LÝ SALER ─────────────────────────────────── */}
      {activeTab === 2 && <SalerManageTab />}
    </div>
  )
}

// ── Sub-component: Quản lý kênh liên hệ ──────────────────────────────────────
function ContactChannelsTab({ channels, onAdd, onUpdate, onDelete }) {
  const [newCh, setNewCh] = useState({ name:'', icon:'💬', value:'', link_prefix:'' })
  const [editId, setEditId] = useState(null)
  const [editData, setEditData] = useState({})
  const [saving, setSaving] = useState(false)

  async function handleAdd() {
    if (!newCh.name || !newCh.value) return
    setSaving(true)
    await onAdd(newCh)
    setNewCh({ name:'', icon:'💬', value:'', link_prefix:'' })
    setSaving(false)
  }

  async function handleUpdate() {
    setSaving(true)
    await onUpdate(editId, editData)
    setEditId(null)
    setSaving(false)
  }

  const QUICK_CHANNELS = [
    { name:'Zalo',      icon:'💬', link_prefix:'https://zalo.me/' },
    { name:'WhatsApp',  icon:'📱', link_prefix:'https://wa.me/84' },
    { name:'Messenger', icon:'💙', link_prefix:'https://m.me/' },
    { name:'Telegram',  icon:'✈️', link_prefix:'https://t.me/' },
    { name:'Instagram', icon:'📸', link_prefix:'https://ig.me/m/' },
  ]

  return (
    <div className="space-y-5">
      {/* Thêm nhanh */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
        <h2 className="font-semibold text-gray-700">Thêm kênh liên hệ mới</h2>
        <div className="flex flex-wrap gap-2">
          {QUICK_CHANNELS.map((q) => (
            <button key={q.name}
              onClick={() => setNewCh((n) => ({ ...n, name:q.name, icon:q.icon, link_prefix:q.link_prefix }))}
              className="px-3 py-1.5 border border-gray-200 rounded-full text-sm hover:bg-gray-50 transition flex items-center gap-1">
              {q.icon} {q.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-600">Icon</label>
            <input type="text" maxLength={4} value={newCh.icon}
              onChange={(e) => setNewCh((n) => ({ ...n, icon: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-center text-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-600">Tên kênh *</label>
            <input type="text" value={newCh.name} placeholder="VD: Zalo, TikTok..."
              onChange={(e) => setNewCh((n) => ({ ...n, name: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-600">Số / Username *</label>
            <input type="text" value={newCh.value} placeholder="VD: 0901234567"
              onChange={(e) => setNewCh((n) => ({ ...n, value: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-600">Link prefix (tuỳ chọn)</label>
            <input type="text" value={newCh.link_prefix} placeholder="https://zalo.me/"
              onChange={(e) => setNewCh((n) => ({ ...n, link_prefix: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>

        <button onClick={handleAdd} disabled={saving || !newCh.name || !newCh.value}
          className="w-full py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 disabled:bg-blue-400 transition">
          {saving ? 'Đang thêm...' : '+ Thêm kênh liên hệ'}
        </button>
      </div>

      {/* Danh sách kênh hiện tại */}
      <div className="space-y-2">
        {channels.map((ch) => (
          <div key={ch.id}
            className="bg-white border border-gray-100 rounded-xl px-4 py-3">
            {editId === ch.id ? (
              <div className="grid grid-cols-2 gap-2">
                <input type="text" value={editData.icon ?? ch.icon}
                  onChange={(e) => setEditData((d) => ({ ...d, icon: e.target.value }))}
                  className="px-2 py-1.5 border border-gray-200 rounded-lg text-center text-lg focus:outline-none" />
                <input type="text" value={editData.name ?? ch.name}
                  onChange={(e) => setEditData((d) => ({ ...d, name: e.target.value }))}
                  className="px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none" />
                <input type="text" value={editData.value ?? ch.value}
                  onChange={(e) => setEditData((d) => ({ ...d, value: e.target.value }))}
                  placeholder="Số / username"
                  className="px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none" />
                <input type="text" value={editData.link_prefix ?? ch.link_prefix ?? ''}
                  onChange={(e) => setEditData((d) => ({ ...d, link_prefix: e.target.value }))}
                  placeholder="Link prefix"
                  className="px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none" />
                <div className="col-span-2 flex gap-2">
                  <button onClick={handleUpdate}
                    className="flex-1 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700">
                    Lưu
                  </button>
                  <button onClick={() => setEditId(null)}
                    className="px-4 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-500 hover:bg-gray-50">
                    Huỷ
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <span className="text-2xl">{ch.icon}</span>
                <div className="flex-1">
                  <p className="font-medium text-gray-800 text-sm">{ch.name}</p>
                  <p className="text-xs text-gray-400">{ch.value}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  ch.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                }`}>
                  {ch.is_active ? 'Bật' : 'Tắt'}
                </span>
                <button
                  onClick={() => onUpdate(ch.id, { is_active: !ch.is_active })}
                  className="text-xs px-2 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-500">
                  {ch.is_active ? 'Tắt' : 'Bật'}
                </button>
                <button
                  onClick={() => { setEditId(ch.id); setEditData({}) }}
                  className="text-xs px-2 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600">
                  Sửa
                </button>
                <button
                  onClick={() => onDelete(ch.id)}
                  className="text-xs px-2 py-1 border border-red-200 rounded-lg hover:bg-red-50 text-red-500">
                  Xoá
                </button>
              </div>
            )}
          </div>
        ))}
        {channels.length === 0 && (
          <p className="text-center text-gray-400 text-sm py-6">Chưa có kênh liên hệ nào.</p>
        )}
      </div>
    </div>
  )
}

// ── Sub-component: Quản lý Saler ─────────────────────────────────────────────
function SalerManageTab() {
  const [salers, setSalers]   = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm]       = useState({ email:'', display_name:'', password:'' })
  const [saving, setSaving]   = useState(false)
  const [msg, setMsg]         = useState('')
  const [showGuide, setShowGuide] = useState(false)

  useEffect(() => {
    async function fetchSalers() {
      const { data } = await supabase
        .from('profiles')
        .select('id, email, display_name, role_level, created_at')
        .eq('role_level', 2)
        .order('created_at', { ascending: false })
      if (data) setSalers(data)
      setLoading(false)
    }
    fetchSalers()
  }, [])

  // Tạo Saler qua Supabase Admin API — cần Service Role Key
  // Vì frontend chỉ có anon key, hướng dẫn Admin tạo thủ công trong Dashboard
  async function handleCreateSaler() {
    if (!form.email || !form.display_name || !form.password) {
      setMsg('Vui lòng điền đầy đủ thông tin.')
      return
    }
    setSaving(true)
    setMsg('')

    // Thử tạo qua Supabase Auth signUp (dùng anon key)
    // Sau khi tạo xong, cập nhật role_level = 2 và display_name
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email:    form.email,
      password: form.password,
      options:  { data: { display_name: form.display_name } },
    })

    if (signUpError) {
      setMsg(`Lỗi: ${signUpError.message}`)
      setSaving(false)
      return
    }

    // Cập nhật role_level = 2 cho user vừa tạo
    if (signUpData?.user?.id) {
      await supabase
        .from('profiles')
        .update({ role_level: 2, display_name: form.display_name })
        .eq('id', signUpData.user.id)

      setMsg(`✅ Đã tạo tài khoản Saler: ${form.email}. Mật khẩu mặc định: ${form.password}`)
      setForm({ email:'', display_name:'', password:'' })

      // Reload danh sách
      const { data } = await supabase.from('profiles').select('id, email, display_name, role_level, created_at').eq('role_level', 2).order('created_at', { ascending: false })
      if (data) setSalers(data)
    }
    setSaving(false)
  }

  async function handleRevoke(id) {
    if (!confirm('Thu hồi quyền Saler về Customer?')) return
    await supabase.from('profiles').update({ role_level: 1 }).eq('id', id)
    setSalers((s) => s.filter((u) => u.id !== id))
  }

  return (
    <div className="space-y-5">
      {/* Form tạo Saler */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
        <h2 className="font-semibold text-gray-700">Tạo tài khoản Saler mới</h2>

        <div className="grid grid-cols-1 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-600">Tên hiển thị *</label>
            <input type="text" value={form.display_name}
              onChange={(e) => setForm((f) => ({ ...f, display_name: e.target.value }))}
              placeholder="VD: Nguyễn Văn A"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-600">Email đăng nhập *</label>
            <input type="email" value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="saler@shop.com"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-600">Mật khẩu mặc định *</label>
            <input type="text" value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              placeholder="VD: Saler@2024!"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <p className="text-xs text-gray-400">Đưa mật khẩu này cho Saler — họ có thể đổi sau khi đăng nhập.</p>
          </div>
        </div>

        {msg && (
          <div className={`text-sm px-4 py-3 rounded-xl border ${
            msg.startsWith('✅') ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-600'
          }`}>
            {msg}
          </div>
        )}

        <button onClick={handleCreateSaler} disabled={saving}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-xl transition text-sm">
          {saving ? 'Đang tạo...' : '+ Tạo tài khoản Saler'}
        </button>
      </div>

      {/* Danh sách Saler hiện tại */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3">
        <h2 className="font-semibold text-gray-700">Danh sách Saler ({salers.length})</h2>
        {loading ? (
          <div className="space-y-2">
            {[1,2].map(i => <div key={i} className="skeleton h-14 rounded-xl" />)}
          </div>
        ) : salers.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">Chưa có Saler nào.</p>
        ) : (
          salers.map((s) => (
            <div key={s.id}
              className="flex items-center gap-3 border border-gray-100 rounded-xl px-4 py-3">
              <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm flex-shrink-0">
                {s.display_name?.[0]?.toUpperCase() ?? 'S'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-800 text-sm">{s.display_name}</p>
                <p className="text-xs text-gray-400">{s.email}</p>
              </div>
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">Saler</span>
              <button onClick={() => handleRevoke(s.id)}
                className="text-xs px-3 py-1.5 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition">
                Thu hồi quyền
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
