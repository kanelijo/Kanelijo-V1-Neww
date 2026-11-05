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

    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(`Check out this article on Kanelijo: "${title}"\n\n${url}`)}`
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(`"${title}" on Kanelijo`)}&url=${encodeURIComponent(url)}`

    return (
        <div className="flex flex-wrap items-center justify-between gap-4 py-3 px-5 bg-white rounded-2xl border border-stone-200/80 shadow-2xs">
            <div className="flex items-center gap-2 text-xs font-bold text-stone-500">
                <Share2 className="w-4 h-4 text-stone-400" />
                <span>Share this article</span>
            </div>

            <div className="flex items-center gap-2">
                {/* WhatsApp Share */}
                <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#128C7E] text-xs font-bold transition-colors cursor-pointer"
                    title="Share on WhatsApp"
                >
                    <MessageCircle className="w-3.5 h-3.5 fill-current" />
                    <span className="hidden sm:inline">WhatsApp</span>
                </a>

                {/* Twitter / X */}
                <a
                    href={twitterUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
                    title="Share on X"
                >
                    <Twitter className="w-3.5 h-3.5 fill-current" />
                    <span className="hidden sm:inline">Post</span>
                </a>

                {/* Copy Link */}
                <button
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
                    title="Copy Link"
                >
                    {copied ? (
                        <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-700">Copied!</span>
                        </>
                    ) : (
                        <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy link</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    )
}
