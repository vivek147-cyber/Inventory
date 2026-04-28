// src/lib/supabase/storage.ts
import { createClient } from './client'

export async function uploadBillImage(file: File): Promise<string> {
  const supabase = createClient()

  // Validation
  if (!file.type.startsWith('image/')) {
    throw new Error('File must be an image')
  }

  const maxSize = 5 * 1024 * 1024 // 5MB
  if (file.size > maxSize) {
    throw new Error('Image size must be less than 5MB')
  }
  
  const fileExt = file.name.split('.').pop()
  const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`
  const filePath = `bills/${fileName}`

  const { data, error } = await supabase.storage
    .from('bill-images')
    .upload(filePath, file)

  if (error) {
    throw new Error(`Error uploading image: ${error.message}`)
  }

  const { data: { publicUrl } } = supabase.storage
    .from('bill-images')
    .getPublicUrl(filePath)

  return publicUrl
}
