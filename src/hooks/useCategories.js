/**
 * useCategories.js — Custom hook
 * Fetch toan bo danh muc tu bang categories.
 *
 * Supabase method:
 *   supabase.from('categories').select('id, name, slug').order('name')
 *
 * Return: { categories, loading, error, refetch }
 */
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient'

export function useCategories() {
  const [categories, setCategories] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState(null)

  const fetchCategories = useCallback(async () => {
    setLoading(true)
    const { data, error: qError } = await supabase
      .from('categories')
      .select('id, name, slug, description')
      .order('name', { ascending: true })

    if (qError) setError(qError.message)
    else { setCategories(data || []); setError(null) }
    setLoading(false)
  }, [])

  useEffect(() => { fetchCategories() }, [fetchCategories])

  return { categories, loading, error, refetch: fetchCategories }
}
