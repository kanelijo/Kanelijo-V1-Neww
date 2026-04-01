import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { resend, FROM_EMAIL } from '@/lib/resend'
import { roomInquiryEmailHtml } from '@/lib/emails/room-inquiry'

export async function POST(req: NextRequest) {
    try {
        const { roomId, ownerId } = await req.json()

        if (!roomId || !ownerId) {
            return NextResponse.json({ error: 'Missing roomId or ownerId' }, { status: 400 })
        }

        // Regular client — gets the logged-in student's identity
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

        // Don't email the owner about their own view
        if (user.id === ownerId) return NextResponse.json({ success: true })

        // Admin client — can read auth.users to get owner email
        const admin = createAdminClient()

        // Fetch owner email + name via admin (bypasses RLS on auth.users)
        const { data: ownerAuth } = await admin.auth.admin.getUserById(ownerId)
        const ownerEmail = ownerAuth?.user?.email
        const ownerMeta = ownerAuth?.user?.user_metadata

        if (!ownerEmail) {
            console.warn('Room inquiry: could not find owner email for', ownerId)
            return NextResponse.json({ success: true }) // fail silently
        }

        // Fetch student profile name
        const { data: student } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', user.id)
            .single()

        // Fetch room title
        const { data: room } = await supabase
            .from('rooms')
            .select('title')
            .eq('id', roomId)
            .single()

        if (!room) return NextResponse.json({ success: true })

        const { error } = await resend.emails.send({
            from: FROM_EMAIL,
            to: [ownerEmail],
            subject: `Someone is interested in "${room.title}" — Kanelijo`,
            html: roomInquiryEmailHtml({
                ownerName: ownerMeta?.full_name || 'there',
                studentName: student?.full_name || 'A student',
                studentEmail: user.email || '',
                roomTitle: room.title,
                roomId,
            }),
        })

        if (error) console.error('Resend inquiry email error:', error)

        return NextResponse.json({ success: true })
    } catch (err) {
        console.error('Room inquiry email API error:', err)
        return NextResponse.json({ success: true }) // always non-blocking
    }
}
