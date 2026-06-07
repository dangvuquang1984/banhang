/**
 * SearchBar.jsx
 * Thanh tim kiem sản phẩm voi debounce 300ms.
 * Ho tro tieng Viet khong dau qua removeAccents.
 *
 * State noi bo: giu gia tri input (controlled).
 * Sau 300ms moi ghi vao productStore.filters.search.
 * Khi filters.search thay doi, useProducts tu fetch lai.
 *
 * Ngoai ra: log tu khoa vao search_log sau 1s (logSearch).
 */
import { useState, useEffect, useRef } from 'react'
import { useProductStore } from '../../stores/productStore'
import { logSearch } from '../../hooks/useSearchLog'

export default function SearchBar() {
  const setFilter = useProductStore((s) => s.setFilter)
  const [value, setValue] = useState('')
  const debounceRef = useRef(null)
  const logRef      = useRef(null)

  useEffect(() => {
    // Debounce 300ms: cap nhat store sau khi nguoi dung ngung go
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setFilter('search', value)
    }, 300)

    // Log tu khoa sau 1s (tranh spam)
    clearTimeout(logRef.current)
    if (value.trim().length >= 2) {
      logRef.current = setTimeout(() => {
        logSearch(value.trim())
      }, 1000)
    }

    return () => {
      clearTimeout(debounceRef.current)
      clearTimeout(logRef.current)
    }
  }, [value])

  return (
    <div className="relative w-full max-w-xl">
      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg pointer-events-none">
        🔍
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Tìm sản phẩm... (VD: mỹ phẩm, trà sữa)"
        className="w-full pl-11 pr-10 py-3 rounded-xl border border-gray-200 bg-white shadow-sm
                   text-sm text-gray-800 placeholder-gray-400
                   focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                   transition"
      />
      {value && (
        <button
          onClick={() => { setValue(''); setFilter('search', '') }}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          ✕
        </button>
      )}
    </div>
  )
}
