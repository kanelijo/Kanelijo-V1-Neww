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
            
            // Seamlessly trigger a welcome email ONLY if this is a newly created OAuth user account (created within the last 60 seconds)
            const user = data.user
            const createdAtTime = new Date(user.created_at).getTime()
            const isNewUser = Date.now() - createdAtTime < 60000 // 60 seconds
            
            if (isNewUser && user.email) {
                const fullName = user.user_metadata?.full_name || 'Student'
                const firstName = fullName.split(' ')[0]
                sendWelcomeEmail(user.email, firstName).catch(console.error)
            }

            return NextResponse.redirect(`${origin}${next}`)
        }
    }

    // return the user to an error page with instructions
    return NextResponse.redirect(`${origin}/auth/auth-error`)
}
