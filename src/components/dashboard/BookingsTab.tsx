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

    if (loading) return <div className="p-8 text-center text-sm text-[var(--text-secondary)] font-medium animate-pulse">Loading...</div>

    if (bookings.length === 0) {
        return (
            <div className="bg-[var(--bg-surface)] p-10 rounded-xl border border-[var(--border-subtle)] text-center">
                <Calendar className="w-10 h-10 text-[var(--text-secondary)] opacity-40 mx-auto mb-3" />
                <h3 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)]">{isOwner ? 'No Booking Requests' : 'No Bookings Yet'}</h3>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                    {isOwner ? 'Booking requests will appear here.' : 'Send a booking request from any room page.'}
                </p>
            </div>
        )
    }

    const statusBadge: Record<string, { label: string; icon: any; cls: string }> = {
        pending: { label: 'Pending', icon: Clock, cls: 'text-[#8C6D1F] dark:text-[#E8C56E] bg-[#FBF6EA] dark:bg-[#221F18] border border-[#D9822B]/25' },
        approved: { label: 'Approved', icon: CheckCircle2, cls: 'text-[#4B6B46] dark:text-[#81A97B] bg-[#EEF3ED] dark:bg-[#192018] border border-[#4B6B46]/25' },
        rejected: { label: 'Declined', icon: XCircle, cls: 'text-[#B93829] dark:text-[#F07A6A] bg-[#FDF1EF] dark:bg-[#2B1816] border border-[#B93829]/25' },
        cancelled: { label: 'Cancelled', icon: XCircle, cls: 'text-[var(--text-secondary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)]' },
    }

    return (
        <div className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)] overflow-hidden">
            {bookings.map(booking => {
                const badge = statusBadge[booking.status] || statusBadge.pending
                const Icon = badge.icon
                return (
                    <div key={booking.id} className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--bg-canvas)]/60 transition-colors">
                        {/* Room Thumbnail */}
                        <div 
                            className="w-11 h-11 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] bg-cover bg-center flex-shrink-0"
                            style={{ backgroundImage: `url(${booking.room?.images?.[0] || ''})` }}
                        />

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold tracking-[-0.01em] text-[var(--text-primary)] truncate leading-tight">{booking.room?.title}</p>
                            <p className="text-xs text-[var(--text-secondary)] truncate tabular-nums mt-0.5">
                                {isOwner
                                    ? `${booking.student?.full_name} · ${booking.student?.phone}`
                                    : `Check-in: ${booking.check_in_date} · ${booking.duration_months}mo`
                                }
                            </p>
                        </div>

                        {/* Status badge */}
                        <span className={`flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${badge.cls}`}>
                            <Icon className="w-3 h-3" />
                            {badge.label}
                        </span>

                        {/* Actions */}
                        {isOwner && booking.status === 'pending' && (
                            <div className="flex gap-1.5 flex-shrink-0">
                                <button
                                    onClick={() => updateStatus(booking.id, 'rejected')}
                                    className="h-8 px-2.5 text-xs font-semibold rounded-lg bg-[#FDF1EF] dark:bg-[#2B1816] text-[#B93829] dark:text-[#F07A6A] hover:brightness-95 border border-[#B93829]/25 transition-colors"
                                >Decline</button>
                                <button
                                    onClick={() => updateStatus(booking.id, 'approved')}
                                    className="h-8 px-2.5 text-xs font-semibold rounded-lg bg-[#4B6B46] text-white hover:bg-[#3D5839] transition-all"
                                >Approve</button>
                            </div>
                        )}
                        {!isOwner && booking.status === 'pending' && (
                            <button
                                onClick={() => updateStatus(booking.id, 'cancelled')}
                                className="h-8 px-2.5 text-xs font-semibold rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors flex-shrink-0"
                            >Cancel</button>
                        )}
                    </div>
                )
            })}
        </div>
    )
}
