'use server';

import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { sendListingPublishedEmail } from '@/utils/sendListingEmail';

export async function submitLibraryListing(formData: {
    title: string;
    description: string;
    monthly_fee: number;
    seating_capacity: number;
    address: string;
    latitude: number;
    longitude: number;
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
        })
        .select()
        .single();

    if (error) {
        console.error('Supabase Insert Error:', error);
        return { error: `Failed to publish listing: ${error.message}` };
    }

    if (user.email && newLibrary) {
        const fullName = user.user_metadata?.full_name || 'Owner';
        const firstName = fullName.split(' ')[0];
        const listingUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'https://team.kanelijo.com'}/libraries/${newLibrary.id}`;
        sendListingPublishedEmail(user.email, firstName, 'Library', formData.title, listingUrl).catch(console.error);
    }

    // Force Next.js to purge the edge cache and instantly show the new library 
    revalidatePath('/libraries');

    redirect('/libraries');
}
