import { Metadata } from 'next'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import DevDashboardClient from './DevDashboardClient'
import DevAuthGate from './DevAuthGate'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata: Metadata = {
    title: 'Developer Master Control — All Listings & Properties | Kanelijo',
    description: 'Internal developer dashboard to view, edit, and delete all rooms, properties, plots, libraries, and shops.',
    robots: {
        index: false,
        follow: false,
    }
}

export default async function DevDashboardPage() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    let userRole: string | null = null
    if (user) {
        const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .maybeSingle()
        userRole = profile?.role || null
    }

    const cookieStore = cookies()
    const isDevCookieAuth = cookieStore.get('dev_auth')?.value === 'authenticated'
    const isAuthorized = userRole === 'admin' || isDevCookieAuth

    if (!isAuthorized) {
        return (
            <DevAuthGate
                currentUserRole={userRole}
                userId={user?.id || null}
                userEmail={user?.email || null}
            />
        )
    }

    // Authorized: Fetch ALL listings from all 4 tables via Admin Client in parallel
    const admin = createAdminClient()

    const [
        { data: rooms, error: roomsErr },
        { data: properties, error: propsErr },
        { data: libraries, error: libsErr },
        { data: shops, error: shopsErr }
    ] = await Promise.all([
        admin
            .from('rooms')
            .select(`
                id,
                title,
                description,
                rent_monthly,
                security_deposit,
                room_type,
                tenant_type,
                status,
                address,
                landmark,
                amenities,
                images,
                is_featured,
                owner_name,
                owner_phone,
                owner_id,
                created_at,
                profiles!owner_id (
                    full_name,
                    phone,
                    email
                )
            `)
            .order('created_at', { ascending: false }),

        admin
            .from('properties')
            .select('*')
            .order('created_at', { ascending: false }),

        admin
            .from('libraries')
            .select('*')
            .order('created_at', { ascending: false }),

        admin
            .from('shops')
            .select('*')
            .order('created_at', { ascending: false })
    ])

    if (roomsErr) console.warn('[DevDashboardPage] Fetch rooms error:', roomsErr)
    if (propsErr) console.warn('[DevDashboardPage] Fetch properties error:', propsErr)
    if (libsErr) console.warn('[DevDashboardPage] Fetch libraries error:', libsErr)
    if (shopsErr) console.warn('[DevDashboardPage] Fetch shops error:', shopsErr)

    return (
        <DevDashboardClient
            initialRooms={rooms || []}
            initialProperties={properties || []}
            initialLibraries={libraries || []}
            initialShops={shops || []}
            userEmail={user?.email}
        />
    )
}
