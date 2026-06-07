/**
 * ProtectedRoute.jsx
 * HOC bao ve route theo role_level.
 * Su dung trong App.jsx bao quanh cac route can quyen.
 *
 * Props:
 *   minLevel  - role_level toi thieu (2=Editor, 3=Admin)
 *   children  - Component can bao ve
 *
 * Neu chua dang nhap   -> redirect ve /login
 * Neu khong du quyen   -> hien thong bao loi
 */
import { Navigate } from 'react-router-dom'
import { useAuthStore, useRoleLevel } from '../../stores/authStore'

export default function ProtectedRoute({ minLevel = 2, children }) {
  const { user, loading } = useAuthStore()
  const roleLevel         = useRoleLevel()

  // Đang kiểm tra session — hien trang trong
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  // Chua dang nhap -> ve login
  if (!user) return <Navigate to="/login" replace />

  // Khong du quyen
  if (roleLevel < minLevel) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-3 text-center px-4">
        <span className="text-5xl">🔒</span>
        <h2 className="text-xl font-bold text-gray-800">Không đủ quyền truy cập</h2>
        <p className="text-gray-500 text-sm">Bạn cần quyền Saler trở lên để xem trang này.</p>
        <a href="/" className="text-blue-600 underline text-sm">Về trang chủ</a>
      </div>
    )
  }

  return children
}
