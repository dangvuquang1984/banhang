/**
 * productStore.js — Zustand store
 * Quan ly trang thai bo loc + pagination tren trang danh sach san pham.
 * Du lieu thuc (products[]) duoc fetch trong hook useProducts — khong luu o day.
 *
 * State:
 *   filters.search      - Tu khoa tim kiem (string)
 *   filters.categoryId  - ID danh muc dang loc (null = tat ca)
 *   filters.minPrice    - Gia toi thieu
 *   filters.maxPrice    - Gia toi da
 *   filters.inStockOnly - Chi hien con hang
 *   filters.onSaleOnly  - Chi hien dang giam gia
 *   page                - Trang hien tai (bat dau tu 1)
 *   PAGE_SIZE           - So san pham moi trang
 *
 * Actions:
 *   setFilter(key, value)  - Cap nhat mot truong filter
 *   resetFilters()         - Xoa bo loc ve mac dinh
 *   setPage(n)             - Chuyen trang
 */
import { create } from 'zustand'

export const PAGE_SIZE = 12

export const useProductStore = create((set) => ({
  filters: {
    search:      '',
    categoryId:  null,
    minPrice:    null,
    maxPrice:    null,
    inStockOnly: false,
    onSaleOnly:  false,
  },
  page: 1,

  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
      page: 1,  // reset ve trang 1 khi doi bo loc
    })),

  resetFilters: () =>
    set({
      filters: {
        search: '', categoryId: null,
        minPrice: null, maxPrice: null,
        inStockOnly: false, onSaleOnly: false,
      },
      page: 1,
    }),

  setPage: (page) => set({ page }),
}))
