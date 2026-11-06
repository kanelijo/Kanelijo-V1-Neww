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
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-xs font-bold transition-all shadow-2xs"
            title="Share this listing"
        >
            {copied ? (
                <>
                    <Check className="w-3.5 h-3.5 text-green-600" />
                    <span className="text-green-700">Link Copied!</span>
                </>
            ) : (
                <>
                    <Share2 className="w-3.5 h-3.5 text-stone-500" />
                    <span>Share</span>
                </>
            )}
        </button>
    )
}
