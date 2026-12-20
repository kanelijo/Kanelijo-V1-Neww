export function getOptimizedImageUrl(
    url: string,
    width: number,
    quality: 'auto' | 'auto:eco' | 'auto:low' | 'auto:good' = 'auto'
): string {
    if (!url || !url.includes('res.cloudinary.com')) {
        return url
    }

    // Match Cloudinary "/upload/" optionally followed by existing transform segment(s) before "/v123/" or asset path
    const uploadMarker = '/upload/'
    const idx = url.indexOf(uploadMarker)
    if (idx === -1) return url

    const prefix = url.slice(0, idx + uploadMarker.length)
    const rest = url.slice(idx + uploadMarker.length)
    const parts = rest.split('/')

    // Strip leading transformation segment(s) if present (they contain commas or start with known transform tokens)
    let startIdx = 0
    while (
        startIdx < parts.length - 1 &&
        ! /^v\d+$/.test(parts[startIdx]) &&
        (parts[startIdx].includes(',') || /^(f_|q_|w_|h_|c_|dpr_|e_|ar_)/.test(parts[startIdx]))
    ) {
        startIdx += 1
    }

    const assetPath = parts.slice(startIdx).join('/')
    return `${prefix}f_auto,q_${quality},w_${width}/${assetPath}`
}

/**
 * Crawler-safe JPEG OpenGraph cover image (1200×630) for WhatsApp, Telegram, X, Facebook.
 * Forces JPEG (instead of f_auto WebP/AVIF) so every social preview scraper renders the room photo.
 */
export function getOgImageUrl(url: string): string {
    if (!url) return ''
    if (!url.includes('res.cloudinary.com')) {
        return url.startsWith('http') ? url : `https://www.kanelijo.com${url.startsWith('/') ? '' : '/'}${url}`
    }

    const uploadMarker = '/upload/'
    const idx = url.indexOf(uploadMarker)
    if (idx === -1) return url

    const prefix = url.slice(0, idx + uploadMarker.length)
    const rest = url.slice(idx + uploadMarker.length)
    const parts = rest.split('/')

    let startIdx = 0
    while (
        startIdx < parts.length - 1 &&
        !/^v\d+$/.test(parts[startIdx]) &&
        (parts[startIdx].includes(',') || /^(f_|q_|w_|h_|c_|dpr_|e_|ar_)/.test(parts[startIdx]))
    ) {
        startIdx += 1
    }

    const assetPath = parts.slice(startIdx).join('/').replace(/\.(webp|avif|png|heic)$/i, '.jpg')
    return `${prefix}f_jpg,q_auto:good,w_1200,h_630,c_fill/${assetPath}`
}
