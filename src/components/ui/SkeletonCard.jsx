/**
 * SkeletonCard.jsx
 * Placeholder hien thi khi ProductCard dang loading.
 * Dung CSS class "skeleton" dinh nghia trong index.css.
 */
export default function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
      <div className="skeleton aspect-square w-full" />
      <div className="p-4 space-y-2">
        <div className="skeleton h-4 w-2/3 rounded" />
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="skeleton h-5 w-1/2 rounded mt-3" />
      </div>
    </div>
  )
}
