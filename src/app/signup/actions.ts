'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'

export async function signUpAction(formData: FormData) {
    // Derive the base URL from the incoming request headers.
    // Works for localhost in dev and your real domain in production — no env vars needed!
    const headersList = headers()
    const host = headersList.get('host') || 'localhost:3000'
    const protocol = host.startsWith('localhost') ? 'http' : 'https'
    const baseUrl = `${protocol}://${host}/`

    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const role = (formData.get('role') as string) || 'student'
    const phone = formData.get('phone') as string
    const full_name = formData.get('full_name') as string
    const claim_code = formData.get('claim_code') as string
    const next = (formData.get('next') as string) || '/dashboard'

    const supabase = createClient()

    // Pass role, phone and full_name to Supabase user metadata so the database trigger
    // can automatically populate the 'profiles' row created upon auth.users INSERT.
    const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            emailRedirectTo: `${baseUrl}auth/callback?next=${encodeURIComponent(next)}`,
            data: {
                role: role,
                phone: phone,
                full_name: full_name,
            }
        },
    })

    if (error) {
        console.error('Signup error:', error.message)
        return redirect(`/signup?message=${encodeURIComponent(error.message)}&next=${encodeURIComponent(next)}`)
    }

    // NOTE: Welcome email is NOT sent here — it is sent AFTER OTP verification
    // in verify-otp/page.tsx → triggerWelcomeEmailAction(), ensuring the user
    // only receives the welcome email once they have actually verified their account.

    // Redirect to the OTP verification screen, passing forward 'next'
    let redirectUrl = `/verify-otp?email=${encodeURIComponent(email)}&next=${encodeURIComponent(next)}`
    if (claim_code && claim_code.trim() !== '') {
        redirectUrl += `&claim_code=${encodeURIComponent(claim_code.trim().toUpperCase())}`
    }
    return redirect(redirectUrl)
}
