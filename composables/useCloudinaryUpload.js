/**
 * Client-side image compression helper for direct multipart uploads to Laravel local storage.
 * Cloudinary has been completely removed in favor of native server-side persistent storage.
 */

/**
 * Compress an image file using Canvas before sending it to the Laravel API.
 * Returns a File object preserving a valid image filename & MIME type for Laravel validation.
 *
 * @param {File} file
 * @param {number} maxWidth
 * @param {number} maxHeight
 * @param {number} quality
 * @returns {Promise<File>}
 */
export const compressImageForUpload = (file, maxWidth = 1400, maxHeight = 1400, quality = 0.82) => {
    return new Promise((resolve) => {
        if (!file || !file.type?.startsWith('image/')) {
            return resolve(file)
        }

        // Keep transparent PNG/WebP untouched if already lightweight (<= 500 KB)
        const isTransparentType = file.type === 'image/png' || file.type === 'image/webp'
        if (isTransparentType && file.size <= 500 * 1024) {
            return resolve(file)
        }

        const reader = new FileReader()
        reader.readAsDataURL(file)
        reader.onload = (e) => {
            const img = new Image()
            img.src = e.target.result
            img.onload = () => {
                let w = img.width
                let h = img.height

                if (w > maxWidth || h > maxHeight) {
                    if (w > h) {
                        h = Math.round((h * maxWidth) / w)
                        w = maxWidth
                    } else {
                        w = Math.round((w * maxHeight) / h)
                        h = maxHeight
                    }
                }

                const canvas = document.createElement('canvas')
                canvas.width = w
                canvas.height = h
                const ctx = canvas.getContext('2d')
                ctx.drawImage(img, 0, 0, w, h)

                const outMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg'
                const outExt = outMime === 'image/png' ? 'png' : 'jpg'
                const baseName = (file.name || 'image').replace(/\.[^.]+$/, '')

                canvas.toBlob(
                    (blob) => {
                        if (!blob) return resolve(file)
                        resolve(new File([blob], `${baseName}.${outExt}`, { type: outMime }))
                    },
                    outMime,
                    quality
                )
            }
            img.onerror = () => resolve(file)
        }
        reader.onerror = () => resolve(file)
    })
}
