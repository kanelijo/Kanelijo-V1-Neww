'use client'

import React, { useRef, useState, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import Map, { NavigationControl, GeolocateControl, Marker } from 'react-map-gl/mapbox'
import type { MapRef } from 'react-map-gl/mapbox'
import { MapPin, Maximize2, Minimize2, LocateFixed, X, ShieldCheck } from 'lucide-react'
import 'mapbox-gl/dist/mapbox-gl.css'
import { createClient } from '@/utils/supabase/client'
import { getCityConfig, CityConfig } from '@/utils/cityBoundaries'

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || ''

interface LocationPickerProps {
    latitude: string
    longitude: string
    onLocationSelect: (lat: string, lng: string) => void
    className?: string
    city?: string
}

// Renders the map. Used both inline and inside a portal for fullscreen.
function MapCore({
    viewState,
    setViewState,
    mapRef,
    geoControlRef,
    onMapLoad,
    handleMoveEnd,
    handleGeolocate,
    existingLocations,
    hasLocationSet,
    isLocating,
    locateError,
    setLocateError,
    handleManualLocate,
    isFullscreen,
    setIsFullscreen,
    activeCityConfig,
}: any) {
    return (
        <div className={isFullscreen ? 'fixed inset-0 z-[9999] bg-[#0B0B0F]' : 'relative w-full h-full'}>
            {/* Top-LEFT: Fullscreen + Locate buttons */}
            <div className="absolute top-3 left-3 z-20 flex flex-col gap-2">
                <button
                    type="button"
                    onClick={() => {
                        setIsFullscreen(!isFullscreen)
                        setTimeout(() => mapRef.current?.getMap()?.resize(), 150)
                    }}
                    className="bg-[var(--bg-surface-elevated)] backdrop-blur-xl hover:bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] p-2 rounded-xl shadow-[var(--shadow-bento)] transition-all hover:scale-105 flex items-center justify-center cursor-pointer"
                    title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Map'}
                >
                    {isFullscreen
                        ? <Minimize2 className="w-5 h-5" />
                        : <Maximize2 className="w-5 h-5" />
                    }
                </button>

                <button
                    type="button"
                    onClick={handleManualLocate}
                    disabled={isLocating}
                    className="bg-[var(--bg-surface-elevated)] backdrop-blur-xl hover:bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2 rounded-xl shadow-[var(--shadow-bento)] transition-all hover:scale-105 flex items-center justify-center disabled:opacity-60 cursor-pointer"
                    title="Use My Current Location"
                >
                    {isLocating
                        ? <div className="w-5 h-5 border-2 border-[#FF9F0A] border-t-transparent rounded-full animate-spin" />
                        : <LocateFixed className="w-5 h-5 text-[#FF9F0A]" />
                    }
                </button>
            </div>

            {/* City Boundary Indicator Badge */}
            {activeCityConfig && (
                <div className="absolute top-3 right-14 z-20 bg-[var(--bg-surface-elevated)] backdrop-blur-xl border border-[var(--border-subtle)] px-3 py-1.5 rounded-full shadow-[var(--shadow-bento)] flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] pointer-events-none">
                    <span className="w-2 h-2 rounded-full bg-[#FF9F0A] inline-block animate-pulse"></span>
                    <span>{activeCityConfig.name} Boundary</span>
                </div>
            )}

            {/* X close button only visible in fullscreen (top-right) */}
            {isFullscreen && (
                <button
                    type="button"
                    onClick={() => { setIsFullscreen(false); setTimeout(() => mapRef.current?.getMap()?.resize(), 150) }}
                    className="absolute top-3 right-3 z-30 bg-[var(--bg-surface-elevated)] backdrop-blur-xl hover:bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] p-2 rounded-xl shadow-[var(--shadow-bento)] cursor-pointer"
                    title="Exit Fullscreen"
                >
                    <X className="w-5 h-5" />
                </button>
            )}

            <Map
                ref={mapRef}
                mapboxAccessToken={MAPBOX_TOKEN}
                {...viewState}
                onMove={evt => setViewState(evt.viewState)}
                onMoveEnd={handleMoveEnd}
                mapStyle="mapbox://styles/mapbox/satellite-streets-v12"
                onLoad={onMapLoad}
                style={{ width: '100%', height: '100%' }}
            >
                <GeolocateControl
                    ref={geoControlRef}
                    position="top-right"
                    trackUserLocation={false}
                    showAccuracyCircle={false}
                    onGeolocate={handleGeolocate}
                    positionOptions={{ enableHighAccuracy: true }}
                />
                <NavigationControl position="bottom-right" />

                {existingLocations.map((loc: any) => (
                    <Marker key={`${loc.type}-${loc.id}`} longitude={loc.lng} latitude={loc.lat}>
                        <div
                            className={`w-3.5 h-3.5 rounded-full border-2 border-white shadow-md cursor-help opacity-85 hover:opacity-100 hover:scale-125 transition-all ${loc.type === 'room' ? 'bg-[#0A84FF]' : 'bg-[#FF9F0A]'}`}
                            title={`${loc.title} (${loc.type})`}
                        />
                    </Marker>
                ))}
            </Map>

            {/* Fixed Center Pin */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full z-10 pointer-events-none">
                <div className="relative">
                    <div className="w-10 h-10 flex items-center justify-center drop-shadow-lg" style={{ animation: hasLocationSet ? 'none' : 'bounce 2s infinite' }}>
                        <MapPin className="w-9 h-9 text-[#FF6B4A] fill-[#FF9F0A]/30 stroke-[2.4]" aria-hidden="true" />
                    </div>
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-3 h-1 bg-black/30 rounded-full blur-[2px]" />
                </div>
            </div>

            {/* Location error */}
            {locateError && (
                <div className="absolute inset-x-4 top-16 z-20 bg-[#FF375F]/15 backdrop-blur-xl border border-[#FF375F]/30 rounded-xl px-4 py-3 shadow-lg">
                    <p className="text-sm text-[#FF375F] font-medium">{locateError}</p>
                    <button type="button" onClick={() => setLocateError('')} className="text-xs text-[#FF375F] font-semibold mt-1 underline">Dismiss</button>
                </div>
            )}

            {/* Instruction overlays */}
            {!hasLocationSet && !locateError && (
                <div className="absolute inset-x-0 top-14 mx-auto w-11/12 max-w-sm bg-[#15151A]/88 backdrop-blur-xl border border-white/15 text-[#F5F5F7] text-[13px] leading-snug font-medium rounded-xl p-3 shadow-2xl flex items-start gap-3 z-10">
                    <div className="bg-gradient-to-br from-[#FF9F0A] to-[#FF6B4A] p-1.5 rounded-full mt-0.5 text-white shrink-0">
                        <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="font-semibold mb-0.5">Place pin within {activeCityConfig?.name || 'city'}</p>
                        <p className="text-[#98989F] text-xs">The amber dashed line marks the accurate boundary. Move map to pinpoint your building.</p>
                    </div>
                </div>
            )}

            {hasLocationSet && (
                <div className="absolute bottom-3 inset-x-0 mx-auto w-max z-10 pointer-events-none">
                    <div className="bg-[#15151A]/85 backdrop-blur-xl border border-white/10 text-[#F5F5F7] text-xs font-medium px-4 py-2 rounded-full shadow-lg flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#30D158]" />
                        <span>Move map to adjust exact pin position</span>
                    </div>
                </div>
            )}
        </div>
    )
}

export default function LocationPickerMap({
    latitude,
    longitude,
    onLocationSelect,
    className = "w-full h-[400px]",
    city
}: LocationPickerProps) {
    const mapRef = useRef<MapRef>(null)
    const geoControlRef = useRef<any>(null)

    const activeCityConfig = getCityConfig(
        city || (latitude && longitude ? { lat: parseFloat(latitude), lng: parseFloat(longitude) } : undefined)
    )

    const lat = latitude ? parseFloat(latitude) : activeCityConfig.center[1]
    const lng = longitude ? parseFloat(longitude) : activeCityConfig.center[0]

    const [viewState, setViewState] = useState({
        latitude: lat,
        longitude: lng,
        zoom: latitude ? 15.5 : activeCityConfig.zoom
    })
    const [hasLocationSet, setHasLocationSet] = useState(!!latitude)
    const [isFullscreen, setIsFullscreen] = useState(false)
    const [existingLocations, setExistingLocations] = useState<any[]>([])
    const [isLocating, setIsLocating] = useState(false)
    const [locateError, setLocateError] = useState('')
    const [mounted, setMounted] = useState(false)

    useEffect(() => { setMounted(true) }, [])

    // Helper to draw the accurate city boundary layer on Mapbox
    const drawCityBoundary = useCallback((mapInstance: any, config: CityConfig) => {
        if (!mapInstance || !mapInstance.isStyleLoaded()) return

        try {
            const existingSource = mapInstance.getSource('city-boundary') as any
            if (existingSource) {
                existingSource.setData(config.boundaryGeoJson)
            } else {
                mapInstance.addSource('city-boundary', {
                    type: 'geojson',
                    data: config.boundaryGeoJson
                })

                // Subtle transparent fill
                mapInstance.addLayer({
                    id: 'city-boundary-fill',
                    type: 'fill',
                    source: 'city-boundary',
                    paint: {
                        'fill-color': '#FF9F0A',
                        'fill-opacity': 0.08
                    }
                })

                // High-visibility dashed boundary stroke
                mapInstance.addLayer({
                    id: 'city-boundary-line',
                    type: 'line',
                    source: 'city-boundary',
                    paint: {
                        'line-color': '#FF9F0A',
                        'line-width': 2.5,
                        'line-dasharray': [3, 2]
                    }
                })
            }
        } catch (err) {
            console.error('Error drawing city boundary on map:', err)
        }
    }, [])

    // Update boundary whenever city changes or style reloads
    useEffect(() => {
        const map = mapRef.current?.getMap()
        if (map && mounted) {
            if (map.isStyleLoaded()) {
                drawCityBoundary(map, activeCityConfig)
            } else {
                map.once('style.load', () => drawCityBoundary(map, activeCityConfig))
            }

            // If user hasn't set custom pin yet, center on new city
            if (!latitude) {
                map.flyTo({
                    center: activeCityConfig.center,
                    zoom: activeCityConfig.zoom,
                    duration: 1000
                })
            }
        }
    }, [city, activeCityConfig, mounted, drawCityBoundary, latitude])

    // Fetch existing locations for context markers
    useEffect(() => {
        const fetchLocations = async () => {
            const supabase = createClient()
            const [{ data: rooms }, { data: libraries }] = await Promise.all([
                supabase.from('rooms').select('id, title, latitude, longitude').eq('status', 'Available'),
                supabase.from('libraries').select('id, title, latitude, longitude'),
            ])
            const locs: any[] = []
            if (rooms) rooms.forEach(r => {
                const rlat = parseFloat(r.latitude), rlng = parseFloat(r.longitude)
                if (!isNaN(rlat) && !isNaN(rlng)) locs.push({ ...r, type: 'room', lat: rlat, lng: rlng })
            })
            if (libraries) libraries.forEach(l => {
                const llat = parseFloat(l.latitude), llng = parseFloat(l.longitude)
                if (!isNaN(llat) && !isNaN(llng)) locs.push({ ...l, type: 'library', lat: llat, lng: llng })
            })
            setExistingLocations(locs)
        }
        fetchLocations()
    }, [])

    // Sync if props change
    useEffect(() => {
        if (latitude && longitude) {
            const parsedLat = parseFloat(latitude), parsedLng = parseFloat(longitude)
            if (!isNaN(parsedLat) && !isNaN(parsedLng)) {
                setViewState(prev => ({ ...prev, latitude: parsedLat, longitude: parsedLng, zoom: prev.zoom < 10 ? 15.5 : prev.zoom }))
                setHasLocationSet(true)
            }
        }
    }, [latitude, longitude])

    const onMapLoad = useCallback(() => {
        const map = mapRef.current?.getMap()
        if (map) {
            drawCityBoundary(map, activeCityConfig)
        }
    }, [drawCityBoundary, activeCityConfig])

    // Resize single Mapbox instance cleanly when toggling fullscreen
    useEffect(() => {
        const timer = setTimeout(() => {
            try { mapRef.current?.getMap()?.resize() } catch {}
        }, 120)
        return () => clearTimeout(timer)
    }, [isFullscreen])

    const handleManualLocate = useCallback(() => {
        if (!navigator.geolocation) { setLocateError('Geolocation not supported by your browser.'); return }
        setIsLocating(true)
        setLocateError('')
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const newLat = pos.coords.latitude, newLng = pos.coords.longitude
                onLocationSelect(newLat.toString(), newLng.toString())
                setViewState({ latitude: newLat, longitude: newLng, zoom: 17 })
                setHasLocationSet(true)
                setIsLocating(false)
                mapRef.current?.flyTo({ center: [newLng, newLat], zoom: 17, duration: 1200 })
            },
            (err) => {
                setIsLocating(false)
                if (err.code === 1) setLocateError('Location access denied. Please allow location in browser settings.')
                else setLocateError('Could not get your location. Try again.')
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        )
    }, [onLocationSelect])

    const handleGeolocate = (e: any) => {
        if (e && e.coords) {
            const newLat = e.coords.latitude, newLng = e.coords.longitude
            onLocationSelect(newLat.toString(), newLng.toString())
            setViewState({ latitude: newLat, longitude: newLng, zoom: 17 })
            setHasLocationSet(true)
        }
    }

    const handleMoveEnd = useCallback(() => {
        const map = mapRef.current?.getMap()
        if (map) {
            const center = map.getCenter()
            if (Number.isFinite(center.lat) && Number.isFinite(center.lng)) {
                onLocationSelect(center.lat.toString(), center.lng.toString())
                setHasLocationSet(true)
            }
        }
    }, [onLocationSelect])

    if (!MAPBOX_TOKEN) {
        return (
            <div className={`rounded-xl border border-[#FF375F]/30 bg-[#FF375F]/10 flex flex-col items-center justify-center p-6 text-center ${className}`}>
                <MapPin className="w-10 h-10 text-[#FF375F] mb-2" />
                <h3 className="font-semibold text-[#FF375F]">Mapbox Setup Required</h3>
                <p className="text-sm text-[var(--text-secondary)] mt-1">Add NEXT_PUBLIC_MAPBOX_TOKEN to your .env.local file.</p>
            </div>
        )
    }

    const sharedProps = {
        viewState, setViewState, mapRef, geoControlRef, onMapLoad,
        handleMoveEnd, handleGeolocate, existingLocations, hasLocationSet,
        isLocating, locateError, setLocateError, handleManualLocate,
        isFullscreen, setIsFullscreen, activeCityConfig
    }

    // Single live Mapbox instance (never mount two maps sharing the same mapRef)
    const mapElement = (
        <div
            className={
                isFullscreen
                    ? 'fixed inset-0 z-[9999] overflow-hidden bg-[#0B0B0F]'
                    : `relative rounded-xl overflow-hidden border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] z-0 ${className}`
            }
        >
            <MapCore {...sharedProps} />
        </div>
    )

    if (isFullscreen && mounted) {
        return (
            <>
                <div className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] ${className}`} />
                {createPortal(mapElement, document.body)}
            </>
        )
    }

    return mapElement
}
