'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

/**
 * Verify a UPI payment (UTR) and activate the purchased feature.
 * This replaces Razorpay's webhook — the user enters their UTR and we trust + audit.
 */
export async function verifyUPIPayment({
    utrNumber,
    amount,
    paymentFor,
    referenceId,
}: {
    utrNumber: string
    amount: number
    paymentFor: 'host_pack' | 'premium_library' | 'premium_shop'
    referenceId?: string
}) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'You must be logged in.' }

    // Clean UTR
    const cleanUTR = utrNumber.replace(/\s/g, '')

    // Validate UTR format (12-22 alphanumeric chars)
    if (!/^[A-Za-z0-9]{12,22}$/.test(cleanUTR)) {
        return { error: 'Invalid UTR number. Please enter the 12-digit transaction reference from your UPI app.' }
    }

    // Check if this UTR was already used (prevent reuse)
    const { data: existingPayment } = await supabase
        .from('payments')
        .select('id')
        .eq('utr_number', cleanUTR)
        .single()

    if (existingPayment) {
        return { error: 'This UTR number has already been used. Each transaction can only be applied once.' }
    }

    // Record the payment
    const { error: insertError } = await supabase
        .from('payments')
        .insert({
            user_id: user.id,
            amount,
            utr_number: cleanUTR,
            payment_type: paymentFor,
            reference_id: referenceId || null,
            status: 'completed',
        })

    if (insertError) {
        console.error('Payment insert error:', insertError)
        return { error: 'Failed to record payment. Please try again.' }
    }

    // Activate the feature based on payment type
    try {
        if (paymentFor === 'host_pack') {
            // Add +3 room listing credits
            const { data: profile } = await supabase
                .from('profiles')
                .select('host_room_credits')
                .eq('id', user.id)
                .single()

            await supabase
                .from('profiles')
                .update({
                    host_room_credits: (profile?.host_room_credits || 0) + 3
                })
                .eq('id', user.id)

            revalidatePath('/list-room')

        } else if (paymentFor === 'premium_library') {
            await supabase
                .from('profiles')
                .update({ is_premium_library: true })
                .eq('id', user.id)

            revalidatePath('/libraries')

        } else if (paymentFor === 'premium_shop') {
            await supabase
                .from('profiles')
                .update({ is_premium_shop: true })
                .eq('id', user.id)

            revalidatePath('/shops')
        }
    } catch (err) {
        console.error('Feature activation error:', err)
        return { error: 'Payment recorded but feature activation failed. Please contact support.' }
    }

    return { success: true }
}
