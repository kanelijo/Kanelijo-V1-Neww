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
            <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white flex items-center justify-center transition-colors"
                title="Share on WhatsApp"
                aria-label="Share on WhatsApp"
            >
                <i className="fa-brands fa-whatsapp text-white text-base" aria-hidden="true" />
            </a>

            <button
                type="button"
                onClick={handleShare}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)] flex items-center justify-center transition-colors relative"
                title="Share or copy article link"
                aria-label="Share or copy article link"
            >
                {copied ? (
                    <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#4B6B46] dark:text-[#81A97B] stroke-[2.5]" aria-hidden="true" />
                ) : (
                    <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2]" aria-hidden="true" />
                )}
                {copied && (
                    <span className="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] text-[10px] font-medium rounded whitespace-nowrap pointer-events-none">
                        Copied
                    </span>
                )}
            </button>
        </div>
    )
}
