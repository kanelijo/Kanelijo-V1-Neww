'use server';

import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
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

    const targetEmail = user.email || profile?.email;

    if (targetEmail && newLibrary) {
        const listingUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'https://kanelijo.com'}/libraries/${newLibrary.id}`;
        await sendListingPublishedEmail(targetEmail, firstName, 'Library', formData.title, listingUrl).catch(console.error);
    }

    // Fire WhatsApp asynchronously (Awaiting for Vercel TCP lock)
    if (profile?.phone) {
        await sendWhatsAppMessage(profile.phone, 'listing_published_success', [
            firstName,
            formData.title
        ]).catch(console.error)
    }

    // Notify Kanelijo team about the new library listing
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

    // Force Next.js to purge the edge cache and instantly show the new library
    revalidatePath('/libraries');

    redirect('/libraries');
}
