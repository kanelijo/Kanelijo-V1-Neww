'use server';

import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import { revalidatePath, revalidateTag } from 'next/cache';
import { sendListingPublishedEmail } from '@/utils/sendListingEmail';
import { sendWhatsAppMessage } from '@/utils/sendWhatsApp';
import { resend, FROM_EMAIL, TEAM_EMAIL } from '@/lib/resend';
import { newListingEmailHtml } from '@/lib/emails/new-listing';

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

    // Fetch Profile for Phone Number and Email
    const { data: profile } = await supabase.from('profiles').select('phone, email, full_name').eq('id', user.id).single();
    const firstName = profile?.full_name?.split(' ')[0] || user.user_metadata?.full_name?.split(' ')[0] || 'Owner';

    // Notify Kanelijo team about the new shop listing
    if (process.env.RESEND_API_KEY) {
        resend.emails.send({
            from: FROM_EMAIL,
            to: [TEAM_EMAIL],
            subject: `[New Shop] "${formData.title}" just listed on Kanelijo`,
            html: newListingEmailHtml({
                type: 'shop',
                title: formData.title,
                ownerName: profile?.full_name || firstName,
                ownerEmail: user.email || '',
                listingId: newShop.id,
                location: formData.address,
                price: formData.price_range,
            }),
        }).catch(console.error)
    }

    // Force Next.js to purge the edge cache and instantly show the new shop
    revalidateTag('shops');
    revalidatePath('/shops');
    revalidatePath('/');

    redirect('/shops');
}
