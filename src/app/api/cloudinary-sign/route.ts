import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function GET() {
  const timestamp = Math.round(new Date().getTime() / 1000);
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  
  if (!apiSecret) {
    return NextResponse.json({ error: 'Cloudinary API Secret not found' }, { status: 500 });
  }

  // Parameters to sign (must be in alphabetical order)
  const folder = 'kanelijo-rooms';
  const stringToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  
  const signature = crypto.createHash('sha1').update(stringToSign).digest('hex');

  return NextResponse.json({
    timestamp,
    signature,
    folder,
    apiKey: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  });
}
