'use server'

import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { revalidatePath } from 'next/cache'
import { resend, FROM_EMAIL, TEAM_EMAIL } from '@/lib/resend'
import { newListingEmailHtml } from '@/lib/emails/new-listing'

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
        const propertyTitle = String(formData.get('title') || '').trim()
        const propertyAddress = String(formData.get('address') || '').trim()
        const propertyCity = String(formData.get('city') || '').trim()
        const propertyPrice = parseFloat(String(formData.get('price') || '0'))
        const contactName = String(formData.get('contactName') || '').trim()

        const { data, error } = await adminSupabase.from('properties').insert({
            user_id: user.id,
            property_type: propertyType,
            listing_type: formData.get('listingType') as string,
            title: propertyTitle,
            description: formData.get('description') as string,
            price: propertyPrice,
            address: propertyAddress,
            city: propertyCity,
            latitude: parseFloat(formData.get('latitude') as string) || null,
            longitude: parseFloat(formData.get('longitude') as string) || null,
            images: imageUrls,
            metadata: metadata,
            contact_name: contactName,
            contact_phone: formData.get('contactPhone') as string,
            contact_whatsapp: formData.get('contactWhatsapp') as string,
            status: 'pending'
        }).select().single()

        if (error) throw error

        // Notify Kanelijo team (and submitter) via email for admin review
        const recipients = [TEAM_EMAIL, user.email].filter((e): e is string => Boolean(e && e.trim()))
        if (process.env.RESEND_API_KEY && recipients.length > 0) {
            const uniqueRecipients = Array.from(new Set(recipients))
            await resend.emails.send({
                from: FROM_EMAIL,
                to: uniqueRecipients,
                subject: `[Approval Required] New Property "${propertyTitle}" submitted on Kanelijo`,
                html: newListingEmailHtml({
                    type: 'property',
                    title: propertyTitle,
                    ownerName: contactName || user.user_metadata?.full_name || 'User',
                    ownerEmail: user.email || 'Unknown',
                    listingId: data.id,
                    location: [propertyAddress, propertyCity].filter(Boolean).join(', '),
                    price: Number.isFinite(propertyPrice) ? propertyPrice.toLocaleString('en-IN') : undefined,
                    adminReview: true,
                }),
            }).catch((emailErr) => console.error('Property approval email error:', emailErr))
        }

        revalidatePath('/properties')
        revalidatePath('/admin')
        revalidatePath('/dashboard')
        return { success: true, propertyId: data.id }
    } catch (error: any) {
        console.error('Error listing property:', error)
        return { success: false, error: error.message }
    }
}
