'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useEffect, useTransition } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'

export default function SearchFilters() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [isPending, startTransition] = useTransition()

    // Local state for instant UI updates before URL changes
    const [query, setQuery] = useState(searchParams.get('q') || '')
    const [roomType, setRoomType] = useState(searchParams.get('type') || '')
    const [tenantType, setTenantType] = useState(searchParams.get('tenant') || '')
    const [maxPrice, setMaxPrice] = useState(searchParams.get('price') || '15000')

    // Debounce the search input
    useEffect(() => {
        const timeout = setTimeout(() => {
            updateFilters({ q: query, type: roomType, tenant: tenantType, price: maxPrice })
        }, 500)
        return () => clearTimeout(timeout)
    }, [query, roomType, tenantType, maxPrice])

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

        startTransition(() => {
            router.push(`/rooms?${params.toString()}`)
        })
    }

    return (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 sticky top-24">
            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100">
                <SlidersHorizontal className="w-5 h-5 text-blue-600" />
                <h2 className="font-bold text-lg text-gray-900">Filters</h2>
                {isPending && <span className="ml-auto text-xs text-gray-400 animate-pulse">Updating...</span>}
            </div>

            {/* Keyword Search */}
            <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Search Location</label>
                <div className="relative">
                    <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search city, area..."
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                    />
                </div>
            </div>

            {/* Room Type */}
            <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3">Room Type</label>
                <div className="space-y-2">
                    {['Single Room', 'Shared Room', 'PG / Hostel', 'Independent Flat'].map((type) => (
                        <label key={type} className="flex items-center gap-3 cursor-pointer group">
                            <input
                                type="radio"
                                name="roomType"
                                checked={roomType === type}
                                onChange={() => setRoomType(roomType === type ? '' : type)}
                                onClick={() => setRoomType(roomType === type ? '' : type)}
                                className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                            />
                            <span className="text-gray-600 text-sm group-hover:text-gray-900 transition-colors">{type}</span>
                        </label>
                    ))}
                    {roomType && (
                        <button onClick={() => setRoomType('')} className="text-xs text-red-500 mt-2 hover:underline">Clear selection</button>
                    )}
                </div>
            </div>

            {/* Tenant Type */}
            <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3">Who is this for?</label>
                <div className="space-y-2">
                    {['Boys Only', 'Girls Only', 'Anyone (Co-ed)', 'Family'].map((type) => (
                        <label key={type} className="flex items-center gap-3 cursor-pointer group">
                            <input
                                type="radio"
                                name="tenantType"
                                checked={tenantType === type}
                                onChange={() => setTenantType(tenantType === type ? '' : type)}
                                onClick={() => setTenantType(tenantType === type ? '' : type)}
                                className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                            />
                            <span className="text-gray-600 text-sm group-hover:text-gray-900 transition-colors">{type}</span>
                        </label>
                    ))}
                    {tenantType && (
                        <button onClick={() => setTenantType('')} className="text-xs text-red-500 mt-2 hover:underline">Clear selection</button>
                    )}
                </div>
            </div>

            {/* Budget Range */}
            <div className="mb-2">
                <label className="flex items-center justify-between text-sm font-semibold text-gray-700 mb-3">
                    <span>Max Budget</span>
                    <span className="text-blue-600 font-bold">₹{maxPrice}</span>
                </label>
                <input
                    type="range"
                    min="1000"
                    max="15000"
                    step="500"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-2">
                    <span>₹1,000</span>
                    <span>₹15,000+</span>
                </div>
            </div>

        </div>
    )
}
