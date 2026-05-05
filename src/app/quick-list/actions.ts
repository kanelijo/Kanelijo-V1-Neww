'use server'

import { createClient } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

// Use Service Role to bypass RLS for guest listings
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function submitGuestRoomListing(formData: {
    title: string
    description: string
    roomType: string
    tenantType: string
    rentMonthly: number
    securityDeposit: number
    address: string
    landmark: string
    nearbyLandmark?: string
    latitude: number | null
    longitude: number | null
    amenities: string[]
    images: string[]
    nearbyPlaces: { name: string, category: string, distance: string }[]
    ownerName?: string
    ownerPhone?: string
}) {
    // 1. Fetch Fallback Admin Profile (First user created)
    const { data: fallbackProfile } = await supabase
        .from('profiles')
        .select('id')
        .order('created_at', { ascending: true })
        .limit(1)
        .single()

    if (!fallbackProfile) {
        return { error: 'Critical Error: Admin profile not found. Please contact support.' }
    }

    // 2. Insert into Supabase 'rooms' table assigned to Admin
    const { data, error } = await supabase
        .from('rooms')
        .insert([
            {
                owner_id: fallbackProfile.id,
                title: formData.title,
                description: formData.ownerName 
                    ? `[🚨 GUEST LISTING - OWNER CONTACT]\nName: ${formData.ownerName}\nPhone: ${formData.ownerPhone}\n\n${formData.description || ''}`
                    : `${formData.description || ''}`,
                room_type: formData.roomType,
                tenant_type: formData.tenantType,
                rent_monthly: formData.rentMonthly,
                security_deposit: formData.securityDeposit,
                address: formData.nearbyLandmark 
                    ? `${formData.address} (${formData.nearbyLandmark})`
                    : formData.address,
                landmark: formData.landmark,
                latitude: formData.latitude,
                longitude: formData.longitude,
                amenities: formData.amenities,
                images: formData.images,
                nearby_places: formData.nearbyPlaces,
            }
        ])
        .select()
        .single()

    if (error) {
        console.error('Supabase Quick-list Insert Error:', error)
        return { error: `Failed to publish listing: ${error.message}` }
    }

    // Force Next.js to purge the edge cache
    revalidatePath('/rooms')

    // 3. Redirect to the newly created room
    redirect(`/rooms/${data.id}?success=unclaimed`)
}
