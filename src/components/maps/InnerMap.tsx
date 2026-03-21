'use client'

import React, { useEffect, useState, Fragment } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import Link from 'next/link'
import { IndianRupee, BookOpen, GraduationCap, ShoppingBag, HeartPulse, Bus, Book, MapPin } from 'lucide-react'
import { renderToStaticMarkup } from 'react-dom/server'

// Fix default marker icons in Next.js/Leaflet
const iconUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png'
const iconRetinaUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png'
const shadowUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'

const DefaultIcon = L.icon({ iconUrl, iconRetinaUrl, shadowUrl, iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41] })

const createPriceIcon = (price: number, isPremium: boolean) => L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="background:white;padding:4px 10px;border-radius:20px;border:2px solid ${isPremium ? '#E83A30' : '#374151'};color:${isPremium ? '#E83A30' : '#111827'};font-weight:900;font-size:12px;font-family:sans-serif;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.15);">₹${price >= 1000 ? (price/1000).toFixed(1) + 'k' : price}</div>`,
    iconSize: [60, 30],
    iconAnchor: [30, 15]
})

const getCategoryIconHtml = (category: string) => {
    let Icon = MapPin
    if (category === 'library') Icon = BookOpen
    else if (category === 'school') Icon = GraduationCap
    else if (category === 'shop') Icon = ShoppingBag
    else if (category === 'hospital') Icon = HeartPulse
    else if (category === 'transport') Icon = Bus
    else if (category === 'coaching') Icon = Book
    return renderToStaticMarkup(<Icon className="w-3 h-3 text-white" />)
}

const createNearbyIcon = (category: string) => L.divIcon({
    className: 'custom-nearby-icon',
    html: `<div style="background:#f97316;padding:6px;border-radius:50%;border:2px solid white;box-shadow:0 2px 8px rgba(0,0,0,.2);display:flex;align-items:center;justify-content:center;">${getCategoryIconHtml(category)}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14]
})

// Geocode a text address via OpenStreetMap Nominatim (free, no API key)
async function geocodeAddress(address: string): Promise<[number, number] | null> {
    try {
        const query = encodeURIComponent(address + ', India')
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

function ChangeView({ center, zoom }: { center: [number, number], zoom: number }) {
    const map = useMap()
    useEffect(() => { map.setView(center, zoom) }, [center, zoom, map])
    return null
}

export default function InnerMap({ rooms, center = [23.2032, 77.0844], zoom = 13, className = "h-full w-full", interactive = true }: MapProps) {
    // We store geocoded rooms (with resolved coordinates)
    const [resolvedRooms, setResolvedRooms] = useState<any[]>([])
    const [mapCenter, setMapCenter] = useState<[number, number]>(center)
    const [mapZoom, setMapZoom] = useState(zoom)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let cancelled = false

        const resolveAll = async () => {
            const resolved = await Promise.all(
                rooms.map(async (room) => {
                    if (room.latitude != null && room.longitude != null) {
                        const lat = parseFloat(room.latitude)
                        const lng = parseFloat(room.longitude)
                        if (!isNaN(lat) && !isNaN(lng) && isFinite(lat) && isFinite(lng)) {
                            return { ...room, _lat: lat, _lng: lng }
                        }
                    }
                    // Try to geocode from address
                    if (room.address || room.location) {
                        const coords = await geocodeAddress(room.address || room.location)
                        if (coords) return { ...room, _lat: coords[0], _lng: coords[1] }
                    }
                    return null // can't place on map
                })
            )

            if (!cancelled) {
                const valid = resolved.filter((r: any) => r !== null && !isNaN(r._lat) && !isNaN(r._lng) && isFinite(r._lat) && isFinite(r._lng)) as any[]
                setResolvedRooms(valid)

                // Center on the first resolved room if we have one
                if (valid.length === 1) {
                    setMapCenter([valid[0]._lat, valid[0]._lng])
                    setMapZoom(15)
                } else if (valid.length > 1) {
                    // Keep default center or calculate bounding box center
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
            <div className={`${className} rounded-xl bg-gray-100 flex flex-col items-center justify-center gap-2`}>
                <MapPin className="w-8 h-8 text-gray-300" />
                <p className="text-sm text-gray-400 font-medium text-center px-4">Location not available.<br />Add an address to see it on map.</p>
            </div>
        )
    }

    return (
        <MapContainer
            center={mapCenter}
            zoom={mapZoom}
            scrollWheelZoom={interactive}
            dragging={interactive}
            touchZoom={interactive}
            doubleClickZoom={interactive}
            zoomControl={interactive}
            className={`rounded-xl z-0 ${className}`}
        >
            <ChangeView center={mapCenter} zoom={mapZoom} />

            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            />

            {resolvedRooms.map((room) => {
                const isPremium = room.rent_monthly > 10000
                const defaultImg = "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=400"
                const image = room.images && room.images.length > 0 ? room.images[0] : defaultImg

                return (
                    <Fragment key={room.id}>
                        <Marker
                            position={[room._lat, room._lng]}
                            icon={interactive ? createPriceIcon(room.rent_monthly || room.price || 0, isPremium) : DefaultIcon}
                        >
                            {interactive && (
                                <Popup className="premium-popup" autoPanPadding={[20, 20]}>
                                    <div className="w-48 overflow-hidden rounded-xl border-none p-0 m-0">
                                        <div className="relative h-28 w-full bg-gray-100 overflow-hidden">
                                            <img 
                                                src={image} 
                                                alt={room.title} 
                                                className="absolute inset-0 w-full h-full object-cover"
                                                width={192}
                                                height={112}
                                                loading="lazy"
                                                decoding="async"
                                            />
                                            <div className="absolute top-2 left-2 bg-white/90 px-2 py-0.5 rounded text-xs font-bold text-gray-900 shadow-sm">
                                                {room.room_type || room.type}
                                            </div>
                                        </div>
                                        <div className="p-3">
                                            <h4 className="font-bold text-gray-900 text-sm line-clamp-1 mb-1">{room.title}</h4>
                                            <p className="text-gray-500 text-xs mb-2 line-clamp-1">{room.address || room.location}</p>
                                            <div className="flex justify-between items-center">
                                                <span className="font-black text-gray-900 text-sm">₹{(room.rent_monthly || room.price || 0).toLocaleString('en-IN')}</span>
                                                <Link href={`/rooms/${room.id}`} className="text-xs font-bold text-[#E83A30] hover:underline">View →</Link>
                                            </div>
                                        </div>
                                    </div>
                                </Popup>
                            )}
                        </Marker>

                        {/* Nearby places (only in single room detail view) */}
                        {rooms.length === 1 && room.nearby_places && room.nearby_places.length > 0 && room.nearby_places.map((place: any, index: number) => {
                            const radius = 0.0018
                            const angle = (Math.PI * 2 * index) / room.nearby_places.length
                            return (
                                <Marker
                                    key={`nearby-${index}`}
                                    position={[room._lat + radius * Math.cos(angle), room._lng + radius * Math.sin(angle)]}
                                    icon={createNearbyIcon(place.category)}
                                >
                                    <Popup autoPanPadding={[10, 10]}>
                                        <div className="p-2 w-36 text-left">
                                            <p className="font-bold text-gray-900 text-sm">{place.name}</p>
                                            <p className="text-xs text-gray-500 capitalize">{place.category} · {place.distance}</p>
                                        </div>
                                    </Popup>
                                </Marker>
                            )
                        })}
                    </Fragment>
                )
            })}
        </MapContainer>
    )
}
