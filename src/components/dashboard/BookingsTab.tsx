'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Calendar, Clock, CheckCircle2, XCircle } from 'lucide-react'

export default function BookingsTab({ isOwner, userId }: { isOwner: boolean, userId: string }) {
    const supabase = createClient()
    const [bookings, setBookings] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchBookings = async () => {
            const column = isOwner ? 'owner_id' : 'user_id'
            const { data, error } = await supabase
                .from('bookings')
                .select(`
                    id, status, check_in_date, duration_months, message, created_at,
                    room:rooms(id, title, images, address),
                    student:profiles!user_id(full_name, phone, profile_image),
                    owner:profiles!owner_id(full_name, phone)
                `)
                .eq(column, userId)
                .order('created_at', { ascending: false })

            if (!error && data) setBookings(data)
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
        }
    }

    if (loading) return <div className="p-8 text-center text-sm text-gray-400 font-medium animate-pulse">Loading...</div>

    if (bookings.length === 0) {
        return (
            <div className="bg-white p-10 rounded-2xl shadow-sm border border-gray-100 text-center">
                <Calendar className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                <h3 className="text-base font-bold text-gray-900">{isOwner ? 'No Booking Requests' : 'No Bookings Yet'}</h3>
                <p className="text-sm text-gray-400 mt-1">
                    {isOwner ? 'Booking requests will appear here.' : 'Send a booking request from any room page.'}
                </p>
            </div>
        )
    }

    const statusBadge: Record<string, { label: string; icon: any; cls: string }> = {
        pending: { label: 'Pending', icon: Clock, cls: 'text-orange-600 bg-orange-50' },
        approved: { label: 'Approved', icon: CheckCircle2, cls: 'text-green-600 bg-green-50' },
        rejected: { label: 'Declined', icon: XCircle, cls: 'text-red-600 bg-red-50' },
        cancelled: { label: 'Cancelled', icon: XCircle, cls: 'text-gray-500 bg-gray-100' },
    }

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-50 overflow-hidden">
            {bookings.map(booking => {
                const badge = statusBadge[booking.status] || statusBadge.pending
                const Icon = badge.icon
                return (
                    <div key={booking.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors">
                        {/* Room Thumbnail */}
                        <div 
                            className="w-11 h-11 rounded-xl bg-gray-100 bg-cover bg-center flex-shrink-0"
                            style={{ backgroundImage: `url(${booking.room?.images?.[0] || ''})` }}
                        />

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-gray-900 truncate leading-tight">{booking.room?.title}</p>
                            <p className="text-xs text-gray-400 truncate">
                                {isOwner
                                    ? `${booking.student?.full_name} · 📞 ${booking.student?.phone}`
                                    : `Check-in: ${booking.check_in_date} · ${booking.duration_months}mo`
                                }
                            </p>
                        </div>

                        {/* Status badge */}
                        <span className={`flex items-center gap-1 text-[10px] font-black px-2 py-1 rounded-full flex-shrink-0 ${badge.cls}`}>
                            <Icon className="w-3 h-3" />
                            {badge.label}
                        </span>

                        {/* Actions */}
                        {isOwner && booking.status === 'pending' && (
                            <div className="flex gap-1.5 flex-shrink-0">
                                <button
                                    onClick={() => updateStatus(booking.id, 'rejected')}
                                    className="text-[10px] font-bold px-2.5 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                                >Decline</button>
                                <button
                                    onClick={() => updateStatus(booking.id, 'approved')}
                                    className="text-[10px] font-bold px-2.5 py-1.5 rounded-lg bg-green-500 text-white hover:bg-green-600 transition-colors"
                                >Approve</button>
                            </div>
                        )}
                        {!isOwner && booking.status === 'pending' && (
                            <button
                                onClick={() => updateStatus(booking.id, 'cancelled')}
                                className="text-[10px] font-bold px-2.5 py-1.5 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors flex-shrink-0"
                            >Cancel</button>
                        )}
                    </div>
                )
            })}
        </div>
    )
}
