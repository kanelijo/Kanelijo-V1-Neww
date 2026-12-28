'use server'

import { createClient } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'
import { revalidatePath, revalidateTag } from 'next/cache'
import { resend, FROM_EMAIL, TEAM_EMAIL } from '@/lib/resend'
import { newListingEmailHtml } from '@/lib/emails/new-listing'

function getAdminSupabase() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !key) {
        throw new Error('Supabase server credentials are not configured.')
    }
    return createClient(url, key)
}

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
    const supabase = getAdminSupabase()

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
        .select('id')
        .single()

    if (error) {
        console.error('Supabase Quick-list Library Insert Error:', error)
        return { error: `Failed to publish listing: ${error.message}` }
    }

    // 3. Alert Kanelijo team via email for review
    if (process.env.RESEND_API_KEY) {
        resend.emails.send({
            from: FROM_EMAIL,
            to: [TEAM_EMAIL],
            subject: `[Approval Required] Guest Library "${formData.title}" submitted on Kanelijo`,
            html: newListingEmailHtml({
                type: 'library',
                title: formData.title,
                ownerName: 'Guest Owner (Quick List)',
                ownerEmail: 'No account (Quick List)',
                listingId: data.id,
                location: formData.address,
                price: `₹${formData.monthly_fee}/month`,
                adminReview: true,
            }),
        }).catch(console.error)
    }

    revalidateTag('libraries')
    revalidatePath('/libraries')
    revalidatePath('/admin')
    redirect(`/libraries/${data.id}`)
}
