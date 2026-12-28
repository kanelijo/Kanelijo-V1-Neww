'use server'

import { createClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'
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
    const supabase = getAdminSupabase()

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

    // 2. Insert into Supabase 'rooms' table as 'Pending' so admin reviews every guest submission
    const { data, error } = await supabase
        .from('rooms')
        .insert([
            {
                owner_id: fallbackProfile.id,
                owner_name: formData.ownerName?.trim() || null,
                owner_phone: formData.ownerPhone?.trim() || null,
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
                status: 'Pending',
            }
        ])
        .select('id')
        .single()

    if (error) {
        console.error('Supabase Quick-list Insert Error:', error)
        return { error: `Failed to submit listing: ${error.message}` }
    }

    // 3. Notify Kanelijo team via email for admin review
    if (process.env.RESEND_API_KEY) {
        resend.emails.send({
            from: FROM_EMAIL,
            to: [TEAM_EMAIL],
            subject: `[Approval Required] Guest Quick-List Room "${formData.title}" submitted on Kanelijo`,
            html: newListingEmailHtml({
                type: 'room',
                title: formData.title,
                ownerName: formData.ownerName || 'Guest Owner',
                ownerEmail: formData.ownerPhone ? `Phone: ${formData.ownerPhone}` : 'No account (Quick List)',
                listingId: data.id,
                location: formData.landmark || formData.address,
                price: `${formData.rentMonthly}/month`,
                adminReview: true,
            }),
        }).catch(console.error)
    }

    revalidatePath('/admin')

    // Return success so ListRoomForm renders the "Submitted for Review" CelebrationScreen
    return { success: true, roomId: data.id, status: 'Pending' }
}
