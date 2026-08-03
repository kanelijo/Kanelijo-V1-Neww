'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Search, MapPin, Loader2, X } from 'lucide-react'
import { useGoogleMaps } from '@/hooks/useGoogleMaps'

interface AddressAutocompleteProps {
    onLocationSelect: (lat: number, lng: number, placeName: string) => void
    placeholder?: string
    className?: string
}

export default function AddressAutocomplete({ onLocationSelect, placeholder = "Search for city, street, or mohalla...", className = "" }: AddressAutocompleteProps) {
    const { isLoaded, error } = useGoogleMaps()
    const [query, setQuery] = useState('')
    const [results, setResults] = useState<any[]>([])
    const [isSearching, setIsSearching] = useState(false)
    const [isOpen, setIsOpen] = useState(false)
    const wrapperRef = useRef<HTMLDivElement>(null)
    const autocompleteServiceRef = useRef<any>(null)
    const placesServiceRef = useRef<any>(null)

    // Initialize Google Autocomplete Service once loaded
    useEffect(() => {
        if (isLoaded && window.google) {
            autocompleteServiceRef.current = new window.google.maps.places.AutocompleteService()
            const dummy = document.createElement('div')
            placesServiceRef.current = new window.google.maps.places.PlacesService(dummy)
        }
    }, [isLoaded])

    // Debounced search using Google Autocomplete Service
    useEffect(() => {
        const timer = setTimeout(() => {
            if (query.trim().length > 2 && autocompleteServiceRef.current) {
                fetchPlaces(query)
            } else {
                setResults([])
            }
        }, 400)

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

    const fetchPlaces = (searchQuery: string) => {
        setIsSearching(true)
        setIsOpen(true)
        
        // Restrict search to India for higher accuracy
        autocompleteServiceRef.current.getPlacePredictions(
            {
                input: searchQuery,
                componentRestrictions: { country: 'in' }
            },
            (predictions: any, status: any) => {
                setIsSearching(false)
                if (status === 'OK' && predictions) {
                    setResults(predictions)
                } else {
                    setResults([])
                }
            }
        )
    }

    const handleSelect = (prediction: any) => {
        setIsOpen(false)
        setIsSearching(true)
        setQuery(prediction.description)

        if (placesServiceRef.current) {
            placesServiceRef.current.getDetails(
                { placeId: prediction.place_id, fields: ['geometry', 'formatted_address'] },
                (place: any, status: any) => {
                    setIsSearching(false)
                    if (status === 'OK' && place && place.geometry && place.geometry.location) {
                        const lat = place.geometry.location.lat()
                        const lng = place.geometry.location.lng()
                        const address = place.formatted_address || prediction.description
                        onLocationSelect(lat, lng, address)
                    }
                }
            )
        }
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
                    placeholder={!isLoaded ? "Loading maps search..." : placeholder}
                    disabled={!isLoaded}
                    className="w-full bg-transparent px-3 py-3 md:py-3.5 text-sm md:text-base outline-none font-medium placeholder:font-normal disabled:opacity-60"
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
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-xl overflow-hidden divide-y divide-gray-50 flex flex-col z-[100] max-h-80 overflow-y-auto">
                    {results.map((prediction) => (
                        <button
                            key={prediction.place_id}
                            type="button"
                            onClick={() => handleSelect(prediction)}
                            className="w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-blue-50 transition-colors focus:bg-blue-50 focus:outline-none"
                        >
                            <div className="bg-gray-100 p-1.5 rounded-lg mt-0.5 text-gray-500 flex-shrink-0">
                                <MapPin className="w-4 h-4" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-gray-900 leading-tight">
                                    {prediction.structured_formatting?.main_text || prediction.description}
                                </p>
                                <p className="text-[11px] text-gray-500 mt-1 line-clamp-1">
                                    {prediction.structured_formatting?.secondary_text || prediction.description}
                                </p>
                            </div>
                        </button>
                    ))}
                </div>
            )}
            
            {isOpen && !isSearching && query.length > 2 && results.length === 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-xl p-4 text-center z-[100]">
                    <p className="text-sm text-gray-500">No places found matching "{query}".</p>
                </div>
            )}
        </div>
    )
}
