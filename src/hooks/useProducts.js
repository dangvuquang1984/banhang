/**
 * useProducts.js — Custom hook
 * Fetch danh sach san pham tu Supabase voi bo loc + pagination.
 *
 * Phuong thuc Supabase su dung:
 *   supabase.from('products')
 *     .select('*, categories(name), product_images(public_url, sort_order)')
 *     .eq('is_active', true)
 *     .ilike('name', '%keyword%')    - Tim kiem ten san pham
 *     .eq('category_id', id)         - Loc theo danh muc
 *     .gte('price_sell', min)        - Gia >= min
 *     .lte('price_sell', max)        - Gia <= max
 *     .neq('stock_status', 'out')   - Chi con hang
 *     .eq('is_on_sale', true)        - Dang giam gia
 *     .range(from, to)               - Pagination
 *     .order('created_at', { ascending: false })
 *
 * Return: { products, totalCount, loading, error }
 */
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useProductStore, PAGE_SIZE } from '../stores/productStore'

export function useProducts() {
  const { filters, page } = useProductStore()
  const [products,   setProducts]   = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)

    async function fetchProducts() {
      try {
        // Query co ban: join categories + lay anh dau tien
        let query = supabase
          .from('products')
          .select(
            `id, name, origin, price_sell, price_original, cost_price,
             price_min, price_max, price_on_request,
             is_on_sale, sale_percent, sale_ends_at,
             stock_status, is_active, created_at,
             categories(id, name),
             product_images(public_url, sort_order)`,
            { count: 'exact' }  // Lay tong so de tinh pagination
          )
          .eq('is_active', true)
          .order('created_at', { ascending: false })

        // Bo loc tu khoa — tim kiem ten san pham
        if (filters.search) {
          query = query.ilike('name', `%${filters.search}%`)
        }

        // Bo loc danh muc
        if (filters.categoryId) {
          query = query.eq('category_id', filters.categoryId)
        }

        // Bo loc khoang gia
        if (filters.minPrice != null) {
          query = query.gte('price_sell', filters.minPrice)
        }
        if (filters.maxPrice != null) {
          query = query.lte('price_sell', filters.maxPrice)
        }

        // Chi hien con hang
        if (filters.inStockOnly) {
          query = query.neq('stock_status', 'out_of_stock')
        }

        // Chi hien dang giam gia
        if (filters.onSaleOnly) {
          query = query.eq('is_on_sale', true)
        }

        // Pagination
        const from = (page - 1) * PAGE_SIZE
        const to   = from + PAGE_SIZE - 1
        query = query.range(from, to)

        const { data, count, error: qError } = await query

        if (cancelled) return
        if (qError) throw qError

        // Sap xep anh theo sort_order roi lay cai dau tien lam thumbnail
        const normalized = (data || []).map((p) => ({
          ...p,
          thumbnail: (p.product_images || [])
            .sort((a, b) => a.sort_order - b.sort_order)[0]?.public_url ?? null,
        }))

        setProducts(normalized)
        setTotalCount(count ?? 0)
        setError(null)
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchProducts()
    return () => { cancelled = true }
  }, [filters, page])

  return { products, totalCount, loading, error }
}
