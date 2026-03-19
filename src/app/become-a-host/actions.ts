'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function upgradeToHost(data: {
    phoneNumber: string;
    documentType: string;
    documentUrl: string;
}) {
    const supabase = await createClient()

    // 1. Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
        return { error: 'You must be logged in to become a host.' }
    }

    try {
        // 2. Update the profile with document info and instantly set role to 'owner'
        const { error: updateError } = await supabase
            .from('profiles')
            .update({
                role: 'owner',
                phone: data.phoneNumber,
                document_type: data.documentType,
                document_url: data.documentUrl,
                updated_at: new Date().toISOString()
            })
            .eq('id', user.id)

        if (updateError) {
            console.error('Failed to upgrade user role:', updateError)
            return { error: 'Failed to save your host profile. Please try again.' }
        }

        // 3. Revalidate the entire app so the Navbar updates to 'List Room' instantly
        revalidatePath('/', 'layout')
        
        return { success: true }
    } catch (err: any) {
        return { error: err.message || 'An unexpected error occurred.' }
    }
}
