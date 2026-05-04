'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useEffect, useTransition, useRef, useCallback } from 'react'
import { Search, SlidersHorizontal, MapPin, Loader2, X } from 'lucide-react'

const SEHORE_AREAS = ['Englishpura', 'Chanakyapuri', 'Avadhpuri', 'Ganga Ashram']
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

    // City filter state
    const [city, setCity] = useState(searchParams.get('city') || '')
    const [cityInput, setCityInput] = useState(searchParams.get('city') || '')
    const [citySuggestions, setCitySuggestions] = useState<{ place_name: string; text: string }[]>([])
    const [isLoadingCity, setIsLoadingCity] = useState(false)
    const [isDetecting, setIsDetecting] = useState(false)
    const cityDebounceRef = useRef<NodeJS.Timeout | null>(null)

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

    // Auto-detect user's city on first load
    useEffect(() => {
        if (city || !navigator.geolocation) return
        setIsDetecting(true)
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                try {
                    const { latitude, longitude } = pos.coords
                    const res = await fetch(
                        `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json?types=place,locality,district&language=en&access_token=${MAPBOX_TOKEN}`
                    )
                    const data = await res.json()
                    const detected = data?.features?.[0]?.text
                    if (detected) {
                        setCity(detected)
                        setCityInput(detected)
                    }
                } catch { /* silent fail */ }
                finally { setIsDetecting(false) }
            },
            () => setIsDetecting(false),
            { timeout: 6000 }
        )
    }, [])

    // Fetch city/village suggestions from Mapbox as user types
    const fetchCitySuggestions = useCallback((value: string) => {
        if (cityDebounceRef.current) clearTimeout(cityDebounceRef.current)
        if (!value.trim() || value.length < 2) {
            setCitySuggestions([])
            return
        }
        cityDebounceRef.current = setTimeout(async () => {
            setIsLoadingCity(true)
            try {
                // Search within India, bias towards Madhya Pradesh
                const res = await fetch(
                    `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(value)}.json?country=IN&proximity=77.0849,23.2599&types=place,locality,district,neighborhood&language=en&limit=6&access_token=${MAPBOX_TOKEN}`
                )
                const data = await res.json()
                setCitySuggestions(data?.features || [])
            } catch { setCitySuggestions([]) }
            finally { setIsLoadingCity(false) }
        }, 350)
    }, [])

    const selectCity = (suggestion: { place_name: string; text: string }) => {
        const cityName = suggestion.text
        setCity(cityName)
        setCityInput(cityName)
        setCitySuggestions([])
    }

    const clearCity = () => {
        setCity('')
        setCityInput('')
        setCitySuggestions([])
    }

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
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 sticky top-24">
            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100">
                <SlidersHorizontal className="w-5 h-5 text-[#E83A30]" />
                <h2 className="font-bold text-lg text-gray-900">Filters</h2>
                {isPending && <span className="ml-auto text-xs text-gray-400 animate-pulse">Updating...</span>}
            </div>

            {/* City Filter — with Mapbox autocomplete & auto-detect */}
            <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-[#E83A30]" /> City / Town
                    </label>
                    {!city && (
                        <button
                            onClick={() => {
                                setIsDetecting(true)
                                navigator.geolocation.getCurrentPosition(
                                    async (pos) => {
                                        try {
                                            const { latitude, longitude } = pos.coords
                                            const res = await fetch(
                                                `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json?types=place,locality,district&language=en&access_token=${MAPBOX_TOKEN}`
                                            )
                                            const data = await res.json()
                                            const detected = data?.features?.[0]?.text
                                            if (detected) { setCity(detected); setCityInput(detected) }
                                        } catch { } finally { setIsDetecting(false) }
                                    },
                                    () => setIsDetecting(false),
                                    { timeout: 6000 }
                                )
                            }}
                            className="text-xs text-[#E83A30] font-semibold flex items-center gap-1 hover:text-[#d03326] transition-colors"
                        >
                            {isDetecting ? <Loader2 className="w-3 h-3 animate-spin" /> : <MapPin className="w-3 h-3" />}
                            {isDetecting ? 'Detecting...' : 'Detect my city'}
                        </button>
                    )}
                </div>
                <div className="relative">
                    <div className="relative">
                        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={cityInput}
                            onChange={(e) => {
                                setCityInput(e.target.value)
                                if (!e.target.value) { setCity(''); setCitySuggestions([]) }
                                else fetchCitySuggestions(e.target.value)
                            }}
                            placeholder="e.g. Sehore, Bhopal, Vidisha..."
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-8 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                        />
                        {cityInput && (
                            <button onClick={clearCity} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                <X className="w-3.5 h-3.5" />
                            </button>
                        )}
                        {isLoadingCity && (
                            <Loader2 className="w-3.5 h-3.5 text-gray-400 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
                        )}
                    </div>

                    {/* City active badge */}
                    {city && (
                        <div className="mt-2 flex items-center gap-2 bg-[#E83A30]/10 border border-[#E83A30]/30 rounded-lg px-3 py-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#E83A30] animate-pulse inline-block" />
                            <span className="text-xs font-bold text-[#E83A30]">Showing rooms in {city}</span>
                        </div>
                    )}

                    {/* Dropdown suggestions */}
                    {citySuggestions.length > 0 && (
                        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
                            {citySuggestions.map((s, i) => (
                                <button
                                    key={i}
                                    onClick={() => selectCity(s)}
                                    className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 border-b border-gray-100 last:border-0 flex items-start gap-2"
                                >
                                    <MapPin className="w-3.5 h-3.5 text-gray-400 mt-0.5 shrink-0" />
                                    <div>
                                        <span className="font-semibold text-gray-900">{s.text}</span>
                                        <span className="text-gray-400 text-xs block leading-tight truncate">{s.place_name}</span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Keyword Search */}
            <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Search</label>
                <div className="relative">
                    <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search area, landmark..."
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                    />
                </div>
            </div>

            {/* Area Filter */}
            <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#E83A30]" /> Area in Sehore
                </label>
                <div className="flex flex-wrap gap-2">
                    {SEHORE_AREAS.map((areaName) => (
                        <button
                            key={areaName}
                            onClick={() => setArea(area === areaName ? '' : areaName)}
                            className={`px-4 py-2 text-sm font-medium rounded-xl transition-all border ${
                                area === areaName
                                    ? 'bg-[#E83A30] border-[#E83A30] text-white shadow-md shadow-[#E83A30]/20'
                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            {areaName}
                        </button>
                    ))}
                </div>
            </div>

            {/* Room Type */}
            <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3">Room Type</label>
                <div className="flex flex-wrap gap-2">
                    {['Single Room', 'Shared Room', 'PG / Hostel', 'Independent Flat'].map((type) => (
                        <button
                            key={type}
                            onClick={() => setRoomType(roomType === type ? '' : type)}
                            className={`px-4 py-2 text-sm font-medium rounded-xl transition-all border ${
                                roomType === type
                                    ? 'bg-[#E83A30] border-[#E83A30] text-white shadow-md shadow-[#E83A30]/20'
                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            {type}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tenant Type */}
            <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3">Who is this for?</label>
                <div className="flex flex-wrap gap-2">
                    {['Boys Only', 'Girls Only', 'Anyone (Co-ed)', 'Family'].map((type) => (
                        <button
                            key={type}
                            onClick={() => setTenantType(tenantType === type ? '' : type)}
                            className={`px-4 py-2 text-sm font-medium rounded-xl transition-all border ${
                                tenantType === type
                                    ? 'bg-[#E83A30] border-[#E83A30] text-white shadow-md shadow-[#E83A30]/20'
                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            {type}
                        </button>
                    ))}
                </div>
            </div>

            {/* Budget Range */}
            <div className="mb-2">
                <label className="flex items-center justify-between text-sm font-semibold text-gray-700 mb-3">
                    <span>Max Budget</span>
                    <span className="text-[#E83A30] font-bold">₹{maxPrice}</span>
                </label>
                <input
                    type="range"
                    min="1000"
                    max="15000"
                    step="500"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#E83A30]"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-2">
                    <span>₹1,000</span>
                    <span>₹15,000+</span>
                </div>
            </div>

        </div>
    )
}
