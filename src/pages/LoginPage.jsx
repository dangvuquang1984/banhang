/**
 * LoginPage.jsx
 * Trang dang nhap cho Editor va Admin.
 * Customer khong can dang nhap.
 *
 * Su dung:
 *   useLogin()     - Ham dang nhap tu useAuth.js
 *   supabase method: signInWithPassword (thong qua useLogin hook)
 *   Navigate       - Redirect ve trang chu sau khi dang nhap thanh cong
 */
import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import { useLogin } from '../hooks/useAuth'

export default function LoginPage() {
  const { user, loading } = useAuthStore()
  const login    = useLogin()
  const navigate = useNavigate()

  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [busy,     setBusy]     = useState(false)

  // Da dang nhap roi -> ve trang chu
  if (!loading && user) return <Navigate to="/" replace />

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(email, password)
      navigate('/')
    } catch (err) {
      setError('Email hoặc mật khẩu không đúng. Vui lòng thử lại.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 space-y-6">
        {/* Logo */}
        <div className="text-center space-y-1">
          <div className="text-5xl">🛍️</div>
          <h1 className="text-2xl font-bold text-blue-900" style={{ fontFamily: 'var(--font-display)' }}>
            Shop Xach Tay
          </h1>
          <p className="text-sm text-gray-500">Đăng nhập quản lý</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="your@email.com"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">Mật khẩu</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400
                       text-white font-semibold rounded-xl transition text-sm"
          >
            {busy ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>

        <p className="text-center text-xs text-gray-400">
          Khách hàng xem hàng không cần đăng nhập.{' '}
          <a href="/" className="text-blue-600 hover:underline">Về trang chủ</a>
        </p>
      </div>
    </div>
  )
}
