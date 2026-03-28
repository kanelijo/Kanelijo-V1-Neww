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

    // 3. Fetch Rooms Based on Role
    let rooms: any[] = []
    let inquiries: any[] = []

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
        <div className="bg-gray-50 min-h-screen pt-20">
            {/* Main Content Area */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <DashboardClient 
                    userEmail={user.email || ""}
                    profile={profile || {}}
                    rooms={rooms}
                    inquiries={inquiries}
                    isOwner={isOwner}
                    message={message}
                />
            </div>

            <div className="pb-12 text-center text-gray-400 font-medium text-sm flex items-center justify-center gap-1">
                Made with 💖 Team43 | Kanelijo
            </div>
            <FeedbackWidget />
        </div>
    )
}
