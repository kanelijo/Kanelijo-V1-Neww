'use server';

import { createClient } from '@/utils/supabase/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { sendListingPublishedEmail } from '@/utils/sendListingEmail';
import { sendWhatsAppMessage } from '@/utils/sendWhatsApp';
import { resend, FROM_EMAIL, TEAM_EMAIL } from '@/lib/resend';
import { newListingEmailHtml } from '@/lib/emails/new-listing';

export async function submitLibraryListing(formData: {
    title: string;
    description: string;
    monthly_fee: number;
    seating_capacity: number;
    address: string;
    latitude: number;
    longitude: number;
    images: string[];
}) {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        throw new Error('You must be logged in to post a library.');
    }

    const { data: newLibrary, error } = await supabase
        .from('libraries')
        .insert({
            owner_id: user.id,
            title: formData.title,
            description: formData.description,
            monthly_fee: formData.monthly_fee,
            seating_capacity: formData.seating_capacity,
            address: formData.address,
            latitude: formData.latitude,
            longitude: formData.longitude,
            images: formData.images,
        })
        .select()
        .single();

    if (error) {
        console.error('Supabase Insert Error:', error);
        return { error: `Failed to publish listing: ${error.message}` };
    }

    // Fetch Profile for Phone Number and Email
    const { data: profile } = await supabase.from('profiles').select('phone, email, full_name').eq('id', user.id).single();
    const firstName = profile?.full_name?.split(' ')[0] || user.user_metadata?.full_name?.split(' ')[0] || 'Owner';

    // Notify Kanelijo team about the new library listing
    if (process.env.RESEND_API_KEY) {
        resend.emails.send({
            from: FROM_EMAIL,
            to: [TEAM_EMAIL],
            subject: `[New Library] "${formData.title}" just listed on Kanelijo`,
            html: newListingEmailHtml({
                type: 'library',
                title: formData.title,
                ownerName: profile?.full_name || firstName,
                ownerEmail: user.email || '',
                listingId: newLibrary.id,
                location: formData.address,
                price: `₹${formData.monthly_fee}/month`,
            }),
        }).catch(console.error)
    }

    // Force Next.js to purge the edge cache and instantly show the new library
    revalidateTag('libraries');
    revalidatePath('/libraries');
    revalidatePath('/');

    // Return success with library ID (client shows celebration screen)
    return { success: true, libraryId: newLibrary.id };
}

