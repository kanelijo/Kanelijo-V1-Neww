import { Resend } from 'resend';
import ListingPublishedEmail from '@/emails/ListingPublishedEmail';

// Provide a dummy key to prevent static builder crashes in CI/CD without env variables.
const resend = new Resend(process.env.RESEND_API_KEY || 're_123456789');
const SENDER_EMAIL = process.env.RESEND_FROM_EMAIL || 'hello@team.kanelijo.com';

export async function sendListingPublishedEmail(
    toEmail: string, 
    userFirstname: string,
    listingType: string,
    listingTitle: string,
    listingUrl: string
) {
    if (!process.env.RESEND_API_KEY) {
        console.warn("RESEND_API_KEY is missing. Mocking listing email to:", toEmail);
        return { data: null, error: null };
    }

    try {
        console.log(`\n\n🟢 [RESEND STARTED] Attempting to send Listing Email to: ${toEmail}`);
        console.log(`🔑 Using API Key starting with: ${process.env.RESEND_API_KEY.substring(0, 5)}...`);
        console.log(`📧 Sending From: ${SENDER_EMAIL}\n`);

        const { data, error } = await resend.emails.send({
            from: `Kanelijo <${SENDER_EMAIL}>`,
            to: [toEmail],
            subject: `Your ${listingType} is live on Kanelijo! 🚀`,
            react: ListingPublishedEmail({ userFirstname, listingType, listingTitle, listingUrl }),
        });

        if (error) {
            console.error('🚨 [RESEND FAILED] Error:', error);
            return { data: null, error };
        }

        console.log(`✅ [RESEND SUCCESS] Listing Email delivered to ${toEmail}. ID:`, data?.id);

        return { data, error: null };
    } catch (error) {
        console.error('Unexpected Resend Error:', error);
        return { data: null, error };
    }
}
