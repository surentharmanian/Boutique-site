// lib/cloudinary.js
// Uploads image to Cloudinary with auto crop to square
// crop: fill + gravity: auto = smart crop that keeps the subject centered

const CLOUD_NAME = 'dxofxdc5w'
const UPLOAD_PRESET = 'priyam_products'

export async function uploadToCloudinary(file) {
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('Image must be smaller than 20MB')
  }

  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', UPLOAD_PRESET)
  formData.append('folder', 'priyam-boutique/products')

  // Force square crop with smart gravity on upload
  // This ensures every product image is 800x800, perfectly centered
  // formData.append('transformation', JSON.stringify([
  //   {
  //     width: 800,
  //     height: 800,
  //     crop: 'fill',
  //     gravity: 'auto',
  //     quality: 'auto',
  //     fetch_format: 'auto',
  //   }
  // ]))

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: 'POST', body: formData }
  )

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error?.message || 'Cloudinary upload failed')
  }

  const data = await response.json()

  // Return URL with explicit crop transformation applied via URL
  // This is the reliable way — transformation in URL always works
  const publicId = data.public_id
  const croppedUrl = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/w_800,h_800,c_fill,g_auto,q_auto,f_auto/${publicId}`

  return croppedUrl
}