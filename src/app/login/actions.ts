'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export async function signInAction(formData: FormData) {
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const targetNext = (formData.get('next') as string) || '/dashboard'
    const supabase = createClient()

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })

    if (error) {
        console.error('Login error:', error.message)
        return redirect(`/login?message=${encodeURIComponent(error.message)}&next=${encodeURIComponent(targetNext)}`)
    }

    return redirect(targetNext)
}
