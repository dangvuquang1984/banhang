/**
 * useBestSellers.js — Custom hook
 * Lay top 6 san pham ban chay trong 30 ngay gan nhat.
 *
 * Supabase method:
 *   supabase.from('v_best_sellers').select('*')
 *   — Dung View v_best_sellers da tao trong migration
 *   — View tu GROUP BY + SUM(quantity_sold) tren sales_log
 *
 * Return: { items, loading }
 */
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export function useBestSellers() {
  const [items,   setItems]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetch() {
      // Query View v_best_sellers (da dinh nghia trong migration)
      const { data, error } = await supabase
        .from('v_best_sellers')
        .select('id, name, price_sell, price_original, is_on_sale, sale_percent, stock_status, total_sold')

      if (!error && data) {
        // Lay them thumbnail cho moi san pham
        const withImages = await Promise.all(
          data.map(async (item) => {
            const { data: imgs } = await supabase
              .from('product_images')
              .select('public_url, sort_order')
              .eq('product_id', item.id)
              .order('sort_order')
              .limit(1)
            return { ...item, thumbnail: imgs?.[0]?.public_url ?? null }
          })
        )
        setItems(withImages)
      }
      setLoading(false)
    }
    fetch()
  }, [])

  return { items, loading }
}
