import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LogOut, Home, User } from 'lucide-react'

export default async function Dashboard({
    searchParams,
}: {
    searchParams: { [key: string]: string | string[] | undefined }
}) {
    const supabase = createClient()

    // Verify user is logged in
    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return redirect('/login')
    }

    const message = searchParams.message as string

    // 1. Fetch User Profile to determine role
    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    const isOwner = profile?.role === 'owner'

    // 2. Fetch relevant data based on role
    let displayRooms: any[] = []

    if (isOwner) {
        // Fetch properties they created
        const { data: myRooms } = await supabase
            .from('rooms')
            .select('*')
            .eq('owner_id', user.id)
            .order('created_at', { ascending: false })

        if (myRooms) displayRooms = myRooms
    } else {
        // Fetch properties they saved
        const { data: savedRoomsData } = await supabase
            .from('saved_rooms')
            .select('rooms(*)')
            .eq('user_id', user.id)

        // Flatten the data structure if data exists
        if (savedRoomsData) {
            displayRooms = savedRoomsData.map((item: any) => item.rooms).filter(Boolean)
        }
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

            {/* Success Banner */}
            {message && (
                <div className="mb-8 p-4 bg-green-50 text-green-800 border border-green-200 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                        <Home className="w-5 h-5 text-green-600" />
                    </div>
                    <p className="font-semibold">{message}</p>
                </div>
            )}

            <div className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Your Dashboard</h1>
                    <p className="text-gray-500 mt-1">Manage your properties and bookings.</p>
                </div>

                {/* Simple Logout form since we are using Server Actions */}
                <form action="/auth/signout" method="post">
                    <button className="flex items-center gap-2 px-4 py-2 text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                        <LogOut className="w-4 h-4" />
                        Sign Out
                    </button>
                </form>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* Profile Card */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center text-center">
                    <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                        <User className="w-10 h-10 text-blue-600" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-1">My Profile</h2>
                    <div className="inline-block px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-bold rounded-full mb-3 uppercase tracking-wide">
                        {isOwner ? 'Account Type: Owner' : 'Account Type: Student'}
                    </div>
                    <p className="text-sm text-gray-500 mb-6 truncate w-full">{user.email}</p>
                    <button className="w-full py-2 bg-gray-50 border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-100 transition-colors mb-3">
                        Edit Profile
                    </button>
                    {/* Quick Action Button based on Role */}
                    {isOwner ? (
                        <Link href="/list-room" className="w-full py-2 inline-block bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20">
                            + List New Room
                        </Link>
                    ) : (
                        <Link href="/rooms" className="w-full py-2 inline-block bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20">
                            Find Rooms
                        </Link>
                    )}
                </div>

                {/* Dashboard Main Visual Area */}
                <div className="md:col-span-2">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-gray-900">{isOwner ? 'My Listings' : 'Saved Properties'}</h2>
                        {isOwner && displayRooms.length > 0 && (
                            <span className="text-sm text-gray-500 font-medium">{displayRooms.length} properties active</span>
                        )}
                    </div>

                    {displayRooms.length === 0 ? (
                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-center items-center text-center py-12 h-full min-h-[300px]">
                            <Home className="w-12 h-12 text-gray-300 mb-4" />
                            <h2 className="text-xl font-bold text-gray-900 mb-2">
                                {isOwner ? 'No Listings Yet' : 'No Saved Properties Yet'}
                            </h2>
                            <p className="text-gray-500 mb-6 max-w-sm">
                                {isOwner
                                    ? 'Start making money by listing your empty rooms or PG beds on Kanelijo today.'
                                    : 'Start exploring Sehore and save your favorite rooms, libraries, and shops here.'}
                            </p>

                            {isOwner ? (
                                <Link href="/list-room" className="px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20">
                                    List Your First Room
                                </Link>
                            ) : (
                                <Link href="/rooms" className="px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20">
                                    Explore Rooms
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {displayRooms.map((room) => (
                                <Link href={`/rooms/${room.id}`} key={room.id} className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex gap-4 hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
                                    <div
                                        className="w-24 h-24 rounded-2xl bg-gray-200 bg-cover bg-center flex-shrink-0"
                                        style={{ backgroundImage: `url(${room.images && room.images.length > 0 ? room.images[0] : "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=2070&auto=format&fit=crop"})` }}
                                    />
                                    <div className="flex flex-col justify-center min-w-0 py-1">
                                        <div className="text-xs font-bold text-blue-600 mb-1">{room.room_type}</div>
                                        <h3 className="font-bold text-gray-900 text-sm mb-1 truncate group-hover:text-blue-600 transition-colors">{room.title}</h3>
                                        <div className="text-sm font-black text-gray-900 mt-auto flex items-center gap-1">
                                            ₹{room.rent_monthly} <span className="text-gray-500 text-xs font-medium line-through align-top mt-0.5">/mo</span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    )
}
