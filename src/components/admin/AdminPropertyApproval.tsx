'use client'

import React, { useState } from 'react'
import { approvePendingProperty, denyPendingProperty } from '@/app/admin/actions'
import {
    CheckCircle2,
    XCircle,
    MapPin,
    IndianRupee,
    User,
    Phone,
    Building2,
    ChevronDown,
    ChevronUp,
    Image as ImageIcon,
    ExternalLink,
} from 'lucide-react'

interface PendingPropertyProps {
    property: {
        id: string
        title: string
        description?: string
        property_type?: string
        listing_type?: string
        price: number
        address?: string
        city?: string
        images?: string[]
        contact_name?: string
        contact_phone?: string
        contact_whatsapp?: string
        created_at: string
        user_id: string
        profiles?: {
            full_name?: string
            phone?: string
            email?: string
        }
    }
    onStatusChange?: (propertyId: string, status: 'active' | 'rejected') => void
}

export default function AdminPropertyApproval({ property, onStatusChange }: PendingPropertyProps) {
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
            const res = await approvePendingProperty(property.id)
            if (res?.error) {
                setError(res.error)
            } else {
                setIsApproved(true)
                if (onStatusChange) {
                    setTimeout(() => onStatusChange(property.id, 'active'), 1000)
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
        setIsLoading(true)
        setError('')
        try {
            const res = await denyPendingProperty(property.id, denialComment.trim())
            if (res?.error) {
                setError(res.error)
            } else {
                setIsDenied(true)
                setShowDenyModal(false)
                if (onStatusChange) {
                    setTimeout(() => onStatusChange(property.id, 'rejected'), 1000)
                }
            }
        } catch (err: any) {
            setError(err.message || 'Rejection failed')
        } finally {
            setIsLoading(false)
        }
    }

    if (isApproved) {
        return (
            <div className="bg-[#30D158]/10 border border-[#30D158]/25 rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#30D158]" />
                    <div>
                        <p className="text-sm font-semibold text-[#30D158]">Property Approved &amp; Live</p>
                        <p className="text-xs text-[var(--text-secondary)]">{property.title} is now visible on /properties.</p>
                    </div>
                </div>
            </div>
        )
    }

    if (isDenied) {
        return (
            <div className="bg-[#FF375F]/10 border border-[#FF375F]/25 rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <XCircle className="w-5 h-5 text-[#FF375F]" />
                    <div>
                        <p className="text-sm font-semibold text-[#FF375F]">Property Rejected</p>
                        <p className="text-xs text-[var(--text-secondary)]">{property.title} was hidden from public listings.</p>
                    </div>
                </div>
            </div>
        )
    }

    const coverImage = property.images && property.images.length > 0 ? property.images[0] : null
    const ownerName = property.contact_name || property.profiles?.full_name || 'User'
    const ownerPhone = property.contact_phone || property.profiles?.phone || ''

    return (
        <div className="bg-[var(--bg-canvas)] border border-[rgba(255,159,10,0.3)] rounded-xl overflow-hidden">
            <div className="p-4 flex flex-col md:flex-row md:items-center gap-4">
                {/* Thumbnail */}
                <div className="w-full md:w-28 h-24 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden flex-shrink-0 flex items-center justify-center">
                    {coverImage ? (
                        <img src={coverImage} alt={property.title} className="w-full h-full object-cover" />
                    ) : (
                        <ImageIcon className="w-6 h-6 text-[var(--text-secondary)] opacity-50" />
                    )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#FF9F0A]/15 text-[#FF9F0A] border border-[#FF9F0A]/30">
                            <Building2 className="w-3 h-3" /> Property
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                            {property.property_type || 'Property'} · {property.listing_type === 'rent' ? 'Rent' : 'Sale'}
                        </span>
                    </div>

                    <h4 className="text-sm sm:text-base font-semibold text-[var(--text-primary)] truncate">
                        {property.title}
                    </h4>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-secondary)] mt-1">
                        <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] tabular-nums">
                            <IndianRupee className="w-3 h-3 text-[#FF9F0A]" />
                            {Number(property.price || 0).toLocaleString('en-IN')}
                        </span>
                        <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 text-[#FF6B4A]" />
                            {[property.address, property.city].filter(Boolean).join(', ')}
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {ownerName}
                        </span>
                        {ownerPhone && (
                            <a href={`tel:${ownerPhone}`} className="inline-flex items-center gap-1 text-[#FF9F0A] hover:underline tabular-nums">
                                <Phone className="w-3 h-3" />
                                {ownerPhone}
                            </a>
                        )}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap flex-shrink-0">
                    <a
                        href={`/properties/${property.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] text-xs font-semibold inline-flex items-center gap-1"
                    >
                        <ExternalLink className="w-3.5 h-3.5" /> Preview
                    </a>
                    <button
                        type="button"
                        onClick={() => setShowDenyModal(!showDenyModal)}
                        disabled={isLoading}
                        className="h-9 px-3.5 rounded-lg bg-[#FF375F]/12 text-[#FF375F] border border-[#FF375F]/25 hover:bg-[#FF375F]/20 text-xs font-semibold disabled:opacity-50"
                    >
                        Reject
                    </button>
                    <button
                        type="button"
                        onClick={handleApprove}
                        disabled={isLoading}
                        className="h-9 px-4 rounded-lg bg-[#30D158] text-white hover:brightness-105 text-xs font-semibold disabled:opacity-50"
                    >
                        {isLoading ? 'Working...' : 'Approve'}
                    </button>
                    <button
                        type="button"
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="h-9 w-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        aria-label="Toggle property details"
                    >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                </div>
            </div>

            {error && (
                <div className="px-4 pb-3 text-xs font-semibold text-[#FF375F]">{error}</div>
            )}

            {showDenyModal && (
                <form onSubmit={handleDenySubmit} className="px-4 pb-4 border-t border-[var(--border-subtle)] pt-3 flex flex-col sm:flex-row gap-2">
                    <input
                        type="text"
                        value={denialComment}
                        onChange={(e) => setDenialComment(e.target.value)}
                        placeholder="Optional rejection reason (logged for team)"
                        className="flex-1 h-9 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[#FF375F]"
                    />
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="h-9 px-4 rounded-lg bg-[#FF375F] text-white text-xs font-semibold disabled:opacity-50"
                    >
                        Confirm Reject
                    </button>
                </form>
            )}

            {isExpanded && (
                <div className="px-4 pb-4 pt-3 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] space-y-2">
                    {property.description && (
                        <p className="leading-relaxed whitespace-pre-line text-[var(--text-primary)]">{property.description}</p>
                    )}
                    <p>
                        Submitted: {new Date(property.created_at).toLocaleString('en-IN')}
                        {property.profiles?.email ? ` · ${property.profiles.email}` : ''}
                        {property.contact_whatsapp ? ` · WhatsApp: ${property.contact_whatsapp}` : ''}
                    </p>
                </div>
            )}
        </div>
    )
}
