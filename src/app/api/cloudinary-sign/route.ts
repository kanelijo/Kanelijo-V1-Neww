import { NextResponse } from 'next/server';
import crypto from 'crypto';

// This route MUST never be cached — every call needs a fresh timestamp
export const revalidate = 0;
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const timestamp = Math.round(Date.now() / 1000);
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!apiSecret) {
    return NextResponse.json(
      { error: 'Cloudinary API Secret not configured on server.' },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const folder = searchParams.get('folder') || 'kanelijo-rooms';

  // Parameters to sign — must be in alphabetical order
  const stringToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(stringToSign).digest('hex');

  const apiKey = process.env.CLOUDINARY_API_KEY || process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY;
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

  if (!apiKey || !cloudName) {
    console.error('Cloudinary Configuration Error:', { apiKey: !!apiKey, cloudName: !!cloudName });
  }

  return NextResponse.json(
    { timestamp, signature, folder, apiKey, cloudName },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
        'Pragma': 'no-cache',
      }
    }
  );
}
