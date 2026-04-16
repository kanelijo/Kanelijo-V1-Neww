'use server'

import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function submitPremiumVerification(
    paymentFor: 'host_pack' | 'premium_library' | 'premium_shop', 
    secretCode?: string, 
    screenshotUrl?: string
) {
    const supabase = createClient()
    const adminClient = createAdminClient()
    
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error("Unauthorized")

    // The secret magic code flow
    if (secretCode === 'KL43') {
        let updatePayload = {}
        
        if (paymentFor === 'premium_library') updatePayload = { is_premium_library: true }
        if (paymentFor === 'premium_shop') updatePayload = { is_premium_shop: true }
        if (paymentFor === 'host_pack') updatePayload = { is_premium_host: true } // If host_pack exists

        // Instantly upgrade using Admin Key to bypass RLS potentially if needed (or just normal supabase)
        const { error } = await adminClient
            .from('profiles')
            .update(updatePayload)
            .eq('id', user.id)

        if (error) throw new Error(error.message)

        // Send email to Founder
        try {
            await resend.emails.send({
                from: 'Kanelijo System <noreply@kanelijo.com>',
                to: 'kanelijo@gmail.com', // Change to founder email or use process.env
                subject: `🚀 Secret Code KL43 Used!`,
                html: `
                    <h2>Sponsorship Verified via Secret Code</h2>
                    <p>User ID: ${user.id}</p>
                    <p>Type: ${paymentFor}</p>
                    <p>This user's profile was automatically upgraded to premium status.</p>
                `
            })
        } catch (e) { console.error('Resend failed', e); }

        return { success: true, verified: true }
    }

    // The screenshot upload flow
    if (screenshotUrl) {
        
        // Ensure the table 'sponsorship_requests' exists, or just send an email to manual verify
        try {
            await resend.emails.send({
                from: 'Kanelijo System <noreply@kanelijo.com>',
                to: 'kanelijo@gmail.com',
                subject: `💰 New Premium Payment Screenshot`,
                html: `
                    <h2>Sponsorship Verification Request</h2>
                    <p>User ID: ${user.id}</p>
                    <p>Type: ${paymentFor}</p>
                    <p>They uploaded this screenshot. Verify the payment in your bank and manually toggle their Premium status in the Admin panel.</p>
                    <br/>
                    <img src="${screenshotUrl}" style="max-width: 500px;" alt="Screenshot" />
                    <p><a href="${screenshotUrl}">${screenshotUrl}</a></p>
                `
            })
        } catch (e) { throw new Error('Failed to send verification email'); }

        return { success: true, verified: false }
    }

    throw new Error('Invalid verification attempt')
}
