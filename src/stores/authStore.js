/**
 * authStore.js — Zustand store
 * Quan ly toan bo trang thai Authentication:
 *   - user:       Supabase User object (null neu chua dang nhap)
 *   - profile:    Row tu bang public.profiles (co role_level)
 *   - loading:    Dang kiem tra session ban dau
 *
 * Actions:
 *   setUser(user, profile)   - Luu user + profile vao store
 *   clearUser()              - Xoa khi dang xuat
 *   setLoading(bool)         - Bat/tat trang thai loading
 *
 * Computed helpers (export rieng):
 *   useRoleLevel()   - Tra ve role_level: 1=Customer, 2=Editor, 3=Admin
 *   useIsEditor()    - true neu role_level >= 2
 *   useIsAdmin()     - true neu role_level = 3
 */
import { create } from 'zustand'

export const useAuthStore = create((set) => ({
  user:    null,   // Supabase auth user
  profile: null,   // public.profiles row
  loading: true,   // true khi dang check session lan dau

  setUser: (user, profile) => set({ user, profile, loading: false }),
  clearUser: ()            => set({ user: null, profile: null, loading: false }),
  setLoading: (loading)    => set({ loading }),
}))

// Helper hooks — su dung trong component
export const useRoleLevel = () => useAuthStore((s) => s.profile?.role_level ?? 1)
export const useIsEditor  = () => useAuthStore((s) => (s.profile?.role_level ?? 1) >= 2)
export const useIsAdmin   = () => useAuthStore((s) => (s.profile?.role_level ?? 1) === 3)
export const useCurrentUser = () => useAuthStore((s) => s.user)
