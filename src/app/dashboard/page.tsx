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

    // 2. Fetch Profile + Referrer Profile in parallel
    const [{ data: profile }, { data: referrerProfile }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
        supabase.from('referrer_profiles').select('*').eq('user_id', user.id).maybeSingle(),
    ])

    const isOwner = profile?.role === 'owner'

    // 3. Fetch Role-specific Data in parallel
    let rooms: any[] = []
    let properties: any[] = []
    let inquiries: any[] = []
    let analytics: any = null

    try {
        if (isOwner) {
            const [{ data: myRooms }, { data: myInquiries }, { data: myProperties }] = await Promise.all([
                supabase
                    .from('rooms')
                    .select('*')
                    .eq('owner_id', user.id)
                    .order('created_at', { ascending: false }),
                supabase
                    .from('inquiries')
                    .select('*, student:profiles!student_id(full_name, phone, profile_image), room:rooms(title)')
                    .eq('owner_id', user.id)
                    .order('created_at', { ascending: false }),
                supabase
                    .from('properties')
                    .select('*')
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: false }),
            ])

            if (myRooms) rooms = myRooms
            if (myInquiries) inquiries = myInquiries
            if (myProperties) properties = myProperties

            // --- OWNER ANALYTICS (all head:true count queries in parallel — 0 rows transferred) ---
            const roomIds = rooms.map((r: any) => r.id)
            if (roomIds.length > 0) {
                const sevenDaysAgo = new Date()
                sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
                const weekStart = sevenDaysAgo.toISOString()

                const [
                    totalViewsRes,
                    weeklyViewsRes,
                    totalSavesRes,
                    weeklySavesRes,
                    perRoomStats,
                ] = await Promise.all([
                    supabase.from('room_views').select('id', { count: 'exact', head: true }).in('room_id', roomIds),
                    supabase.from('room_views').select('id', { count: 'exact', head: true }).in('room_id', roomIds).gte('created_at', weekStart),
                    supabase.from('saved_rooms').select('id', { count: 'exact', head: true }).in('room_id', roomIds),
                    supabase.from('saved_rooms').select('id', { count: 'exact', head: true }).in('room_id', roomIds).gte('created_at', weekStart),
                    Promise.all(
                        rooms.slice(0, 20).map(async (room: any) => {
                            const [{ count: views }, { count: saves }] = await Promise.all([
                                supabase.from('room_views').select('id', { count: 'exact', head: true }).eq('room_id', room.id),
                                supabase.from('saved_rooms').select('id', { count: 'exact', head: true }).eq('room_id', room.id),
                            ])
                            return {
                                id: room.id,
                                title: room.title,
                                views: views || 0,
                                saves: saves || 0,
                                inquiries: inquiries.filter((inq: any) => inq.room?.title === room.title).length,
                            }
                        })
                    ),
                ])

                const weeklyInquiries = inquiries.filter(
                    (inq: any) => new Date(inq.created_at) >= sevenDaysAgo
                ).length

                analytics = {
                    totalViews: totalViewsRes.count || 0,
                    weeklyViews: weeklyViewsRes.count || 0,
                    totalSaves: totalSavesRes.count || 0,
                    weeklySaves: weeklySavesRes.count || 0,
                    totalInquiries: inquiries.length,
                    weeklyInquiries,
                    perRoomStats,
                }
            }

            if (properties.length > 0) {
                const totalPropertyViews = properties.reduce((acc: number, p: any) => acc + (p.views || 0), 0)
                if (analytics) {
                    analytics.totalPropertyViews = totalPropertyViews
                } else {
                    analytics = { totalPropertyViews }
                }
            }
        } else {
            const [{ data: savedRoomsData }, { data: sentInquiries }] = await Promise.all([
                supabase
                    .from('saved_rooms')
                    .select('rooms(*)')
                    .eq('user_id', user.id),
                supabase
                    .from('inquiries')
                    .select('*, room:rooms(title, address, images, owner_id)')
                    .eq('student_id', user.id)
                    .order('created_at', { ascending: false }),
            ])

            if (savedRoomsData) {
                rooms = savedRoomsData.map((item: any) => item.rooms).filter(Boolean)
            }
            if (sentInquiries) inquiries = sentInquiries
        }
    } catch (err) {
        console.error('Dashboard data fetch error:', err)
    }

    return (
        <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-screen">
            {/* Main Content Area */}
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
                        rooms={rooms}
                        properties={properties}
                        inquiries={inquiries}
                        isOwner={isOwner}
                        message={message}
                        analytics={analytics}
                        initialReferrerProfile={referrerProfile}
                    />
                </Suspense>
            </div>

            <div className="pb-12 text-center text-[var(--text-secondary)] font-medium text-xs flex items-center justify-center gap-1">
                Kanelijo · Student Community
            </div>
            <FeedbackWidget />
        </div>
    )
}
