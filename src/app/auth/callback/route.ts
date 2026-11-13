import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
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
            const user = data.user
            const createdAtTime = new Date(user.created_at).getTime()
            const isNewUser = Date.now() - createdAtTime < 60000

            // Seamlessly trigger a welcome email ONLY if this is a newly created OAuth user account
            if (isNewUser && user.email) {
                const fullName = user.user_metadata?.full_name || 'Student'
                const firstName = fullName.split(' ')[0]
                sendWelcomeEmail(user.email, firstName).catch(console.error)
            }

            // Try to use the admin client to bypass any RLS locks
            let client: any
            try {
                client = createAdminClient()
            } catch {
                client = supabase
            }

            // Check if profile exists in database
            const { data: profile } = await client
                .from('profiles')
                .select('id, phone, role, full_name')
                .eq('id', user.id)
                .maybeSingle()

            // If profile does not exist, insert with default role 'student' (never prompt for role)
            if (!profile) {
                const fullName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'
                await client
                    .from('profiles')
                    .insert({
                        id: user.id,
                        email: user.email,
                        full_name: fullName,
                        role: 'student',
                        phone: null,
                    })
                    .catch((insertErr: any) => console.warn('[auth/callback] Profile insert warning:', insertErr))
            }

            // Check if user already has a valid 10-digit mobile number
            const existingPhone = profile?.phone || user.user_metadata?.phone
            const cleanedPhone = existingPhone ? String(existingPhone).replace(/\D/g, '') : ''

            // If mobile number is already saved (e.g. entered on tablet or previous session),
            // skip complete-profile completely and go straight to destination!
            if (cleanedPhone.length >= 10) {
                return NextResponse.redirect(`${origin}${next}`)
            }

            // Otherwise, prompt the user for their mobile number
            return NextResponse.redirect(`${origin}/complete-profile?next=${encodeURIComponent(next)}`)
        }
    }

    // return the user to an error page with instructions
    return NextResponse.redirect(`${origin}/auth/auth-error`)
}
