import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { resend, FROM_EMAIL } from '@/lib/resend'
import { weeklyPromotionEmailHtml } from '@/lib/emails/weekly-promotion'

// Use service role key to bypass RLS — this runs from a cron job, not a user session
function getAdminClient() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
    return createClient(url, key)
}

const SEHORE_AREAS = ['Englishpura', 'Chanakyapuri', 'Avadhpuri', 'Ganga Ashram']

export async function POST(req: NextRequest) {
    try {
        // Verify the secret to prevent unauthorized triggers
        const { searchParams } = new URL(req.url)
        const secret = searchParams.get('secret') || req.headers.get('x-digest-secret')

        if (secret !== process.env.WEEKLY_DIGEST_SECRET) {
            console.error('Weekly digest auth failed. Secret mismatch or missing.');
            return NextResponse.json({ error: 'Unauthorized. Check WEEKLY_DIGEST_SECRET in Vercel environment variables.' }, { status: 401 })
        }

        const supabase = getAdminClient()

        // Calculate date range: last 7 days
        const sevenDaysAgo = new Date()
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
        const since = sevenDaysAgo.toISOString()

        // Fetch new rooms from the last 7 days (max 5)
        const { data: rooms } = await supabase
            .from('rooms')
            .select('id, title, room_type, rent_monthly, address, images, landmark')
            .gte('created_at', since)
            .eq('status', 'Available')
            .order('created_at', { ascending: false })
            .limit(5)

        // Fetch new libraries from the last 7 days (max 3)
        const { data: libraries } = await supabase
            .from('libraries')
            .select('id, title, address')
            .gte('created_at', since)
            .order('created_at', { ascending: false })
            .limit(3)

        // Fetch new shops from the last 7 days (max 3)
        const { data: shops } = await supabase
            .from('shops')
            .select('id, title, address')
            .gte('created_at', since)
            .order('created_at', { ascending: false })
            .limit(3)

        // If nothing new this week, still send a friendly "check back" email
        const totalNew = (rooms?.length || 0) + (libraries?.length || 0) + (shops?.length || 0)

        // Fetch all registered users who haven't unsubscribed
        const { data: users, error: usersError } = await supabase
            .from('profiles')
            .select('id, full_name, preferred_area, email_unsubscribed')

        // Filter out unsubscribed users in JS in case the column doesn't exist yet to prevent 500 crashes
        const subscribedUsers = users ? users.filter(u => u.email_unsubscribed !== true) : []

        if (usersError) {
            console.error('Error fetching users:', usersError)
            return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
        }

        // Get actual emails from auth.users via admin API
        const { data: { users: authUsers }, error: authError } = await supabase.auth.admin.listUsers({
            perPage: 1000,
        })

        if (authError) {
            console.error('Error fetching auth users:', authError)
            return NextResponse.json({ error: 'Failed to fetch auth users' }, { status: 500 })
        }

        // Build a map of user IDs to emails
        const emailMap = new Map<string, string>()
        authUsers?.forEach(u => {
            if (u.email) emailMap.set(u.id, u.email)
        })

        // Build profile map for names and preferred areas
        const profileMap = new Map<string, { name: string; area: string | null }>()
        subscribedUsers?.forEach(u => {
            profileMap.set(u.id, {
                name: u.full_name || 'there',
                area: u.preferred_area || null,
            })
        })

        // Filter to only users we have both email and profile for
        const recipients = Array.from(emailMap.entries())
            .filter(([id]) => profileMap.has(id))
            .map(([id, email]) => ({
                id,
                email,
                name: profileMap.get(id)?.name || 'there',
                area: profileMap.get(id)?.area || null,
            }))

        if (recipients.length === 0) {
            return NextResponse.json({ success: true, message: 'No recipients found', sent: 0 })
        }

        // Send emails in batches of 10 (respect Resend rate limits)
        let sentCount = 0
        let errorCount = 0
        const batchSize = 10

        for (let i = 0; i < recipients.length; i += batchSize) {
            const batch = recipients.slice(i, i + batchSize)

            const promises = batch.map(async (recipient) => {
                const firstName = recipient.name.split(' ')[0]
                const unsubscribeUrl = `https://kanelijo.com/api/email/unsubscribe?uid=${recipient.id}`

                // F1: Area-Based Filtering — if user has a preferred area,
                // only show rooms in that area. Falls back to all rooms if no preference.
                let filteredRooms = rooms || []
                if (recipient.area && SEHORE_AREAS.includes(recipient.area)) {
                    const areaRooms = (rooms || []).filter(r => r.landmark === recipient.area)
                    // Only filter if there are some rooms in their area; otherwise show all
                    if (areaRooms.length > 0) {
                        filteredRooms = areaRooms
                    }
                }

                const html = weeklyPromotionEmailHtml({
                    userName: firstName,
                    rooms: filteredRooms,
                    libraries: libraries || [],
                    shops: shops || [],
                    unsubscribeUrl,
                })

                const areaLabel = recipient.area ? ` in ${recipient.area}` : ''

                try {
                    const { error } = await resend.emails.send({
                        from: FROM_EMAIL,
                        to: [recipient.email],
                        subject: totalNew > 0
                            ? `🏠 ${filteredRooms.length} new room${filteredRooms.length !== 1 ? 's' : ''}${areaLabel} this week on Kanelijo`
                            : `Your weekly update from Kanelijo 📬`,
                        html,
                    })

                    if (error) {
                        console.error(`Failed to send to ${recipient.email}:`, error)
                        errorCount++
                    } else {
                        sentCount++
                    }
                } catch (err) {
                    console.error(`Error sending to ${recipient.email}:`, err)
                    errorCount++
                }
            })

            await Promise.all(promises)

            // Small delay between batches to respect rate limits
            if (i + batchSize < recipients.length) {
                await new Promise(resolve => setTimeout(resolve, 1000))
            }
        }

        console.log(`✅ Weekly digest sent: ${sentCount} success, ${errorCount} errors`)

        return NextResponse.json({
            success: true,
            sent: sentCount,
            errors: errorCount,
            totalRecipients: recipients.length,
            newListings: totalNew,
        })
    } catch (err) {
        console.error('Weekly digest API error:', err)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
