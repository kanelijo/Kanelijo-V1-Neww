'use client'

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { IndianRupee, MapPin, Star, Navigation } from "lucide-react";
import { calculateDistance } from "@/utils/distance";

interface RoomDisplay {
    id: string;
    title: string;
    location: string;
    price: number;
    type: string;
    img: string;
    rating: number;
    reviews: number;
    latitude: number | null;
    longitude: number | null;
    distance?: number;
}

export default function FeaturedRoomCarousel({ initialRooms }: { initialRooms: RoomDisplay[] }) {
    const [rooms, setRooms] = useState<RoomDisplay[]>(initialRooms);
    const [locationKnown, setLocationKnown] = useState(false);

    useEffect(() => {
        let mounted = true;
        if ('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    if (!mounted) return;
                    const userLat = position.coords.latitude;
                    const userLng = position.coords.longitude;
                    
                    const roomsWithDistance = initialRooms.map(room => {
                        let dist = undefined;
                        if (room.latitude && room.longitude && !isNaN(room.latitude) && !isNaN(room.longitude)) {
                            dist = calculateDistance(userLat, userLng, room.latitude, room.longitude);
                        }
                        return { ...room, distance: dist };
                    });

                    // Sort so rooms with a calculated distance come first (closest first)
                    roomsWithDistance.sort((a, b) => {
                        if (a.distance !== undefined && b.distance !== undefined) {
                            return a.distance - b.distance;
                        }
                        if (a.distance !== undefined) return -1;
                        if (b.distance !== undefined) return 1;
                        return 0;
                    });

                    setRooms(roomsWithDistance);
                    setLocationKnown(true);
                },
                (err) => {
                    console.warn("Location permission denied or failed:", err);
                },
                { timeout: 10000, enableHighAccuracy: false }
            );
        }
        return () => { mounted = false; };
    }, [initialRooms]);

    if (rooms.length === 0) return null;

    return (
        <section className="py-12 overflow-hidden relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
                <div className="text-center max-w-2xl mx-auto">
                    <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-3 tracking-tight">
                        Featured Rooms
                    </h2>
                    <p className="text-lg text-gray-500">
                        {locationKnown 
                            ? "We found these verified rooms closest to your current location!" 
                            : "Real rooms from verified owners, listed on Kanelijo."}
                    </p>
                </div>
            </div>

            {/* Infinite Marquee */}
            {/* When location is known, we pause the marquee so they can actually click the closest one easier, or let it scroll. We'll keep it scrolling but highlight distance. */}
            <div className="flex space-x-5 overflow-hidden relative w-full group">
                <div className="flex space-x-5 animate-marquee group-hover:[animation-play-state:paused] whitespace-nowrap">
                    {[...rooms, ...rooms].map((room, idx) => (
                        <Link 
                            href={`/rooms/${room.id}`} 
                            key={`${room.id}-${idx}`}
                            className="relative block w-64 h-72 rounded-lg overflow-hidden flex-shrink-0 group/card shadow-md hover:shadow-xl transition-all duration-300"
                        >
                            <Image 
                                src={room.img} 
                                alt={room.title}
                                fill
                                className="object-cover group-hover/card:scale-105 transition-transform duration-700"
                                sizes="256px"
                                priority={idx === 0}
                                loading={idx === 0 ? undefined : "lazy"}
                            />
                            {/* Gradient */}
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 flex flex-col justify-end">
                                
                                {/* Distance Badge */}
                                {room.distance !== undefined && (
                                    <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md px-2 py-1 rounded-md shadow-sm border border-gray-100 flex items-center gap-1 z-10 transition-transform group-hover/card:scale-110">
                                        <Navigation className="w-3 h-3 text-[#E83A30] fill-current" />
                                        <span className="text-[10px] font-black tracking-tight text-gray-900">
                                            {room.distance < 1 ? `${Math.round(room.distance * 1000)}m away` : `${room.distance.toFixed(1)}km away`}
                                        </span>
                                    </div>
                                )}

                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-[10px] font-bold text-orange-300 uppercase tracking-wider">{room.type}</span>
                                    {room.rating > 0 && (
                                        <div className="flex items-center bg-black/40 px-1.5 py-0.5 rounded text-[10px] font-bold text-yellow-400">
                                            <Star className="w-3 h-3 fill-current mr-0.5" />
                                            {room.rating} <span className="text-gray-300 ml-0.5 font-medium">({room.reviews})</span>
                                        </div>
                                    )}
                                </div>
                                <h3 className="text-white font-bold text-sm mb-1 leading-tight" style={{whiteSpace: 'normal'}}>{room.title}</h3>
                                <div className="flex items-center text-gray-300 mb-2 text-xs">
                                    <MapPin className="w-3 h-3 mr-1" />
                                    {room.location}
                                </div>
                                <div className="text-white font-black text-base flex items-center">
                                    <IndianRupee className="w-4 h-4" />
                                    {room.price.toLocaleString('en-IN')} <span className="text-xs font-medium text-gray-400 ml-1">/mo</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            <div className="mt-10 text-center">
                <Link href="/rooms" className="inline-block bg-gradient-to-r from-[#E83A30] to-[#F0994E] hover:opacity-90 text-white font-bold py-4 px-10 rounded-2xl transition-all shadow-lg shadow-[#E83A30]/20 active:scale-95">
                    Explore All Rooms
                </Link>
            </div>
        </section>
    );
}
