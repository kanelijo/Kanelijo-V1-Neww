'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export async function submitRoomListing(formData: FormData) {
    const supabase = createClient()

    // 1. Get the current logged in user
    const {
        data: { user },
        error: authError
    } = await supabase.auth.getUser()

    if (authError || !user) {
        throw new Error('You must be logged in to post a property.')
    }

    // 2. Extract Data from FormData
    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const roomType = formData.get('roomType') as string
    const tenantType = formData.get('tenantType') as string
    const rentMonthly = parseInt(formData.get('rentMonthly') as string, 10)
    const securityDeposit = parseInt(formData.get('securityDeposit') as string, 10) || 0
    const address = formData.get('address') as string
    const landmark = formData.get('landmark') as string

    // Parse Coordinates
    const latitudeRaw = formData.get('latitude')
    const longitudeRaw = formData.get('longitude')
    const latitude = latitudeRaw ? parseFloat(latitudeRaw as string) : null
    const longitude = longitudeRaw ? parseFloat(longitudeRaw as string) : null

    // Amenities (Handle multiple checkboxes)
    const amenities = formData.getAll('amenities') as string[]

    // 3. Insert into Supabase 'rooms' table
    const { data, error } = await supabase
        .from('rooms')
        .insert([
            {
                owner_id: user.id,
                title,
                description,
                room_type: roomType,
                tenant_type: tenantType,
                rent_monthly: rentMonthly,
                security_deposit: securityDeposit,
                address,
                landmark,
                latitude,
                longitude,
                amenities,
                // We'll leave images empty for now, that requires a separate storage upload flow in Phase 3
                images: []
            }
        ])
        .select()
        .single()

    if (error) {
        console.error('Supabase Insert Error:', error)
        throw new Error(`DB Error: ${error.message} \nDetails: ${error.details} \nHint: ${error.hint}`)
    }

    // 4. Redirect to the newly created room or back to dashboard
    redirect('/dashboard?message=Property listed successfully!')
}
