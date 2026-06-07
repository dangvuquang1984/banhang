/**
 * useAuth.js — Custom hook
 * Quan ly session Supabase Auth va dong bo voi authStore.
 * Goi ham nay mot lan duy nhat trong App.jsx (root component).
 *
 * Phuong thuc Supabase su dung:
 *   supabase.auth.getSession()         - Lay session hien tai khi app load
 *   supabase.auth.onAuthStateChange()  - Lang nghe thay doi session
 *   supabase.from('profiles').select() - Lay profile + role_level
 *   supabase.auth.signInWithPassword() - Dang nhap
 *   supabase.auth.signOut()            - Dang xuat
 *
 * Export:
 *   useAuth()     - Hook init (dung trong App.jsx)
 *   useLogin()    - Ham dang nhap
 *   useLogout()   - Ham dang xuat
 */
import { useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuthStore } from '../stores/authStore'

// Ham noi bo: lay profile tu DB sau khi co user
async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')            // Bang: public.profiles
    .select('id, display_name, email, role_level, avatar_url')
    .eq('id', userId)
    .single()
  if (error) { console.error('[useAuth] fetchProfile error:', error); return null }
  return data
}

// Hook chinh: goi 1 lan trong App.jsx
export function useAuth() {
  const { setUser, clearUser, setLoading } = useAuthStore()

  useEffect(() => {
    // Kiem tra session khi app load lan dau
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        const profile = await fetchProfile(session.user.id)
        setUser(session.user, profile)
      } else {
        clearUser()
      }
    })

    // Lang nghe thay doi: login, logout, token refresh
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          const profile = await fetchProfile(session.user.id)
          setUser(session.user, profile)
        } else {
          clearUser()
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])
}

// Hook dang nhap — dung trong LoginPage.jsx
export function useLogin() {
  return async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }
}

// Hook dang xuat — dung trong Navbar.jsx
export function useLogout() {
  return async () => {
    await supabase.auth.signOut()
  }
}
