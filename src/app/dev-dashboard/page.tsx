import { Metadata } from 'next'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import DevDashboardClient from './DevDashboardClient'
import DevAuthGate from './DevAuthGate'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata: Metadata = {
    title: 'Developer Room Management Dashboard — Kanelijo',
    description: 'Internal developer dashboard to edit, manage, and delete room listings.',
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

    // Authorized: Fetch all rooms via Admin Client (bypasses RLS)
    const admin = createAdminClient()
    const { data: rooms, error } = await admin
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
        .order('created_at', { ascending: false })

    if (error) {
        console.error('[DevDashboardPage] Fetch rooms error:', error)
    }

    return (
        <DevDashboardClient
            initialRooms={rooms || []}
            userEmail={user?.email}
        />
    )
}
