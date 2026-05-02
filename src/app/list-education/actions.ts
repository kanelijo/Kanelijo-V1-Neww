'use server'

import { createClient } from '@/utils/supabase/server'

export async function submitEducationListing(formData: FormData) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        throw new Error('You must be logged in to list a service.')
    }

    // Extract basic details
    const category = formData.get('category') as string
    const name = formData.get('name') as string
    const description = formData.get('description') as string
    const contact_number = formData.get('contact_number') as string
    const whatsapp_number = formData.get('whatsapp_number') as string
    const address = formData.get('address') as string
    const latitude = parseFloat(formData.get('latitude') as string)
    const longitude = parseFloat(formData.get('longitude') as string)
    const timings = formData.get('timings') as string
    const instagram_handle = formData.get('instagram_handle') as string
    const youtube_handle = formData.get('youtube_handle') as string
    const has_cctv = formData.get('has_cctv') === 'true'
    
    const services_tags = JSON.parse(formData.get('services_tags') as string || '[]')
    const images = JSON.parse(formData.get('images') as string || '[]')
    const specific_details = JSON.parse(formData.get('specific_details') as string || '{}')

    // Basic validation
    if (!category || !name || !contact_number || !address || !latitude || !longitude) {
        throw new Error('Missing required fields.')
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
        throw new Error('Failed to save listing. Please try again.')
    }

    return { success: true, id: data.id, category: data.category }
}
