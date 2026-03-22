'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Search, MapPin, Loader2, X } from 'lucide-react'

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || ''

interface AddressAutocompleteProps {
    onLocationSelect: (lat: number, lng: number, placeName: string) => void
    placeholder?: string
    className?: string
}

export default function AddressAutocomplete({ onLocationSelect, placeholder = "Search for city, street, or mohalla...", className = "" }: AddressAutocompleteProps) {
    const [query, setQuery] = useState('')
    const [results, setResults] = useState<any[]>([])
    const [isSearching, setIsSearching] = useState(false)
    const [isOpen, setIsOpen] = useState(false)
    const wrapperRef = useRef<HTMLDivElement>(null)

    // Debounced search
    useEffect(() => {
        const timer = setTimeout(() => {
            if (query.trim().length > 2) {
                fetchPlaces(query)
            } else {
                setResults([])
            }
        }, 500)

        return () => clearTimeout(timer)
    }, [query])

    // Close dropdown on outside click
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    const fetchPlaces = async (searchQuery: string) => {
        if (!MAPBOX_TOKEN) return
        setIsSearching(true)
        setIsOpen(true)
        try {
            // Focus on India (country=in) and include neighborhoods, addresses, and POIs for granular mohalla search
            const endpoint = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(searchQuery)}.json?access_token=${MAPBOX_TOKEN}&country=in&types=place,postcode,address,poi,neighborhood,locality&limit=5`
            const response = await fetch(endpoint)
            const data = await response.json()
            setResults(data.features || [])
        } catch (error) {
            console.error("Error fetching mapbox places:", error)
            setResults([])
        } finally {
            setIsSearching(false)
        }
    }

    const handleSelect = (feature: any) => {
        const [lng, lat] = feature.center
        const placeName = feature.place_name
        setQuery(placeName)
        setIsOpen(false)
        onLocationSelect(lat, lng, placeName)
    }

    const clearSelection = () => {
        setQuery('')
        setResults([])
        setIsOpen(false)
    }

    return (
        <div ref={wrapperRef} className={`relative w-full z-50 ${className}`}>
            <div className="relative flex items-center bg-white border border-gray-200 rounded-xl shadow-sm text-gray-900 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-all">
                <Search className="w-5 h-5 text-gray-400 ml-3 flex-shrink-0" />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => { if (query.length > 2) setIsOpen(true) }}
                    placeholder={placeholder}
                    className="w-full bg-transparent px-3 py-3 md:py-3.5 text-sm md:text-base outline-none font-medium placeholder:font-normal"
                />
                
                <div className="mr-3 flex-shrink-0 flex items-center justify-center w-5 h-5">
                    {isSearching ? (
                        <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                    ) : query.length > 0 ? (
                        <button onClick={clearSelection} type="button" className="text-gray-400 hover:text-gray-600 bg-gray-100 rounded-full p-0.5">
                            <X className="w-4 h-4" />
                        </button>
                    ) : null}
                </div>
            </div>

            {/* Dropdown Results */}
            {isOpen && results.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-xl overflow-hidden divide-y divide-gray-50 flex flex-col animate-in fade-in slide-in-from-top-2">
                    {results.map((feature) => (
                        <button
                            key={feature.id}
                            type="button"
                            onClick={() => handleSelect(feature)}
                            className="w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-blue-50 transition-colors focus:bg-blue-50 focus:outline-none"
                        >
                            <div className="bg-gray-100 p-1.5 rounded-lg mt-0.5 text-gray-500">
                                <MapPin className="w-4 h-4" />
                            </div>
                            <div>
                                {/* Extract the main text and context for a cleaner look */}
                                <p className="text-sm font-bold text-gray-900 leading-tight">
                                    {feature.text}
                                </p>
                                <p className="text-[11px] text-gray-500 mt-1 line-clamp-1">
                                    {feature.place_name.replace(`${feature.text}, `, '')}
                                </p>
                            </div>
                        </button>
                    ))}
                </div>
            )}
            
            {isOpen && !isSearching && query.length > 2 && results.length === 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-xl p-4 text-center">
                    <p className="text-sm text-gray-500">No places found in India matching "{query}".</p>
                </div>
            )}
        </div>
    )
}
