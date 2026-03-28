import { Resend } from 'resend';
import WelcomeEmail from '@/emails/WelcomeEmail';

// Assert the API key exists, otherwise provide a dummy key so Vercel's static builder doesn't crash on instantiation
const resend = new Resend(process.env.RESEND_API_KEY || 're_123456789');
const SENDER_EMAIL = process.env.RESEND_FROM_EMAIL || 'hello@team.kanelijo.com';

export async function sendWelcomeEmail(toEmail: string, userFirstname: string) {
    if (!process.env.RESEND_API_KEY) {
        console.warn("RESEND_API_KEY is missing. Mocking email send to:", toEmail);
        return { data: null, error: null };
    }

    try {
        console.log(`\n\n🟢 [RESEND STARTED] Attempting to send Welcome Email to: ${toEmail}`);
        console.log(`🔑 Using API Key starting with: ${process.env.RESEND_API_KEY.substring(0, 5)}...`);
        console.log(`📧 Sending From: ${SENDER_EMAIL}\n`);

        const { data, error } = await resend.emails.send({
            from: `Kanelijo <${SENDER_EMAIL}>`,
            to: [toEmail],
            subject: 'Welcome to Kanelijo! 🎉',
            react: WelcomeEmail({ userFirstname }),
        });

        if (error) {
            console.error('🚨 [RESEND FAILED] Error:', error);
            return { data: null, error };
        }

        console.log(`✅ [RESEND SUCCESS] Welcome Email delivered to ${toEmail}. ID:`, data?.id);

        return { data, error: null };
    } catch (error) {
        console.error('Unexpected Resend Error:', error);
        return { data: null, error };
    }
}
