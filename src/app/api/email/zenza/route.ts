import { NextRequest, NextResponse } from 'next/server'
import { resend, FROM_EMAIL } from '@/lib/resend'
import { contactFormEmailHtml } from '@/lib/emails/contact-notification'

export async function POST(req: NextRequest) {
    try {
        const { name, email, message } = await req.json()

        if (!name || !email || !message) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        const { error } = await resend.emails.send({
            from: FROM_EMAIL,
            to: ['onlyteam43@gmail.com'],
            replyTo: email,
            subject: `[Zenza Safety Report/Inquiry] — from ${name}`,
            html: contactFormEmailHtml({ 
                firstName: name, 
                lastName: '', 
                email, 
                subject: 'Zenza Safety Report/Inquiry', 
                message 
            }),
        })

        if (error) {
            console.error('Resend Zenza error:', error)
            return NextResponse.json({ error: 'Failed to send report' }, { status: 500 })
        }

        return NextResponse.json({ success: true })
    } catch (err) {
        console.error('Zenza API error:', err)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
