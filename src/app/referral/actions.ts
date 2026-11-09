'use server'

import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { revalidatePath } from 'next/cache'
import { sendAdminWithdrawalAlert } from '@/lib/emails/admin-notifications'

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

    try {
        // 1. Update profiles details WITHOUT overriding the user's primary role ('student' or 'owner')
        const profileUpdates: any = {}
        if (formData.profileImage) {
            profileUpdates.profile_image = formData.profileImage
        }
        if (formData.fullName && formData.fullName.trim()) {
            profileUpdates.full_name = formData.fullName.trim()
        }

        if (Object.keys(profileUpdates).length > 0) {
            const { error: profileError } = await admin
                .from('profiles')
                .update(profileUpdates)
                .eq('id', user.id)

            if (profileError) throw profileError
        }

        // 2. Insert or Update the detailed referrer data in referrer_profiles
        const { error: referrerError } = await admin
            .from('referrer_profiles')
            .upsert({
                user_id: user.id,
                address: formData.address || '',
                profession: formData.profession || 'Student',
                whatsapp_number: formData.whatsappNumber || '',
                contact_number: formData.contactNumber || '',
                bank_account_name: formData.bankAccountName || '',
                phonepe_number: formData.phonepeNumber || '',
                upi_id: formData.upiId || ''
            }, { onConflict: 'user_id' })

        if (referrerError) throw referrerError

        revalidatePath('/referral')
        revalidatePath('/dashboard')
        revalidatePath('/list-room')
        return { success: true }
    } catch (err: any) {
        console.error('Error registering referrer:', err)
        return { error: err.message || 'Failed to complete registration.' }
    }
}

export async function requestWithdrawal(amount: number) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Not authenticated' }

    try {
        // 1. Fetch user's profile and referrer profile details for email alerts
        const { data: profile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', user.id)
            .single()

        const { data: referrerProfile } = await supabase
            .from('referrer_profiles')
            .select('upi_id, phonepe_number')
            .eq('user_id', user.id)
            .single()

        if (!referrerProfile) {
            throw new Error('Referrer profile not found. Complete your payout details first.')
        }

        // 2. Log transaction row as 'withdrawal' pending
        const { error } = await supabase
            .from('wallet_transactions')
            .insert({
                user_id: user.id,
                amount: amount,
                type: 'withdrawal',
                status: 'pending'
            })

        if (error) throw error

        // 3. Send admin notification email (fail-safe)
        try {
            await sendAdminWithdrawalAlert({
                referrerName: profile?.full_name || 'Referrer',
                amount: amount,
                upiId: referrerProfile.upi_id,
                phonepeNumber: referrerProfile.phonepe_number || ''
            })
        } catch (emailErr) {
            console.error('Email alert failed (non-fatal):', emailErr)
        }

        revalidatePath('/referral')
        revalidatePath('/dashboard')
        return { success: true }
    } catch (err: any) {
        console.error('Error requesting withdrawal:', err)
        return { error: err.message || 'Failed to request withdrawal.' }
    }
}
