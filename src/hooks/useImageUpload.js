/**
 * useImageUpload.js — Custom hook
 * Quan ly upload anh san pham len Supabase Storage.
 *
 * Quy trinh:
 *   1. Nen anh phia client bang browser-image-compression (< 1MB, max 1200px)
 *   2. Upload len bucket "product-images" qua supabase.storage.upload()
 *   3. Lay public URL bang supabase.storage.getPublicUrl()
 *   4. Ghi duong dan vao bang product_images
 *
 * Supabase method:
 *   supabase.storage.from('product-images').upload(path, file)
 *   supabase.storage.from('product-images').getPublicUrl(path)
 *   supabase.storage.from('product-images').remove([path])
 *   supabase.from('product_images').insert(...)
 *   supabase.from('product_images').delete().eq('id', id)
 *
 * Export:
 *   useImageUpload()   - Hook tra ve { uploading, uploadImages, deleteImage }
 */
import { useState } from 'react'
import imageCompression from 'browser-image-compression'
import { supabase } from '../lib/supabaseClient'

// Cau hinh nen anh
const COMPRESS_OPTIONS = {
  maxSizeMB:           0.9,    // Toi da 900KB sau nen
  maxWidthOrHeight:    1200,   // Resize ve 1200px
  useWebWorker:        true,
  fileType:            'image/webp',  // Chuyen sang WebP de nho hon
}

export function useImageUpload() {
  const [uploading, setUploading] = useState(false)

  /**
   * uploadImages(files, productId)
   * files: FileList hoac Array<File>
   * productId: UUID cua san pham
   * Return: Array cac row da insert vao product_images
   */
  async function uploadImages(files, productId) {
    if (!files?.length) return []
    setUploading(true)

    const results = []
    try {
      for (const file of Array.from(files)) {
        // Buoc 1: Nen anh
        const compressed = await imageCompression(file, COMPRESS_OPTIONS)

        // Buoc 2: Tao ten file duy nhat
        const ext      = 'webp'
        const fileName = `${productId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

        // Buoc 3: Upload len Supabase Storage bucket "product-images"
        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(fileName, compressed, { contentType: 'image/webp', upsert: false })

        if (uploadError) throw uploadError

        // Buoc 4: Lay public URL
        const { data: { publicUrl } } = supabase.storage
          .from('product-images')
          .getPublicUrl(fileName)

        // Buoc 5: Ghi vao bang product_images
        const { data: imgRow, error: dbError } = await supabase
          .from('product_images')
          .insert({
            product_id:   productId,
            storage_path: fileName,
            public_url:   publicUrl,
            sort_order:   results.length,  // Thu tu theo thu tu upload
          })
          .select()
          .single()

        if (dbError) throw dbError
        results.push(imgRow)
      }
    } finally {
      setUploading(false)
    }

    return results
  }

  /**
   * deleteImage(image)
   * image: row tu bang product_images (can co id va storage_path)
   */
  async function deleteImage(image) {
    // Xoa file khoi Storage
    await supabase.storage
      .from('product-images')
      .remove([image.storage_path])

    // Xoa row khoi DB
    await supabase
      .from('product_images')
      .delete()
      .eq('id', image.id)
  }

  return { uploading, uploadImages, deleteImage }
}
