'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'

export default function BackButton({ 
    className = "absolute top-4 left-4 md:top-6 md:left-6 z-50",
    label = "Back"
}: { 
    className?: string,
    label?: string
}) {
    const router = useRouter()

    return (
        <button
            type="button"
            onClick={() => router.back()}
            className={`inline-flex items-center gap-2 px-4 py-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-full text-sm text-[var(--text-primary)] font-medium hover:text-[#B24B2B] dark:hover:text-[#E07A5B] hover:border-[var(--border-strong)] transition-all ${className}`}
        >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">{label}</span>
        </button>
    )
}
