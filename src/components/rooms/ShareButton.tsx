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
}

export default function ShareButton({ title, text, url, className = "", variant = 'icon', rent, deposit, location, roomType, ownerName }: ShareButtonProps) {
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
                onClick={handleShare}
                disabled={isSharing}
                className={`transition-all hover:scale-105 active:scale-95 ${className}`}
                aria-label="Share this room"
            >
                {variant === 'icon' ? (
                    <div className="p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-sm border border-gray-100/50 hover:bg-gray-100 text-gray-700">
                        <i className="fa-solid fa-share-nodes text-base" />
                    </div>
                ) : (
                    <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 rounded-xl font-bold text-sm">
                        <i className="fa-solid fa-share-nodes text-sm" /> Share
                    </div>
                )}
            </button>

            {/* Custom Fallback Modal for Desktop */}
            {showFallback && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in" onClick={() => setShowFallback(false)}>
                    <div 
                        className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-in zoom-in-95"
                        onClick={e => e.stopPropagation()}
                    >
                        <h3 className="text-xl font-black text-gray-900 mb-2">Share this property</h3>
                        <p className="text-sm text-gray-500 font-medium mb-6">Send this room to a friend</p>
                        
                        <div className="space-y-3">
                            <button 
                                onClick={shareToWhatsApp}
                                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#25D366] hover:bg-[#1DA851] text-white font-bold rounded-xl transition-colors"
                            >
                                <i className="fa-brands fa-whatsapp text-lg" /> WhatsApp
                            </button>
                            
                            <button 
                                onClick={copyToClipboard}
                                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-50 hover:bg-gray-100 text-gray-900 border border-gray-200 font-bold rounded-xl transition-colors"
                            >
                                {copied ? <i className="fa-solid fa-check text-green-600 text-base" /> : <i className="fa-solid fa-copy text-base" />}
                                {copied ? 'Copied to Clipboard!' : 'Copy Link'}
                            </button>
                        </div>
                        
                        <button 
                            onClick={() => setShowFallback(false)}
                            className="mt-6 w-full py-2 text-sm font-bold text-gray-500 hover:text-gray-900"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </>
    )
}
