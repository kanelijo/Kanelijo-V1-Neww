import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function POST(request: NextRequest) {
    try {
        // Authenticate user
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        const { amount, paymentFor } = body

        if (!amount || !paymentFor) {
            return NextResponse.json({ error: 'Missing amount or paymentFor' }, { status: 400 })
        }

        // Initialize Razorpay inside handler to ensure env vars are loaded
        const Razorpay = (await import('razorpay')).default
        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID!,
            key_secret: process.env.RAZORPAY_KEY_SECRET!,
        })

        // Create Razorpay order (amount in paise)
        const order = await razorpay.orders.create({
            amount: amount * 100,
            currency: 'INR',
            receipt: `knlj_${paymentFor}_${user.id.slice(0, 8)}_${Date.now()}`,
            notes: {
                userId: user.id,
                paymentFor,
                userEmail: user.email || '',
            },
        })

        return NextResponse.json({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        })
    } catch (error: any) {
        console.error('Razorpay create-order error:', error)
        return NextResponse.json(
            { error: error.message || 'Failed to create order' },
            { status: 500 }
        )
    }
}
