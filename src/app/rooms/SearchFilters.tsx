'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useEffect, useTransition, useRef, useCallback } from 'react'
// Icons replaced with Font Awesome

const POPULAR_AREAS = ['Englishpura', 'Chanakyapuri', 'Avadhpuri', 'Ganga Ashram']
const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || ''

export default function SearchFilters() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [isPending, startTransition] = useTransition()

    // Local state for instant UI updates before URL changes
    const [query, setQuery] = useState(searchParams.get('q') || '')
    const [roomType, setRoomType] = useState(searchParams.get('type') || '')
    const [tenantType, setTenantType] = useState(searchParams.get('tenant') || '')
    const [maxPrice, setMaxPrice] = useState(searchParams.get('price') || '15000')
    const [area, setArea] = useState(searchParams.get('area') || '')
    const [isOpen, setIsOpen] = useState(false)

    // City filter state
    const [city, setCity] = useState(searchParams.get('city') || '')

    // Debounce the search input
    useEffect(() => {
        const timeout = setTimeout(() => {
            updateFilters({ q: query, type: roomType, tenant: tenantType, price: maxPrice, area, city })
        }, 500)
        return () => clearTimeout(timeout)
    }, [query, roomType, tenantType, maxPrice, area, city])

    // Silently save user's preferred area for personalized email alerts
    useEffect(() => {
        if (area) {
            fetch('/api/user/preferred-area', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ area }),
            }).catch(() => {}) // Silent — ignore errors
        }
    }, [area])

    const updateFilters = (updates: any) => {
        const params = new URLSearchParams(searchParams.toString())

        if (updates.q) params.set('q', updates.q)
        else params.delete('q')

        if (updates.type) params.set('type', updates.type)
        else params.delete('type')

        if (updates.tenant) params.set('tenant', updates.tenant)
        else params.delete('tenant')

        if (updates.price && updates.price !== '15000') params.set('price', updates.price)
        else params.delete('price')

        if (updates.area) params.set('area', updates.area)
        else params.delete('area')

        if (updates.city) params.set('city', updates.city)
        else params.delete('city')

        startTransition(() => {
            router.push(`/rooms?${params.toString()}`, { scroll: false })
        })
    }

    return (
        <div className="w-full">
            {/* Collapsible Trigger for Mobile */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full lg:hidden flex items-center justify-between bg-white border border-stone-200 rounded-full px-5 py-3 shadow-xs font-bold text-stone-900 mb-4 transition-all hover:bg-stone-50 active:scale-[0.98]"
            >
                <div className="flex items-center gap-2">
                    <i className="fa-solid fa-sliders text-[#D95338] text-sm" />
                    <span className="text-xs font-bold uppercase tracking-wider">Filters & Search</span>
                    {(roomType || tenantType || maxPrice !== '15000' || area || query || city) && (
                        <span className="w-2 h-2 rounded-full bg-[#D95338]" />
                    )}
                </div>
                <span className="text-[#D95338] text-xs font-bold">
                    {isOpen ? 'Hide' : 'Show'}
                </span>
            </button>

            {/* Main Filters Panel matching SecureBox Card */}
            <div className={`bg-white p-6 sm:p-7 rounded-[32px] shadow-xs border border-stone-200/80 sticky top-24 transition-all duration-300
                ${isOpen ? 'block' : 'hidden lg:block'}
            `}>
                <div className="flex items-center gap-2 mb-6 pb-4 border-b border-stone-100">
                    <i className="fa-solid fa-sliders text-[#D95338] text-sm" />
                    <h2 className="font-serif text-lg text-[#111111] font-normal">Filter Rooms</h2>
                    {isPending && <span className="ml-auto text-[10px] font-bold uppercase text-stone-400 animate-pulse">Updating...</span>}
                </div>

                {/* Keyword Search */}
                <div className="mb-6">
                    <label className="block text-xs font-black tracking-widest uppercase text-stone-500 mb-2">
                        Search Keywords
                    </label>
                    <div className="relative">
                        <i className="fa-solid fa-magnifying-glass text-stone-400 text-xs absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search area, landmark..."
                            className="w-full bg-stone-50 border border-stone-200 rounded-full pl-10 pr-4 py-2.5 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900 transition-colors"
                        />
                    </div>
                </div>

                {/* Area Filter */}
                <div className="mb-6">
                    <label className="block text-xs font-black tracking-widest uppercase text-stone-500 mb-2.5 flex items-center gap-1.5">
                        <i className="fa-solid fa-location-dot text-[#D95338] text-xs" /> Popular Areas
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {POPULAR_AREAS.map((areaName) => (
                            <button
                                key={areaName}
                                onClick={() => setArea(area === areaName ? '' : areaName)}
                                className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition-all border ${
                                    area === areaName
                                        ? 'bg-[#111111] border-[#111111] text-white shadow-2xs'
                                        : 'bg-white border-stone-200 text-stone-600 hover:text-black hover:bg-stone-50'
                                }`}
                            >
                                {areaName}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Room Type */}
                <div className="mb-6">
                    <label className="block text-xs font-black tracking-widest uppercase text-stone-500 mb-2.5">
                        Room Type
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {['Single Room', 'Shared Room', 'PG / Hostel', 'Independent Flat'].map((type) => (
                            <button
                                key={type}
                                onClick={() => setRoomType(roomType === type ? '' : type)}
                                className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition-all border ${
                                    roomType === type
                                        ? 'bg-[#111111] border-[#111111] text-white shadow-2xs'
                                        : 'bg-white border-stone-200 text-stone-600 hover:text-black hover:bg-stone-50'
                                }`}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Tenant Type */}
                <div className="mb-6">
                    <label className="block text-xs font-black tracking-widest uppercase text-stone-500 mb-2.5">
                        Who is this for?
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {['Boys Only', 'Girls Only', 'Anyone (Co-ed)', 'Family'].map((type) => (
                            <button
                                key={type}
                                onClick={() => setTenantType(tenantType === type ? '' : type)}
                                className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition-all border ${
                                    tenantType === type
                                        ? 'bg-[#111111] border-[#111111] text-white shadow-2xs'
                                        : 'bg-white border-stone-200 text-stone-600 hover:text-black hover:bg-stone-50'
                                }`}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Budget Range */}
                <div className="mb-2">
                    <label className="flex items-center justify-between text-xs font-black tracking-widest uppercase text-stone-500 mb-2.5">
                        <span>Max Budget</span>
                        <span className="text-[#D95338] font-mono text-sm font-bold">₹{maxPrice}</span>
                    </label>
                    <input
                        type="range"
                        min="1000"
                        max="15000"
                        step="500"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        className="w-full h-1.5 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-[#D95338]"
                    />
                    <div className="flex justify-between text-[11px] font-mono text-stone-400 mt-2">
                        <span>₹1,000</span>
                        <span>₹15,000+</span>
                    </div>
                </div>

            </div>
        </div>
    )
}
