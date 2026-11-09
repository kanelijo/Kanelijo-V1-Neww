import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LogOut, Heart } from 'lucide-react'
import DashboardClient from './DashboardClient'
import FeedbackWidget from "@/components/layout/FeedbackWidget"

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

    // 2. Fetch Profile Info
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

    const isOwner = profile?.role === 'owner'

    // Fetch Referrer Profile (if user has activated KRP)
    const { data: referrerProfile } = await supabase
        .from('referrer_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle()

    // 3. Fetch Rooms Based on Role
    let rooms: any[] = []
    let properties: any[] = []
    let inquiries: any[] = []
    let analytics: any = null

    if (isOwner) {
        // Fetch properties they created
        const { data: myRooms } = await supabase
            .from('rooms')
            .select('*')
            .eq('owner_id', user.id)
            .order('created_at', { ascending: false })

        if (myRooms) rooms = myRooms

        // Fetch inquiries for their properties
        const { data: myInquiries } = await supabase
            .from('inquiries')
            .select('*, student:profiles!student_id(full_name, phone, profile_image), room:rooms(title)')
            .eq('owner_id', user.id)
            .order('created_at', { ascending: false })

        if (myInquiries) inquiries = myInquiries

        // --- OWNER ANALYTICS ---
        const roomIds = rooms.map((r: any) => r.id)
        const sevenDaysAgo = new Date()
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
        const weekStart = sevenDaysAgo.toISOString()

        if (roomIds.length > 0) {
            // Total views per room (all time)
            const { count: totalViews } = await supabase
                .from('room_views')
                .select('id', { count: 'exact', head: true })
                .in('room_id', roomIds)

            // Views this week
            const { count: weeklyViews } = await supabase
                .from('room_views')
                .select('id', { count: 'exact', head: true })
                .in('room_id', roomIds)
                .gte('created_at', weekStart)

            // Total saves per room (all time)
            const { count: totalSaves } = await supabase
                .from('saved_rooms')
                .select('id', { count: 'exact', head: true })
                .in('room_id', roomIds)

            // Saves this week
            const { count: weeklySaves } = await supabase
                .from('saved_rooms')
                .select('id', { count: 'exact', head: true })
                .in('room_id', roomIds)
                .gte('created_at', weekStart)

            // Total inquiries (all time) — already have from above
            const totalInquiries = inquiries.length

            // Weekly inquiries
            const weeklyInquiries = inquiries.filter(
                (inq: any) => new Date(inq.created_at) >= sevenDaysAgo
            ).length

            // Per-room breakdown
            const perRoomStats: any[] = []
            for (const room of rooms) {
                const { count: roomViews } = await supabase
                    .from('room_views')
                    .select('id', { count: 'exact', head: true })
                    .eq('room_id', room.id)

                const { count: roomSaves } = await supabase
                    .from('saved_rooms')
                    .select('id', { count: 'exact', head: true })
                    .eq('room_id', room.id)

                const roomInquiries = inquiries.filter((inq: any) => inq.room?.title === room.title).length

                perRoomStats.push({
                    id: room.id,
                    title: room.title,
                    views: roomViews || 0,
                    saves: roomSaves || 0,
                    inquiries: roomInquiries,
                })
            }

            analytics = {
                totalViews: totalViews || 0,
                weeklyViews: weeklyViews || 0,
                totalSaves: totalSaves || 0,
                weeklySaves: weeklySaves || 0,
                totalInquiries,
                weeklyInquiries,
                perRoomStats,
            }
        }

        // Fetch properties they created (Real Estate)
        const { data: myProperties } = await supabase
            .from('properties')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })

        if (myProperties) {
            properties = myProperties
            
            // Calculate basic analytics for properties
            const totalPropertyViews = properties.reduce((acc: number, p: any) => acc + (p.views || 0), 0)
            
            if (analytics) {
                analytics.totalPropertyViews = totalPropertyViews
            } else {
                analytics = { totalPropertyViews }
            }
        }

    } else {
        // Fetch properties they saved
        const { data: savedRoomsData } = await supabase
            .from('saved_rooms')
            .select('rooms(*)')
            .eq('user_id', user.id)

        if (savedRoomsData) {
            rooms = savedRoomsData.map((item: any) => item.rooms).filter(Boolean)
        }

        // Fetch inquiries sent by this student
        const { data: sentInquiries } = await supabase
            .from('inquiries')
            .select('*, room:rooms(title, address, images, owner_id)')
            .eq('student_id', user.id)
            .order('created_at', { ascending: false })

        if (sentInquiries) inquiries = sentInquiries
    }

    return (
        <div className="bg-gray-50 min-h-screen pt-14 md:pt-20">
            {/* Main Content Area */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-8">
                <DashboardClient 
                    userEmail={user.email || ""}
                    profile={profile || {}}
                    rooms={rooms}
                    properties={properties}
                    inquiries={inquiries}
                    isOwner={isOwner}
                    message={message}
                    analytics={analytics}
                    initialReferrerProfile={referrerProfile}
                />
            </div>

            <div className="pb-12 text-center text-gray-400 font-medium text-sm flex items-center justify-center gap-1">
                Made with 💖 Team43 | Kanelijo
            </div>
            <FeedbackWidget />
        </div>
    )
}
