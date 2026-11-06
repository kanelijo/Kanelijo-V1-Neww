'use server'

import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { revalidatePath } from 'next/cache'

export async function submitPropertyListing(formData: FormData, imageUrls: string[]) {
    const supabase = createClient()
    const adminSupabase = createAdminClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { success: false, error: 'Unauthorized' }
    }

    // Determine metadata based on property type
    const propertyType = formData.get('propertyType') as string;
    let metadata: any = {};

    if (propertyType === 'home') {
        metadata = {
            bhk_type: formData.get('bhkType'),
            total_area: formData.get('homeArea'),
            area_unit: formData.get('homeAreaUnit') || 'Sq Ft',
            furnishing: formData.get('homeFurnishing'),
            floor_number: formData.get('floorNumber'),
            total_floors: formData.get('totalFloors'),
            parking: formData.get('parking') === 'yes',
            age: formData.get('propertyAge'),
            ready_to_move: formData.get('readyToMove') === 'yes',
            amenities: formData.getAll('homeAmenities') // Checkbox array
        };
    } else if (propertyType === 'plot') {
        metadata = {
            area: formData.get('plotArea'),
            area_unit: formData.get('plotAreaUnit') || 'Gaj',
            length: formData.get('plotLength'),
            width: formData.get('plotWidth'),
            facing: formData.get('plotFacing'),
            boundary_wall: formData.get('plotBoundary') === 'yes',
            corner_plot: formData.get('plotCorner') === 'yes',
            authority_approved: formData.get('plotApproved') === 'yes'
        };
    } else if (propertyType === 'hall') {
        metadata = {
            carpet_area: formData.get('hallArea'),
            area_unit: formData.get('hallAreaUnit') || 'Sq Ft',
            washrooms: formData.get('hallWashrooms'),
            furnishing: formData.get('hallFurnishing'),
            power_backup: formData.get('hallPower') === 'yes',
            ideal_for: formData.get('hallIdealFor'),
            lock_in_period: formData.get('hallLockIn')
        };
    }

    try {
        const { data, error } = await adminSupabase.from('properties').insert({
            user_id: user.id,
            property_type: propertyType,
            listing_type: formData.get('listingType') as string,
            title: formData.get('title') as string,
            description: formData.get('description') as string,
            price: parseFloat(formData.get('price') as string),
            address: formData.get('address') as string,
            city: formData.get('city') as string,
            latitude: parseFloat(formData.get('latitude') as string) || null,
            longitude: parseFloat(formData.get('longitude') as string) || null,
            images: imageUrls,
            metadata: metadata,
            contact_name: formData.get('contactName') as string,
            contact_phone: formData.get('contactPhone') as string,
            contact_whatsapp: formData.get('contactWhatsapp') as string,
            status: 'active'
        }).select()

        if (error) throw error

        // Fire instant alert to all subscribed users
        fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL ? 'https://kanelijo.com' : 'http://localhost:3000'}/api/email/instant-alert`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                listingId: data?.[0]?.id || 'recent',
                listingTitle: formData.get('title') as string,
                listingType: 'property',
                location: formData.get('address') as string,
                ownerId: user.id,
            }),
        }).catch(console.error)

        revalidatePath('/properties')
        return { success: true }
    } catch (error: any) {
        console.error('Error listing property:', error)
        return { success: false, error: error.message }
    }
}
