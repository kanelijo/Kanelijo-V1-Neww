'use client'

import { useState } from 'react'
import { Share2, MessageCircle, Check } from 'lucide-react'

interface Props {
    title: string
    slug: string
}

export default function BlogShareActions({ title, slug }: Props) {
    const [copied, setCopied] = useState(false)
    const url = typeof window !== 'undefined' ? `${window.location.origin}/blog/${slug}` : `https://kanelijo.com/blog/${slug}`

    const handleShare = async () => {
        if (typeof navigator !== 'undefined' && navigator.share) {
            try {
                await navigator.share({
                    title: title,
                    text: `Read "${title}" on Kanelijo`,
                    url: url
                })
                return
            } catch {
                // fall through to clipboard copy if user dismissed
            }
        }

        try {
            await navigator.clipboard.writeText(url)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch {
            // fallback
        }
    }

    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(`Check out this story on Kanelijo: "${title}"\n\n${url}`)}`

    return (
        <div className="flex items-center gap-1.5 shrink-0">
            {/* WhatsApp Icon */}
            <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-[#25D366]/15 hover:bg-[#25D366]/25 text-[#128C7E] flex items-center justify-center transition-transform active:scale-95"
                title="Share on WhatsApp"
                aria-label="Share on WhatsApp"
            >
                <MessageCircle className="w-4 h-4 fill-current" />
            </a>

            {/* Share / Copy Icon */}
            <button
                onClick={handleShare}
                className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center transition-transform active:scale-95 relative"
                title="Share this article"
                aria-label="Share this article"
            >
                {copied ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                    <Share2 className="w-4 h-4" />
                )}
                {copied && (
                    <span className="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-stone-900 text-white text-[9px] font-bold rounded shadow-xs whitespace-nowrap">
                        Copied!
                    </span>
                )}
            </button>
        </div>
    )
}
