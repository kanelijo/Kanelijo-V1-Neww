'use client'

import { useState } from 'react'
import { Share2, Check } from 'lucide-react'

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
                    text: `Read "${title}" on The Kanelijo Gazette`,
                    url: url
                })
                return
            } catch {
                // fall through to clipboard copy if dismissed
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

    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(`*${title}*\n\nRead on The Kanelijo Gazette:\n${url}`)}`

    return (
        <div className="flex items-center gap-1.5 shrink-0">
            {/* Real Official WhatsApp Icon */}
            <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white flex items-center justify-center transition-all shadow-2xs hover:shadow-xs active:scale-95"
                title="Share on WhatsApp"
                aria-label="Share on WhatsApp"
            >
                <i className="fa-brands fa-whatsapp text-white text-base" aria-hidden="true" />
            </a>

            {/* Share / Copy Link Icon */}
            <button
                onClick={handleShare}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center transition-all shadow-2xs hover:shadow-xs active:scale-95 relative"
                title="Share or copy article link"
                aria-label="Share or copy article link"
            >
                {copied ? (
                    <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 stroke-[2.5]" />
                ) : (
                    <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2]" />
                )}
                {copied && (
                    <span className="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-stone-900 text-white text-[9px] font-bold rounded shadow-xs whitespace-nowrap pointer-events-none">
                        Copied!
                    </span>
                )}
            </button>
        </div>
    )
}
