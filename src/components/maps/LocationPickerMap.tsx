'use client'

import React, { useRef, useState, useEffect, useCallback } from 'react'
import Map, { NavigationControl, GeolocateControl, Marker } from 'react-map-gl/mapbox'
import type { MapRef } from 'react-map-gl/mapbox'
import { MapPin, Maximize2, Minimize2 } from 'lucide-react'
import 'mapbox-gl/dist/mapbox-gl.css'
import { createClient } from '@/utils/supabase/client'

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || ''

interface LocationPickerProps {
    latitude: string
    longitude: string
    onLocationSelect: (lat: string, lng: string) => void
    className?: string
}

export default function LocationPickerMap({ latitude, longitude, onLocationSelect, className = "w-full h-[400px]" }: LocationPickerProps) {
    const mapRef = useRef<MapRef>(null)
    const geoControlRef = useRef<mapboxgl.GeolocateControl>(null)
    
    // Default center (e.g., center of India or a fallback)
    const defaultCenter = { lat: 23.2599, lng: 77.4126 } // Bhopal
    
    // Parse incoming coordinates or use default
    const lat = latitude ? parseFloat(latitude) : defaultCenter.lat
    const lng = longitude ? parseFloat(longitude) : defaultCenter.lng

    const [viewState, setViewState] = useState({
        latitude: lat,
        longitude: lng,
        zoom: latitude ? 15 : 4
    })

    const [hasAttemptedGeolocate, setHasAttemptedGeolocate] = useState(false)
    const [hasLocationSet, setHasLocationSet] = useState(!!latitude)
    const [isFullscreen, setIsFullscreen] = useState(false)
    const [existingLocations, setExistingLocations] = useState<any[]>([])

    // Fetch existing Kanelijo locations (rooms, libraries, etc.) to give context to the user
    useEffect(() => {
        const fetchLocations = async () => {
            const supabase = createClient()
            // Fetch active rooms
            const { data: rooms } = await supabase.from('rooms').select('id, title, latitude, longitude').eq('status', 'active')
            // Fetch libraries
            const { data: libraries } = await supabase.from('libraries').select('id, title, latitude, longitude')
            
            const locs: any[] = []
            if (rooms) {
                rooms.forEach(r => {
                    const lat = parseFloat(r.latitude)
                    const lng = parseFloat(r.longitude)
                    if(!isNaN(lat) && !isNaN(lng)) locs.push({...r, type: 'room', lat, lng})
                })
            }
            if (libraries) {
                libraries.forEach(l => {
                    const lat = parseFloat(l.latitude)
                    const lng = parseFloat(l.longitude)
                    if(!isNaN(lat) && !isNaN(lng)) locs.push({...l, type: 'library', lat, lng})
                })
            }
            setExistingLocations(locs)
        }
        fetchLocations()
    }, [])

    // Sync state if props change externally (e.g., initial load if they already had coords)
    useEffect(() => {
        if (latitude && longitude) {
            const parsedLat = parseFloat(latitude)
            const parsedLng = parseFloat(longitude)
            if (!isNaN(parsedLat) && !isNaN(parsedLng)) {
                setViewState(prev => ({ ...prev, latitude: parsedLat, longitude: parsedLng, zoom: prev.zoom < 10 ? 15 : prev.zoom }))
                setHasLocationSet(true)
            }
        }
    }, [latitude, longitude])

    // Try to auto-geolocate immediately when map mounts
    const onMapLoad = useCallback(() => {
        if (!latitude && !hasAttemptedGeolocate && geoControlRef.current) {
            // Automatically trigger the geolocate button
            geoControlRef.current.trigger()
            setHasAttemptedGeolocate(true)
        }
    }, [latitude, hasAttemptedGeolocate])

    // When the map stops moving, update coordinates from the center
    const handleMoveEnd = useCallback(() => {
        const map = mapRef.current?.getMap()
        if (map) {
            const center = map.getCenter()
            onLocationSelect(center.lat.toString(), center.lng.toString())
            setHasLocationSet(true)
        }
    }, [onLocationSelect])

    const handleGeolocate = (e: any) => {
        if (e && e.coords) {
            const newLat = e.coords.latitude
            const newLng = e.coords.longitude
            onLocationSelect(newLat.toString(), newLng.toString())
            setViewState({
                latitude: newLat,
                longitude: newLng,
                zoom: 16 // zoom tight to street level
            })
            setHasLocationSet(true)
        }
    }

    if (!MAPBOX_TOKEN) {
        return (
            <div className={`rounded-2xl border border-red-200 bg-red-50 flex flex-col items-center justify-center p-6 text-center ${className}`}>
                <MapPin className="w-10 h-10 text-red-500 mb-2" />
                <h3 className="font-bold text-red-700">Mapbox Setup Required</h3>
                <p className="text-sm text-red-600 mt-1">Please add NEXT_PUBLIC_MAPBOX_TOKEN to your .env.local file.</p>
            </div>
        )
    }

    return (
        <div className={`relative rounded-2xl overflow-hidden border border-gray-200 shadow-inner z-0 ${isFullscreen ? 'fixed inset-0 z-[9999] rounded-none border-0' : className}`}>
            {/* Fullscreen toggle */}
            <button
                onClick={() => {
                    setIsFullscreen(!isFullscreen)
                    // Force resize after toggle so Mapbox recalculates
                    setTimeout(() => mapRef.current?.getMap()?.resize(), 100)
                }}
                className="absolute top-3 right-3 z-20 bg-white/90 hover:bg-white border border-gray-200 p-2 rounded-xl shadow-lg transition-all hover:scale-105"
                title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Map'}
            >
                {isFullscreen ? <Minimize2 className="w-5 h-5 text-gray-700" /> : <Maximize2 className="w-5 h-5 text-gray-700" />}
            </button>
            <Map
                ref={mapRef}
                mapboxAccessToken={MAPBOX_TOKEN}
                {...viewState}
                onMove={evt => setViewState(evt.viewState)}
                onMoveEnd={handleMoveEnd}
                mapStyle="mapbox://styles/mapbox/satellite-streets-v12" // Satellite view for precise building-level pinning
                onLoad={onMapLoad}
                style={{ width: '100%', height: '100%' }}
            >
                <GeolocateControl 
                    ref={geoControlRef as any}
                    position="top-right" 
                    trackUserLocation={false}
                    showAccuracyCircle={false}
                    onGeolocate={handleGeolocate}
                    positionOptions={{ enableHighAccuracy: true }}
                />
                <NavigationControl position="bottom-right" />

                {/* Render context markers so users see existing Kanelijo properties */}
                {existingLocations.map((loc) => (
                    <Marker key={`${loc.type}-${loc.id}`} longitude={loc.lng} latitude={loc.lat}>
                        <div 
                            className={`w-3.5 h-3.5 rounded-full border-2 border-white shadow-md cursor-help opacity-80 hover:opacity-100 hover:scale-125 transition-all ${loc.type === 'room' ? 'bg-blue-500' : 'bg-orange-500'}`}
                            title={`${loc.title} (${loc.type})`}
                        />
                    </Marker>
                ))}
            </Map>

            {/* Fixed Center Pin — always visible in the exact center */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full z-10 pointer-events-none">
                <div className="relative">
                    {/* Pin */}
                    <div className="w-10 h-10 text-[#E83A30] drop-shadow-lg animate-bounce" style={{ animationDuration: '2s', animationIterationCount: hasLocationSet ? '1' : 'infinite' }}>
                        <svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                        </svg>
                    </div>
                    {/* Shadow dot */}
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-3 h-1 bg-black/30 rounded-full blur-[2px]" />
                </div>
            </div>
            
            {/* Overlay UI to explain what to do */}
            {!hasLocationSet && (
                <div className="absolute inset-x-0 top-4 mx-auto w-11/12 max-w-sm bg-black/80 backdrop-blur-md border border-white/20 text-white text-[13px] leading-snug font-medium rounded-xl p-3 shadow-2xl flex items-start gap-3 z-10 animate-in fade-in slide-in-from-top-4 duration-700">
                    <div className="bg-[#E83A30] p-1.5 rounded-full mt-0.5">
                        <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="font-bold mb-0.5">Allow Location Access</p>
                        <p className="text-gray-300 text-xs">Allow your browser to find you, then move the map to place the pin on your building.</p>
                    </div>
                </div>
            )}

            {/* Bottom instruction when location is set */}
            {hasLocationSet && (
                <div className="absolute bottom-3 inset-x-0 mx-auto w-max z-10 pointer-events-none">
                    <div className="bg-black/70 backdrop-blur-sm text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg">
                        Move the map to position the pin on your building
                    </div>
                </div>
            )}
        </div>
    )
}
