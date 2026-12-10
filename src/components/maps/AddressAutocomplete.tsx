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
            <div className="relative flex items-center bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl shadow-[var(--shadow-bento)] text-[var(--text-primary)] focus-within:ring-2 focus-within:ring-[#B24B2B]/20 focus-within:border-[#B24B2B] transition-all">
                <Search className="w-5 h-5 text-[var(--text-secondary)] ml-3 flex-shrink-0" />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => { if (query.length > 2) setIsOpen(true) }}
                    placeholder={placeholder}
                    className="w-full bg-transparent px-3 py-3 md:py-3.5 text-sm md:text-base outline-none font-medium text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] placeholder:font-normal"
                />
                
                <div className="mr-3 flex-shrink-0 flex items-center justify-center w-5 h-5">
                    {isSearching ? (
                        <Loader2 className="w-4 h-4 text-[#B24B2B] dark:text-[#E07A5B] animate-spin" />
                    ) : query.length > 0 ? (
                        <button onClick={clearSelection} type="button" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-canvas)] rounded-full p-0.5 transition-colors">
                            <X className="w-4 h-4" />
                        </button>
                    ) : null}
                </div>
            </div>

            {/* Dropdown Results */}
            {isOpen && results.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl shadow-[var(--shadow-glass)] overflow-hidden divide-y divide-[var(--border-subtle)] flex flex-col animate-in fade-in slide-in-from-top-2">
                    {results.map((feature) => (
                        <button
                            key={feature.id}
                            type="button"
                            onClick={() => handleSelect(feature)}
                            className="w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-[#FAF0E9] dark:hover:bg-[#231B16] transition-colors focus:bg-[#FAF0E9] dark:focus:bg-[#231B16] focus:outline-none"
                        >
                            <div className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-1.5 rounded-lg mt-0.5 text-[#B24B2B] dark:text-[#E07A5B]">
                                <MapPin className="w-4 h-4" />
                            </div>
                            <div>
                                {/* Extract the main text and context for a cleaner look */}
                                <p className="text-sm font-semibold text-[var(--text-primary)] leading-tight">
                                    {feature.text}
                                </p>
                                <p className="text-[11px] text-[var(--text-secondary)] mt-1 line-clamp-1">
                                    {feature.place_name.replace(`${feature.text}, `, '')}
                                </p>
                            </div>
                        </button>
                    ))}
                </div>
            )}
            
            {isOpen && !isSearching && query.length > 2 && results.length === 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl shadow-[var(--shadow-glass)] p-4 text-center">
                    <p className="text-sm text-[var(--text-secondary)]">No places found in India matching &ldquo;{query}&rdquo;.</p>
                </div>
            )}
        </div>
    )
}
