import { NextRequest, NextResponse } from 'next/server'
import { resend, FROM_EMAIL } from '@/lib/resend'
import { welcomeEmailHtml } from '@/lib/emails/welcome'

export async function POST(req: NextRequest) {
    try {
        const { email, fullName, role } = await req.json()

        if (!email || !fullName) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        const { error } = await resend.emails.send({
            from: FROM_EMAIL,
            to: [email],
            subject: `Welcome to Kanelijo, ${fullName.split(' ')[0]}! 🎉`,
            html: welcomeEmailHtml({ fullName, role: role || 'student' }),
        })

        if (error) {
            console.error('Resend welcome error:', error)
            // Don't fail the signup flow if email fails
            return NextResponse.json({ error: 'Email failed but signup succeeded' }, { status: 200 })
        }

        return NextResponse.json({ success: true })
    } catch (err) {
        console.error('Welcome email API error:', err)
        // Non-blocking — don't break the signup
        return NextResponse.json({ success: true })
    }
}
