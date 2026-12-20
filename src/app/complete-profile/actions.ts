'use server'

import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { revalidatePath } from 'next/cache'

export async function saveMobileNumberAction(phone: string) {
    const cleanedPhone = phone.replace(/\D/g, '').slice(0, 10)
    if (cleanedPhone.length !== 10) {
        return { error: 'Please enter a valid 10-digit mobile number.' }
    }

    const supabase = createClient()
    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
        return { error: 'Session expired. Please log in again.' }
    }

    // Try admin client first to guarantee write regardless of client RLS policies
    let client: any
    try {
        client = createAdminClient()
    } catch {
        client = supabase
    }

    // 1. Fetch existing profile — keep only internal 'admin' role; everyone else is unified 'user'
    const { data: existingProfile } = await client
        .from('profiles')
        .select('id, role, phone, full_name')
        .eq('id', user.id)
        .maybeSingle()

    const role = existingProfile?.role === 'admin' ? 'admin' : 'user'
    const fullName = existingProfile?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'

    // 2. Upsert profile with mobile number
    // NOTE: 'updated_at' is not in the profiles schema, so we do not include it.
    const { error: upsertError } = await client
        .from('profiles')
        .upsert({
            id: user.id,
            email: user.email,
            full_name: fullName,
            phone: cleanedPhone,
            role: role
        }, { onConflict: 'id' })

    if (upsertError) {
        console.error('[saveMobileNumberAction] Profile upsert error:', upsertError)
        return { error: upsertError.message || 'Could not save mobile number. Please try again.' }
    }

    // 3. Update auth user metadata so session checks reflect phone immediately
    await supabase.auth.updateUser({
        data: {
            phone: cleanedPhone,
            role: role
        }
    }).catch(err => console.warn('updateUser metadata warning:', err))

    revalidatePath('/', 'layout')
    return { success: true }
}
