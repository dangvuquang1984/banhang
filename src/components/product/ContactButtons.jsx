/**
 * ContactButtons.jsx
 * Hiển thị các nút liên hệ động từ bảng contact_channels.
 * Mỗi kênh Admin tạo sẽ xuất hiện thành 1 nút.
 *
 * Props:
 *   product  — Object sản phẩm (cần .id và .name)
 *   onContact — Callback sau khi nhấn nút (để ghi contact_inquiries)
 *
 * Supabase method (qua useContactChannels):
 *   supabase.from('contact_channels').select('*').eq('is_active', true)
 */
import { useContactChannels, buildContactLink } from '../../hooks/useContactChannels'
import { supabase } from '../../lib/supabaseClient'

export default function ContactButtons({ product }) {
  const { channels, loading } = useContactChannels(true)

  async function handleClick(channel) {
    // Ghi nhận lượt hỏi mua vào contact_inquiries
    await supabase.from('contact_inquiries').insert({
      product_id:      product.id,
      product_name:    product.name,
      contact_channel: channel.name.toLowerCase(),
    })

    // Mở link liên hệ
    const link = buildContactLink(channel, product.name)
    if (link) window.open(link, '_blank')
  }

  if (loading) return <div className="skeleton h-12 rounded-xl w-full" />

  if (channels.length === 0) {
    return (
      <p className="text-xs text-gray-400 text-center py-2">
        Chưa có kênh liên hệ. Admin vui lòng cấu hình trong Cài đặt shop.
      </p>
    )
  }

  return (
    <div className="space-y-2">
      {channels.map((ch) => (
        <button key={ch.id}
          onClick={() => handleClick(ch)}
          className="w-full py-3 font-semibold rounded-xl transition
                     flex items-center justify-center gap-2 text-sm
                     bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200">
          <span className="text-lg">{ch.icon}</span>
          Hỏi mua qua {ch.name}
          {ch.value && <span className="text-xs font-normal opacity-70">({ch.value})</span>}
        </button>
      ))}
    </div>
  )
}
