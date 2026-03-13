import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LogOut, Heart } from 'lucide-react'
import DashboardClient from './DashboardClient'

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
        <div className="bg-gray-50 min-h-screen">
            {/* Top Dashboard Header */}
            <div className="bg-white border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Your Dashboard</h1>
                        <p className="text-gray-500 font-medium mt-1">
                            {isOwner ? 'Manage your profile, listings, and inquiries.' : 'Manage your profile and saved properties.'}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        {isOwner ? (
                            <Link href="/list-room" className="px-5 py-2.5 bg-gradient-to-r from-[#E83A30] to-[#F0994E] text-white font-bold rounded-xl shadow-lg shadow-orange-600/20 hover:opacity-90 transition-opacity">
                                + List Room
                            </Link>
                        ) : (
                            <Link href="/rooms" className="px-5 py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 hover:opacity-90 transition-opacity flex items-center gap-2">
                                <Heart className="w-5 h-5 fill-current" /> Find Rooms
                            </Link>
                        )}
                        <form action="/auth/signout" method="post">
                            <button className="flex items-center gap-2 px-5 py-2.5 text-gray-700 bg-gray-100 font-bold border border-gray-200 rounded-xl hover:bg-gray-200 transition-colors">
                                <LogOut className="w-5 h-5" />
                                Logout
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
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
                Made with <span className="text-[#E83A30]">❤️</span> by Kanelijo
            </div>
        </div>
    )
}
