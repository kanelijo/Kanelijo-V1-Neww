'use client'

import React, { useState } from 'react'
import { approvePendingRoom, denyPendingRoom } from '@/app/admin/actions'
import { CheckCircle2, XCircle, MapPin, IndianRupee, User, Phone, Mail, ChevronDown, ChevronUp, Image as ImageIcon, CreditCard, ShieldCheck } from 'lucide-react'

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
        owner_name?: string
        owner_phone?: string
        created_at: string
        owner_id: string
        profiles?: {
            full_name?: string
            phone?: string
            email?: string
        }
        referrer_profiles?: {
            upi_id?: string
            phonepe_number?: string
            bank_account_name?: string
        }
    }
    onStatusChange?: (roomId: string, status: 'Available' | 'Rejected') => void
}

export default function AdminRoomApproval({ room, onStatusChange }: PendingRoomProps) {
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
                if (onStatusChange) {
                    setTimeout(() => {
                        onStatusChange(room.id, 'Available')
                    }, 1200)
                }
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
                if (onStatusChange) {
                    setTimeout(() => {
                        onStatusChange(room.id, 'Rejected')
                    }, 1200)
                }
            }
        } catch (err: any) {
            setError(err.message || 'Denial failed')
        } finally {
            setIsLoading(false)
        }
    }

    if (isApproved) {
        return (
            <div className="bg-[#30D158]/10 border border-[#30D158]/25 rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#30D158] flex-shrink-0" />
                    <div>
                        <h4 className="text-[var(--text-primary)] font-semibold text-sm">Room Approved &amp; Payout Released!</h4>
                        <p className="text-[#30D158] text-xs tabular-nums">Listing is now live (Available) and ₹50 credit is completed.</p>
                    </div>
                </div>
                <span className="px-2.5 py-0.5 bg-[#30D158]/15 text-[#30D158] border border-[#30D158]/25 rounded-full font-semibold text-xs">✓ Approved</span>
            </div>
        )
    }

    if (isDenied) {
        return (
            <div className="bg-[#FF375F]/10 border border-[#FF375F]/25 rounded-xl p-4 flex items-center gap-3">
                <XCircle className="w-5 h-5 text-[#FF375F] flex-shrink-0" />
                <div>
                    <h4 className="text-[var(--text-primary)] font-semibold text-sm">Listing &amp; Payout Rejected</h4>
                    <p className="text-[#FF375F] text-xs">Reason: &ldquo;{denialComment}&rdquo;</p>
                </div>
            </div>
        )
    }

    const referrerPayout = room.referrer_profiles

    return (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[rgba(255,159,10,0.34)] rounded-xl p-5 transition-all">
            {/* Header summary */}
            <div className="flex flex-col lg:flex-row justify-between items-start gap-4">
                <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 bg-[#FFB340]/14 text-[#FFB340] border border-[#FFB340]/30 rounded-full text-[10px] font-semibold uppercase tracking-wider">
                            Pending Review &amp; Payout
                        </span>
                        {room.room_type && (
                            <span className="px-2.5 py-0.5 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-full text-[10px] font-semibold">
                                {room.room_type}
                            </span>
                        )}
                        {room.tenant_type && (
                            <span className="px-2.5 py-0.5 bg-[#FF9F0A]/12 border border-[#FF9F0A]/25 text-[#FF9F0A] rounded-full text-[10px] font-semibold">
                                {room.tenant_type}
                            </span>
                        )}
                    </div>

                    <h3 className="font-semibold text-[var(--text-primary)] text-base tracking-[-0.01em] leading-snug">{room.title}</h3>
                    <p className="text-xs text-[var(--text-primary)] font-semibold flex items-center gap-1 tabular-nums">
                        <IndianRupee className="w-3.5 h-3.5 text-[#30D158]" /> Rent: ₹{room.rent_monthly}/mo 
                        {room.security_deposit ? ` · Deposit: ₹${room.security_deposit}` : ''}
                    </p>
                    
                    <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                        <MapPin className="w-3.5 h-3.5 text-[#FF9F0A] flex-shrink-0" />
                        <span>{room.address} {room.landmark ? `(${room.landmark})` : ''}</span>
                    </div>

                    {/* TWO CONTACT BOXES: Landlord Owner Info vs Lister Referrer Info */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 pt-3 border-t border-[var(--border-subtle)] text-xs">
                        {/* Box 1: Actual Room Owner / Landlord */}
                        <div className="bg-[var(--bg-canvas)] p-3 rounded-lg border border-[var(--border-subtle)] space-y-1">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#FF9F0A] flex items-center gap-1">
                                Property Owner (Landlord)
                            </span>
                            <p className="font-semibold text-[var(--text-primary)]">{room.owner_name || 'Not Provided'}</p>
                            <p className="text-[var(--text-secondary)] font-medium flex items-center gap-1 tabular-nums">
                                <Phone className="w-3 h-3 text-[#30D158]" />
                                {room.owner_phone || 'N/A'}
                            </p>
                        </div>

                        {/* Box 2: Lister Student (Referrer) */}
                        <div className="bg-[var(--bg-canvas)] p-3 rounded-lg border border-[var(--border-subtle)] space-y-1">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#AF52DE] flex items-center gap-1">
                                Lister Student (Referrer)
                            </span>
                            <p className="font-semibold text-[var(--text-primary)]">{room.profiles?.full_name || 'Referrer Student'}</p>
                            {room.profiles?.phone && (
                                <p className="text-[var(--text-secondary)] font-medium flex items-center gap-1 tabular-nums">
                                    <Phone className="w-3 h-3 text-[#30D158]" /> {room.profiles.phone}
                                </p>
                            )}
                            {room.profiles?.email && (
                                <p className="text-[var(--text-secondary)] text-[11px] truncate flex items-center gap-1">
                                    <Mail className="w-3 h-3 text-[#FF9F0A]" /> {room.profiles.email}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Referrer Payout Credentials */}
                    {referrerPayout && (
                        <div className="bg-[#30D158]/10 p-3 rounded-lg border border-[#30D158]/25 text-xs flex flex-wrap items-center justify-between gap-2 mt-2">
                            <div className="flex items-center gap-1.5">
                                <CreditCard className="w-4 h-4 text-[#30D158]" />
                                <span className="font-semibold text-[var(--text-primary)]">Referrer Payout Details:</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 font-mono font-semibold text-[var(--text-primary)] text-[11px] tabular-nums">
                                {referrerPayout.upi_id && <span>UPI: <strong className="text-[#30D158]">{referrerPayout.upi_id}</strong></span>}
                                {referrerPayout.phonepe_number && <span>PhonePe: <strong>{referrerPayout.phonepe_number}</strong></span>}
                                {referrerPayout.bank_account_name && <span>Bank: <strong>{referrerPayout.bank_account_name}</strong></span>}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right side actions */}
                <div className="flex flex-col items-stretch sm:items-end gap-2 w-full lg:w-auto">
                    <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
                        <button
                            onClick={handleApprove}
                            disabled={isLoading}
                            className="w-full sm:w-auto h-9 bg-[#30D158] hover:brightness-105 text-white font-semibold px-4 rounded-lg text-xs transition-all disabled:opacity-50 flex items-center justify-center gap-1.5"
                        >
                            <CheckCircle2 className="w-4 h-4" /> Approve Room &amp; Payout
                        </button>

                        <button
                            onClick={() => setShowDenyModal(!showDenyModal)}
                            disabled={isLoading}
                            className="w-full sm:w-auto h-9 bg-[#FF375F]/12 hover:bg-[#FF375F]/20 text-[#FF375F] border border-[#FF375F]/25 font-semibold px-4 rounded-lg text-xs transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
                        >
                            <XCircle className="w-4 h-4" /> Deny Listing
                        </button>
                    </div>

                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="text-xs text-[#FF9F0A] font-semibold hover:underline flex items-center justify-end gap-1 mt-1 tabular-nums"
                    >
                        {isExpanded ? (
                            <>Hide Full Details <ChevronUp className="w-3.5 h-3.5" /></>
                        ) : (
                            <>View Photos &amp; Amenities ({room.images?.length || 0}) <ChevronDown className="w-3.5 h-3.5" /></>
                        )}
                    </button>
                </div>
            </div>

            {error && <p className="text-[#FF375F] text-xs font-semibold mt-2 bg-[#FF375F]/10 border border-[#FF375F]/25 rounded-lg p-2">{error}</p>}

            {/* Inline Denial Reason Comment Box */}
            {showDenyModal && (
                <form onSubmit={handleDenySubmit} className="mt-4 p-4 bg-[#FF375F]/10 border border-[#FF375F]/25 rounded-xl space-y-3 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-[#FF375F] flex items-center gap-1.5">
                            <XCircle className="w-4 h-4" /> Rejection Reason (Visible on Referrer Dashboard)
                        </label>
                        <button 
                            type="button" 
                            onClick={() => setShowDenyModal(false)}
                            className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                            Cancel
                        </button>
                    </div>
                    <textarea
                        value={denialComment}
                        onChange={(e) => setDenialComment(e.target.value)}
                        placeholder="e.g. Invalid owner contact number, blurry room photos, or duplicate listing."
                        rows={2}
                        className="w-full text-xs p-3 rounded-lg border border-[#FF375F]/30 bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[#FF375F] font-medium"
                        required
                    />
                    <div className="flex justify-end gap-2">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="h-8 bg-[#FF375F] hover:brightness-110 text-white font-semibold px-4 rounded-lg text-xs transition-all disabled:opacity-50"
                        >
                            {isLoading ? 'Submitting...' : 'Confirm Reject Listing'}
                        </button>
                    </div>
                </form>
            )}

            {/* Expanded Full Inspection View */}
            {isExpanded && (
                <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] space-y-4 text-xs bg-[var(--bg-canvas)]/60 p-4 rounded-xl">
                    {/* Description */}
                    {room.description && (
                        <div>
                            <span className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block mb-1">Description</span>
                            <p className="text-[var(--text-primary)] bg-[var(--bg-surface)] p-3 rounded-lg border border-[var(--border-subtle)] leading-relaxed">
                                {room.description}
                            </p>
                        </div>
                    )}

                    {/* Amenities */}
                    {room.amenities && room.amenities.length > 0 && (
                        <div>
                            <span className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block mb-1">Amenities</span>
                            <div className="flex flex-wrap gap-1.5">
                                {room.amenities.map((item, idx) => (
                                    <span key={idx} className="bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] px-2.5 py-1 rounded-md text-[11px] font-medium">
                                        ✓ {item}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Image Previews */}
                    {room.images && room.images.length > 0 ? (
                        <div>
                            <span className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-1 mb-2 tabular-nums">
                                <ImageIcon className="w-3.5 h-3.5" /> Uploaded Photos ({room.images.length})
                            </span>
                            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
                                {room.images.map((imgUrl, idx) => (
                                    <a 
                                        key={idx} 
                                        href={imgUrl} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="group relative aspect-square bg-[var(--bg-surface)] rounded-lg overflow-hidden border border-[var(--border-subtle)] block"
                                    >
                                        <img src={imgUrl} alt={`Room photo ${idx+1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                                        <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] px-1.5 py-0.5 rounded font-mono tabular-nums">
                                            #{idx+1}
                                        </span>
                                    </a>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <p className="text-[var(--text-secondary)] font-medium italic">No photos uploaded for this listing.</p>
                    )}
                </div>
            )}
        </div>
    )
}
