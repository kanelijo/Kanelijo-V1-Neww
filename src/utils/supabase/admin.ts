import { createClient } from '@supabase/supabase-js'

// Admin client uses the SERVICE ROLE key — bypasses Row Level Security
// Only ever use this on the server side (API routes / server actions)
// Never expose SUPABASE_SERVICE_ROLE_KEY to the client!
export function createAdminClient() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!url || !serviceKey) {
        throw new Error('Missing Supabase admin credentials. Set SUPABASE_SERVICE_ROLE_KEY in .env.local')
    }

    return createClient(url, serviceKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    })
}
