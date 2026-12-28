'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath, revalidateTag } from 'next/cache'
import { resend, FROM_EMAIL, TEAM_EMAIL } from '@/lib/resend'
import { newListingEmailHtml } from '@/lib/emails/new-listing'

export async function submitEducationListing(formData: FormData) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        throw new Error('You must be logged in to list a service.')
    }

    // Extract basic details
    const category = String(formData.get('category') || '').trim()
    const name = String(formData.get('name') || '').trim()
    const description = String(formData.get('description') || '').trim()
    const contact_number = String(formData.get('contact_number') || '').trim()
    const whatsapp_number = String(formData.get('whatsapp_number') || '').trim()
    const address = String(formData.get('address') || '').trim()
    const latitude = parseFloat(String(formData.get('latitude') || ''))
    const longitude = parseFloat(String(formData.get('longitude') || ''))
    const timings = String(formData.get('timings') || '').trim()
    const instagram_handle = String(formData.get('instagram_handle') || '').trim()
    const youtube_handle = String(formData.get('youtube_handle') || '').trim()
    const has_cctv = formData.get('has_cctv') === 'true'

    const services_tags = JSON.parse(String(formData.get('services_tags') || '[]'))
    const images = JSON.parse(String(formData.get('images') || '[]'))
    const specific_details = JSON.parse(String(formData.get('specific_details') || '{}'))

    // Explicit validation including finite lat/lng
    if (!category || !name || !contact_number || !address) {
        throw new Error('Please fill in category, name, contact number, and address.')
    }
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        throw new Error('Please pin the exact location on the map before submitting.')
    }

    // Insert into database
    const { data, error } = await supabase
        .from('education_services')
        .insert([{
            owner_id: user.id,
            category,
            name,
            description,
            contact_number,
            whatsapp_number,
            address,
            latitude,
            longitude,
            timings,
            services_tags,
            instagram_handle,
            youtube_handle,
            has_cctv,
            images,
            specific_details,
            status: 'pending' // Admin approval required
        }])
        .select()
        .single()

    if (error) {
        console.error('Error inserting education service:', error)
        throw new Error(error.message || 'Failed to save listing. Please try again.')
    }

    // Notify admin team for review
    if (process.env.RESEND_API_KEY) {
        resend.emails.send({
            from: FROM_EMAIL,
            to: [TEAM_EMAIL],
            subject: `[Approval Required] New Education Service "${name}" submitted on Kanelijo`,
            html: newListingEmailHtml({
                type: 'library',
                title: `${name} (${category})`,
                ownerName: user.user_metadata?.full_name || 'User',
                ownerEmail: user.email || '',
                listingId: data.id,
                location: address,
                adminReview: true,
            }),
        }).catch(console.error)
    }

    revalidateTag('education')
    revalidatePath('/education')
    revalidatePath('/admin')

    return { success: true, id: data.id, category: data.category }
}
