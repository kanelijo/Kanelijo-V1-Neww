"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin, Navigation, Star } from "lucide-react";
import { calculateDistance } from "@/utils/distance";
import { PillLink } from "@/components/ui/PillButton";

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
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    if (!mounted) return;
                    const userLat = position.coords.latitude;
                    const userLng = position.coords.longitude;

                    const roomsWithDistance = initialRooms.map((room) => {
                        let dist = undefined;
                        if (room.latitude && room.longitude && !isNaN(room.latitude) && !isNaN(room.longitude)) {
                            dist = calculateDistance(userLat, userLng, room.latitude, room.longitude);
                        }
                        return { ...room, distance: dist };
                    });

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
        return () => {
            mounted = false;
        };
    }, [initialRooms]);

    if (rooms.length === 0) return null;

    return (
        <section className="overflow-hidden relative py-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                    <p className="text-xs font-semibold tracking-wider text-[#FF6B4A] uppercase">
                        Hand-Picked For Students
                    </p>
                    <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                        Featured verified{" "}
                        <span className="mango-text-gradient">spaces.</span>
                    </h2>
                    <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                        {locationKnown
                            ? "Verified rooms closest to your current location."
                            : "Real rooms from verified owners, zero brokerage fees."}
                    </p>
                </div>

                <PillLink href="/rooms" variant="outline" size="sm" className="self-start sm:self-auto">
                    <span>View All Rooms</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </PillLink>
            </div>

            {/* Infinite Marquee */}
            <div className="flex space-x-4 overflow-hidden relative w-full group">
                <div className="flex space-x-4 animate-marquee group-hover:[animation-play-state:paused] whitespace-nowrap py-2">
                    {[...rooms, ...rooms].map((room, idx) => (
                        <Link
                            href={`/rooms/${room.id}`}
                            key={`${room.id}-${idx}`}
                            className="relative block w-72 rounded-xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] flex-shrink-0 group/card hover:border-[rgba(255,159,10,0.34)] transition-all duration-300"
                        >
                            <div className="relative w-full h-48 overflow-hidden bg-[var(--bg-canvas)]">
                                <Image
                                    src={room.img}
                                    alt={room.title}
                                    fill
                                    className="object-cover group-hover/card:scale-105 transition-transform duration-500"
                                    sizes="288px"
                                    priority={idx < 3}
                                    loading={idx < 3 ? undefined : "lazy"}
                                />

                                {room.distance !== undefined && (
                                    <div className="absolute top-3 right-3 bg-[var(--bg-glass)] backdrop-blur-md px-2.5 py-1 rounded-full border border-[var(--border-subtle)] flex items-center gap-1 z-10">
                                        <Navigation className="h-2.5 w-2.5 text-[#FF9F0A]" aria-hidden="true" />
                                        <span className="text-[10px] font-semibold text-[var(--text-primary)] tabular-nums">
                                            {room.distance < 1
                                                ? `${Math.round(room.distance * 1000)}m away`
                                                : `${room.distance.toFixed(1)}km away`}
                                        </span>
                                    </div>
                                )}

                                <div className="absolute top-3 left-3 bg-[#0B0B0F]/75 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider text-white z-10">
                                    {room.type}
                                </div>
                            </div>

                            <div className="p-4">
                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                    <h3
                                        className="text-[var(--text-primary)] font-semibold text-sm truncate flex-1"
                                        style={{
                                            whiteSpace: "normal",
                                            display: "-webkit-box",
                                            WebkitLineClamp: 1,
                                            WebkitBoxOrient: "vertical",
                                            overflow: "hidden",
                                        }}
                                    >
                                        {room.title}
                                    </h3>
                                    {room.rating > 0 && (
                                        <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[10px] font-semibold text-[var(--text-primary)] flex-shrink-0 tabular-nums">
                                            <Star className="h-2.5 w-2.5 fill-[#FFB340] text-[#FFB340]" aria-hidden="true" />
                                            <span>{room.rating}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center text-[var(--text-secondary)] text-xs mb-3 truncate">
                                    <MapPin className="h-3 w-3 mr-1 flex-shrink-0" aria-hidden="true" />
                                    <span className="truncate">{room.location}</span>
                                </div>

                                <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-baseline justify-between">
                                    <div className="text-[var(--text-primary)] font-semibold text-base tabular-nums flex items-baseline">
                                        <span>₹{room.price.toLocaleString("en-IN")}</span>
                                        <span className="text-[11px] font-normal text-[var(--text-secondary)] ml-1">
                                            /month
                                        </span>
                                    </div>
                                    <span className="text-[10px] font-semibold text-[#FF6B4A] uppercase tracking-wider">
                                        Zero Brokerage
                                    </span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
