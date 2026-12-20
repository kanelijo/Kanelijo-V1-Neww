import { Suspense } from 'react'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import DashboardClient from './DashboardClient'
import FeedbackWidget from "@/components/layout/FeedbackWidget"

export const dynamic = 'force-dynamic'

export default async function Dashboard({
    searchParams,
}: {
    searchParams: { [key: string]: string | string[] | undefined }
}) {
    const supabase = createClient()

    // 1. Verify User
    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return redirect('/login')
    }

    const message = searchParams.message as string

    // 2. Fetch core dashboard data in ONE parallel round-trip (minimal columns; analytics loads lazily)
    const [
        { data: profile },
        { data: referrerProfile },
        { data: myRooms },
        { data: savedRoomsData },
        { data: myProperties },
        { data: receivedInquiries },
        { data: sentInquiries },
    ] = await Promise.all([
        supabase
            .from('profiles')
            .select('id, full_name, phone, profile_image, role, address')
            .eq('id', user.id)
            .maybeSingle(),
        supabase
            .from('referrer_profiles')
            .select('user_id, upi_id, phonepe_number, bank_account_name, whatsapp_number, profession')
            .eq('user_id', user.id)
            .maybeSingle(),
        supabase
            .from('rooms')
            .select('id, title, description, rent_monthly, security_deposit, room_type, tenant_type, address, landmark, amenities, images, nearby_places, status, denial_reason, owner_id, created_at')
            .eq('owner_id', user.id)
            .order('created_at', { ascending: false }),
        supabase
            .from('saved_rooms')
            .select('rooms(id, title, rent_monthly, room_type, landmark, address, images, status, owner_id)')
            .eq('user_id', user.id),
        supabase
            .from('properties')
            .select('id, title, description, price, property_type, listing_type, location, address, images, status, views, user_id, created_at')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false }),
        supabase
            .from('inquiries')
            .select('id, message, status, created_at, room_id, student_id, owner_id, student:profiles!student_id(full_name, phone, profile_image), room:rooms(title)')
            .eq('owner_id', user.id)
            .order('created_at', { ascending: false }),
        supabase
            .from('inquiries')
            .select('id, message, status, created_at, room_id, student_id, owner_id, room:rooms(title, address, images, owner_id)')
            .eq('student_id', user.id)
            .order('created_at', { ascending: false }),
    ])

    const rooms: any[] = myRooms || []
    const properties: any[] = myProperties || []
    const savedRooms: any[] = (savedRoomsData || []).map((item: any) => item.rooms).filter(Boolean)
    const hasListings = rooms.length > 0 || properties.length > 0
    const isOwner = hasListings || profile?.role === 'owner'
    const inquiries: any[] = hasListings ? (receivedInquiries || []) : (sentInquiries || [])

    return (
        <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-8">
                <Suspense
                    fallback={
                        <div className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)] p-8 animate-pulse space-y-4">
                            <div className="h-7 w-48 bg-[var(--border-subtle)] rounded-lg" />
                            <div className="h-4 w-64 bg-[var(--border-subtle)] rounded-lg" />
                        </div>
                    }
                >
                    <DashboardClient
                        userEmail={user.email || ""}
                        profile={profile || { id: user.id }}
                        rooms={hasListings ? rooms : savedRooms}
                        properties={properties}
                        inquiries={inquiries}
                        isOwner={isOwner}
                        message={message}
                        analytics={null}
                        initialReferrerProfile={referrerProfile}
                    />
                </Suspense>
            </div>

            <div className="pb-12 text-center text-[var(--text-secondary)] font-medium text-xs flex items-center justify-center gap-1">
                Kanelijo · Unified Account Dashboard
            </div>
            <FeedbackWidget />
        </div>
    )
}
