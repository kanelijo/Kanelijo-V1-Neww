import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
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

    // 2. Fetch Profile + Referrer Profile in parallel
    const [{ data: profile }, { data: referrerProfile }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('referrer_profiles').select('*').eq('user_id', user.id).maybeSingle(),
    ])

    const isOwner = profile?.role === 'owner'

    // 3. Fetch Role-specific Data in parallel
    let rooms: any[] = []
    let properties: any[] = []
    let inquiries: any[] = []
    let analytics: any = null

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

        // --- OWNER ANALYTICS (2 parallel queries instead of 4 + 2*N sequential queries) ---
        const roomIds = rooms.map((r: any) => r.id)
        if (roomIds.length > 0) {
            const sevenDaysAgo = new Date()
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
            const sevenDaysAgoMs = sevenDaysAgo.getTime()

            const [{ data: viewsData }, { data: savesData }] = await Promise.all([
                supabase.from('room_views').select('room_id, created_at').in('room_id', roomIds),
                supabase.from('saved_rooms').select('room_id, created_at').in('room_id', roomIds),
            ])

            const allViews = viewsData || []
            const allSaves = savesData || []

            const viewCountsByRoom = new Map<string, number>()
            let weeklyViews = 0
            for (const v of allViews) {
                viewCountsByRoom.set(v.room_id, (viewCountsByRoom.get(v.room_id) || 0) + 1)
                if (new Date(v.created_at).getTime() >= sevenDaysAgoMs) weeklyViews++
            }

            const saveCountsByRoom = new Map<string, number>()
            let weeklySaves = 0
            for (const s of allSaves) {
                saveCountsByRoom.set(s.room_id, (saveCountsByRoom.get(s.room_id) || 0) + 1)
                if (new Date(s.created_at).getTime() >= sevenDaysAgoMs) weeklySaves++
            }

            const weeklyInquiries = inquiries.filter(
                (inq: any) => new Date(inq.created_at).getTime() >= sevenDaysAgoMs
            ).length

            const perRoomStats = rooms.map((room: any) => ({
                id: room.id,
                title: room.title,
                views: viewCountsByRoom.get(room.id) || 0,
                saves: saveCountsByRoom.get(room.id) || 0,
                inquiries: inquiries.filter((inq: any) => inq.room?.title === room.title).length,
            }))

            analytics = {
                totalViews: allViews.length,
                weeklyViews,
                totalSaves: allSaves.length,
                weeklySaves,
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

    return (
        <div className="bg-gray-50 min-h-screen">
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
