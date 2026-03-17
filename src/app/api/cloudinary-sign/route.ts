import { NextResponse } from 'next/server';
import crypto from 'crypto';

// This route MUST never be cached — every call needs a fresh timestamp
export const revalidate = 0;
export const dynamic = 'force-dynamic';

export async function GET() {
  const timestamp = Math.round(Date.now() / 1000);
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!apiSecret) {
    return NextResponse.json(
      { error: 'Cloudinary API Secret not configured on server.' },
      { status: 500 }
    );
  }

  // Parameters to sign — must be in alphabetical order
  const folder = 'kanelijo-rooms';
  const stringToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(stringToSign).digest('hex');

  return NextResponse.json(
    { timestamp, signature, folder, apiKey: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY, cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
        'Pragma': 'no-cache',
      }
    }
  );
}
