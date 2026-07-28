'use client'

import React, { useState } from 'react'
import { approvePendingRoom, denyPendingRoom } from '@/app/admin/actions'
import { CheckCircle2, XCircle, MapPin, IndianRupee, User, Phone, Mail, ChevronDown, ChevronUp, Image as ImageIcon } from 'lucide-react'

interface PendingRoomProps {
    room: {
        id: string
        title: string
        description?: string
        rent_monthly: number
        security_deposit?: number
        room_type?: string
        tenant_type?: string
        address: string
        landmark?: string
        amenities?: string[]
        images?: string[]
        created_at: string
        owner_id: string
        profiles?: {
            full_name?: string
            phone?: string
            email?: string
        }
    }
}

export default function AdminRoomApproval({ room }: PendingRoomProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [isApproved, setIsApproved] = useState(false)
    const [isDenied, setIsDenied] = useState(false)
    const [denialComment, setDenialComment] = useState('')
    const [showDenyModal, setShowDenyModal] = useState(false)
    const [isExpanded, setIsExpanded] = useState(false)
    const [error, setError] = useState('')

    const handleApprove = async () => {
        setIsLoading(true)
        setError('')
        try {
            const res = await approvePendingRoom(room.id, room.owner_id)
            if (res?.error) {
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

    const handleDenySubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!denialComment.trim()) {
            setError('Please enter a reason for denying this listing.')
            return
        }
        setIsLoading(true)
        setError('')
        try {
            const res = await denyPendingRoom(room.id, room.owner_id, denialComment.trim())
            if (res?.error) {
                setError(res.error)
            } else {
                setIsDenied(true)
                setShowDenyModal(false)
            }
        } catch (err: any) {
            setError(err.message || 'Denial failed')
        } finally {
            setIsLoading(false)
        }
    }

    if (isApproved) {
        return (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-5 flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0" />
                <div>
                    <h4 className="text-green-900 font-bold text-sm">Room Approved & Published!</h4>
                    <p className="text-green-700 text-xs">₹50 wallet credit unlocked for referrer.</p>
                </div>
            </div>
        )
    }

    if (isDenied) {
        return (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-center gap-3">
                <XCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
                <div>
                    <h4 className="text-red-900 font-bold text-sm">Listing Rejected</h4>
                    <p className="text-red-700 text-xs">Reason: "{denialComment}"</p>
                </div>
            </div>
        )
    }

    return (
        <div className="bg-white border border-orange-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
            {/* Header summary */}
            <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                        <span className="px-2.5 py-0.5 bg-orange-100 text-orange-700 border border-orange-200 rounded-full text-[10px] font-bold uppercase tracking-wider">
                            Pending Verification
                        </span>
                        {room.room_type && (
                            <span className="px-2.5 py-0.5 bg-gray-100 text-gray-700 rounded-full text-[10px] font-bold">
                                {room.room_type}
                            </span>
                        )}
                        {room.tenant_type && (
                            <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 rounded-full text-[10px] font-bold">
                                {room.tenant_type}
                            </span>
                        )}
                    </div>

                    <h3 className="font-black text-gray-900 text-lg leading-snug">{room.title}</h3>
                    <p className="text-xs text-gray-500 font-bold flex items-center gap-1 mt-1">
                        <IndianRupee className="w-3.5 h-3.5 text-green-600" /> ₹{room.rent_monthly}/mo 
                        {room.security_deposit ? ` · Deposit: ₹${room.security_deposit}` : ''}
                    </p>
                    
                    <div className="flex items-center gap-1.5 text-xs text-gray-600 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                        <span>{room.address} {room.landmark ? `(${room.landmark})` : ''}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-2 font-medium">
                        <span className="flex items-center gap-1">
                            <User className="w-3.5 h-3.5 text-orange-500" />
                            <strong>{room.profiles?.full_name || 'Referrer User'}</strong>
                        </span>
                        {room.profiles?.phone && (
                            <span className="flex items-center gap-1 text-gray-600">
                                <Phone className="w-3 h-3 text-green-600" />
                                {room.profiles.phone}
                            </span>
                        )}
                        {room.profiles?.email && (
                            <span className="flex items-center gap-1 text-gray-600">
                                <Mail className="w-3 h-3 text-blue-600" />
                                {room.profiles.email}
                            </span>
                        )}
                    </div>
                </div>

                {/* Right side actions */}
                <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleApprove}
                            disabled={isLoading}
                            className="bg-green-600 hover:bg-green-700 text-white font-bold px-3.5 py-2 rounded-xl text-xs transition-colors shadow-sm disabled:opacity-50 flex items-center gap-1.5"
                        >
                            <CheckCircle2 className="w-4 h-4" /> Approve
                        </button>

                        <button
                            onClick={() => setShowDenyModal(!showDenyModal)}
                            disabled={isLoading}
                            className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-bold px-3.5 py-2 rounded-xl text-xs transition-colors disabled:opacity-50 flex items-center gap-1.5"
                        >
                            <XCircle className="w-4 h-4" /> Deny
                        </button>
                    </div>

                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="text-xs text-orange-600 font-bold hover:underline flex items-center gap-1 mt-1"
                    >
                        {isExpanded ? (
                            <>Hide Full Details <ChevronUp className="w-3.5 h-3.5" /></>
                        ) : (
                            <>View Full Details & Photos ({room.images?.length || 0}) <ChevronDown className="w-3.5 h-3.5" /></>
                        )}
                    </button>
                </div>
            </div>

            {error && <p className="text-red-600 text-xs font-bold mt-2 bg-red-50 border border-red-100 rounded-lg p-2">{error}</p>}

            {/* Inline Denial Reason Comment Box */}
            {showDenyModal && (
                <form onSubmit={handleDenySubmit} className="mt-4 p-4 bg-red-50/70 border border-red-200 rounded-xl space-y-3 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                        <label className="text-xs font-black text-red-900 flex items-center gap-1.5">
                            <XCircle className="w-4 h-4 text-red-600" /> Specify Rejection Reason (Visible to Referrer)
                        </label>
                        <button 
                            type="button" 
                            onClick={() => setShowDenyModal(false)}
                            className="text-xs font-bold text-gray-400 hover:text-gray-600"
                        >
                            Cancel
                        </button>
                    </div>
                    <textarea
                        value={denialComment}
                        onChange={(e) => setDenialComment(e.target.value)}
                        placeholder="e.g. Blurry room photos, missing landmark detail, or invalid owner phone number."
                        rows={2}
                        className="w-full text-xs p-3 rounded-lg border border-red-200 focus:outline-none focus:ring-2 focus:ring-red-400 text-gray-800 font-medium"
                        required
                    />
                    <div className="flex justify-end gap-2">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2 rounded-lg text-xs shadow-sm disabled:opacity-50"
                        >
                            {isLoading ? 'Submitting...' : 'Confirm Deny Listing'}
                        </button>
                    </div>
                </form>
            )}

            {/* Expanded Full Inspection View */}
            {isExpanded && (
                <div className="mt-4 pt-4 border-t border-gray-100 space-y-4 text-xs bg-gray-50/70 p-4 rounded-xl">
                    {/* Description */}
                    {room.description && (
                        <div>
                            <span className="font-bold text-gray-500 uppercase tracking-wider block mb-1">Description</span>
                            <p className="text-gray-700 bg-white p-3 rounded-lg border border-gray-200 leading-relaxed font-medium">
                                {room.description}
                            </p>
                        </div>
                    )}

                    {/* Amenities */}
                    {room.amenities && room.amenities.length > 0 && (
                        <div>
                            <span className="font-bold text-gray-500 uppercase tracking-wider block mb-1">Amenities</span>
                            <div className="flex flex-wrap gap-1.5">
                                {room.amenities.map((item, idx) => (
                                    <span key={idx} className="bg-white text-gray-700 border border-gray-200 px-2.5 py-1 rounded-md text-[11px] font-semibold">
                                        ✓ {item}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Image Previews */}
                    {room.images && room.images.length > 0 ? (
                        <div>
                            <span className="font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1 mb-2">
                                <ImageIcon className="w-3.5 h-3.5 text-gray-400" /> Uploaded Photos ({room.images.length})
                            </span>
                            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
                                {room.images.map((imgUrl, idx) => (
                                    <a 
                                        key={idx} 
                                        href={imgUrl} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="group relative aspect-square bg-gray-200 rounded-lg overflow-hidden border border-gray-200 shadow-sm block"
                                    >
                                        <img src={imgUrl} alt={`Room photo ${idx+1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                                        <span className="absolute bottom-1 right-1 bg-black/60 text-white text-[9px] px-1.5 py-0.5 rounded font-mono">
                                            #{idx+1}
                                        </span>
                                    </a>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <p className="text-gray-400 font-bold italic">No photos uploaded for this listing.</p>
                    )}
                </div>
            )}
        </div>
    )
}
