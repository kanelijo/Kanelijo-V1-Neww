'use client'

import React, { useEffect, useState, Fragment, useRef, useCallback } from 'react'
import Map, { Marker, Popup, NavigationControl } from 'react-map-gl/mapbox'
import type { MapRef } from 'react-map-gl/mapbox'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import Link from 'next/link'
import { IndianRupee, BookOpen, GraduationCap, ShoppingBag, HeartPulse, Bus, Book, MapPin, Navigation, Loader2, X } from 'lucide-react'

// Mapbox Token
const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || ''

const getCategoryIcon = (category: string) => {
    let Icon = MapPin
    if (category === 'library') Icon = BookOpen
    else if (category === 'school') Icon = GraduationCap
    else if (category === 'shop') Icon = ShoppingBag
    else if (category === 'hospital') Icon = HeartPulse
    else if (category === 'transport') Icon = Bus
    else if (category === 'coaching') Icon = Book
    return <Icon className="w-4 h-4 text-white" />
}

async function geocodeAddress(address: string): Promise<[number, number] | null> {
    try {
        const query = encodeURIComponent(address.toLowerCase().includes('sehore') ? address + ', India' : address + ', Sehore, Madhya Pradesh, India')
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=1`, {
            headers: { 'Accept-Language': 'en', 'User-Agent': 'Kanelijo/1.0' }
        })
        const data = await res.json()
        if (data && data.length > 0) {
            return [parseFloat(data[0].lat), parseFloat(data[0].lon)]
        }
    } catch {}
    return null
}

interface MapProps {
    rooms: any[]
    center?: [number, number]
    zoom?: number
    className?: string
    interactive?: boolean
    showNavigation?: boolean
}

export default function InnerMap({ rooms, center = [23.2032, 77.0844], zoom = 13, className = "h-full w-full", interactive = true, showNavigation = false }: MapProps) {
    const mapRef = useRef<MapRef>(null)
    const [resolvedRooms, setResolvedRooms] = useState<any[]>([])
    // Mapbox uses [longitude, latitude], while Leaflet used [latitude, longitude].
    // center prop is traditionally [lat, lng]. We will invert it for mapbox initial state.
    const [mapCenter, setMapCenter] = useState<[number, number]>(center)
    const [mapZoom, setMapZoom] = useState(zoom)
    const [loading, setLoading] = useState(true)
    const [activeRoom, setActiveRoom] = useState<any | null>(null)
    const [activeNearby, setActiveNearby] = useState<any | null>(null)

    // Navigation state
    const [isNavigating, setIsNavigating] = useState(false)
    const [navLoading, setNavLoading] = useState(false)
    const [navError, setNavError] = useState('')
    const [userLocation, setUserLocation] = useState<[number, number] | null>(null) // [lat, lng]
    const [routeInfo, setRouteInfo] = useState<{ distance: string; duration: string } | null>(null)
    const routeLayerAdded = useRef(false)

    useEffect(() => {
        let cancelled = false

        const resolveAll = async () => {
            const resolved = await Promise.all(
                rooms.map(async (room) => {
                    if (room.latitude != null && room.longitude != null) {
                        const lat = parseFloat(room.latitude)
                        const lng = parseFloat(room.longitude)
                        if (!isNaN(lat) && !isNaN(lng) && isFinite(lat) && isFinite(lng) && (lat !== 0 || lng !== 0)) {
                            return { ...room, _lat: lat, _lng: lng }
                        }
                    }
                    if (room.address || room.location) {
                        const coords = await geocodeAddress(room.address || room.location)
                        if (coords) return { ...room, _lat: coords[0], _lng: coords[1] }
                    }
                    return null
                })
            )

            if (!cancelled) {
                const valid = resolved.filter((r: any) => r !== null && !isNaN(r._lat) && !isNaN(r._lng) && isFinite(r._lat) && isFinite(r._lng)) as any[]
                setResolvedRooms(valid)

                if (valid.length === 1) {
                    setMapCenter([valid[0]._lat, valid[0]._lng])
                    setMapZoom(15)
                } else if (valid.length > 1) {
                    // Force map focal point on Sehore city center to gracefully handle any wildly distant legacy coordinates
                    setMapCenter([23.2032, 77.0844])
                }
                setLoading(false)
            }
        }

        resolveAll()
        return () => { cancelled = true }
    }, [rooms])

    useEffect(() => {
        if (mapRef.current && !loading && resolvedRooms.length > 0) {
            mapRef.current.flyTo({ center: [mapCenter[1], mapCenter[0]], zoom: mapZoom, duration: 1000 })
        }
    }, [mapCenter, mapZoom, loading])

    // --- Navigation / Directions ---
    const handleGetDirections = useCallback(async () => {
        if (!resolvedRooms[0] || !MAPBOX_TOKEN) return
        const dest = resolvedRooms[0]
        setNavLoading(true)
        setNavError('')

        try {
            // Get user's current location
            const position = await new Promise<GeolocationPosition>((resolve, reject) => {
                if (!('geolocation' in navigator)) {
                    reject(new Error('Geolocation not supported'))
                    return
                }
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 0
                })
            })

            const userLat = position.coords.latitude
            const userLng = position.coords.longitude
            setUserLocation([userLat, userLng])

            // Fetch route from Mapbox Directions API
            const routeUrl = `https://api.mapbox.com/directions/v5/mapbox/driving/${userLng},${userLat};${dest._lng},${dest._lat}?geometries=geojson&overview=full&steps=true&access_token=${MAPBOX_TOKEN}`
            const res = await fetch(routeUrl)
            const data = await res.json()

            if (!data.routes || data.routes.length === 0) {
                setNavError('No route found. The destination may not be reachable by road.')
                setNavLoading(false)
                return
            }

            const route = data.routes[0]
            const routeGeoJSON = route.geometry

            // Distance and duration
            const distKm = (route.distance / 1000).toFixed(1)
            const durMin = Math.round(route.duration / 60)
            setRouteInfo({
                distance: parseFloat(distKm) < 1 ? `${Math.round(route.distance)}m` : `${distKm} km`,
                duration: durMin < 60 ? `${durMin} min` : `${Math.floor(durMin / 60)}h ${durMin % 60}m`
            })

            // Fit the map to show the full route
            const map = mapRef.current?.getMap()
            if (map) {
                // Remove previous route if any
                if (map.getSource('navigation-route')) {
                    try { map.removeLayer('navigation-route-line') } catch {}
                    try { map.removeLayer('navigation-route-outline') } catch {}
                    map.removeSource('navigation-route')
                }

                map.addSource('navigation-route', {
                    type: 'geojson',
                    data: {
                        type: 'Feature',
                        properties: {},
                        geometry: routeGeoJSON
                    }
                })

                // Route outline (darker border)
                map.addLayer({
                    id: 'navigation-route-outline',
                    type: 'line',
                    source: 'navigation-route',
                    layout: {
                        'line-join': 'round',
                        'line-cap': 'round'
                    },
                    paint: {
                        'line-color': '#1a56db',
                        'line-width': 8,
                        'line-opacity': 0.5
                    }
                })

                // Route line (bright blue)
                map.addLayer({
                    id: 'navigation-route-line',
                    type: 'line',
                    source: 'navigation-route',
                    layout: {
                        'line-join': 'round',
                        'line-cap': 'round'
                    },
                    paint: {
                        'line-color': '#3b82f6',
                        'line-width': 5,
                        'line-opacity': 0.9
                    }
                })

                routeLayerAdded.current = true

                // Fit the map to show the full route using the direct mapboxgl import
                const coords = routeGeoJSON.coordinates
                if (coords && coords.length > 0) {
                    const bounds = new mapboxgl.LngLatBounds(coords[0], coords[0])
                    coords.forEach((coord: [number, number]) => bounds.extend(coord))
                    map.fitBounds(bounds, { padding: 60, duration: 1000 })
                }
            }

            setIsNavigating(true)
        } catch (err: any) {
            if (err.code === 1) {
                setNavError('Location access denied. Please allow location access in your browser to get directions.')
            } else {
                setNavError('Could not get your location. Please try again.')
            }
        } finally {
            setNavLoading(false)
        }
    }, [resolvedRooms])

    const handleClearRoute = useCallback(() => {
        const map = mapRef.current?.getMap()
        if (map) {
            try {
                if (map.getSource('navigation-route')) {
                    try { map.removeLayer('navigation-route-line') } catch {}
                    try { map.removeLayer('navigation-route-outline') } catch {}
                    map.removeSource('navigation-route')
                }
            } catch {}
        }
        setIsNavigating(false)
        setUserLocation(null)
        setRouteInfo(null)
        routeLayerAdded.current = false

        // Fly back to room
        if (resolvedRooms.length === 1) {
            mapRef.current?.flyTo({
                center: [resolvedRooms[0]._lng, resolvedRooms[0]._lat],
                zoom: 15,
                duration: 1000
            })
        }
    }, [resolvedRooms])

    if (loading) {
        return (
            <div className={`${className} rounded-xl bg-gray-100 flex flex-col items-center justify-center gap-2`}>
                <div className="w-8 h-8 border-4 border-[#E83A30] border-t-transparent rounded-full animate-spin" />
                <p className="text-xs text-gray-500 font-medium">Loading map...</p>
            </div>
        )
    }

    if (resolvedRooms.length === 0) {
        return (
            <div className={`${className} rounded-xl bg-gray-100 flex flex-col items-center justify-center gap-2 border border-gray-200`}>
                <MapPin className="w-8 h-8 text-gray-300" />
                <p className="text-sm text-gray-400 font-medium text-center px-4 mt-2">Location not available.<br />Wait for the owner to update coordinates.</p>
            </div>
        )
    }

    if (!MAPBOX_TOKEN) {
        return (
            <div className={`${className} rounded-xl bg-gray-100 flex flex-col items-center justify-center gap-2 border border-red-200`}>
                <p className="text-sm text-red-500 font-bold px-4 text-center pb-1">Mapbox Configuration Required</p>
                <p className="text-xs text-gray-500 font-medium px-4 text-center">Add NEXT_PUBLIC_MAPBOX_TOKEN to your .env.local file.</p>
            </div>
        )
    }

    const isSingleRoom = rooms.length === 1
    const showDirectionsButton = isSingleRoom && showNavigation

    return (
        <div className={`relative overflow-hidden rounded-xl z-0 ${className}`}>
            <Map
                ref={mapRef}
                mapboxAccessToken={MAPBOX_TOKEN}
                initialViewState={{
                    longitude: mapCenter[1],
                    latitude: mapCenter[0],
                    zoom: mapZoom
                }}
                mapStyle="mapbox://styles/mapbox/satellite-streets-v12"
                interactive={interactive}
                scrollZoom={interactive}
                dragPan={interactive}
                doubleClickZoom={interactive}
            >
                {interactive && <NavigationControl position="bottom-right" />}

                {resolvedRooms.map((room) => {
                    const isPremium = room.rent_monthly > 10000
                    const defaultImg = "/images/default_room.png"
                    const image = room.images && room.images.length > 0 ? room.images[0] : defaultImg
                    const price = room.rent_monthly || room.price || 0
                    const priceText = price >= 1000 ? (price/1000).toFixed(1) + 'k' : price

                    return (
                        <Fragment key={room.id}>
                            <Marker
                                longitude={room._lng}
                                latitude={room._lat}
                                anchor="bottom"
                                onClick={e => {
                                    e.originalEvent.stopPropagation()
                                    if (interactive) {
                                        setActiveRoom(room)
                                        setActiveNearby(null)
                                    }
                                }}
                            >
                                <div className={`px-3 py-1.5 rounded-full border-2 cursor-pointer shadow-lg text-xs font-black whitespace-nowrap transition-all duration-300 hover:scale-110 mb-2 ${isPremium ? 'bg-white border-[#E83A30] text-[#E83A30]' : 'bg-gray-900 border-white text-white'}`}>
                                    ₹{priceText}
                                </div>
                            </Marker>

                            {activeRoom?.id === room.id && interactive && (
                                <Popup
                                    longitude={room._lng}
                                    latitude={room._lat}
                                    anchor="bottom"
                                    offset={40}
                                    onClose={() => setActiveRoom(null)}
                                    closeButton={true}
                                    closeOnClick={false}
                                    className="premium-popup z-50 rounded-xl overflow-hidden shadow-2xl"
                                    maxWidth="220px"
                                >
                                    <div className="w-52 bg-white rounded-xl border-none p-0 m-0 overflow-hidden">
                                        <div className="relative h-28 w-full bg-gray-100 overflow-hidden">
                                            <img src={image} alt={room.title} className="absolute inset-0 w-full h-full object-cover" width={208} height={112} />
                                            <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] font-bold text-white shadow-sm uppercase tracking-wider">
                                                {room.room_type || room.type || "Room"}
                                            </div>
                                        </div>
                                        <div className="p-3">
                                            <h4 className="font-bold text-gray-900 text-sm line-clamp-1 mb-1">{room.title}</h4>
                                            <p className="text-gray-500 text-xs mb-3 line-clamp-1">{room.landmark ? `${room.landmark}, ${room.address}` : room.address || room.location}</p>
                                            <div className="flex justify-between items-center border-t border-gray-100 pt-2 mt-1">
                                                <span className="font-black text-[#E83A30] text-[15px]">₹{(room.rent_monthly || room.price || 0).toLocaleString('en-IN')}</span>
                                                <Link href={`/rooms/${room.id}`} className="text-[11px] px-3 py-1.5 bg-gray-900 text-white rounded-lg font-bold hover:bg-[#E83A30] transition-colors">View</Link>
                                            </div>
                                        </div>
                                    </div>
                                </Popup>
                            )}
                            
                            {/* Nearby places markers */}
                            {rooms.length === 1 && room.nearby_places && room.nearby_places.length > 0 && room.nearby_places.map((place: any, index: number) => {
                                // Use exact coordinates if saved, otherwise fallback to radial distribution for backward-compatibility
                                const radius = 0.002 // Rough distance offset for visual fallback
                                const angle = (Math.PI * 2 * index) / room.nearby_places.length
                                const fallbackLat = room._lat + radius * Math.cos(angle)
                                const fallbackLng = room._lng + radius * Math.sin(angle)
                                
                                const pLat = place.lat && !isNaN(parseFloat(place.lat)) ? parseFloat(place.lat) : fallbackLat
                                const pLng = place.lng && !isNaN(parseFloat(place.lng)) ? parseFloat(place.lng) : fallbackLng
                                
                                return (
                                    <Fragment key={`nearby-${index}`}>
                                        <Marker
                                            longitude={pLng}
                                            latitude={pLat}
                                            anchor="center"
                                            onClick={e => {
                                                e.originalEvent.stopPropagation()
                                                setActiveNearby(place)
                                                setActiveRoom(null)
                                            }}
                                        >
                                            <div className="bg-[#E83A30] p-2 rounded-full border-2 border-white shadow-lg cursor-pointer hover:scale-110 hover:bg-orange-500 transition-all flex items-center justify-center w-8 h-8 opacity-90">
                                                {getCategoryIcon(place.category)}
                                            </div>
                                        </Marker>
                                        
                                        {activeNearby?.name === place.name && (
                                            <Popup
                                                longitude={pLng}
                                                latitude={pLat}
                                                anchor="bottom"
                                                offset={20}
                                                onClose={() => setActiveNearby(null)}
                                                closeButton={false}
                                                className="z-40"
                                            >
                                                <div className="p-2 w-40 text-left bg-white rounded-lg shadow-xl border border-gray-100">
                                                    <p className="font-bold text-gray-900 text-sm leading-tight mb-0.5">{place.name}</p>
                                                    <p className="text-[11px] text-gray-500 font-medium capitalize flex items-center gap-1">
                                                        {place.category} <span className="w-1 h-1 rounded-full bg-gray-300 inline-block"></span> {place.distance}
                                                    </p>
                                                </div>
                                            </Popup>
                                        )}
                                    </Fragment>
                                )
                            })}
                        </Fragment>
                    )
                })}

                {/* User location blue dot */}
                {userLocation && isNavigating && (
                    <Marker longitude={userLocation[1]} latitude={userLocation[0]} anchor="center">
                        <div className="relative">
                            <div className="w-5 h-5 bg-blue-500 rounded-full border-3 border-white shadow-lg shadow-blue-500/40" />
                            <div className="absolute inset-0 w-5 h-5 bg-blue-400 rounded-full animate-ping opacity-50" />
                        </div>
                    </Marker>
                )}
            </Map>

            {/* Navigation Controls Overlay */}
            {showDirectionsButton && (
                <div className="absolute top-4 left-4 z-20">
                    {!isNavigating ? (
                        <button
                            onClick={handleGetDirections}
                            disabled={navLoading}
                            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-600/30 transition-all hover:scale-105 active:scale-95 disabled:opacity-60 text-sm"
                        >
                            {navLoading ? (
                                <><Loader2 className="w-4 h-4 animate-spin" /> Getting route...</>
                            ) : (
                                <><Navigation className="w-4 h-4" /> Get Directions</>
                            )}
                        </button>
                    ) : (
                        <div className="flex flex-col gap-2">
                            {/* Route info card */}
                            {routeInfo && (
                                <div className="bg-white/95 backdrop-blur-md border border-gray-200 rounded-xl px-4 py-3 shadow-xl">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-blue-100 p-2 rounded-lg">
                                            <Navigation className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-gray-900">{routeInfo.duration}</p>
                                            <p className="text-xs text-gray-500 font-medium">{routeInfo.distance} by car</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <button
                                onClick={handleClearRoute}
                                className="flex items-center gap-1.5 px-3 py-2 bg-gray-900/90 backdrop-blur-sm text-white font-bold rounded-xl shadow-lg text-xs transition-all hover:bg-red-600 active:scale-95"
                            >
                                <X className="w-3.5 h-3.5" /> Clear Route
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Navigation error */}
            {navError && (
                <div className="absolute top-4 left-4 right-4 z-20 bg-red-50 border border-red-200 rounded-xl px-4 py-3 shadow-lg">
                    <p className="text-sm text-red-600 font-medium">{navError}</p>
                    <button onClick={() => setNavError('')} className="text-xs text-red-500 font-bold mt-1 underline">Dismiss</button>
                </div>
            )}
        </div>
    )
}
