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
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, paymentFor } = body

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !paymentFor) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        // Verify signature using HMAC SHA256
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex')

        if (expectedSignature !== razorpay_signature) {
            console.error('Razorpay signature mismatch')
            return NextResponse.json({ error: 'Payment verification failed — invalid signature' }, { status: 400 })
        }

        // Signature valid — process payment
        const adminClient = createAdminClient()

        let updatePayload: Record<string, boolean> = {}
        let serviceLabel = ''
        let skipProfileUpdate = false

        if (paymentFor === 'premium_library') {
            updatePayload = { is_premium_library: true }
            serviceLabel = 'Library Sponsorship'
        } else if (paymentFor === 'premium_shop') {
            updatePayload = { is_premium_shop: true }
            serviceLabel = 'Shop Sponsorship'
        } else if (paymentFor === 'host_pack') {
            updatePayload = { is_premium_host: true }
            serviceLabel = 'Host Pack'
        } else if (paymentFor === 'room_listing_pack') {
            serviceLabel = 'Room Listing Pack (₹49)'
            skipProfileUpdate = true // Room count is checked dynamically, no profile flag needed
        } else if (paymentFor === 'library_listing') {
            serviceLabel = 'Library Listing Fee (₹49)'
            skipProfileUpdate = true // No profile flag needed, payment is per-listing
        }

        if (!skipProfileUpdate) {
            const { error: updateError } = await adminClient
                .from('profiles')
                .update(updatePayload)
                .eq('id', user.id)

            if (updateError) {
                console.error('Profile update error:', updateError)
                return NextResponse.json({ error: 'Failed to activate premium' }, { status: 500 })
            }
        }


        // Send success email to the user
        try {
            if (user.email) {
                await resend.emails.send({
                    from: 'Kanelijo <noreply@kanelijo.com>',
                    to: user.email,
                    subject: `✅ Payment Successful — ${serviceLabel} Activated!`,
                    html: `
                        <div style="font-family: 'Inter', -apple-system, sans-serif; max-width: 520px; margin: 0 auto; padding: 40px 20px;">
                            <div style="text-align: center; margin-bottom: 32px;">
                                <h1 style="font-size: 28px; font-weight: 900; color: #111; margin: 0;">Payment Confirmed 🎉</h1>
                            </div>
                            <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 16px; padding: 24px; margin-bottom: 24px;">
                                <table style="width: 100%; font-size: 14px; color: #374151;">
                                    <tr>
                                        <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">Service</td>
                                        <td style="padding: 8px 0; font-weight: 800; text-align: right;">${serviceLabel}</td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">Payment ID</td>
                                        <td style="padding: 8px 0; font-weight: 700; text-align: right; font-family: monospace; font-size: 12px;">${razorpay_payment_id}</td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">Order ID</td>
                                        <td style="padding: 8px 0; font-weight: 700; text-align: right; font-family: monospace; font-size: 12px;">${razorpay_order_id}</td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 8px 0; font-weight: 600; color: #6b7280;">Status</td>
                                        <td style="padding: 8px 0; font-weight: 800; text-align: right; color: #16a34a;">✅ ACTIVATED</td>
                                    </tr>
                                </table>
                            </div>
                            <p style="font-size: 14px; color: #6b7280; line-height: 1.6; text-align: center;">
                                Your ${serviceLabel} is now live on Kanelijo. Your listing has been upgraded with a Premium Gold Badge and is pinned to the top of search results.
                            </p>
                            <div style="text-align: center; margin-top: 32px;">
                                <a href="https://kanelijo.com" style="background: #111; color: white; padding: 12px 32px; border-radius: 12px; font-weight: 700; text-decoration: none; font-size: 14px;">Go to Kanelijo →</a>
                            </div>
                            <p style="font-size: 11px; color: #9ca3af; text-align: center; margin-top: 32px;">
                                Kanelijo · Sehore, Madhya Pradesh · This is an automated payment confirmation.
                            </p>
                        </div>
                    `
                })
            }
        } catch (emailErr) {
            console.error('User email failed:', emailErr)
        }

        // Send notification email to admin
        try {
            await resend.emails.send({
                from: 'Kanelijo System <noreply@kanelijo.com>',
                to: 'kanelijo@gmail.com',
                subject: `💰 New Payment Received — ${serviceLabel}`,
                html: `
                    <h2>Payment Successful</h2>
                    <p><strong>User:</strong> ${user.email} (${user.id})</p>
                    <p><strong>Service:</strong> ${serviceLabel}</p>
                    <p><strong>Payment ID:</strong> ${razorpay_payment_id}</p>
                    <p><strong>Order ID:</strong> ${razorpay_order_id}</p>
                    <p>Profile has been automatically upgraded to premium.</p>
                `
            })
        } catch (adminEmailErr) {
            console.error('Admin email failed:', adminEmailErr)
        }

        return NextResponse.json({ success: true, verified: true })
    } catch (error: any) {
        console.error('Razorpay verify-payment error:', error)
        return NextResponse.json(
            { error: error.message || 'Payment verification failed' },
            { status: 500 }
        )
    }
}
