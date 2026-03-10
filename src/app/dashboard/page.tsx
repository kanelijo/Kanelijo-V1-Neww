import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LogOut, Home, User } from 'lucide-react'

export default async function Dashboard() {
    const supabase = createClient()

    // Verify user is logged in
    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return redirect('/login')
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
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
                    <p className="text-sm text-gray-500 mb-6 truncate w-full">{user.email}</p>
                    <button className="w-full py-2 bg-gray-50 text-gray-700 font-medium rounded-xl hover:bg-gray-100 transition-colors">
                        Edit Profile
                    </button>
                </div>

                {/* Saved Listings */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 md:col-span-2 flex flex-col justify-center items-center text-center py-12">
                    <Home className="w-12 h-12 text-gray-300 mb-4" />
                    <h2 className="text-xl font-bold text-gray-900 mb-2">No Saved Properties Yet</h2>
                    <p className="text-gray-500 mb-6 max-w-sm">Start exploring Sehore and save your favorite rooms, libraries, and shops here.</p>
                    <Link href="/rooms" className="px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20">
                        Explore Rooms
                    </Link>
                </div>

            </div>
        </div>
    )
}
