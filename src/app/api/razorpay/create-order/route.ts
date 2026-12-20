import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function POST(request: NextRequest) {
    try {
        // Authenticate user
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()

        const body = await request.json()
        const { amount, paymentFor } = body

        if (!user && paymentFor !== 'donation') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        if (!amount || typeof paymentFor !== 'string' || !paymentFor.trim()) {
            return NextResponse.json({ error: 'Missing amount or paymentFor' }, { status: 400 })
        }

        const parsedAmount = Number(amount)
        if (!Number.isFinite(parsedAmount) || parsedAmount < 1) {
            return NextResponse.json({ error: 'Amount must be at least ₹1' }, { status: 400 })
        }
        const amountInPaise = Math.round(parsedAmount * 100)

        const keyId = process.env.RAZORPAY_KEY_ID?.trim()
        const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim()

        if (!keyId || !keySecret) {
            console.error('Razorpay keys not configured')
            return NextResponse.json({ error: 'Payment gateway not configured' }, { status: 500 })
        }

        // Create Razorpay order via direct HTTP API (avoids SDK bundling issues on serverless)
        const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64')

        const razorpayRes = await fetch('https://api.razorpay.com/v1/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Basic ${auth}`,
            },
            body: JSON.stringify({
                amount: amountInPaise,
                currency: 'INR',
                receipt: `knlj_${Date.now()}`,
                notes: {
                    userId: user?.id || 'anonymous',
                    paymentFor,
                    userEmail: user?.email || '',
                },
            }),
        })

        if (!razorpayRes.ok) {
            const errData = await razorpayRes.json()
            console.error('Razorpay API error:', errData)
            return NextResponse.json(
                { error: errData?.error?.description || 'Razorpay order creation failed' },
                { status: 500 }
            )
        }

        const order = await razorpayRes.json()

        return NextResponse.json({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            keyId,
        })
    } catch (error: any) {
        console.error('Razorpay create-order error:', error)
        return NextResponse.json(
            { error: error.message || 'Failed to create order' },
            { status: 500 }
        )
    }
}
