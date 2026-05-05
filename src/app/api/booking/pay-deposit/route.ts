import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import crypto from 'crypto'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: NextRequest) {
    try {
        // Authenticate user
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            roomId,
            ownerId,
            checkInDate,
            durationMonths,
            message,
            depositAmount,
        } = body

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return NextResponse.json({ error: 'Missing payment fields' }, { status: 400 })
        }

        if (!roomId || !ownerId || !checkInDate) {
            return NextResponse.json({ error: 'Missing booking fields' }, { status: 400 })
        }

        // Verify Razorpay signature
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex')

        if (expectedSignature !== razorpay_signature) {
            return NextResponse.json({ error: 'Payment verification failed — invalid signature' }, { status: 400 })
        }

        // Signature valid — create the booking record
        const adminClient = createAdminClient()

        const { data: booking, error: bookingError } = await adminClient
            .from('bookings')
            .insert({
                room_id: roomId,
                user_id: user.id,
                owner_id: ownerId,
                check_in_date: checkInDate,
                duration_months: durationMonths || 6,
                message: message || '',
                status: 'pending',
                deposit_amount: depositAmount,
                deposit_payment_id: razorpay_payment_id,
                deposit_order_id: razorpay_order_id,
                deposit_paid: true,
            })
            .select()
            .single()

        if (bookingError) {
            console.error('Booking insert error:', bookingError)
            return NextResponse.json({ error: 'Payment verified but booking creation failed. Contact support.' }, { status: 500 })
        }

        // Fetch room and owner details for email
        const { data: room } = await adminClient
            .from('rooms')
            .select('title, address')
            .eq('id', roomId)
            .single()

        const { data: ownerProfile } = await adminClient
            .from('profiles')
            .select('full_name, phone')
            .eq('id', ownerId)
            .single()

        // Email to the student (confirmation)
        try {
            if (user.email) {
                await resend.emails.send({
                    from: 'Kanelijo <noreply@kanelijo.com>',
                    to: user.email,
                    subject: `✅ Deposit Paid — Booking Submitted for ${room?.title || 'Room'}`,
                    html: `
                        <div style="font-family: 'Inter', -apple-system, sans-serif; max-width: 520px; margin: 0 auto; padding: 40px 20px;">
                            <h1 style="font-size: 24px; font-weight: 900; color: #111; margin: 0 0 16px;">Deposit Payment Confirmed 🎉</h1>
                            <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 16px; padding: 20px; margin-bottom: 20px;">
                                <table style="width: 100%; font-size: 14px; color: #374151;">
                                    <tr><td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Room</td><td style="padding: 6px 0; font-weight: 800; text-align: right;">${room?.title || 'N/A'}</td></tr>
                                    <tr><td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Deposit Paid</td><td style="padding: 6px 0; font-weight: 800; text-align: right; color: #16a34a;">₹${depositAmount}</td></tr>
                                    <tr><td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Check-in</td><td style="padding: 6px 0; font-weight: 700; text-align: right;">${checkInDate}</td></tr>
                                    <tr><td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Duration</td><td style="padding: 6px 0; font-weight: 700; text-align: right;">${durationMonths} months</td></tr>
                                    <tr><td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Payment ID</td><td style="padding: 6px 0; font-weight: 700; text-align: right; font-family: monospace; font-size: 11px;">${razorpay_payment_id}</td></tr>
                                    <tr><td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Status</td><td style="padding: 6px 0; font-weight: 800; text-align: right; color: #ea580c;">⏳ Awaiting Owner Approval</td></tr>
                                </table>
                            </div>
                            <p style="font-size: 13px; color: #6b7280; line-height: 1.6;">The owner will review and confirm your booking. You'll receive a notification once approved. If the owner declines, your deposit will be refunded.</p>
                            <div style="text-align: center; margin-top: 24px;">
                                <a href="https://kanelijo.com/dashboard?tab=bookings" style="background: #111; color: white; padding: 12px 32px; border-radius: 12px; font-weight: 700; text-decoration: none; font-size: 14px;">View in Dashboard →</a>
                            </div>
                        </div>
                    `,
                })
            }
        } catch (emailErr) {
            console.error('Student email failed:', emailErr)
        }

        // Email to the owner (new booking notification)
        try {
            // Get owner email from auth
            const { data: ownerAuth } = await adminClient.auth.admin.getUserById(ownerId)
            if (ownerAuth?.user?.email) {
                await resend.emails.send({
                    from: 'Kanelijo <noreply@kanelijo.com>',
                    to: ownerAuth.user.email,
                    subject: `🔔 New Booking Request — Deposit ₹${depositAmount} Paid`,
                    html: `
                        <div style="font-family: 'Inter', -apple-system, sans-serif; max-width: 520px; margin: 0 auto; padding: 40px 20px;">
                            <h1 style="font-size: 24px; font-weight: 900; color: #111; margin: 0 0 16px;">New Booking Request 🏠</h1>
                            <p style="font-size: 14px; color: #374151; margin-bottom: 20px;">A student has paid a deposit and is requesting to book <strong>${room?.title}</strong>.</p>
                            <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 16px; padding: 20px; margin-bottom: 20px;">
                                <table style="width: 100%; font-size: 14px; color: #374151;">
                                    <tr><td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Student</td><td style="padding: 6px 0; font-weight: 800; text-align: right;">${user.user_metadata?.full_name || user.email}</td></tr>
                                    <tr><td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Deposit Paid</td><td style="padding: 6px 0; font-weight: 800; text-align: right; color: #16a34a;">₹${depositAmount}</td></tr>
                                    <tr><td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Check-in</td><td style="padding: 6px 0; font-weight: 700; text-align: right;">${checkInDate}</td></tr>
                                    <tr><td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Duration</td><td style="padding: 6px 0; font-weight: 700; text-align: right;">${durationMonths} months</td></tr>
                                    ${message ? `<tr><td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Message</td><td style="padding: 6px 0; font-weight: 600; text-align: right;">${message}</td></tr>` : ''}
                                </table>
                            </div>
                            <p style="font-size: 13px; color: #6b7280; line-height: 1.6;">Please approve or decline this booking from your dashboard.</p>
                            <div style="text-align: center; margin-top: 24px;">
                                <a href="https://kanelijo.com/dashboard?tab=bookings" style="background: #E83A30; color: white; padding: 12px 32px; border-radius: 12px; font-weight: 700; text-decoration: none; font-size: 14px;">Review Booking →</a>
                            </div>
                        </div>
                    `,
                })
            }
        } catch (ownerEmailErr) {
            console.error('Owner email failed:', ownerEmailErr)
        }

        // Email to admin
        try {
            await resend.emails.send({
                from: 'Kanelijo System <noreply@kanelijo.com>',
                to: 'kanelijo@gmail.com',
                subject: `💰 Room Deposit Paid — ₹${depositAmount} for ${room?.title}`,
                html: `
                    <h2>Deposit Payment Received</h2>
                    <p><strong>Student:</strong> ${user.email}</p>
                    <p><strong>Room:</strong> ${room?.title} (${room?.address})</p>
                    <p><strong>Owner:</strong> ${ownerProfile?.full_name}</p>
                    <p><strong>Deposit:</strong> ₹${depositAmount}</p>
                    <p><strong>Payment ID:</strong> ${razorpay_payment_id}</p>
                    <p><strong>Check-in:</strong> ${checkInDate} for ${durationMonths} months</p>
                `,
            })
        } catch (adminEmailErr) {
            console.error('Admin email failed:', adminEmailErr)
        }

        return NextResponse.json({ success: true, bookingId: booking.id })
    } catch (error: any) {
        console.error('Booking deposit error:', error)
        return NextResponse.json(
            { error: error.message || 'Booking failed' },
            { status: 500 }
        )
    }
}
