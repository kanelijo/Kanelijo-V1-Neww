import imageCompression from 'browser-image-compression'

export interface UploadSignature {
    timestamp: number
    signature: string
    folder: string
    apiKey: string
    cloudName: string
}

export async function fetchCloudinarySignature(folder = 'kanelijo-rooms'): Promise<UploadSignature> {
    const signRes = await fetch(`/api/cloudinary-sign?folder=${encodeURIComponent(folder)}`, {
        cache: 'no-store',
    })
    const data = await signRes.json().catch(() => ({}))

    if (!signRes.ok) {
        throw new Error(data?.error || 'Could not authorize image upload server.')
    }

    const { timestamp, signature, folder: signedFolder, apiKey, cloudName } = data
    if (!cloudName || !apiKey || !signature || !timestamp) {
        throw new Error('Server configuration error: missing Cloudinary upload credentials.')
    }

    return { timestamp, signature, folder: signedFolder || folder, apiKey, cloudName }
}

async function compressSafely(file: File, maxSizeMB: number, maxWidthOrHeight: number): Promise<File> {
    const options = {
        maxSizeMB,
        maxWidthOrHeight,
        useWebWorker: true,
        fileType: 'image/jpeg',
    }
    try {
        return await imageCompression(file, options)
    } catch {
        try {
            return await imageCompression(file, { ...options, useWebWorker: false })
        } catch {
            // Fall back to original file so upload never dies due to canvas/worker issues on older devices
            return file
        }
    }
}

function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number): Promise<Response> {
    // WebView-safe timeout (avoids AbortSignal.timeout which throws on older Android WebViews)
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    return fetch(url, { ...init, signal: controller.signal }).finally(() => clearTimeout(timer))
}

export async function uploadImagesToCloudinary(
    files: File[],
    options: {
        folder?: string
        maxSizeMB?: number
        maxWidthOrHeight?: number
        timeoutMs?: number
        onProgress?: (percent: number) => void
    } = {}
): Promise<string[]> {
    if (!files || files.length === 0) return []

    const {
        folder = 'kanelijo-rooms',
        maxSizeMB = 0.5,
        maxWidthOrHeight = 1200,
        timeoutMs = 90000,
        onProgress,
    } = options

    const sig = await fetchCloudinarySignature(folder)
    const totalSteps = files.length * 2 // compress + upload
    let completedSteps = 0

    const tick = () => {
        completedSteps += 1
        onProgress?.(Math.min(100, Math.round((completedSteps / totalSteps) * 100)))
    }

    return Promise.all(
        files.map(async (file) => {
            const compressed = await compressSafely(file, maxSizeMB, maxWidthOrHeight)
            tick()

            const uploadData = new FormData()
            uploadData.append('file', compressed)
            uploadData.append('api_key', sig.apiKey)
            uploadData.append('timestamp', String(sig.timestamp))
            uploadData.append('signature', sig.signature)
            uploadData.append('folder', sig.folder)

            const res = await fetchWithTimeout(
                `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
                { method: 'POST', body: uploadData },
                timeoutMs
            )
            const result = await res.json().catch(() => ({}))
            if (!res.ok) {
                throw new Error(result?.error?.message || result?.error || 'Image upload failed.')
            }

            tick()
            return String(result.secure_url).replace('/upload/', '/upload/f_auto,q_auto,w_1200/')
        })
    )
}
