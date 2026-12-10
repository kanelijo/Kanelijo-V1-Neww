'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function DashboardError({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        console.error('Dashboard error:', error)
    }, [error])

    return (
        <div className="min-h-[70vh] bg-[var(--bg-canvas)] flex items-center justify-center px-4">
            <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-8 max-w-md w-full text-center space-y-4">
                <div className="w-12 h-12 rounded-xl bg-[#FDF1EF] dark:bg-[#2B1816] border border-[#B93829]/25 text-[#B93829] dark:text-[#F07A6A] flex items-center justify-center mx-auto text-xl">
                    <i className="fa-solid fa-triangle-exclamation" />
                </div>
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">Couldn&apos;t load dashboard</h2>
                <p className="text-sm text-[var(--text-secondary)]">
                    Something interrupted loading your dashboard. Please try again.
                </p>
                <div className="flex gap-3 justify-center pt-2">
                    <button
                        onClick={() => reset()}
                        className="h-9 px-5 rounded-full bg-[#1A1A1A] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] text-[#FAF9F6] text-xs font-semibold transition-colors"
                    >
                        Retry
                    </button>
                    <Link
                        href="/"
                        className="h-9 px-5 rounded-lg inline-flex items-center bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-semibold transition-colors"
                    >
                        Go Home
                    </Link>
                </div>
            </div>
        </div>
    )
}
