import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { sendWelcomeEmail } from '@/utils/sendEmail'

export async function GET(request: Request) {
    // Derive the base URL from the INCOMING request itself.
    // This is reliable in both dev (localhost) and production (your real domain)
    // without needing any environment variables set.
    const requestUrl = new URL(request.url)
    const { searchParams, origin } = requestUrl
    const code = searchParams.get('code')
    const next = searchParams.get('next') ?? '/dashboard'

    if (code) {
        const supabase = createClient()
        const { error, data } = await supabase.auth.exchangeCodeForSession(code)
        if (!error && data?.user) {
            
            // Seamlessly trigger a welcome email ONLY if this is a newly created OAuth user account
            const user = data.user
            const createdAtTime = new Date(user.created_at).getTime()
            const isNewUser = Date.now() - createdAtTime < 60000

            if (isNewUser && user.email) {
                const fullName = user.user_metadata?.full_name || 'Student'
                const firstName = fullName.split(' ')[0]
                sendWelcomeEmail(user.email, firstName).catch(console.error)
            }

            // ✨ ZenZa Sync: ensure network_profiles exists for this user
            // Uses upsert so existing profiles are never overwritten
            const fullName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Kanelijo User'
            const avatarUrl = user.user_metadata?.avatar_url || user.user_metadata?.picture || null
            await supabase.from('network_profiles').upsert({
                user_id: user.id,
                full_name: fullName,
                avatar_url: avatarUrl,
                username: user.email?.split('@')[0]?.toLowerCase().replace(/[^a-z0-9]/g, '') + '_' + user.id.substring(0, 6),
            }, { onConflict: 'user_id', ignoreDuplicates: true })

            return NextResponse.redirect(`${origin}${next}`)
        }
    }

    // return the user to an error page with instructions
    return NextResponse.redirect(`${origin}/auth/auth-error`)
}
