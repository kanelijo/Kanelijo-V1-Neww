import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export const dynamic = 'force-dynamic';

// GET is strictly used by Meta to Verify the Webhook URL during setup
export async function GET(request: Request) {
    const url = new URL(request.url);
    const mode = url.searchParams.get('hub.mode');
    const token = url.searchParams.get('hub.verify_token');
    const challenge = url.searchParams.get('hub.challenge');

    const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || 'kanelijo_team43_webhook_secret';

    if (mode === 'subscribe' && token === VERIFY_TOKEN) {
        console.log('✅ [WEBHOOK VERIFIED] Meta successfully connected to Kanelijo.');
        return new NextResponse(challenge, { status: 200 });
    }

    console.error('🚨 [WEBHOOK FAILED] Token mismatch or invalid mode.', { mode, token });
    return NextResponse.json({ error: 'Invalid token' }, { status: 403 });
}

// POST is used to receive live messages and button clicks from the Owner/User
export async function POST(request: Request) {
    try {
        const body = await request.json();
        
        // WhatsApp payloads are deeply nested
        if (body.object) {
            if (
                body.entry && 
                body.entry[0].changes && 
                body.entry[0].changes[0] && 
                body.entry[0].changes[0].value.messages && 
                body.entry[0].changes[0].value.messages[0]
            ) {
                const message = body.entry[0].changes[0].value.messages[0];
                const from = message.from; // Phone number
                
                console.log(`\n\n🟢 [WEBHOOK RECEIVED] Incoming message from: ${from}`);

                // Actionable Routing Logic
                if (message.type === 'interactive' && message.interactive.button_reply) {
                    const payloadId = message.interactive.button_reply.id; // e.g., 'approve_booking_123'
                    console.log(`👉 Action Button Clicked: ${payloadId}`);
                    
                    // TODO: Supabase Update Logic here
                    // e.g if (payloadId.startsWith('approve_')) supabase.from('bookings').update(...)
                }
            }
            return NextResponse.json({ status: 'ok' }, { status: 200 });
        } else {
            return NextResponse.json({ status: 'not a whatsapp payload' }, { status: 404 });
        }
    } catch (error) {
        console.error('🚨 Webhook parsing error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
