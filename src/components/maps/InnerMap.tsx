'use client'

import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import Link from 'next/link'
import Image from 'next/image'
import { IndianRupee } from 'lucide-react'

// Fix for default marker icons in Next.js/Leaflet
const iconUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png'
const iconRetinaUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png'
const shadowUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'

const CustomIcon = L.icon({
    iconUrl,
    iconRetinaUrl,
    shadowUrl,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
})

// Custom DivIcon for Premium Price tags (like Airbnb)
const createPriceIcon = (price: number, isPremium: boolean) => L.divIcon({
    className: 'custom-div-icon',
    html: `<div class="bg-white px-3 py-1.5 rounded-full shadow-lg border-2 ${isPremium ? 'border-[#E83A30] text-[#E83A30]' : 'border-gray-200 text-gray-900'} font-black text-sm transition-transform hover:scale-110 flex items-center justify-center">₹${price >= 1000 ? (price/1000).toFixed(1) + 'k' : price}</div>`,
    iconSize: [60, 30],
    iconAnchor: [30, 15]
})

interface MapProps {
    rooms: any[]
    center?: [number, number]
    zoom?: number
    className?: string
    interactive?: boolean
}

// Component to dynamically re-center map if single room
function ChangeView({ center, zoom }: { center: [number, number], zoom: number }) {
    const map = useMap();
    map.setView(center, zoom);
    return null;
}

export default function InnerMap({ rooms, center = [23.2032, 77.0844], zoom = 13, className = "h-full w-full", interactive = true }: MapProps) {
    
    // If we only have 1 room, re-center on it
    const mapCenter = rooms.length === 1 && rooms[0].latitude && rooms[0].longitude 
        ? [rooms[0].latitude, rooms[0].longitude] as [number, number]
        : center

    return (
        <MapContainer 
            center={mapCenter} 
            zoom={zoom} 
            scrollWheelZoom={interactive}
            dragging={interactive}
            touchZoom={interactive}
            doubleClickZoom={interactive}
            zoomControl={interactive}
            className={`rounded-2xl z-0 ${className}`}
        >
            <ChangeView center={mapCenter} zoom={zoom} />
            
            {/* Premium CartoDB Positron map tiles (Light Mode) */}
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            />

            {rooms.map((room) => {
                if (!room.latitude || !room.longitude) return null

                const isPremium = room.rent_monthly > 10000
                const defaultImage = "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=2070&auto=format&fit=crop"
                const image = room.images && room.images.length > 0 ? room.images[0] : defaultImage

                return (
                    <Marker 
                        key={room.id} 
                        position={[room.latitude, room.longitude]}
                        icon={interactive ? createPriceIcon(room.rent_monthly, isPremium) : CustomIcon}
                    >
                        {interactive && (
                            <Popup className="premium-popup" autoPanPadding={[20, 20]}>
                                <div className="w-48 overflow-hidden rounded-xl border-none p-0 m-0">
                                    <div className="relative h-32 w-full">
                                        <Image src={image} alt={room.title} fill className="object-cover" />
                                        <div className="absolute top-2 left-2 bg-white/90 px-2 py-0.5 rounded text-xs font-bold text-gray-900 shadow-sm">
                                            {room.room_type}
                                        </div>
                                    </div>
                                    <div className="p-3">
                                        <h4 className="font-bold text-gray-900 line-clamp-1 mb-1">{room.title}</h4>
                                        <p className="text-gray-500 text-xs mb-2 line-clamp-1">{room.address}</p>
                                        <div className="flex justify-between items-center">
                                            <span className="font-black text-gray-900 flex items-center text-sm">
                                                <IndianRupee className="w-3 h-3" /> {room.rent_monthly}
                                            </span>
                                            <Link href={`/rooms/${room.id}`} target="_blank" className="text-xs font-bold text-[#E83A30] hover:underline">
                                                View
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </Popup>
                        )}
                    </Marker>
                )
            })}
        </MapContainer>
    )
}
