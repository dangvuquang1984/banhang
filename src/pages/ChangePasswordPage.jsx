/**
 * ChangePasswordPage.jsx
 * Trang đổi mật khẩu — dành cho Saler sau khi được Admin tạo tài khoản.
 * Route: /change-password
 *
 * Supabase method:
 *   supabase.auth.updateUser({ password: newPassword })
 *   — User phải đang đăng nhập, Supabase tự xác thực session hiện tại
 */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuthStore } from '../stores/authStore'

export default function ChangePasswordPage() {
  const { profile } = useAuthStore()
  const navigate    = useNavigate()

  const [newPass,     setNewPass]     = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [saving,      setSaving]      = useState(false)
  const [msg,         setMsg]         = useState('')
  const [success,     setSuccess]     = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setMsg('')
    if (newPass.length < 6) {
      setMsg('Mật khẩu phải có ít nhất 6 ký tự.')
      return
    }
    if (newPass !== confirmPass) {
      setMsg('Mật khẩu xác nhận không khớp.')
      return
    }

    setSaving(true)
    // Supabase tự dùng session hiện tại để xác thực
    const { error } = await supabase.auth.updateUser({ password: newPass })
    if (error) {
      setMsg(`Lỗi: ${error.message}`)
    } else {
      setSuccess(true)
      setTimeout(() => navigate('/'), 2000)
    }
    setSaving(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 space-y-6">
        <div className="text-center space-y-1">
          <div className="text-4xl">🔑</div>
          <h1 className="text-xl font-bold text-gray-900" style={{ fontFamily: 'var(--font-display)' }}>
            Đổi mật khẩu
          </h1>
          <p className="text-sm text-gray-500">
            Xin chào <span className="font-medium text-blue-700">{profile?.display_name}</span>.
            Bạn có thể giữ mật khẩu cũ hoặc đổi mới bên dưới.
          </p>
        </div>

        {success ? (
          <div className="text-center space-y-2">
            <div className="text-5xl">✅</div>
            <p className="text-green-700 font-medium">Đổi mật khẩu thành công!</p>
            <p className="text-sm text-gray-500">Đang chuyển về trang chủ...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Mật khẩu mới</label>
              <input type="password" required value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Ít nhất 6 ký tự"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Xác nhận mật khẩu mới</label>
              <input type="password" required value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>

            {msg && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2">
                {msg}
              </div>
            )}

            <button type="submit" disabled={saving}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400
                         text-white font-semibold rounded-xl transition text-sm">
              {saving ? 'Đang lưu...' : 'Đổi mật khẩu'}
            </button>
            <button type="button" onClick={() => navigate(-1)}
              className="w-full py-2.5 border border-gray-200 rounded-xl text-sm text-gray-500 hover:bg-gray-50 transition">
              Giữ mật khẩu cũ — Bỏ qua
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
