import { NextResponse } from 'next/server'
// The client you created from the Server-Side Auth instructions
import { createClient } from '@/utils/supabase/server'
import { getURL } from '@/utils/get-url'

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    const next = searchParams.get('next') ?? '/dashboard'
    const baseUrl = getURL()

    if (code) {
        const supabase = createClient()
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (!error) {
            // Remove the leading slash from 'next' if it exists to avoid double slashes
            const cleanNext = next.startsWith('/') ? next.substring(1) : next
            return NextResponse.redirect(`${baseUrl}${cleanNext}`)
        }
    }

    // return the user to an error page with instructions
    return NextResponse.redirect(`${baseUrl}auth/auth-error`)
}
