'use client'

import { useState } from 'react'
import { Share2, MessageCircle, Copy, Check, Twitter } from 'lucide-react'

interface Props {
    title: string
    slug: string
}

export default function BlogShareActions({ title, slug }: Props) {
    const [copied, setCopied] = useState(false)
    const url = typeof window !== 'undefined' ? `${window.location.origin}/blog/${slug}` : `https://kanelijo.com/blog/${slug}`

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(url)
            setCopied(true)
            setTimeout(() => setCopied(false), 2500)
        } catch {
            // fallback
        }
    }

    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(`Check out this story on Kanelijo Gazette: "${title}"\n\n${url}`)}`
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(`"${title}" on Kanelijo Gazette`)}&url=${encodeURIComponent(url)}`

    return (
        <div className="flex items-center gap-1.5 shrink-0">
            {/* WhatsApp Share */}
            <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#128C7E] text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                title="Share on WhatsApp"
            >
                <MessageCircle className="w-3 h-3 fill-current" />
                <span>WhatsApp</span>
            </a>

            {/* Twitter / X */}
            <a
                href={twitterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                title="Share on X"
            >
                <Twitter className="w-3 h-3 fill-current" />
                <span className="hidden sm:inline">Post</span>
            </a>

            {/* Copy Link */}
            <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-2 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                title="Copy Link"
            >
                {copied ? (
                    <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span className="text-emerald-700 font-bold">Copied</span>
                    </>
                ) : (
                    <>
                        <Copy className="w-3 h-3" />
                        <span>Link</span>
                    </>
                )}
            </button>
        </div>
    )
}
