import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

// Save a user's preferred area when they filter by area on the rooms page
export async function POST(req: NextRequest) {
    try {
        const { area } = await req.json()

        if (!area) {
            return NextResponse.json({ success: true })
        }

        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json({ success: true }) // Silently skip for anonymous users
        }

        // Update the user's preferred area in their profile
        await supabase
            .from('profiles')
            .update({ preferred_area: area })
            .eq('id', user.id)

        return NextResponse.json({ success: true })
    } catch (err) {
        console.error('Set preferred area error:', err)
        return NextResponse.json({ success: true }) // Non-blocking
    }
}
