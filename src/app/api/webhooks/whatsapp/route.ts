import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import {
    normalizeIndianPhone,
    parseBookingButtonPayload,
    resolveBookingTransition,
} from '@/lib/whatsapp-booking-action'

export const dynamic = 'force-dynamic'

function getAdminSupabase() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !serviceRoleKey) {
        throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
    }

    return createClient(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false },
    })
}

// GET is strictly used by Meta to verify the Webhook URL during setup
export async function GET(request: Request) {
    const url = new URL(request.url)
    const mode = url.searchParams.get('hub.mode')
    const token = url.searchParams.get('hub.verify_token')
    const challenge = url.searchParams.get('hub.challenge')

    const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN
    if (!verifyToken) {
        console.error('WHATSAPP_VERIFY_TOKEN is not configured')
        return NextResponse.json({ error: 'Webhook verification token not configured' }, { status: 500 })
    }

    if (mode === 'subscribe' && token === verifyToken) {
        return new NextResponse(challenge, { status: 200 })
    }

    return NextResponse.json({ error: 'Invalid token' }, { status: 403 })
}

// POST receives live messages and interactive button clicks from WhatsApp
export async function POST(request: Request) {
    try {
        const body = await request.json()

        if (!body?.object) {
            return NextResponse.json({ status: 'not a whatsapp payload' }, { status: 404 })
        }

        const message = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0]
        if (!message) {
            return NextResponse.json({ status: 'ok', handled: false }, { status: 200 })
        }

        if (message.type !== 'interactive' || !message.interactive?.button_reply?.id) {
            return NextResponse.json({ status: 'ok', handled: false }, { status: 200 })
        }

        const payloadId = String(message.interactive.button_reply.id)
        const parsed = parseBookingButtonPayload(payloadId)

        if (!parsed) {
            console.warn('Unrecognized WhatsApp interactive payload:', payloadId)
            return NextResponse.json({ status: 'ignored', reason: 'unrecognized_payload' }, { status: 200 })
        }

        let supabase: ReturnType<typeof getAdminSupabase>
        try {
            supabase = getAdminSupabase()
        } catch (configError) {
            const msg = configError instanceof Error ? configError.message : 'Missing Supabase configuration'
            console.error('WhatsApp webhook config error:', msg)
            return NextResponse.json({ error: msg }, { status: 500 })
        }

        // Fetch the booking and owner's phone number for verification & idempotency
        const { data: booking, error: fetchError } = await supabase
            .from('bookings')
            .select('id, status, owner_id, owner:profiles!owner_id(phone)')
            .eq('id', parsed.bookingId)
            .maybeSingle()

        if (fetchError) {
            console.error('WhatsApp webhook failed to fetch booking:', { bookingId: parsed.bookingId, error: fetchError.message })
            return NextResponse.json({ error: 'Failed to load booking' }, { status: 500 })
        }

        if (!booking) {
            return NextResponse.json({ status: 'not_found', bookingId: parsed.bookingId }, { status: 404 })
        }

        // Verify sender matches the booking owner's phone when both are present
        const senderPhone = normalizeIndianPhone(message.from)
        const ownerRelation = Array.isArray(booking.owner) ? booking.owner[0] : booking.owner
        const ownerPhone = normalizeIndianPhone(ownerRelation?.phone)

        if (senderPhone && ownerPhone && senderPhone !== ownerPhone) {
            console.warn('WhatsApp booking action rejected: sender phone mismatch', { bookingId: parsed.bookingId })
            return NextResponse.json({ error: 'Unauthorized sender for booking' }, { status: 403 })
        }

        const transition = resolveBookingTransition(booking.status, parsed.action)

        if (!transition.allowed) {
            return NextResponse.json(
                {
                    status: 'skipped',
                    reason: transition.reason,
                    bookingId: booking.id,
                    currentStatus: transition.currentStatus,
                },
                { status: 409 }
            )
        }

        if (transition.idempotent) {
            return NextResponse.json(
                {
                    status: 'ok',
                    idempotent: true,
                    bookingId: booking.id,
                    bookingStatus: transition.nextStatus,
                },
                { status: 200 }
            )
        }

        const { data: updated, error: updateError } = await supabase
            .from('bookings')
            .update({
                status: transition.nextStatus,
                updated_at: new Date().toISOString(),
            })
            .eq('id', booking.id)
            .eq('status', 'pending')
            .select('id, status')
            .maybeSingle()

        if (updateError) {
            console.error('WhatsApp webhook failed to update booking:', {
                bookingId: booking.id,
                requested: transition.nextStatus,
                error: updateError.message,
            })
            return NextResponse.json({ error: 'Failed to update booking' }, { status: 500 })
        }

        if (!updated) {
            // Concurrent update changed status between read and write
            return NextResponse.json(
                {
                    status: 'skipped',
                    reason: 'concurrent_update',
                    bookingId: booking.id,
                },
                { status: 409 }
            )
        }

        return NextResponse.json(
            {
                status: 'ok',
                idempotent: false,
                bookingId: updated.id,
                bookingStatus: updated.status,
            },
            { status: 200 }
        )
    } catch (error) {
        console.error('Webhook processing error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
