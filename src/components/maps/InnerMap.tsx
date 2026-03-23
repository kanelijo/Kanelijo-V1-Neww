'use client'

import React, { useEffect, useState, Fragment, useRef } from 'react'
import Map, { Marker, Popup, NavigationControl } from 'react-map-gl/mapbox'
import type { MapRef } from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'
import Link from 'next/link'
import { IndianRupee, BookOpen, GraduationCap, ShoppingBag, HeartPulse, Bus, Book, MapPin } from 'lucide-react'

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
}

export default function InnerMap({ rooms, center = [23.2032, 77.0844], zoom = 13, className = "h-full w-full", interactive = true }: MapProps) {
    const mapRef = useRef<MapRef>(null)
    const [resolvedRooms, setResolvedRooms] = useState<any[]>([])
    // Mapbox uses [longitude, latitude], while Leaflet used [latitude, longitude].
    // center prop is traditionally [lat, lng]. We will invert it for mapbox initial state.
    const [mapCenter, setMapCenter] = useState<[number, number]>(center)
    const [mapZoom, setMapZoom] = useState(zoom)
    const [loading, setLoading] = useState(true)
    const [activeRoom, setActiveRoom] = useState<any | null>(null)
    const [activeNearby, setActiveNearby] = useState<any | null>(null)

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
                    const avgLat = valid.reduce((s, r) => s + r._lat, 0) / valid.length
                    const avgLng = valid.reduce((s, r) => s + r._lng, 0) / valid.length
                    setMapCenter([avgLat, avgLng])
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
                    const defaultImg = "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=400"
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
            </Map>
        </div>
    )
}
