import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { resend } from '@/lib/resend'

// Service role client
function getAdminClient() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
    return createClient(url, key)
}

// Resend Audience ID — set this after creating an audience on resend.com
const AUDIENCE_ID = process.env.RESEND_AUDIENCE_ID || ''

export async function POST(req: NextRequest) {
    try {
        // Only allow authenticated admin access
        const { searchParams } = new URL(req.url)
        const secret = searchParams.get('secret') || req.headers.get('x-digest-secret')

        if (secret !== process.env.WEEKLY_DIGEST_SECRET) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        if (!AUDIENCE_ID) {
            return NextResponse.json({ 
                error: 'RESEND_AUDIENCE_ID not set. Create an audience at resend.com/audiences and add the ID to your .env.local' 
            }, { status: 400 })
        }

        const supabase = getAdminClient()

        // Get all auth users
        const { data: { users: authUsers }, error: authError } = await supabase.auth.admin.listUsers({ perPage: 1000 })

        if (authError || !authUsers) {
            console.error('Error fetching auth users:', authError)
            return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
        }

        // Get profiles for names
        const { data: profiles } = await supabase
            .from('profiles')
            .select('id, full_name, role')

        const profileMap = new Map<string, { name: string; role: string }>()
        profiles?.forEach(p => {
            profileMap.set(p.id, { name: p.full_name || '', role: p.role || 'student' })
        })

        let syncedCount = 0
        let errorCount = 0

        // Sync each user to Resend Audience
        for (const user of authUsers) {
            if (!user.email) continue

            const profile = profileMap.get(user.id)
            const nameParts = (profile?.name || user.email.split('@')[0]).split(' ')

            try {
                await resend.contacts.create({
                    email: user.email,
                    firstName: nameParts[0] || '',
                    lastName: nameParts.slice(1).join(' ') || '',
                    audienceId: AUDIENCE_ID,
                    unsubscribed: false,
                })
                syncedCount++
            } catch (err: any) {
                // Resend returns 409 if contact already exists — that's fine
                if (err?.statusCode === 409) {
                    syncedCount++ // Already synced
                } else {
                    console.error(`Failed to sync ${user.email}:`, err)
                    errorCount++
                }
            }

            // Rate limit: 5 req/s on free plan
            await new Promise(resolve => setTimeout(resolve, 250))
        }

        console.log(`📤 Audience sync: ${syncedCount} synced, ${errorCount} errors`)

        return NextResponse.json({
            success: true,
            synced: syncedCount,
            errors: errorCount,
            totalUsers: authUsers.length,
        })
    } catch (err) {
        console.error('Audience sync error:', err)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
