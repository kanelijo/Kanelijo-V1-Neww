'use client'

import { useState } from 'react'
import { Share2, Check } from 'lucide-react'

export default function SharePropertyButton({ title }: { title: string }) {
    const [copied, setCopied] = useState(false)

    const handleShare = async () => {
        if (typeof window === 'undefined') return

        const shareData = {
            title: title,
            text: `Check out this property on Kanelijo: ${title}`,
            url: window.location.href,
        }

        if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
            try {
                await navigator.share(shareData)
                return
            } catch (err) {
                // User dismissed or share failed, fallback to copy
            }
        }

        try {
            await navigator.clipboard.writeText(window.location.href)
            setCopied(true)
            setTimeout(() => setCopied(false), 2500)
        } catch (err) {
            console.error('Clipboard copy failed:', err)
        }
    }

    return (
        <button
            type="button"
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[#B24B2B]/40 text-[var(--text-primary)] text-xs font-medium transition-all shadow-sm"
            title="Share this listing"
        >
            {copied ? (
                <>
                    <Check className="w-3.5 h-3.5 text-[#4B6B46] dark:text-[#81A97B]" />
                    <span className="text-[#4B6B46] dark:text-[#81A97B]">Link Copied!</span>
                </>
            ) : (
                <>
                    <Share2 className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                    <span>Share</span>
                </>
            )}
        </button>
    )
}
