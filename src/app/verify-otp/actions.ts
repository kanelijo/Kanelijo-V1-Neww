'use server'

import { sendWelcomeEmail } from '@/utils/sendEmail'
import { createClient } from '@/utils/supabase/server'

export async function triggerWelcomeEmailAction(email: string) {
    try {
        const supabase = createClient()
        
        // Ensure the user actually exists before sending
        const { data: { user } } = await supabase.auth.getUser()

        // Double check they have an account
        if (user && user.email === email) {
            const fullName = user.user_metadata?.full_name || 'Student'
            const firstName = fullName.split(' ')[0]
            
            console.log(`Sending welcome email to ${firstName} at ${email}`)
            await sendWelcomeEmail(email, firstName)
        } else {
            console.warn(`Attempted to send welcome email to ${email} but server auth state did not match.`)
        }
    } catch (e) {
        console.error("Failed to trigger welcome email:", e)
    }
}
