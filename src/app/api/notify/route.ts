import { NextRequest, NextResponse } from 'next/server';
import { sendListingPublishedEmail } from '@/utils/sendListingEmail';
import { sendWelcomeEmail } from '@/utils/sendEmail';

// Secure API Bridge: Mobile App → Web App → Resend Email Service
// The mobile app cannot hold the RESEND_API_KEY directly (security risk).
// Instead, it POST's to this endpoint with a shared secret and the email payload.

const NOTIFY_SECRET = process.env.NOTIFY_API_SECRET;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { secret, type, email, name, listingTitle, listingType, listingUrl } = body;

    // 1. Verify the shared secret
    if (!NOTIFY_SECRET || secret !== NOTIFY_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Validate required fields
    if (!type || !email) {
      return NextResponse.json({ error: 'Missing type or email' }, { status: 400 });
    }

    // 3. Route to the correct email function
    if (type === 'welcome') {
      await sendWelcomeEmail(email, name || 'there');
      return NextResponse.json({ success: true, message: 'Welcome email sent.' });
    }

    if (type === 'listing') {
      if (!listingTitle || !listingType || !listingUrl) {
        return NextResponse.json({ error: 'Missing listing fields' }, { status: 400 });
      }
      await sendListingPublishedEmail(email, name || 'there', listingTitle, listingType, listingUrl);
      return NextResponse.json({ success: true, message: 'Listing email sent.' });
    }

    return NextResponse.json({ error: 'Unknown notification type' }, { status: 400 });

  } catch (err: any) {
    console.error('[api/notify] Error:', err);
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
