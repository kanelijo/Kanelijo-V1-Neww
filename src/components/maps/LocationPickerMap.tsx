'use client'

import React, { useRef, useState, useEffect, useCallback } from 'react'
import { MapPin, Maximize2, Minimize2, LocateFixed, X, Layers } from 'lucide-react'
import { useGoogleMaps } from '@/hooks/useGoogleMaps'

interface LocationPickerProps {
    latitude: string
    longitude: string
    onLocationSelect: (lat: string, lng: string) => void
    className?: string
}

export default function LocationPickerMap({ latitude, longitude, onLocationSelect, className = "" }: LocationPickerProps) {
    const { isLoaded, error } = useGoogleMaps()
    const mapDivRef = useRef<HTMLDivElement>(null)
    const mapInstanceRef = useRef<any>(null)
    const markerRef = useRef<any>(null)

    const [isFullscreen, setIsFullscreen] = useState(false)
    const [isLocating, setIsLocating] = useState(false)
    const [locateError, setLocateError] = useState('')
    const [mapType, setMapType] = useState<'roadmap' | 'hybrid'>('hybrid') // Set hybrid by default for high-resolution satellite detail

    // Parse coordinates, default to Sehore city center
    const initialLat = latitude && !isNaN(parseFloat(latitude)) ? parseFloat(latitude) : 23.2032
    const initialLng = longitude && !isNaN(parseFloat(longitude)) ? parseFloat(longitude) : 77.0844
    const hasLocationSet = !!latitude && !!longitude

    // 1. Initialize Map once loaded
    useEffect(() => {
        if (!isLoaded || !mapDivRef.current || !window.google) return

        const mapOptions = {
            center: { lat: initialLat, lng: initialLng },
            zoom: hasLocationSet ? 18 : 14,
            mapTypeId: mapType,
            disableDefaultUI: false,
            zoomControl: true,
            mapTypeControl: false, // Customized in UI
            streetViewControl: true,
            fullscreenControl: false // Configured with our portal wrapper
        }

        const map = new window.google.maps.Map(mapDivRef.current, mapOptions)
        mapInstanceRef.current = map

        // Render draggable marker
        const marker = new window.google.maps.Marker({
            position: { lat: initialLat, lng: initialLng },
            map: map,
            draggable: true,
            title: 'Drag to adjust room location'
        })
        markerRef.current = marker

        // Handle marker dragend
        marker.addListener('dragend', () => {
            const pos = marker.getPosition()
            if (pos) {
                const latStr = pos.lat().toFixed(6)
                const lngStr = pos.lng().toFixed(6)
                onLocationSelect(latStr, lngStr)
            }
        })

        // Handle map click to place marker
        map.addListener('click', (e: any) => {
            if (e.latLng) {
                const lat = e.latLng.lat()
                const lng = e.latLng.lng()
                marker.setPosition({ lat, lng })
                onLocationSelect(lat.toFixed(6), lng.toFixed(6))
            }
        })

        return () => {
            mapInstanceRef.current = null
            markerRef.current = null
        }
    }, [isLoaded, mapType])

    // Sync marker position if coords change externally
    useEffect(() => {
        if (markerRef.current && latitude && longitude) {
            const lat = parseFloat(latitude)
            const lng = parseFloat(longitude)
            if (!isNaN(lat) && !isNaN(lng)) {
                markerRef.current.setPosition({ lat, lng })
            }
        }
    }, [latitude, longitude])

    // Handle locating user
    const handleGeolocate = () => {
        if (!('geolocation' in navigator)) {
            setLocateError('Geolocation not supported by browser')
            return
        }

        setIsLocating(true)
        setLocateError('')

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setIsLocating(false)
                const lat = position.coords.latitude
                const lng = position.coords.longitude
                
                onLocationSelect(lat.toFixed(6), lng.toFixed(6))
                
                if (mapInstanceRef.current) {
                    mapInstanceRef.current.setCenter({ lat, lng })
                    mapInstanceRef.current.setZoom(18)
                }
                if (markerRef.current) {
                    markerRef.current.setPosition({ lat, lng })
                }
            },
            (error) => {
                setIsLocating(false)
                if (error.code === 1) {
                    setLocateError('GPS permission denied. Enable location in settings.')
                } else {
                    setLocateError('Could not retrieve your location details.')
                }
            },
            { enableHighAccuracy: true, timeout: 8000 }
        )
    }

    const toggleMapType = () => {
        setMapType(prev => (prev === 'roadmap' ? 'hybrid' : 'roadmap'))
    }

    const handleToggleFullscreen = () => {
        setIsFullscreen(prev => !prev)
        setTimeout(() => {
            if (mapInstanceRef.current && window.google) {
                window.google.maps.event.trigger(mapInstanceRef.current, 'resize')
            }
        }, 150)
    }

    if (error) {
        return (
            <div className={`${className} bg-red-50 rounded-2xl flex flex-col items-center justify-center gap-2 border border-red-200 p-6 min-h-[300px]`}>
                <MapPin className="w-8 h-8 text-red-500" />
                <p className="text-sm text-red-700 font-bold text-center">Google Maps failed to load</p>
                <p className="text-xs text-red-500 text-center max-w-md">{error}</p>
            </div>
        )
    }

    if (!isLoaded) {
        return (
            <div className={`${className} bg-gray-50 rounded-2xl flex flex-col items-center justify-center gap-2 border border-gray-100 min-h-[300px]`}>
                <div className="w-8 h-8 border-4 border-[#E83A30] border-t-transparent rounded-full animate-spin" />
                <p className="text-xs text-gray-500 font-bold">Loading Google Maps...</p>
            </div>
        )
    }

    return (
        <div className={`z-40 bg-white shadow-2xl transition-all duration-300 border border-gray-200/90 overflow-hidden ${isFullscreen ? 'fixed top-24 left-6 right-6 bottom-6 rounded-[2rem]' : `relative rounded-2xl border border-gray-200 ${className} min-h-[300px]`}`}>
            {/* Map Element Container */}
            <div ref={mapDivRef} className="w-full h-full min-h-[300px]" />

            {/* Custom Control Buttons Overlay (Top-Left) */}
            <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
                <button
                    type="button"
                    onClick={handleToggleFullscreen}
                    className="bg-white/95 hover:bg-white border border-gray-200 p-2.5 rounded-xl shadow-lg transition-all hover:scale-105 flex items-center justify-center"
                    title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Map'}
                >
                    {isFullscreen ? <Minimize2 className="w-5 h-5 text-gray-700" /> : <Maximize2 className="w-5 h-5 text-gray-700" />}
                </button>

                <button
                    type="button"
                    onClick={handleGeolocate}
                    disabled={isLocating}
                    className="bg-white/95 hover:bg-white border border-gray-200 p-2.5 rounded-xl shadow-lg transition-all hover:scale-105 flex items-center justify-center disabled:opacity-60"
                    title="Use My Current Location"
                >
                    {isLocating ? (
                        <div className="w-5 h-5 border-2 border-[#E83A30] border-t-transparent rounded-full animate-spin" />
                    ) : (
                        <LocateFixed className="w-5 h-5 text-[#E83A30]" />
                    )}
                </button>
            </div>

            {/* Custom Satellite Toggle Overlay (Top-Right) */}
            <button
                type="button"
                onClick={toggleMapType}
                className="absolute top-3 right-3 z-10 flex items-center gap-2 bg-white/95 hover:bg-white border border-gray-200 px-3 py-2.5 rounded-xl shadow-lg transition-all text-xs font-black text-gray-800"
            >
                <Layers className="w-4 h-4 text-[#E83A30]" />
                {mapType === 'hybrid' ? 'Default Map' : 'Satellite View'}
            </button>

            {/* Centered instruction tooltip */}
            {!hasLocationSet && !isFullscreen && (
                <div className="absolute top-16 left-1/2 transform -translate-x-1/2 z-10 bg-gray-900/90 backdrop-blur-sm text-white px-4 py-2 rounded-xl text-xs font-medium text-center shadow-lg pointer-events-none">
                    🎯 Tap on the map or drag the pin to mark your room
                </div>
            )}

            {/* Error notifications */}
            {(locateError) && (
                <div className="absolute bottom-4 left-4 right-4 z-10 bg-red-50 border border-red-200 rounded-xl px-4 py-3 shadow-lg flex items-center justify-between">
                    <p className="text-xs text-red-700 font-medium">{locateError}</p>
                    <button onClick={() => setLocateError('')} className="text-gray-400 hover:text-gray-600 font-bold text-sm font-bold">✕</button>
                </div>
            )}
        </div>
    )
}
