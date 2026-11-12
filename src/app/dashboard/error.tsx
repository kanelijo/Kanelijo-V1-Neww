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
        <div className="min-h-[70vh] flex items-center justify-center px-4">
            <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm p-8 max-w-md w-full text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#E83A30] flex items-center justify-center mx-auto text-xl">
                    <i className="fa-solid fa-triangle-exclamation" />
                </div>
                <h2 className="text-xl font-bold text-stone-900">Couldn&apos;t load dashboard</h2>
                <p className="text-sm text-stone-500">
                    Something interrupted loading your dashboard. Please try again.
                </p>
                <div className="flex gap-3 justify-center pt-2">
                    <button
                        onClick={() => reset()}
                        className="px-5 py-2.5 rounded-full bg-[#111111] hover:bg-[#E83A30] text-white text-xs font-bold transition-colors"
                    >
                        Retry
                    </button>
                    <Link
                        href="/"
                        className="px-5 py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-colors"
                    >
                        Go Home
                    </Link>
                </div>
            </div>
        </div>
    )
}
