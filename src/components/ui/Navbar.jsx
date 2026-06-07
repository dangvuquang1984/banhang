/**
 * Navbar.jsx
 * Thanh điều hướng chính — hiển thị tên shop và logo động từ shop_settings.
 * Dùng useShopStore để lấy settings đã fetch sẵn (không fetch lại).
 *
 * Hiển thị khác nhau theo role:
 *   Customer:  Logo + tên shop
 *   Saler:     + Thêm hàng
 *   Admin:     + Thêm hàng + Danh mục + Dashboard + Cài đặt
 */
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore, useIsEditor, useIsAdmin } from '../../stores/authStore'
import { useShopStore } from '../../stores/shopStore'
import { useLogout } from '../../hooks/useAuth'

export default function Navbar() {
  const { user, profile }   = useAuthStore()
  const { settings }        = useShopStore()
  const isEditor            = useIsEditor()
  const isAdmin             = useIsAdmin()
  const logout              = useLogout()
  const navigate            = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">

        {/* Logo + Tên shop — lấy từ shop_settings */}
        <Link to="/" className="flex items-center gap-2 flex-shrink-0">
          <span className="text-2xl leading-none">{settings.shop_logo}</span>
          <span
            className="font-bold text-base hidden sm:block truncate max-w-[180px]"
            style={{
              fontFamily: 'var(--font-display)',
              color: settings.color_primary,
            }}
          >
            {settings.shop_name}
          </span>
        </Link>

        {/* Nav links */}
        {isEditor && (
          <div className="flex items-center gap-1 text-sm">
            <Link
              to="/products/new"
              className="px-3 py-1.5 rounded-lg font-medium transition"
              style={{ color: settings.color_accent }}
            >
              + Thêm hàng
            </Link>

            {/* Nút 👁️ — Saler xem trang chủ dưới góc độ Customer */}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              title="Xem trang như khách hàng"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200
                         hover:bg-gray-50 text-gray-500 hover:text-gray-700 transition text-sm"
            >
              <span className="text-base">👁️</span>
              <span className="hidden sm:inline">Xem thử</span>
            </a>
            {isAdmin && (
              <>
                <Link to="/categories"
                  className="px-3 py-1.5 rounded-lg hover:bg-gray-100 text-gray-600 transition">
                  Danh mục
                </Link>
                <Link to="/admin"
                  className="px-3 py-1.5 rounded-lg font-medium transition"
                  style={{ color: '#D97706' }}>
                  Dashboard
                </Link>
                <Link to="/settings"
                  className="px-3 py-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition text-lg"
                  title="Cài đặt shop">
                  ⚙️
                </Link>
              </>
            )}
          </div>
        )}

        {/* Auth */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {user ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 hidden sm:flex items-center gap-1">
                {profile?.display_name}
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                  isAdmin  ? 'bg-amber-100 text-amber-700' :
                  isEditor ? 'bg-blue-100 text-blue-700'   :
                             'bg-gray-100 text-gray-500'
                }`}>
                  {isAdmin ? 'Admin' : isEditor ? 'Saler' : 'Customer'}
                </span>
              </span>
              {/* Saler: nút đổi mật khẩu */}
              {isEditor && !isAdmin && (
                <Link to="/change-password"
                  className="text-xs px-2 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500 transition"
                  title="Đổi mật khẩu">
                  🔑
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600 transition"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="text-sm px-4 py-1.5 text-white rounded-lg hover:opacity-90 transition font-medium"
              style={{ backgroundColor: settings.color_accent }}
            >
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
