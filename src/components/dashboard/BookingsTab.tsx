'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Calendar, User, Clock, CheckCircle2, XCircle, Home } from 'lucide-react'

// Server actions equivalent functions right here for simplicity, or we can use Supabase client directly
export default function BookingsTab({ isOwner, userId }: { isOwner: boolean, userId: string }) {
    const supabase = createClient()
    const [bookings, setBookings] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchBookings = async () => {
            const query = supabase
                .from('bookings')
                .select(`
                    id, 
                    status, 
                    check_in_date, 
                    duration_months, 
                    message, 
                    created_at,
                    room:rooms(id, title, images, address),
                    student:profiles!user_id(full_name, phone, profile_image),
                    owner:profiles!owner_id(full_name, phone)
                `)
                .order('created_at', { ascending: false })

            if (isOwner) {
                query.eq('owner_id', userId)
            } else {
                query.eq('user_id', userId)
            }

            const { data, error } = await query
            if (!error && data) {
                setBookings(data)
            }
            setLoading(false)
        }

        fetchBookings()
    }, [isOwner, userId])

    const updateStatus = async (bookingId: string, newStatus: string) => {
        const { error } = await supabase
            .from('bookings')
            .update({ status: newStatus })
            .eq('id', bookingId)

        if (!error) {
            setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: newStatus } : b))
        } else {
            alert('Failed to update booking status')
        }
    }

    if (loading) {
        return <div className="p-12 text-center text-gray-500 font-bold animate-pulse">Loading bookings...</div>
    }

    if (bookings.length === 0) {
        return (
            <div className="bg-white p-12 rounded-3xl shadow-sm border border-gray-100 text-center animate-in fade-in duration-300">
                <Calendar className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900">{isOwner ? 'No Booking Requests' : 'No Bookings Yet'}</h3>
                <p className="text-gray-500 font-medium mt-2 mb-6">
                    {isOwner 
                    ? "When students request to book your properties, they will appear here." 
                    : "Find a room you like and send a booking request to secure it."}
                </p>
                {!isOwner && (
                    <a href="/rooms" className="inline-block px-8 py-3.5 bg-gray-900 shadow-lg text-white font-bold rounded-2xl hover:bg-black transition-all">
                        Find Rooms
                    </a>
                )}
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 gap-4 animate-in fade-in duration-300">
            {bookings.map(booking => (
                <div key={booking.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-5 hover:shadow-md transition-all">
                    {/* Image / Room Context */}
                    <div 
                        className="w-full sm:w-40 aspect-video rounded-2xl bg-gray-200 bg-cover bg-center flex-shrink-0 relative overflow-hidden" 
                        style={{ backgroundImage: `url(${booking.room?.images?.[0] || "https://via.placeholder.com/300"})` }}
                    >
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded text-xs font-black shadow-sm uppercase tracking-wider backdrop-blur-md bg-white/90">
                            {booking.status === 'pending' && <span className="text-orange-600 flex items-center gap-1"><Clock className="w-3 h-3"/> Pending</span>}
                            {booking.status === 'approved' && <span className="text-green-600 flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> Approved</span>}
                            {booking.status === 'rejected' && <span className="text-red-600 flex items-center gap-1"><XCircle className="w-3 h-3"/> Declined</span>}
                            {booking.status === 'cancelled' && <span className="text-gray-600 flex items-center gap-1"><XCircle className="w-3 h-3"/> Cancelled</span>}
                        </div>
                    </div>

                    <div className="flex-1 flex flex-col min-w-0 w-full">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-black text-blue-600 uppercase tracking-wider">Booking ID: {booking.id.split('-')[0]}</span>
                            <span className="text-xs text-gray-400 font-bold">{new Date(booking.created_at).toLocaleDateString()}</span>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1 truncate">{booking.room?.title}</h3>
                        
                        <div className="grid grid-cols-2 gap-2 mt-2 bg-gray-50 p-3 rounded-xl border border-gray-100">
                            <div>
                                <p className="text-[10px] uppercase font-bold text-gray-400">Check In</p>
                                <p className="text-sm font-black text-gray-900">{booking.check_in_date}</p>
                            </div>
                            <div>
                                <p className="text-[10px] uppercase font-bold text-gray-400">Duration</p>
                                <p className="text-sm font-black text-gray-900">{booking.duration_months} Month{booking.duration_months > 1 ? 's' : ''}</p>
                            </div>
                        </div>

                        {booking.message && (
                            <div className="mt-3 text-sm text-gray-600 italic bg-orange-50/50 p-3 rounded-xl border border-orange-100">
                                "{booking.message}"
                            </div>
                        )}

                        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100">
                            {isOwner ? (
                                <div className="flex items-center gap-3 w-full sm:w-auto">
                                    <div className="w-8 h-8 rounded-full bg-cover bg-center border border-gray-200" style={{backgroundImage: `url(${booking.student?.profile_image || 'https://via.placeholder.com/150'})`}} />
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">{booking.student?.full_name}</p>
                                        <p className="text-xs text-gray-500">📞 {booking.student?.phone}</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                                    <Home className="w-4 h-4" /> Owner: <span className="font-bold">{booking.owner?.full_name}</span>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex gap-2 w-full sm:w-auto">
                                {isOwner && booking.status === 'pending' && (
                                    <>
                                        <button 
                                            onClick={() => updateStatus(booking.id, 'rejected')}
                                            className="flex-1 sm:flex-none px-4 py-2 bg-red-50 text-red-600 font-bold rounded-xl hover:bg-red-100 transition-colors text-sm"
                                        >
                                            Decline
                                        </button>
                                        <button 
                                            onClick={() => updateStatus(booking.id, 'approved')}
                                            className="flex-1 sm:flex-none px-4 py-2 bg-green-500 text-white font-bold rounded-xl hover:bg-green-600 transition-colors text-sm"
                                        >
                                            Approve
                                        </button>
                                    </>
                                )}
                                {!isOwner && booking.status === 'pending' && (
                                    <button 
                                        onClick={() => updateStatus(booking.id, 'cancelled')}
                                        className="w-full sm:w-auto px-4 py-2 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-colors text-sm"
                                    >
                                        Cancel Request
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}
