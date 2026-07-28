'use client'

import React, { useState } from 'react'
import { approvePendingRoom } from '@/app/admin/actions'
import { CheckCircle2, MapPin } from 'lucide-react'

interface PendingRoomProps {
    room: {
        id: string
        title: string
        address: string
        landmark: string
        created_at: string
        owner_id: string
        profiles: {
            full_name: string
        }
    }
}

export default function AdminRoomApproval({ room }: PendingRoomProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [isApproved, setIsApproved] = useState(false)
    const [error, setError] = useState('')

    const handleApprove = async () => {
        setIsLoading(true)
        setError('')
        try {
            const res = await approvePendingRoom(room.id, room.owner_id)
            if (res.error) {
                setError(res.error)
            } else {
                setIsApproved(true)
            }
        } catch (err: any) {
            setError(err.message || 'Approval failed')
        } finally {
            setIsLoading(false)
        }
    }

    if (isApproved) {
        return (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <span className="text-green-800 font-bold text-sm">Room Approved & Wallet Credited!</span>
            </div>
        )
    }

    return (
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all">
            <div className="flex justify-between items-start gap-4">
                <div>
                    <h3 className="font-black text-gray-900 text-lg">{room.title}</h3>
                    <p className="text-gray-500 text-xs font-medium mt-1 mb-2">
                        Listed by: <span className="font-bold text-gray-700">{room.profiles?.full_name || 'Unknown'}</span>
                    </p>
                    <div className="flex items-center gap-1.5 text-xs text-gray-600">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{room.address} {room.landmark ? `(${room.landmark})` : ''}</span>
                    </div>
                </div>
                
                <div className="flex flex-col items-end gap-2">
                    <span className="px-3 py-1 bg-orange-50 text-orange-600 border border-orange-200 rounded-full text-[10px] font-bold uppercase tracking-widest">
                        Pending Verification
                    </span>
                    <button
                        onClick={handleApprove}
                        disabled={isLoading}
                        className="mt-2 bg-green-600 hover:bg-green-700 text-white font-bold px-4 py-2 rounded-lg text-xs transition-colors shadow-sm disabled:opacity-50 flex items-center gap-2"
                    >
                        {isLoading ? 'Approving...' : (
                            <>
                                <CheckCircle2 className="w-4 h-4" /> Approve Listing
                            </>
                        )}
                    </button>
                    {error && <span className="text-red-500 text-xs mt-1 font-bold">{error}</span>}
                </div>
            </div>
        </div>
    )
}
