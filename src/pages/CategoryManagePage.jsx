/**
 * CategoryManagePage.jsx
 * Quản lý danh mục hang hoa — chi Editor+.
 * Route: /categories
 *
 * Supabase method:
 *   supabase.from('categories').select(*)       - Lay danh sach
 *   supabase.from('categories').insert(...)     - Them moi
 *   supabase.from('categories').update(...).eq  - Sua
 *   supabase.from('categories').delete().eq     - Xoa (Admin only)
 */
import { useState } from 'react'
import { supabase }      from '../lib/supabaseClient'
import { useCategories } from '../hooks/useCategories'
import { useIsAdmin }    from '../stores/authStore'

function slugify(str) {
  return str.toLowerCase()
    .replace(/[àáạảãâầấậẩẫăằắặẳẵ]/g,'a')
    .replace(/[èéẹẻẽêềếệểễ]/g,'e')
    .replace(/[ìíịỉĩ]/g,'i')
    .replace(/[òóọỏõôồốộổỗơờớợởỡ]/g,'o')
    .replace(/[ùúụủũưừứựửữ]/g,'u')
    .replace(/[ỳýỵỷỹ]/g,'y')
    .replace(/đ/g,'d')
    .replace(/[^a-z0-9\s-]/g,'')
    .replace(/\s+/g,'-')
    .trim()
}

export default function CategoryManagePage() {
  const isAdmin = useIsAdmin()
  const { categories, loading, refetch } = useCategories()

  const [newName, setNewName]   = useState('')
  const [newDesc, setNewDesc]   = useState('')
  const [editId,  setEditId]    = useState(null)
  const [editName, setEditName] = useState('')
  const [saving,  setSaving]    = useState(false)
  const [error,   setError]     = useState('')

  async function handleAdd() {
    if (!newName.trim()) return
    setSaving(true); setError('')
    const { error: err } = await supabase.from('categories').insert({
      name: newName.trim(),
      slug: slugify(newName),
      description: newDesc.trim() || null,
    })
    if (err) setError(err.message)
    else { setNewName(''); setNewDesc(''); refetch() }
    setSaving(false)
  }

  async function handleUpdate(id) {
    if (!editName.trim()) return
    setSaving(true); setError('')
    const { error: err } = await supabase.from('categories')
      .update({ name: editName.trim(), slug: slugify(editName) })
      .eq('id', id)
    if (err) setError(err.message)
    else { setEditId(null); refetch() }
    setSaving(false)
  }

  async function handleDelete(id) {
    if (!confirm('Xoa danh muc nay? San pham thuoc danh muc se khong bi xoa.')) return
    await supabase.from('categories').delete().eq('id', id)
    refetch()
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'var(--font-display)' }}>
        Quản lý danh mục
      </h1>

      {/* Form them moi */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-6 space-y-3">
        <h2 className="font-semibold text-gray-700 text-sm">Thêm danh mục mới</h2>
        <div className="flex gap-2">
          <input type="text" placeholder="Tên danh mục..." value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <button onClick={handleAdd} disabled={saving || !newName.trim()}
            className="px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 disabled:bg-blue-400 transition">
            Them
          </button>
        </div>
        <input type="text" placeholder="Mô tả (tuỳ chọn)..." value={newDesc}
          onChange={(e) => setNewDesc(e.target.value)}
          className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>

      {/* Danh sach */}
      {loading ? (
        <div className="space-y-2">
          {[1,2,3].map(i => <div key={i} className="skeleton h-14 rounded-xl" />)}
        </div>
      ) : (
        <div className="space-y-2">
          {categories.map((cat) => (
            <div key={cat.id}
              className="bg-white border border-gray-100 rounded-xl px-4 py-3 flex items-center gap-3">
              {editId === cat.id ? (
                <>
                  <input type="text" value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="flex-1 px-3 py-1.5 border border-blue-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <button onClick={() => handleUpdate(cat.id)}
                    className="text-xs px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Luu</button>
                  <button onClick={() => setEditId(null)}
                    className="text-xs px-3 py-1.5 border border-gray-200 text-gray-500 rounded-lg hover:bg-gray-50">Huy</button>
                </>
              ) : (
                <>
                  <div className="flex-1">
                    <p className="font-medium text-gray-800 text-sm">{cat.name}</p>
                    {cat.description && <p className="text-xs text-gray-400">{cat.description}</p>}
                  </div>
                  <button onClick={() => { setEditId(cat.id); setEditName(cat.name) }}
                    className="text-xs px-3 py-1.5 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50">
                    Sua
                  </button>
                  {isAdmin && (
                    <button onClick={() => handleDelete(cat.id)}
                      className="text-xs px-3 py-1.5 border border-red-200 text-red-600 rounded-lg hover:bg-red-50">
                      Xoa
                    </button>
                  )}
                </>
              )}
            </div>
          ))}
          {categories.length === 0 && (
            <p className="text-center text-gray-400 text-sm py-8">Chưa có danh mục nào.</p>
          )}
        </div>
      )}
    </div>
  )
}
