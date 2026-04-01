import { NextRequest, NextResponse } from 'next/server'
import { resend, FROM_EMAIL, TEAM_EMAIL } from '@/lib/resend'
import { contactFormEmailHtml } from '@/lib/emails/contact-notification'

export async function POST(req: NextRequest) {
    try {
        const { firstName, lastName, email, subject, message } = await req.json()

        if (!firstName || !email || !message) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        const { error } = await resend.emails.send({
            from: FROM_EMAIL,
            to: [TEAM_EMAIL],
            replyTo: email,
            subject: `[Kanelijo Contact] ${subject || 'General Inquiry'} — from ${firstName}`,
            html: contactFormEmailHtml({ firstName, lastName: lastName || '', email, subject: subject || 'General Inquiry', message }),
        })

        if (error) {
            console.error('Resend contact error:', error)
            return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
        }

        return NextResponse.json({ success: true })
    } catch (err) {
        console.error('Contact API error:', err)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
