import { NextResponse } from 'next/server'
import crypto from 'crypto'

// This route MUST never be cached — every call needs a fresh timestamp
export const revalidate = 0
export const dynamic = 'force-dynamic'

const ALLOWED_FOLDERS = new Set([
    'kanelijo-rooms',
    'kanelijo-properties',
    'kanelijo-libraries',
    'kanelijo-education',
    'referral-avatars',
    'kanelijo-payments',
])

export async function GET(request: Request) {
    const timestamp = Math.round(Date.now() / 1000)
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim()
    const apiKey = (process.env.CLOUDINARY_API_KEY || process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY)?.trim()
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim()

    if (!apiSecret || !apiKey || !cloudName) {
        console.error('Cloudinary Configuration Error:', {
            apiSecret: Boolean(apiSecret),
            apiKey: Boolean(apiKey),
            cloudName: Boolean(cloudName),
        })
        return NextResponse.json(
            { error: 'Cloudinary image server is not configured properly.' },
            { status: 500 }
        )
    }

    const { searchParams } = new URL(request.url)
    const requestedFolder = (searchParams.get('folder') || 'kanelijo-rooms').trim()
    const folder = ALLOWED_FOLDERS.has(requestedFolder) ? requestedFolder : 'kanelijo-rooms'

    // Parameters to sign — must be in alphabetical order
    const stringToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`
    const signature = crypto.createHash('sha1').update(stringToSign).digest('hex')

    return NextResponse.json(
        { timestamp, signature, folder, apiKey, cloudName },
        {
            headers: {
                'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
                Pragma: 'no-cache',
            },
        }
    )
}
