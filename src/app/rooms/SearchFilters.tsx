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

    // Track current search params string so debounced updates never push redundant history entries
    const searchParamsString = searchParams.toString()
    const isInitialMountRef = useRef(true)

    // Keep local filter state synchronized with browser Back/Forward navigation
    useEffect(() => {
        const urlQ = searchParams.get('q') || ''
        const urlType = searchParams.get('type') || ''
        const urlTenant = searchParams.get('tenant') || ''
        const urlPrice = searchParams.get('price') || '15000'
        const urlArea = searchParams.get('area') || ''
        const urlCity = searchParams.get('city') || ''

        setQuery(prev => (prev === urlQ ? prev : urlQ))
        setRoomType(prev => (prev === urlType ? prev : urlType))
        setTenantType(prev => (prev === urlTenant ? prev : urlTenant))
        setMaxPrice(prev => (prev === urlPrice ? prev : urlPrice))
        setArea(prev => (prev === urlArea ? prev : urlArea))
        setCity(prev => (prev === urlCity ? prev : urlCity))
    }, [searchParams])

    const updateFilters = useCallback((updates: {
        q: string
        type: string
        tenant: string
        price: string
        area: string
        city: string
    }) => {
        const params = new URLSearchParams(searchParamsString)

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

        const nextQuery = params.toString()
        if (nextQuery === searchParamsString) return

        const nextUrl = nextQuery ? `/rooms?${nextQuery}` : '/rooms'
        startTransition(() => {
            router.replace(nextUrl, { scroll: false })
        })
    }, [router, searchParamsString])

    // Debounce the search & filter updates (skip initial mount)
    useEffect(() => {
        if (isInitialMountRef.current) {
            isInitialMountRef.current = false
            return
        }
        const timeout = setTimeout(() => {
            updateFilters({ q: query, type: roomType, tenant: tenantType, price: maxPrice, area, city })
        }, 500)
        return () => clearTimeout(timeout)
    }, [query, roomType, tenantType, maxPrice, area, city, updateFilters])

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

    return (
        <div className="w-full">
            {/* Collapsible Trigger for Mobile */}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full lg:hidden flex items-center justify-between bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-full px-5 py-3 shadow-[var(--shadow-bento)] font-semibold text-[var(--text-primary)] mb-4 transition-all hover:border-[var(--border-strong)] active:scale-[0.98]"
            >
                <div className="flex items-center gap-2">
                    <i className="fa-solid fa-sliders text-[#FF9F0A] text-sm" />
                    <span className="text-xs font-semibold uppercase tracking-wider">Filters &amp; Search</span>
                    {(roomType || tenantType || maxPrice !== '15000' || area || query || city) && (
                        <span className="w-2 h-2 rounded-full bg-[#FF6B4A]" />
                    )}
                </div>
                <span className="text-[#FF6B4A] text-xs font-semibold">
                    {isOpen ? 'Hide' : 'Show'}
                </span>
            </button>

            {/* Main Filters Panel */}
            <div className={`bg-[var(--bg-surface)] p-6 rounded-[24px] shadow-[var(--shadow-bento)] border border-[var(--border-subtle)] sticky top-24 transition-all duration-300
                ${isOpen ? 'block' : 'hidden lg:block'}
            `}>
                <div className="flex items-center gap-2 mb-6 pb-4 border-b border-[var(--border-subtle)]">
                    <i className="fa-solid fa-sliders text-[#FF9F0A] text-sm" />
                    <h2 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)]">Filter Rooms</h2>
                    {isPending && <span className="ml-auto text-[11px] font-semibold uppercase tracking-wider text-[#FF9F0A] animate-pulse">Updating...</span>}
                </div>

                {/* Keyword Search */}
                <div className="mb-6">
                    <label className="block text-[11px] font-semibold tracking-wider uppercase text-[var(--text-secondary)] mb-2">
                        Search Keywords
                    </label>
                    <div className="relative">
                        <i className="fa-solid fa-magnifying-glass text-[var(--text-secondary)] text-xs absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search area, landmark..."
                            className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[#FF9F0A] transition-colors"
                        />
                    </div>
                </div>

                {/* Area Filter */}
                <div className="mb-6">
                    <label className="text-[11px] font-semibold tracking-wider uppercase text-[var(--text-secondary)] mb-2.5 flex items-center gap-1.5">
                        <i className="fa-solid fa-location-dot text-[#FF9F0A] text-xs" /> Popular Areas
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {POPULAR_AREAS.map((areaName) => (
                            <button
                                type="button"
                                key={areaName}
                                onClick={() => setArea(area === areaName ? '' : areaName)}
                                className={`px-3.5 py-1.5 text-xs font-medium tracking-[-0.01em] rounded-full transition-all border ${
                                    area === areaName
                                        ? 'bg-[#1D1D1F] border-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:border-[#F5F5F7] dark:text-[#0B0B0F] shadow-sm'
                                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                                }`}
                            >
                                {areaName}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Room Type */}
                <div className="mb-6">
                    <label className="block text-[11px] font-semibold tracking-wider uppercase text-[var(--text-secondary)] mb-2.5">
                        Room Type
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {['Single Room', 'Shared Room', 'PG / Hostel', 'Independent Flat'].map((type) => (
                            <button
                                type="button"
                                key={type}
                                onClick={() => setRoomType(roomType === type ? '' : type)}
                                className={`px-3.5 py-1.5 text-xs font-medium tracking-[-0.01em] rounded-full transition-all border ${
                                    roomType === type
                                        ? 'bg-[#1D1D1F] border-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:border-[#F5F5F7] dark:text-[#0B0B0F] shadow-sm'
                                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                                }`}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Tenant Type */}
                <div className="mb-6">
                    <label className="block text-[11px] font-semibold tracking-wider uppercase text-[var(--text-secondary)] mb-2.5">
                        Who is this for?
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {['Boys Only', 'Girls Only', 'Anyone (Co-ed)', 'Family'].map((type) => (
                            <button
                                type="button"
                                key={type}
                                onClick={() => setTenantType(tenantType === type ? '' : type)}
                                className={`px-3.5 py-1.5 text-xs font-medium tracking-[-0.01em] rounded-full transition-all border ${
                                    tenantType === type
                                        ? 'bg-[#1D1D1F] border-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:border-[#F5F5F7] dark:text-[#0B0B0F] shadow-sm'
                                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                                }`}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Budget Range */}
                <div className="mb-1">
                    <label className="flex items-center justify-between text-[11px] font-semibold tracking-wider uppercase text-[var(--text-secondary)] mb-2.5">
                        <span>Max Budget</span>
                        <span className="text-[#FF6B4A] text-sm font-semibold tabular-nums">₹{Number(maxPrice).toLocaleString('en-IN')}</span>
                    </label>
                    <input
                        type="range"
                        min="1000"
                        max="15000"
                        step="500"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        className="w-full h-1.5 bg-[var(--border-subtle)] rounded-lg appearance-none cursor-pointer accent-[#FF9F0A]"
                    />
                    <div className="flex justify-between text-[11px] font-medium text-[var(--text-secondary)] mt-2 tabular-nums">
                        <span>₹1,000</span>
                        <span>₹15,000+</span>
                    </div>
                </div>

            </div>
        </div>
    )
}
