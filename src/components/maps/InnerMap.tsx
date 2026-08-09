'use client'

import React, { useEffect, useState, useRef, useCallback } from 'react'
import Link from 'next/link'
import { IndianRupee, BookOpen, GraduationCap, ShoppingBag, HeartPulse, Bus, Book, MapPin, Navigation, Loader2, X, Globe, Layers, Maximize2, Minimize2 } from 'lucide-react'
import { useGoogleMaps } from '@/hooks/useGoogleMaps'

const getCategoryIcon = (category: string) => {
    let Icon = MapPin
    if (category === 'library') Icon = BookOpen
    else if (category === 'school') Icon = GraduationCap
    else if (category === 'shop') Icon = ShoppingBag
    else if (category === 'hospital') Icon = HeartPulse
    else if (category === 'transport') Icon = Bus
    else if (category === 'coaching') Icon = Book
    return <Icon className="w-4.5 h-4.5 text-white" />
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

const MAP_STYLES_BRAND = [
    {
        featureType: "all",
        elementType: "geometry",
        stylers: [{ color: "#fafafa" }]
    },
    {
        featureType: "water",
        elementType: "geometry",
        stylers: [{ color: "#e0f2fe" }]
    },
    {
        featureType: "road",
        elementType: "geometry",
        stylers: [{ color: "#ffffff" }]
    },
    {
        featureType: "road.highway",
        elementType: "geometry",
        stylers: [{ color: "#ffeaea" }]
    },
    {
        featureType: "poi.school",
        elementType: "geometry",
        stylers: [{ color: "#ffe4e1" }]
    },
    {
        featureType: "poi.school",
        elementType: "labels.icon",
        stylers: [{ color: "#E83A30" }, { visibility: "on" }]
    },
    {
        featureType: "poi.park",
        elementType: "geometry",
        stylers: [{ color: "#e8f5e9" }]
    },
    {
        featureType: "poi.business",
        elementType: "all",
        stylers: [{ visibility: "off" }]
    },
    {
        featureType: "poi.medical",
        elementType: "geometry",
        stylers: [{ color: "#fef2f2" }]
    },
    {
        featureType: "poi.medical",
        elementType: "labels.icon",
        stylers: [{ color: "#ef4444" }, { visibility: "on" }]
    }
]

interface MapProps {
    rooms: any[]
    center?: [number, number] // [lat, lng]
    zoom?: number
    className?: string
    interactive?: boolean
    showNavigation?: boolean
}

export default function InnerMap({ rooms, center = [23.2032, 77.0844], zoom = 14, className = "h-full w-full", interactive = true, showNavigation = false }: MapProps) {
    const { isLoaded, error: mapsError } = useGoogleMaps()
    const mapDivRef = useRef<HTMLDivElement>(null)
    const mapInstanceRef = useRef<any>(null)
    const markersRef = useRef<any[]>([])
    const nearbyMarkersRef = useRef<any[]>([])
    const directionsRendererRef = useRef<any>(null)
    const userMarkerRef = useRef<any>(null)

    const [resolvedRooms, setResolvedRooms] = useState<any[]>([])
    const [mapCenter, setMapCenter] = useState<[number, number]>(center)
    const [mapZoom, setMapZoom] = useState(zoom)
    const [resolving, setResolving] = useState(true)
    const [activeRoom, setActiveRoom] = useState<any | null>(null)
    const [activeNearby, setActiveNearby] = useState<any | null>(null)

    // Layout and View states
    const [isExpanded, setIsExpanded] = useState(false)
    const [isStreetViewActive, setIsStreetViewActive] = useState(false)
    const streetViewRef = useRef<HTMLDivElement>(null)
    const panoramaInstanceRef = useRef<any>(null)
    const [nearbyPlaces, setNearbyPlaces] = useState<any[]>([])
    const [nearbyLoading, setNearbyLoading] = useState(false)

    // Navigation state
    const [isNavigating, setIsNavigating] = useState(false)
    const [navLoading, setNavLoading] = useState(false)
    const [navError, setNavError] = useState('')
    const [routeInfo, setRouteInfo] = useState<{ distance: string; duration: string } | null>(null)
    const [mapType, setMapType] = useState<'roadmap' | 'hybrid'>('hybrid') // Default to satellite hybrid for rich details

    // 1. Resolve coordinates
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
                    setMapZoom(16)
                } else if (valid.length > 1) {
                    setMapCenter([23.2032, 77.0844])
                }
                setResolving(false)
            }
        }

        resolveAll()
        return () => { cancelled = true }
    }, [rooms])

    // Real-Time Google Places Nearby Search for Student Landmarks
    useEffect(() => {
        if (!isLoaded || !mapInstanceRef.current || resolvedRooms.length !== 1 || !window.google) return
        const room = resolvedRooms[0]
        
        setNearbyLoading(true)
        const service = new window.google.maps.places.PlacesService(mapInstanceRef.current)
        const centerLatLng = new window.google.maps.LatLng(room._lat, room._lng)
        
        // We will perform a search for transit stations, schools/universities, libraries, hospitals, and restaurants/messes
        const types = ['university', 'school', 'library', 'transit_station', 'hospital', 'restaurant']
        let collectedPlaces: any[] = []
        let completedQueries = 0
        
        const getGeodesicDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
            const R = 6371000 // Earth radius in meters
            const dLat = (lat2 - lat1) * Math.PI / 180
            const dLng = (lng2 - lng1) * Math.PI / 180
            const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                      Math.sin(dLng / 2) * Math.sin(dLng / 2)
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
            return R * c
        }

        types.forEach((type) => {
            service.nearbySearch(
                {
                    location: centerLatLng,
                    radius: 2000, // 2km radius
                    type: type
                },
                (results: any, status: any) => {
                    completedQueries++
                    if (status === window.google.maps.places.PlacesServiceStatus.OK && results) {
                        results.slice(0, 3).forEach((place: any) => {
                            let category = 'other'
                            if (type === 'university' || type === 'school') category = 'school'
                            else if (type === 'library') category = 'library'
                            else if (type === 'transit_station') category = 'transport'
                            else if (type === 'hospital') category = 'hospital'
                            else if (type === 'restaurant') category = 'shop'
                            
                            if (!collectedPlaces.some(p => p.id === place.place_id)) {
                                const pLat = place.geometry.location.lat()
                                const pLng = place.geometry.location.lng()
                                const dist = getGeodesicDistance(room._lat, room._lng, pLat, pLng)
                                
                                collectedPlaces.push({
                                    id: place.place_id,
                                    name: place.name,
                                    category: category,
                                    lat: pLat,
                                    lng: pLng,
                                    vicinity: place.vicinity || '',
                                    rating: place.rating || null,
                                    distanceText: dist >= 1000 ? (dist / 1000).toFixed(1) + ' km' : Math.round(dist) + ' m',
                                    distanceMeters: dist
                                })
                            }
                        })
                    }
                    
                    if (completedQueries === types.length) {
                        collectedPlaces.sort((a, b) => a.distanceMeters - b.distanceMeters)
                        setNearbyPlaces(collectedPlaces.slice(0, 12))
                        setNearbyLoading(false)
                    }
                }
            )
        })
    }, [isLoaded, resolvedRooms, mapCenter])

    // 2. Initialize Map Instance (Runs exactly once when google maps loads)
    useEffect(() => {
        if (!isLoaded || resolving || !mapDivRef.current || !window.google) return

        const mapOptions: any = {
            center: { lat: mapCenter[0], lng: mapCenter[1] },
            zoom: mapZoom,
            mapTypeId: mapType,
            disableDefaultUI: !interactive,
            zoomControl: interactive,
            mapTypeControl: false,
            streetViewControl: interactive,
            fullscreenControl: interactive,
            styles: mapType === 'roadmap' ? MAP_STYLES_BRAND : []
        }

        const map = new window.google.maps.Map(mapDivRef.current, mapOptions)
        mapInstanceRef.current = map

        // Initialize Directions Renderer
        if (window.google.maps.DirectionsRenderer) {
            directionsRendererRef.current = new window.google.maps.DirectionsRenderer({
                map,
                suppressMarkers: true,
                polylineOptions: {
                    strokeColor: '#2563eb', // Rich bright blue
                    strokeOpacity: 1.0,
                    strokeWeight: 6
                }
            })
        }

        return () => {
            mapInstanceRef.current = null
            if (userMarkerRef.current) {
                userMarkerRef.current.setMap(null)
                userMarkerRef.current = null
            }
        }
    }, [isLoaded, resolving])

    // Sync Map Type changes instantly without rebuilding the map instance
    useEffect(() => {
        if (mapInstanceRef.current) {
            mapInstanceRef.current.setMapTypeId(mapType)
        }
    }, [mapType])

    // Sync Map Center and Zoom only when resolvedRooms/results change (e.g. searching a new location or page load)
    useEffect(() => {
        if (mapInstanceRef.current && resolvedRooms.length > 0) {
            if (resolvedRooms.length === 1) {
                mapInstanceRef.current.panTo({ lat: resolvedRooms[0]._lat, lng: resolvedRooms[0]._lng })
                mapInstanceRef.current.setZoom(16)
            } else {
                mapInstanceRef.current.panTo({ lat: 23.2032, lng: 77.0844 })
                mapInstanceRef.current.setZoom(14)
            }
        }
    }, [resolvedRooms])

    // 4. Render Markers and Custom Overlays
    useEffect(() => {
        if (!mapInstanceRef.current || !window.google) return

        // Clear existing markers
        markersRef.current.forEach(m => m.setMap(null))
        markersRef.current = []
        nearbyMarkersRef.current.forEach(m => m.setMap(null))
        nearbyMarkersRef.current = []

        resolvedRooms.forEach((room) => {
            const price = room.rent_monthly || room.price || 0
            const priceText = price >= 1000 ? (price/1000).toFixed(1) + 'k' : price

            // Beautiful custom SVGPinpoint icon (Kanelijo brand red with white border & bottom pointer arrow)
            const pinSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="34" viewBox="0 0 60 34"><rect x="1" y="1" width="58" height="24" rx="12" fill="#E83A30" stroke="#FFFFFF" stroke-width="2"/><polygon points="30,33 25,25 35,25" fill="#E83A30" stroke="#FFFFFF" stroke-width="2"/><polygon points="30,31 26,25 34,25" fill="#E83A30"/></svg>'

            const marker = new window.google.maps.Marker({
                position: { lat: room._lat, lng: room._lng },
                map: mapInstanceRef.current,
                icon: {
                    url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(pinSvg),
                    size: new window.google.maps.Size(60, 34),
                    scaledSize: new window.google.maps.Size(60, 34),
                    anchor: new window.google.maps.Point(30, 33),
                    labelOrigin: new window.google.maps.Point(30, 13)
                },
                label: {
                    text: `₹${priceText}`,
                    color: '#FFFFFF',
                    fontWeight: '950',
                    fontSize: '11px'
                },
                title: room.title
            })

            // Add click handler to toggle popup details
            marker.addListener('click', () => {
                if (interactive) {
                    setActiveRoom(room)
                    setActiveNearby(null)
                    if (mapInstanceRef.current) {
                        mapInstanceRef.current.panTo({ lat: room._lat, lng: room._lng })
                    }
                }
            })

            markersRef.current.push(marker)

            // Render dynamic nearby student landmarks from Google Places API
            if (rooms.length === 1 && nearbyPlaces.length > 0) {
                nearbyPlaces.forEach((place: any) => {
                    const pLat = place.lat
                    const pLng = place.lng

                    let markerColor = '#6b7280' // default gray
                    if (place.category === 'school') markerColor = '#E83A30' // brand red
                    else if (place.category === 'library') markerColor = '#10b981' // green
                    else if (place.category === 'transport') markerColor = '#3b82f6' // blue
                    else if (place.category === 'hospital') markerColor = '#ef4444' // red
                    else if (place.category === 'shop') markerColor = '#f59e0b' // yellow/orange

                    const nearbyMarker = new window.google.maps.Marker({
                        position: { lat: pLat, lng: pLng },
                        map: mapInstanceRef.current,
                        title: place.name,
                        icon: {
                            path: window.google.maps.SymbolPath.BACKWARD_CLOSED_ARROW,
                            scale: 5,
                            fillColor: markerColor,
                            fillOpacity: 0.9,
                            strokeColor: '#ffffff',
                            strokeWeight: 1.5
                        }
                    })

                    nearbyMarker.addListener('click', () => {
                        setActiveNearby(place)
                        setActiveRoom(null)
                    })

                    nearbyMarkersRef.current.push(nearbyMarker)
                })
            }
        })
    }, [resolvedRooms, interactive, nearbyPlaces])

    // --- Geolocation & Directions (Walking travel mode to enable local shortcuts) ---
    const handleGetDirections = useCallback(async () => {
        if (!resolvedRooms[0] || !window.google) return
        const dest = resolvedRooms[0]
        setNavLoading(true)
        setNavError('')

        try {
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

            // Render native user blue dot location marker
            if (userMarkerRef.current) {
                userMarkerRef.current.setMap(null)
            }
            userMarkerRef.current = new window.google.maps.Marker({
                position: { lat: userLat, lng: userLng },
                map: mapInstanceRef.current,
                icon: {
                    path: window.google.maps.SymbolPath.CIRCLE,
                    scale: 8,
                    fillColor: '#2563eb', // High visibility blue
                    fillOpacity: 1.0,
                    strokeColor: '#ffffff',
                    strokeWeight: 3
                },
                title: 'Your Location'
            })

            const directionsService = new window.google.maps.DirectionsService()

            directionsService.route(
                {
                    origin: { lat: userLat, lng: userLng },
                    destination: { lat: dest._lat, lng: dest._lng },
                    travelMode: window.google.maps.TravelMode.WALKING // WALKING mode takes shortcuts and narrow pedestrian alleys!
                },
                (response: any, status: any) => {
                    setNavLoading(false)
                    if (status === 'OK' && response && directionsRendererRef.current) {
                        directionsRendererRef.current.setDirections(response)
                        setIsNavigating(true)

                        // Parse distance and duration info
                        const leg = response.routes[0].legs[0]
                        setRouteInfo({
                            distance: leg.distance.text,
                            duration: leg.duration.text
                        })
                    } else {
                        setNavError('Could not calculate walking route shortcuts.')
                    }
                }
            )
        } catch (err: any) {
            setNavLoading(false)
            if (err.code === 1) {
                setNavError('Location access denied. Please allow GPS access in your browser.')
            } else {
                setNavError('Could not fetch user GPS coordinates.')
            }
        }
    }, [resolvedRooms])

    const handleClearRoute = useCallback(() => {
        if (directionsRendererRef.current) {
            directionsRendererRef.current.setDirections({ routes: [] })
        }
        if (userMarkerRef.current) {
            userMarkerRef.current.setMap(null)
            userMarkerRef.current = null
        }
        setIsNavigating(false)
        setRouteInfo(null)

        // Reset view back to room
        if (resolvedRooms.length === 1) {
            setMapCenter([resolvedRooms[0]._lat, resolvedRooms[0]._lng])
            setMapZoom(16)
        }
    }, [resolvedRooms])

    // Automatically request location and show blue route directions on page load
    useEffect(() => {
        if (showNavigation && isLoaded && !resolving && resolvedRooms.length > 0) {
            handleGetDirections()
        }
    }, [showNavigation, isLoaded, resolving, resolvedRooms, handleGetDirections])

    const toggleStreetView = () => {
        if (!mapInstanceRef.current || resolvedRooms.length !== 1 || !window.google) return
        
        if (isStreetViewActive) {
            setIsStreetViewActive(false)
            if (panoramaInstanceRef.current) {
                panoramaInstanceRef.current.setVisible(false)
            }
        } else {
            setIsStreetViewActive(true)
            const room = resolvedRooms[0]
            setTimeout(() => {
                if (!streetViewRef.current) return
                const panorama = new window.google.maps.StreetViewPanorama(streetViewRef.current, {
                    position: { lat: room._lat, lng: room._lng },
                    pov: { heading: 165, pitch: 0 },
                    zoom: 1,
                    visible: true
                })
                panoramaInstanceRef.current = panorama
                mapInstanceRef.current.setStreetView(panorama)
            }, 100)
        }
    }

    const toggleExpand = () => {
        setIsExpanded(prev => !prev)
        setTimeout(() => {
            if (mapInstanceRef.current && window.google) {
                window.google.maps.event.trigger(mapInstanceRef.current, 'resize')
            }
        }, 150)
    }

    const toggleMapType = () => {
        setMapType(prev => (prev === 'roadmap' ? 'hybrid' : 'roadmap'))
    }

    if (mapsError) {
        return (
            <div className={`${className} rounded-xl bg-red-50 flex flex-col items-center justify-center gap-2 border border-red-200 p-6 min-h-[300px]`}>
                <MapPin className="w-8 h-8 text-red-500" />
                <p className="text-sm text-red-700 font-bold text-center">Google Maps failed to load</p>
                <p className="text-xs text-red-500 text-center max-w-md">{mapsError}</p>
            </div>
        )
    }

    if (!isLoaded || resolving) {
        return (
            <div className={`${className} rounded-xl bg-gray-50 flex flex-col items-center justify-center gap-2 border border-gray-100 min-h-[300px]`}>
                <div className="w-8 h-8 border-4 border-[#E83A30] border-t-transparent rounded-full animate-spin" />
                <p className="text-xs text-gray-500 font-bold">Loading Google Maps...</p>
            </div>
        )
    }

    if (resolvedRooms.length === 0) {
        return (
            <div className={`${className} rounded-xl bg-gray-50 flex flex-col items-center justify-center gap-2 border border-gray-200 min-h-[300px]`}>
                <MapPin className="w-8 h-8 text-gray-300" />
                <p className="text-sm text-gray-400 font-medium text-center px-4 mt-2">Location not available.<br />Wait for the owner to update coordinates.</p>
            </div>
        )
    }

    const defaultImg = "/images/default_room.png"
    const isSingleRoom = rooms.length === 1
    const showDirectionsButton = isSingleRoom && showNavigation

    return (
        <div className={`z-40 bg-white shadow-2xl transition-all duration-300 border border-gray-200/90 overflow-hidden ${isExpanded ? 'fixed top-24 left-6 right-6 bottom-6 rounded-[2rem]' : `relative rounded-xl ${className} min-h-[350px]`}`}>
            {/* Map Element Container */}
            <div ref={mapDivRef} className="w-full h-full min-h-[350px] relative" />

            {/* Google Street View Container */}
            {isStreetViewActive && (
                <div className="absolute inset-0 z-30 w-full h-full bg-black">
                    <div ref={streetViewRef} className="w-full h-full" />
                    <button
                        onClick={toggleStreetView}
                        className="absolute top-3 right-16 z-50 flex items-center gap-2 bg-black/80 hover:bg-black text-white px-3 py-2 rounded-xl shadow-xl transition-all text-xs font-black"
                    >
                        <X className="w-4 h-4" />
                        Close Street View
                    </button>
                </div>
            )}

            {/* Custom Satellite View Toggle Control (Top-Left) */}
            {interactive && (
                <button
                    type="button"
                    onClick={toggleMapType}
                    className="absolute top-3 left-3 z-10 flex items-center gap-2 bg-white/95 hover:bg-white border border-gray-200 px-3 py-2 rounded-xl shadow-lg transition-all text-xs font-black text-gray-800"
                >
                    <Layers className="w-4 h-4 text-[#E83A30]" />
                    {mapType === 'hybrid' ? 'Default Map' : 'Satellite View'}
                </button>
            )}

            {/* Street View Toggle Control (Top-Left Side-by-Side) */}
            {interactive && isSingleRoom && (
                <button
                    type="button"
                    onClick={toggleStreetView}
                    className="absolute top-3 left-[135px] z-10 flex items-center gap-2 bg-white/95 hover:bg-white border border-gray-200 px-3 py-2 rounded-xl shadow-lg transition-all text-xs font-black text-gray-800"
                >
                    <Globe className="w-4 h-4 text-blue-600" />
                    {isStreetViewActive ? 'Back to Map' : 'Street View'}
                </button>
            )}

            {/* Custom Fullscreen / Expand Control (Top-Right) */}
            {interactive && (
                <button
                    type="button"
                    onClick={toggleExpand}
                    className="absolute top-3 right-3 z-10 p-2.5 bg-white/95 hover:bg-white border border-gray-200 rounded-xl shadow-lg transition-all text-gray-800 hover:scale-105"
                >
                    {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
            )}

            {/* Driving Directions Float Badge */}
            {showDirectionsButton && (
                <div className="absolute top-14 left-3 z-10">
                    {isNavigating ? (
                        <div className="bg-white border border-gray-200 p-4 rounded-2xl shadow-xl flex flex-col gap-2 max-w-xs animate-in slide-in-from-bottom-3 duration-300">
                            <div>
                                <p className="text-[10px] text-gray-400 uppercase font-black tracking-wider">Driving Route</p>
                                <p className="text-sm text-gray-900 font-black">{routeInfo?.distance} ({routeInfo?.duration})</p>
                            </div>
                            <button
                                onClick={handleClearRoute}
                                className="w-full bg-red-50 text-red-600 hover:bg-red-100 px-3 py-2 rounded-xl text-xs font-bold transition-all"
                            >
                                Clear Route
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={handleGetDirections}
                            disabled={navLoading}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-xl shadow-lg transition-all hover:scale-105 flex items-center gap-2 text-xs"
                        >
                            {navLoading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Calculating...
                                </>
                            ) : (
                                <>
                                    <Navigation className="w-4 h-4 fill-white" />
                                    Get Directions
                                </>
                            )}
                        </button>
                    )}
                </div>
            )}

            {/* Dynamic Nearby Places Sidebar (Only when expanded & in single room view) */}
            {isExpanded && isSingleRoom && nearbyPlaces.length > 0 && (
                <div className="absolute top-16 right-3 bottom-3 w-80 bg-white/95 backdrop-blur-md border border-gray-200/80 rounded-2xl shadow-2xl p-4 z-20 flex flex-col gap-3 overflow-y-auto animate-in slide-in-from-right-5 duration-300">
                    <div>
                        <h3 className="font-black text-gray-900 text-sm">Nearby Student Landmarks</h3>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Real-Time Google Places Info</p>
                    </div>
                    <div className="flex flex-col gap-2.5">
                        {nearbyPlaces.map((place) => (
                            <div 
                                key={place.id}
                                onClick={() => {
                                    setActiveNearby(place)
                                    setActiveRoom(null)
                                    if (mapInstanceRef.current) {
                                        mapInstanceRef.current.panTo({ lat: place.lat, lng: place.lng })
                                        mapInstanceRef.current.setZoom(16)
                                    }
                                }}
                                className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-100 cursor-pointer transition-all group"
                            >
                                <div className="bg-[#E83A30] p-1.5 rounded-lg group-hover:scale-105 transition-transform">
                                    {getCategoryIcon(place.category)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-bold text-gray-900 text-xs leading-tight line-clamp-1 group-hover:text-[#E83A30] transition-colors">{place.name}</p>
                                    <p className="text-[10px] text-gray-400 truncate">{place.vicinity}</p>
                                </div>
                                <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-bold self-start mt-0.5">
                                    {place.distanceText}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Custom Styled Info Window Overlay (for Selected Room Marker) */}
            {activeRoom && (
                <div className="absolute inset-x-0 bottom-0 p-4 z-20 flex justify-center pointer-events-none">
                    <div className="w-64 bg-white rounded-2xl shadow-2xl border border-gray-150 overflow-hidden pointer-events-auto animate-in slide-in-from-bottom-5 duration-300 relative">
                        <button 
                            onClick={() => setActiveRoom(null)}
                            className="absolute top-2 right-2 bg-black/60 hover:bg-black text-white p-1 rounded-full z-10 transition-all"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                        <div className="relative h-28 w-full bg-gray-100">
                            <img 
                                src={activeRoom.images && activeRoom.images.length > 0 ? activeRoom.images[0] : defaultImg} 
                                alt={activeRoom.title} 
                                className="w-full h-full object-cover" 
                            />
                            <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] font-bold text-white uppercase tracking-wider">
                                {activeRoom.room_type || "Room"}
                            </div>
                        </div>
                        <div className="p-3.5">
                            <h4 className="font-bold text-gray-900 text-sm line-clamp-1 mb-0.5">{activeRoom.title}</h4>
                            <p className="text-gray-400 text-xs line-clamp-1 mb-3">{activeRoom.landmark || activeRoom.address}</p>
                            <div className="flex justify-between items-center border-t border-gray-50 pt-2 mt-1">
                                <span className="font-black text-[#E83A30] text-sm">₹{(activeRoom.rent_monthly || 0).toLocaleString('en-IN')}</span>
                                <Link href={`/rooms/${activeRoom.id}`} className="text-[11px] px-3 py-1.5 bg-gray-900 text-white rounded-lg font-bold hover:bg-[#E83A30] transition-colors">View Room</Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Custom Styled Info Window Overlay (for Selected Nearby Place Marker) */}
            {activeNearby && (
                <div className="absolute inset-x-0 bottom-0 p-4 z-20 flex justify-center pointer-events-none">
                    <div className="bg-white rounded-xl shadow-xl border border-gray-150 p-3.5 w-60 pointer-events-auto relative animate-in slide-in-from-bottom-4 duration-300">
                        <button 
                            onClick={() => setActiveNearby(null)}
                            className="absolute top-2 right-2 text-gray-400 hover:text-gray-650"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                        <p className="font-black text-gray-900 text-sm leading-tight pr-4">{activeNearby.name}</p>
                        <div className="flex items-center gap-1.5 mt-2">
                            <div className="bg-[#E83A30] p-1 rounded">
                                {getCategoryIcon(activeNearby.category)}
                            </div>
                            <span className="text-[11px] text-gray-500 font-bold capitalize">
                                {activeNearby.category} · {activeNearby.distanceText || activeNearby.distance} away
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {/* Alert banner for error handling */}
            {navError && (
                <div className="absolute top-4 left-4 right-4 z-20 bg-red-50 border border-red-200 rounded-xl px-4 py-3 shadow-lg flex items-center justify-between">
                    <p className="text-xs text-red-700 font-medium pr-2">{navError}</p>
                    <button onClick={() => setNavError('')} className="text-gray-400 hover:text-gray-600">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    )
}
