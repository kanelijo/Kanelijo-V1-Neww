import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { resend, FROM_EMAIL, TEAM_EMAIL } from '@/lib/resend'
import { newListingEmailHtml, ListingType } from '@/lib/emails/new-listing'

export async function POST(req: NextRequest) {
    try {
        const { type, title, listingId, location, price } = await req.json()

        if (!type || !title || !listingId) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        // Get the listing owner's info from the current session
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

        // Fetch owner's profile name
        const { data: profile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', user.id)
            .single()

        const { error } = await resend.emails.send({
            from: FROM_EMAIL,
            to: [TEAM_EMAIL],
            subject: `[New ${(type as string).charAt(0).toUpperCase() + (type as string).slice(1)}] "${title}" just listed on Kanelijo`,
            html: newListingEmailHtml({
                type: type as ListingType,
                title,
                ownerName: profile?.full_name || 'Unknown',
                ownerEmail: user.email || 'Unknown',
                listingId,
                location,
                price,
            }),
        })

        if (error) console.error('Resend new-listing error:', error)

        return NextResponse.json({ success: true })
    } catch (err) {
        console.error('New listing email API error:', err)
        return NextResponse.json({ success: true }) // non-blocking
    }
}
