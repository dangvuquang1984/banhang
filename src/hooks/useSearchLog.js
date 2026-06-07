/**
 * useSearchLog.js — Custom hook
 * 1. logSearch(keyword, resultCount) — Ghi tu khoa vao bang search_log
 * 2. useTrendingKeywords()           — Lay top keyword tu view v_trending_keywords
 *
 * Supabase method:
 *   supabase.from('search_log').insert(...)        - Ghi log (tat ca nguoi dung)
 *   supabase.from('v_trending_keywords').select()  - Chi Admin doc duoc (RLS)
 *   — Dung View v_trending_keywords da tao trong migration
 */
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

// Ham ghi log — goi sau moi luot tim kiem (debounce 1s)
export async function logSearch(keyword, resultCount = 0) {
  if (!keyword || keyword.trim().length < 2) return  // Bo qua tu khoa qua ngan
  const sessionId = getOrCreateSessionId()
  await supabase.from('search_log').insert({
    keyword:      keyword.trim().toLowerCase(),
    result_count: resultCount,
    session_id:   sessionId,
  })
}

// Tao session ID an danh (luu vao sessionStorage, khong phai user_id)
function getOrCreateSessionId() {
  const KEY = 'bh_session_id'
  let sid = sessionStorage.getItem(KEY)
  if (!sid) {
    sid = Math.random().toString(36).slice(2) + Date.now().toString(36)
    sessionStorage.setItem(KEY, sid)
  }
  return sid
}

// Hook lay trending keywords — dung trong TrendingSearchSection.jsx
export function useTrendingKeywords() {
  const [keywords, setKeywords] = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    async function fetch() {
      const { data, error } = await supabase
        .from('v_trending_keywords')
        .select('keyword, search_count')

      // Neu loi (co the do RLS Customer khong doc duoc) — hien mang rong
      if (!error && data) setKeywords(data)
      setLoading(false)
    }
    fetch()
  }, [])

  return { keywords, loading }
}
