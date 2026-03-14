'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { getURL } from '@/utils/get-url'

export async function signUpAction(formData: FormData) {
    const baseUrl = getURL()
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const role = formData.get('role') as string
    const phone = formData.get('phone') as string
    const full_name = formData.get('full_name') as string

    const supabase = createClient()

    // Pass role, phone and full_name to Supabase user metadata so the database trigger
    // can automatically populate the 'profiles' row created upon auth.users INSERT.
    const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            emailRedirectTo: `${baseUrl}auth/callback?next=/dashboard`,
            data: {
                role: role,
                phone: phone,
                full_name: full_name,
            }
        },
    })

    if (error) {
        console.error('Signup error:', error.message)
        return redirect(`/signup?message=${encodeURIComponent(error.message)}`)
    }

    // Redirect to the OTP verification screen instead of the login page
    return redirect(`/verify-otp?email=${encodeURIComponent(email)}`)
}
