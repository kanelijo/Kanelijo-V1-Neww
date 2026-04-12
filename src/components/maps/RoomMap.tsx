'use client'

import dynamic from 'next/dynamic'

const DynamicInnerMap = dynamic(() => import('./InnerMap'), {
    ssr: false,
    loading: () => (
        <div className="w-full h-full min-h-[400px] flex items-center justify-center bg-gray-100 rounded-2xl border border-gray-200 animate-pulse">
            <div className="flex flex-col items-center">
                <div className="w-10 h-10 border-4 border-[#E83A30] border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-gray-500 font-bold">Loading Map...</p>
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
