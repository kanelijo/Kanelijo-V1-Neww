'use client'

import dynamic from 'next/dynamic'

const DynamicInnerMap = dynamic(() => import('./InnerMap'), {
    ssr: false,
    loading: () => (
        <div className="w-full h-full min-h-[400px] flex items-center justify-center bg-[var(--bg-canvas)] rounded-xl border border-[var(--border-subtle)] animate-pulse">
            <div className="flex flex-col items-center">
                <div className="w-9 h-9 border-2 border-[var(--border-subtle)] border-t-[#FF9F0A] rounded-full animate-spin mb-3"></div>
                <p className="text-[var(--text-secondary)] text-xs font-semibold uppercase tracking-wider">Loading Map...</p>
            </div>
        </div>
    )
})

interface RoomMapProps {
    rooms: any[]
    center?: [number, number]
    zoom?: number
    className?: string
    interactive?: boolean
    showNavigation?: boolean
}

export default function RoomMap(props: RoomMapProps) {
    return <DynamicInnerMap {...props} />
}
