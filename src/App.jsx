/**
 * App.jsx
 * Router chính — tích hợp shop_settings động (tên, màu, logo).
 *
 * Khởi động:
 *   1. useAuth()         — theo dõi Supabase Auth session
 *   2. useShopSettings() — fetch settings, áp theme vào CSS variables
 *   3. Lưu vào shopStore để toàn app dùng chung
 *
 * Routes mới so với v1.0:
 *   /settings        → ShopSettingsPage  (Admin only)
 *   /change-password → ChangePasswordPage (Saler)
 */
import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useAuth }            from './hooks/useAuth'
import { useShopSettings, applyTheme } from './hooks/useShopSettings'
import { useShopStore }       from './stores/shopStore'
import Navbar                 from './components/ui/Navbar'
import ProtectedRoute         from './components/ui/ProtectedRoute'
import HomePage               from './pages/HomePage'
import LoginPage              from './pages/LoginPage'
import ProductDetailPage      from './pages/ProductDetailPage'
import ProductFormPage        from './pages/ProductFormPage'
import CategoryManagePage     from './pages/CategoryManagePage'
import AdminDashboardPage     from './pages/AdminDashboardPage'
import ShopSettingsPage       from './pages/ShopSettingsPage'
import ChangePasswordPage     from './pages/ChangePasswordPage'

function AppContent() {
  useAuth()

  // Fetch shop settings và áp theme ngay khi app load
  const { settings, loading } = useShopSettings()
  const setStoreSettings      = useShopStore((s) => s.setSettings)

  useEffect(() => {
    if (!loading) {
      setStoreSettings(settings)
      applyTheme(settings)
      // Cập nhật tab title theo tên shop
      document.title = settings.shop_name || 'Shop Xách Tay'
    }
  }, [settings, loading])

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--color-surface)' }}>
      <Navbar />
      <main>
        <Routes>
          {/* Customer — công khai */}
          <Route path="/"               element={<HomePage />} />
          <Route path="/products/:id"   element={<ProductDetailPage />} />
          <Route path="/login"          element={<LoginPage />} />

          {/* Saler (Level 2+) */}
          <Route path="/products/new" element={
            <ProtectedRoute minLevel={2}><ProductFormPage /></ProtectedRoute>
          } />
          <Route path="/products/:id/edit" element={
            <ProtectedRoute minLevel={2}><ProductFormPage /></ProtectedRoute>
          } />
          <Route path="/change-password" element={
            <ProtectedRoute minLevel={2}><ChangePasswordPage /></ProtectedRoute>
          } />

          {/* Admin (Level 3) */}
          <Route path="/categories" element={
            <ProtectedRoute minLevel={3}><CategoryManagePage /></ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute minLevel={3}><AdminDashboardPage /></ProtectedRoute>
          } />
          <Route path="/settings" element={
            <ProtectedRoute minLevel={3}><ShopSettingsPage /></ProtectedRoute>
          } />

          {/* 404 */}
          <Route path="*" element={
            <div className="text-center py-24 text-gray-400">
              <div className="text-5xl mb-3">😕</div>
              <p className="font-medium text-gray-600">Trang không tồn tại.</p>
              <a href="/" className="text-blue-600 text-sm hover:underline mt-2 inline-block">
                Về trang chủ
              </a>
            </div>
          } />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}
