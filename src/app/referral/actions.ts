'use server'

import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { revalidatePath } from 'next/cache'
import { sendAdminWithdrawalAlert } from '@/lib/emails/admin-notifications'
import { computeReferralStats, normalizePhone10, validateUpiId } from '@/lib/referral-constants'

export async function registerReferrer(formData: {
    fullName?: string
    address?: string
    profession?: string
    whatsappNumber?: string
    contactNumber?: string
    bankAccountName?: string
    phonepeNumber?: string
    upiId?: string
    profileImage?: string
}) {
    const supabase = createClient()
    const admin = createAdminClient()
    
    // Get current authenticated user
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Not authenticated' }

    const trimmedUpi = (formData.upiId || '').trim()
    if (!validateUpiId(trimmedUpi)) {
        return { error: 'Please enter a valid UPI ID (for example: name@okhdfcbank).' }
    }

    const cleanWhatsapp = formData.whatsappNumber !== undefined ? normalizePhone10(formData.whatsappNumber) : undefined
    const cleanContact = formData.contactNumber !== undefined ? normalizePhone10(formData.contactNumber) : undefined
    const cleanPhonepe = formData.phonepeNumber !== undefined ? normalizePhone10(formData.phonepeNumber) : undefined

    if (cleanPhonepe && cleanPhonepe.length !== 10) {
        return { error: 'PhonePe number must be a valid 10-digit mobile number.' }
    }

    try {
        // 1. Update profiles details WITHOUT overriding the user's primary role
        const profileUpdates: Record<string, string> = {}
        if (formData.profileImage) {
            profileUpdates.profile_image = formData.profileImage
        }
        if (formData.fullName && formData.fullName.trim()) {
            profileUpdates.full_name = formData.fullName.trim()
        }

        const [existingRefRes] = await Promise.all([
            admin.from('referrer_profiles').select('*').eq('user_id', user.id).maybeSingle(),
            Object.keys(profileUpdates).length > 0
                ? admin.from('profiles').update(profileUpdates).eq('id', user.id)
                : Promise.resolve({ error: null }),
        ])

        const existing = existingRefRes.data || {}

        // 2. Insert or update referrer_profiles without wiping omitted fields
        const { data: savedRow, error: referrerError } = await admin
            .from('referrer_profiles')
            .upsert({
                user_id: user.id,
                address: formData.address !== undefined ? formData.address.trim() : (existing.address || ''),
                profession: formData.profession || existing.profession || 'Student',
                whatsapp_number: cleanWhatsapp !== undefined ? cleanWhatsapp : (existing.whatsapp_number || ''),
                contact_number: cleanContact !== undefined ? cleanContact : (existing.contact_number || ''),
                bank_account_name: formData.bankAccountName !== undefined ? formData.bankAccountName.trim() : (existing.bank_account_name || ''),
                phonepe_number: cleanPhonepe !== undefined ? cleanPhonepe : (existing.phonepe_number || ''),
                upi_id: trimmedUpi,
            }, { onConflict: 'user_id' })
            .select('*')
            .single()

        if (referrerError) throw referrerError

        revalidatePath('/referral')
        revalidatePath('/dashboard')
        revalidatePath('/list-room')
        return { success: true, data: savedRow }
    } catch (err: any) {
        console.error('Error registering referrer:', err)
        return { error: err.message || 'Failed to complete registration.' }
    }
}

