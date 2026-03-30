'use server';

import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { sendListingPublishedEmail } from '@/utils/sendListingEmail';

export async function submitShopListing(formData: {
    title: string;
    description: string;
    shop_type: string;
    price_range: string;
    address: string;
    latitude: number;
    longitude: number;
}) {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        throw new Error('You must be logged in to post a shop.');
    }

    const { data: newShop, error } = await supabase
        .from('shops')
        .insert({
            owner_id: user.id,
            title: formData.title,
            description: formData.description,
            shop_type: formData.shop_type,
            price_range: formData.price_range,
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

    if (user.email && newShop) {
        const fullName = user.user_metadata?.full_name || 'Owner';
        const firstName = fullName.split(' ')[0];
        const listingUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'https://team.kanelijo.com'}/shops/${newShop.id}`;
        sendListingPublishedEmail(user.email, firstName, 'Shop', formData.title, listingUrl).catch(console.error);
    }

    // Force Next.js to purge the edge cache and instantly show the new shop
    revalidatePath('/shops');

    redirect('/shops');
}
