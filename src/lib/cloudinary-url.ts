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