export async function updateReferrerPaymentDetails(formData: {
    upiId: string
    phonepeNumber?: string
    bankAccountName?: string
    whatsappNumber?: string
}) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Not authenticated' }

    const trimmedUpi = (formData.upiId || '').trim()
    if (!validateUpiId(trimmedUpi)) {
        return { error: 'Please enter a valid UPI ID (for example: name@okhdfcbank).' }
    }

    const cleanPhonepe = formData.phonepeNumber !== undefined ? normalizePhone10(formData.phonepeNumber) : ''
    if (formData.phonepeNumber && formData.phonepeNumber.trim() && cleanPhonepe.length !== 10) {
        return { error: 'PhonePe number must be a valid 10-digit mobile number.' }
    }

    const cleanWhatsapp = formData.whatsappNumber !== undefined ? normalizePhone10(formData.whatsappNumber) : undefined
    if (cleanWhatsapp !== undefined && cleanWhatsapp.length > 0 && cleanWhatsapp.length !== 10) {
        return { error: 'WhatsApp number must be a valid 10-digit mobile number.' }
    }

    try {
        const admin = createAdminClient()
        const updates: Record<string, string> = {
            upi_id: trimmedUpi,
            phonepe_number: cleanPhonepe,
        }
        if (formData.bankAccountName !== undefined) {
            updates.bank_account_name = formData.bankAccountName.trim()
        }
        if (cleanWhatsapp !== undefined && cleanWhatsapp.length === 10) {
            updates.whatsapp_number = cleanWhatsapp
        }

        const { data: updated, error } = await admin
            .from('referrer_profiles')
            .update(updates)
            .eq('user_id', user.id)
            .select('user_id, upi_id, phonepe_number, bank_account_name, whatsapp_number')
            .single()

        if (error) throw error

        revalidatePath('/referral')
        revalidatePath('/dashboard')
        return { success: true, data: updated }
    } catch (err: any) {
        console.error('Error updating referrer payment details:', err)
        return { error: err.message || 'Failed to update payment details.' }
    }
}

export async function requestWithdrawal(requestedAmount: number) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Not authenticated' }

    try {
        // 1. Fetch profile, referrer details, and wallet ledger in parallel
        const [
            { data: profile },
            { data: referrerProfile },
            { data: txs, error: txFetchError },
        ] = await Promise.all([
            supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle(),
            supabase.from('referrer_profiles').select('upi_id, phonepe_number').eq('user_id', user.id).maybeSingle(),
            supabase.from('wallet_transactions').select('type, status, amount').eq('user_id', user.id),
        ])

        if (txFetchError) throw txFetchError

        if (!referrerProfile || !referrerProfile.upi_id?.trim()) {
            throw new Error('Please add a valid UPI ID in your Payout Account before withdrawing.')
        }

        // 2. Verify withdrawable balance & minimum threshold server-side
        const stats = computeReferralStats([], txs || [])
        if (stats.withdrawable < stats.minWithdraw) {
            return { error: `Minimum withdrawal is ₹${stats.minWithdraw}. Your withdrawable balance is ₹${stats.withdrawable}.` }
        }

        const parsedAmount = Math.floor(Number(requestedAmount))
        const payoutAmount = Number.isFinite(parsedAmount) && parsedAmount > 0
            ? Math.min(parsedAmount, stats.withdrawable)
            : stats.withdrawable

        if (payoutAmount < stats.minWithdraw) {
            return { error: `Withdrawal amount must be at least ₹${stats.minWithdraw}.` }
        }

        // 3. Log transaction row as 'withdrawal' pending
        const { error } = await supabase
            .from('wallet_transactions')
            .insert({
                user_id: user.id,
                amount: payoutAmount,
                type: 'withdrawal',
                status: 'pending'
            })

        if (error) throw error

        // 4. Send admin notification email (fail-safe)
        try {
            await sendAdminWithdrawalAlert({
                referrerName: profile?.full_name || 'Referrer',
                amount: payoutAmount,
                upiId: referrerProfile.upi_id,
                phonepeNumber: referrerProfile.phonepe_number || ''
            })
        } catch (emailErr) {
            console.error('Email alert failed (non-fatal):', emailErr)
        }

        revalidatePath('/referral')
        revalidatePath('/dashboard')
        return { success: true, amount: payoutAmount }
    } catch (err: any) {
        console.error('Error requesting withdrawal:', err)
        return { error: err.message || 'Failed to request withdrawal.' }
    }
}
