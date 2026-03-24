'use client'

import React, { useRef, useState, useEffect, useCallback } from 'react'
import Map, { Marker, NavigationControl, GeolocateControl } from 'react-map-gl/mapbox'
import type { MapRef, MarkerDragEvent } from 'react-map-gl/mapbox'
import { MapPin } from 'lucide-react'
import 'mapbox-gl/dist/mapbox-gl.css'
import AddressAutocomplete from './AddressAutocomplete'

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

    const [markerPos, setMarkerPos] = useState({ latitude: lat, longitude: lng })
    const [hasAttemptedGeolocate, setHasAttemptedGeolocate] = useState(false)

    // Sync state if props change externally (e.g., initial load if they already had coords)
    useEffect(() => {
        if (latitude && longitude) {
            const parsedLat = parseFloat(latitude)
            const parsedLng = parseFloat(longitude)
            if (!isNaN(parsedLat) && !isNaN(parsedLng)) {
                setMarkerPos({ latitude: parsedLat, longitude: parsedLng })
                setViewState(prev => ({ ...prev, latitude: parsedLat, longitude: parsedLng, zoom: prev.zoom < 10 ? 15 : prev.zoom }))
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

    const handleMarkerDrag = (event: MarkerDragEvent) => {
        const newLat = event.lngLat.lat
        const newLng = event.lngLat.lng
        setMarkerPos({ latitude: newLat, longitude: newLng })
        onLocationSelect(newLat.toString(), newLng.toString())
    }

    const handleGeolocate = (e: any) => {
        if (e && e.coords) {
            const newLat = e.coords.latitude
            const newLng = e.coords.longitude
            setMarkerPos({ latitude: newLat, longitude: newLng })
            onLocationSelect(newLat.toString(), newLng.toString())
            setViewState({
                latitude: newLat,
                longitude: newLng,
                zoom: 16 // zoom tight to street level
            })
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
        <div className={`relative rounded-2xl overflow-hidden border border-gray-200 shadow-inner z-0 ${className}`}>
            <Map
                ref={mapRef}
                mapboxAccessToken={MAPBOX_TOKEN}
                {...viewState}
                onMove={evt => setViewState(evt.viewState)}
                mapStyle="mapbox://styles/mapbox/satellite-streets-v12" // Upgraded for exact street and rooftop visibility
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

                {/* Search Bar Overlay */}
                <div className="absolute top-4 left-4 right-16 z-20">
                    <AddressAutocomplete 
                        onLocationSelect={(lat, lng, _placeName) => {
                            setMarkerPos({ latitude: lat, longitude: lng })
                            setViewState({ latitude: lat, longitude: lng, zoom: 16 })
                            onLocationSelect(lat.toString(), lng.toString())
                        }}
                        placeholder="Search for your city, street, or mohalla..."
                    />
                </div>

                {(latitude || markerPos.latitude !== defaultCenter.lat) && (
                    <Marker
                        longitude={markerPos.longitude}
                        latitude={markerPos.latitude}
                        anchor="bottom"
                        draggable={true}
                        onDragEnd={handleMarkerDrag}
                    >
                        <div className="relative group cursor-grab active:cursor-grabbing">
                            {/* Marker Pin */}
                            <div className="w-10 h-10 text-[#E83A30] drop-shadow-lg">
                                <svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                                </svg>
                            </div>
                            {/* Drag instructions popup */}
                            <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md">
                                Drag to adjust
                                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                            </div>
                        </div>
                    </Marker>
                )}
            </Map>
            
            {/* Overlay UI to explain what to do */}
            {!latitude && (
                <div className="absolute inset-x-0 top-4 mx-auto w-11/12 max-w-sm bg-black/80 backdrop-blur-md border border-white/20 text-white text-[13px] leading-snug font-medium rounded-xl p-3 shadow-2xl flex items-start gap-3 z-10 animate-in fade-in slide-in-from-top-4 duration-700">
                    <div className="bg-[#E83A30] p-1.5 rounded-full mt-0.5">
                        <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="font-bold mb-0.5">Allow Location Access</p>
                        <p className="text-gray-300 text-xs">Allow your browser to find you, then drag the red pin exactly onto your building.</p>
                    </div>
                </div>
            )}
        </div>
    )
}
