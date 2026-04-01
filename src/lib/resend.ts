import { Resend } from 'resend'

if (!process.env.RESEND_API_KEY) {
    console.warn('⚠️  RESEND_API_KEY is not set. Emails will not be sent.')
}

export const resend = new Resend(process.env.RESEND_API_KEY)

// Sender address — reads from env so you can swap without code changes
// Set RESEND_FROM_EMAIL=hello@kanelijo.com after verifying your domain on resend.com
export const FROM_EMAIL = process.env.RESEND_FROM_EMAIL
    ? `Kanelijo <${process.env.RESEND_FROM_EMAIL}>`
    : 'Kanelijo <onboarding@resend.dev>'

// Your team inbox — set RESEND_TEAM_EMAIL in .env.local
export const TEAM_EMAIL = process.env.RESEND_TEAM_EMAIL || 'kanelijo.contact@gmail.com'
