'use server'

import { createClient } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

// Use Service Role to bypass RLS for guest listings
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function submitGuestLibraryListing(formData: {
    title: string
    description: string
    monthly_fee: number
    seating_capacity: number
    address: string
    latitude: number
    longitude: number
    images: string[]
}) {
    // 1. Fetch Fallback Admin Profile (First user created)
    const { data: fallbackProfile } = await supabase
        .from('profiles')
        .select('id')
        .order('created_at', { ascending: true })
        .limit(1)
        .single()

    if (!fallbackProfile) {
        throw new Error('Critical Error: Admin profile not found. Cannot assign library.')
    }

    // 2. Insert into Supabase 'libraries' table assigned to Admin
    const { data, error } = await supabase
        .from('libraries')
        .insert([
            {
                owner_id: fallbackProfile.id,
                title: formData.title,
                description: formData.description,
                monthly_fee: formData.monthly_fee,
                seating_capacity: formData.seating_capacity,
                address: formData.address,
                latitude: formData.latitude,
                longitude: formData.longitude,
                images: formData.images,
            }
        ])
        .select()
        .single()

    if (error) {
        console.error('Supabase Quick-list Library Insert Error:', error)
        return { error: `Failed to publish listing: ${error.message}` }
    }

    // Force Next.js to purge the edge cache
    revalidatePath('/libraries')

    // 3. Redirect to the newly created library
    redirect(`/libraries/${data.id}?success=unclaimed`)
}
