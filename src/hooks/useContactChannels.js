/**
 * useContactChannels.js — Custom hook
 * Quản lý các kênh liên hệ từ bảng contact_channels.
 *
 * Supabase method:
 *   supabase.from('contact_channels').select('*').eq('is_active',true).order('sort_order')
 *   supabase.from('contact_channels').insert(...)  — Admin thêm kênh mới
 *   supabase.from('contact_channels').update(...).eq('id', id) — Admin sửa
 *   supabase.from('contact_channels').delete().eq('id', id)    — Admin xóa
 *
 * Export:
 *   useContactChannels()  — { channels, loading, addChannel, updateChannel, deleteChannel }
 *   buildContactLink(channel, productName) — Tạo link liên hệ với tin nhắn soạn sẵn
 */
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient'

export function useContactChannels(activeOnly = true) {
  const [channels, setChannels] = useState([])
  const [loading,  setLoading]  = useState(true)

  const fetchChannels = useCallback(async () => {
    let query = supabase
      .from('contact_channels')
      .select('id, name, icon, value, link_prefix, is_active, sort_order')
      .order('sort_order', { ascending: true })

    if (activeOnly) query = query.eq('is_active', true)

    const { data } = await query
    if (data) setChannels(data)
    setLoading(false)
  }, [activeOnly])

  useEffect(() => { fetchChannels() }, [fetchChannels])

  async function addChannel(payload) {
    const { error } = await supabase
      .from('contact_channels')
      .insert({ ...payload, sort_order: channels.length })
    if (!error) fetchChannels()
    return { error }
  }

  async function updateChannel(id, patch) {
    const { error } = await supabase
      .from('contact_channels')
      .update(patch)
      .eq('id', id)
    if (!error) fetchChannels()
    return { error }
  }

  async function deleteChannel(id) {
    const { error } = await supabase
      .from('contact_channels')
      .delete()
      .eq('id', id)
    if (!error) fetchChannels()
    return { error }
  }

  return { channels, loading, addChannel, updateChannel, deleteChannel, refetch: fetchChannels }
}

/**
 * buildContactLink(channel, productName)
 * Tạo URL liên hệ với tin nhắn soạn sẵn tên sản phẩm
 */
export function buildContactLink(channel, productName = '') {
  const msg = encodeURIComponent(
    productName
      ? `Xin chào, tôi muốn hỏi mua sản phẩm: ${productName}`
      : 'Xin chào, tôi muốn hỏi mua hàng!'
  )
  if (!channel.link_prefix) return null
  // WhatsApp cần ?text=, Zalo cần ?text=, Messenger cần t=
  if (channel.link_prefix.includes('wa.me')) {
    return `${channel.link_prefix}${channel.value}?text=${msg}`
  }
  if (channel.link_prefix.includes('zalo.me')) {
    return `${channel.link_prefix}${channel.value}`
  }
  return `${channel.link_prefix}${channel.value}`
}
