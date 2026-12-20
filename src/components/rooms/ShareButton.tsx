'use client'

import { useState } from 'react'
// Icons replaced with Font Awesome

interface ShareButtonProps {
    title: string
    text: string
    url: string
    className?: string
    variant?: 'icon' | 'full'
    // Rich share data (optional — for detailed WhatsApp messages)
    rent?: number
    deposit?: number
    location?: string
    roomType?: string
    ownerName?: string
    imageUrl?: string
}

export default function ShareButton({ title, text, url, className = "", variant = 'icon', rent, deposit, location, roomType, ownerName, imageUrl }: ShareButtonProps) {
    const [isSharing, setIsSharing] = useState(false)
    const [copied, setCopied] = useState(false)
    const [showFallback, setShowFallback] = useState(false)

    // Ensure we have an absolute URL
    const absoluteUrl = typeof window !== 'undefined' 
        ? (url.startsWith('http') ? url : `${window.location.origin}${url}`)
        : url

    const handleShare = async (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()

        if (isSharing) return

        // Check if Web Share API is fully supported
        if (navigator.share && navigator.canShare && navigator.canShare({ title, text, url: absoluteUrl })) {
            setIsSharing(true)
            try {
                const richText = (rent || location || roomType) ? buildRichMessage() : text
                await navigator.share({
                    title: title,
                    text: richText,
                    url: absoluteUrl,
                })
            } catch (error) {
                // User aborted or another error occurred, silently fail or open fallback
                console.log('Share error or abort:', error)
            } finally {
                setIsSharing(false)
            }
        } else {
            // Fallback for desktop/unsupported browsers: Open our custom modal
            setShowFallback(true)
        }
    }

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(absoluteUrl)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch (err) {
            console.error('Failed to copy', err)
        }
    }

    // Build a rich descriptive message for WhatsApp sharing
    const buildRichMessage = () => {
        const lines: string[] = []
        lines.push(`🏠 *${title}*`)
        lines.push('')
        if (location) lines.push(`📍 Location: ${location}`)
        if (rent) lines.push(`💰 Rent: ₹${rent.toLocaleString('en-IN')}/month`)
        if (deposit) lines.push(`🔐 Deposit: ₹${deposit.toLocaleString('en-IN')}`)
        if (roomType) lines.push(`🏷️ Type: ${roomType}`)
        if (ownerName) lines.push(`👤 Owner: ${ownerName}`)
        lines.push('')
        lines.push('✅ Verified on Kanelijo — Zero Brokerage!')
        lines.push('')
        lines.push(`👉 See photos & full details:`)
        lines.push(absoluteUrl)
        return lines.join('\n')
    }

    const shareToWhatsApp = () => {
        const message = (rent || location || roomType) ? buildRichMessage() : `${title} - ${text} \n\nCheck it out here: ${absoluteUrl}`
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`
        window.open(whatsappUrl, '_blank')
    }

    return (
        <>
            <button
                type="button"
                onClick={handleShare}
                disabled={isSharing}
                className={`transition-all hover:scale-105 active:scale-95 ${className}`}
                aria-label="Share this room"
            >
                {variant === 'icon' ? (
                    <div className="w-9 h-9 flex items-center justify-center bg-[var(--bg-surface-elevated)] backdrop-blur-xl rounded-full shadow-sm border border-[var(--border-glass)] hover:bg-[var(--bg-surface)] hover:border-[#FF9F0A]/40 text-[var(--text-primary)] transition-colors">
                        <i className="fa-solid fa-share-nodes text-sm" />
                    </div>
                ) : (
                    <div className="flex items-center gap-2 px-4 py-2 bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-full font-medium text-sm transition-colors">
                        <i className="fa-solid fa-share-nodes text-sm" /> Share
                    </div>
                )}
            </button>

            {/* Custom Fallback Modal for Desktop */}
            {showFallback && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B0B0F]/60 backdrop-blur-md animate-in fade-in" onClick={() => setShowFallback(false)}>
                    <div 
                        className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[24px] p-6 w-full max-w-sm shadow-[var(--shadow-glass)] animate-in zoom-in-95"
                        onClick={e => e.stopPropagation()}
                    >
                        <h3 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-1.5">Share this listing</h3>
                        <p className="text-sm text-[var(--text-secondary)] mb-4">Send this listing link to a friend</p>

                        {imageUrl && (
                            <div className="mb-4 flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                                <img
                                    src={imageUrl}
                                    alt={title}
                                    className="h-14 w-16 rounded-lg object-cover shrink-0 bg-[var(--bg-surface)]"
                                />
                                <div className="min-w-0 flex-1 text-left">
                                    <p className="truncate text-xs font-semibold text-[var(--text-primary)]">{title}</p>
                                    {rent ? (
                                        <p className="text-[11px] font-medium text-[#FF6B4A] tabular-nums mt-0.5">₹{rent.toLocaleString('en-IN')}/mo</p>
                                    ) : null}
                                    {location && (
                                        <p className="truncate text-[11px] text-[var(--text-secondary)] mt-0.5">{location}</p>
                                    )}
                                </div>
                            </div>
                        )}
                        
                        <div className="space-y-3">
                            <button 
                                type="button"
                                onClick={shareToWhatsApp}
                                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#30D158] hover:brightness-95 text-white font-semibold rounded-full transition-all"
                            >
                                <i className="fa-brands fa-whatsapp text-lg" /> WhatsApp
                            </button>
                            
                            <button 
                                type="button"
                                onClick={copyToClipboard}
                                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[var(--bg-canvas)] hover:border-[#FF9F0A]/40 text-[var(--text-primary)] border border-[var(--border-subtle)] font-medium rounded-full transition-colors"
                            >
                                {copied ? <i className="fa-solid fa-check text-[#30D158] text-base" /> : <i className="fa-solid fa-copy text-base text-[var(--text-secondary)]" />}
                                {copied ? 'Copied to Clipboard!' : 'Copy Link'}
                            </button>
                        </div>
                        
                        <button 
                            type="button"
                            onClick={() => setShowFallback(false)}
                            className="mt-5 w-full py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </>
    )
}
