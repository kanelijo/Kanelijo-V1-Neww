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
        <section className="overflow-hidden relative">
            <div className="text-left mb-8">
                <p className="text-xs font-black tracking-widest uppercase text-stone-500 mb-2">
                    HAND-PICKED FOR STUDENTS
                </p>
                <h2 className="text-3xl sm:text-4xl font-serif text-[#111111] mb-2 font-normal">
                    Featured verified spaces
                </h2>
                <p className="text-sm text-stone-500">
                    {locationKnown 
                        ? "Verified rooms closest to your current location." 
                        : "Real rooms from verified owners, zero brokerage fees."}
                </p>
            </div>

            {/* Infinite Marquee */}
            <div className="flex space-x-5 overflow-hidden relative w-full group">
                <div className="flex space-x-5 animate-marquee group-hover:[animation-play-state:paused] whitespace-nowrap py-2">
                    {[...rooms, ...rooms].map((room, idx) => (
                        <Link 
                            href={`/rooms/${room.id}`} 
                            key={`${room.id}-${idx}`}
                            className="relative block w-72 rounded-3xl overflow-hidden bg-white border border-stone-200/80 shadow-xs flex-shrink-0 group/card hover:border-stone-300 hover:shadow-md transition-all duration-300"
                        >
                            <div className="relative w-full h-52 overflow-hidden bg-stone-100">
                                <Image 
                                    src={room.img} 
                                    alt={room.title}
                                    fill
                                    className="object-cover group-hover/card:scale-105 transition-transform duration-500"
                                    sizes="288px"
                                    priority={idx < 3}
                                    loading={idx < 3 ? undefined : "lazy"}
                                />

                                {/* Distance Badge */}
                                {room.distance !== undefined && (
                                    <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full shadow-2xs border border-stone-200/70 flex items-center gap-1 z-10">
                                        <Navigation className="w-3 h-3 text-[#D95338] fill-current" />
                                        <span className="text-[10px] font-black tracking-tight text-stone-900">
                                            {room.distance < 1 ? `${Math.round(room.distance * 1000)}m away` : `${room.distance.toFixed(1)}km away`}
                                        </span>
                                    </div>
                                )}

                                {/* Type Pill */}
                                <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-white z-10">
                                    {room.type}
                                </div>
                            </div>

                            <div className="p-4 bg-white">
                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                    <h3 className="text-stone-900 font-bold text-sm truncate flex-1" style={{whiteSpace: 'normal', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden'}}>
                                        {room.title}
                                    </h3>
                                    {room.rating > 0 && (
                                        <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-stone-100 text-[10px] font-bold text-stone-700 flex-shrink-0">
                                            <Star className="w-3 h-3 fill-yellow-400 text-yellow-500" />
                                            <span>{room.rating}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center text-stone-500 text-xs mb-3 truncate">
                                    <MapPin className="w-3.5 h-3.5 mr-1 text-stone-400 flex-shrink-0" />
                                    <span className="truncate">{room.location}</span>
                                </div>

                                <div className="pt-2 border-t border-stone-100 flex items-baseline justify-between">
                                    <div className="text-[#111111] font-serif text-lg font-normal flex items-baseline">
                                        <span>₹{room.price.toLocaleString('en-IN')}</span>
                                        <span className="text-[11px] font-sans font-medium text-stone-500 ml-1">/month</span>
                                    </div>
                                    <span className="text-[10px] font-bold text-[#D95338] uppercase tracking-wider">
                                        Zero Brokerage
                                    </span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            <div className="mt-8 text-center">
                <Link
                    href="/rooms"
                    className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#111111] hover:bg-black text-white font-bold text-sm transition-transform active:scale-95 shadow-md"
                >
                    <span>Browse All Rooms</span>
                    <span>➜</span>
                </Link>
            </div>
        </section>
    );
}
