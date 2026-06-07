/**
 * shopStore.js — Zustand store
 * Lưu shop settings vào global state để tất cả component dùng chung.
 * Tránh fetch lại nhiều lần khi nhiều component cùng cần settings.
 *
 * Actions:
 *   setSettings(data)  — Lưu settings sau khi fetch từ Supabase
 */
import { create } from 'zustand'
import { DEFAULT_SETTINGS } from '../hooks/useShopSettings'

export const useShopStore = create((set) => ({
  settings: DEFAULT_SETTINGS,
  setSettings: (settings) => set({ settings }),
}))
