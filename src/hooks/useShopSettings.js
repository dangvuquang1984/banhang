/**
 * useShopSettings.js — Custom hook
 * Lấy và cập nhật cài đặt giao diện shop từ bảng shop_settings.
 *
 * Supabase method:
 *   supabase.from('shop_settings').select('*').single()  — Lấy row duy nhất
 *   supabase.from('shop_settings').update({...}).eq('id',1) — Admin cập nhật
 *
 * Export:
 *   useShopSettings()   — Hook trả về { settings, loading, updateSettings }
 *   useApplyTheme()     — Áp CSS variables vào :root theo settings
 */
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient'

export const DEFAULT_SETTINGS = {
  shop_name:     'Shop Xách Tay',
  shop_logo:     '🛍️',
  tagline:       '',
  color_primary: '#1E3A5F',
  color_accent:  '#2563EB',
  color_surface: '#F8FAFC',
  color_text:    '#1A1A1A',
  bg_image_url:  null,
}

export function useShopSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [loading,  setLoading]  = useState(true)

  const fetchSettings = useCallback(async () => {
    const { data } = await supabase
      .from('shop_settings')
      .select('*')
      .single()
    if (data) setSettings(data)
    setLoading(false)
  }, [])

  useEffect(() => { fetchSettings() }, [fetchSettings])

  /**
   * updateSettings(patch) — Admin cập nhật một hoặc nhiều trường
   * patch: Partial<shop_settings>
   */
  async function updateSettings(patch) {
    const { error } = await supabase
      .from('shop_settings')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', 1)
    if (!error) setSettings((s) => ({ ...s, ...patch }))
    return { error }
  }

  return { settings, loading, updateSettings, refetch: fetchSettings }
}

/**
 * applyTheme(settings) — Áp CSS variables vào document root
 * Gọi mỗi khi settings thay đổi trong App.jsx
 */
export function applyTheme(settings) {
  const root = document.documentElement
  root.style.setProperty('--color-primary',  settings.color_primary)
  root.style.setProperty('--color-accent',   settings.color_accent)
  root.style.setProperty('--color-surface',  settings.color_surface)
  root.style.setProperty('--color-text',     settings.color_text)

  // Ảnh nền
  if (settings.bg_image_url) {
    document.body.style.backgroundImage = `url(${settings.bg_image_url})`
    document.body.style.backgroundSize  = 'cover'
    document.body.style.backgroundAttachment = 'fixed'
  } else {
    document.body.style.backgroundImage = ''
    document.body.style.backgroundColor = settings.color_surface
  }
}
