/*
 * From Uiverse.io by Praashoo7 - https://uiverse.io/Praashoo7/average-mule-31
 * MIT License, Copyright (c) Praashoo7, Praashoo7 (Prashant), Praashoo7 (Prashant)
 */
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
                <div className="flex space-x-5 animate-marquee group-hover:[animation-play-state:paused] whitespace-nowrap py-6 px-2">
                    {[...rooms, ...rooms].map((room, idx) => (
                        <Link
                            href={`/rooms/${room.id}`}
                            key={`${room.id}-${idx}`}
                            className="uiverse-room-main relative block w-72 flex-shrink-0 group/card"
                        >
                            <div className="uiverse-room-back" aria-hidden="true" />
                            <div className="relative rounded-xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] group-hover/card:border-[#FF9F0A]/45 transition-all duration-300">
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

                                    {/* Uiverse Hover Expand Indicator */}
                                    <div className="absolute bottom-3 right-3 z-10 uiverse-room-fl pointer-events-none">
                                        <div className="uiverse-room-fullscreen">
                                            <svg className="uiverse-room-fullscreen-svg" viewBox="0 0 100 100" aria-hidden="true">
                                                <path d="M3.563-.004a3.573 3.573 0 0 0-3.527 4.09l-.004-.02v28.141c0 1.973 1.602 3.57 3.57 3.57s3.57-1.598 3.57-3.57V12.218v.004l22.461 22.461a3.571 3.571 0 0 0 6.093-2.527c0-.988-.398-1.879-1.047-2.523L12.218 7.172h19.989c1.973 0 3.57-1.602 3.57-3.57s-1.598-3.57-3.57-3.57H4.035a3.008 3.008 0 0 0-.473-.035zM96.333 0l-.398.035.02-.004h-28.16a3.569 3.569 0 0 0-3.57 3.57 3.569 3.569 0 0 0 3.57 3.57h19.989L65.323 29.632a3.555 3.555 0 0 0-1.047 2.523 3.571 3.571 0 0 0 6.093 2.527L92.83 12.221v19.985a3.569 3.569 0 0 0 3.57 3.57 3.569 3.569 0 0 0 3.57-3.57V4.034v.004a3.569 3.569 0 0 0-3.539-4.043l-.105.004zM3.548 64.23A3.573 3.573 0 0 0 .029 67.8v28.626-.004l.016.305-.004-.016.004.059v-.012l.039.289-.004-.023.023.121-.004-.023c.074.348.191.656.34.938l-.008-.02.055.098-.008-.02.148.242-.008-.012.055.082-.008-.012c.199.285.43.531.688.742l.008.008.031.027.004.004c.582.461 1.32.742 2.121.762h.004l.078.004h28.61a3.569 3.569 0 0 0 3.57-3.57 3.569 3.569 0 0 0-3.57-3.57H12.224l22.461-22.461a3.569 3.569 0 0 0-2.492-6.125l-.105.004h.008a3.562 3.562 0 0 0-2.453 1.074L7.182 87.778V67.793a3.571 3.571 0 0 0-3.57-3.57h-.055.004zm92.805 0a3.573 3.573 0 0 0-3.519 3.57v19.993-.004L70.373 65.328a3.553 3.553 0 0 0-2.559-1.082h-.004a3.573 3.573 0 0 0-3.566 3.57c0 1.004.414 1.91 1.082 2.555l22.461 22.461H67.802a3.57 3.57 0 1 0 0 7.14h28.606c.375 0 .742-.059 1.082-.168l-.023.008.027-.012-.02.008.352-.129-.023.008.039-.02-.02.008.32-.156-.02.008.023-.016-.008.008c.184-.102.34-.207.488-.32l-.008.008.137-.113-.008.004.223-.211.008-.008c.156-.164.301-.34.422-.535l.008-.016-.008.016.008-.02.164-.285.008-.02-.008.016.008-.02c.098-.188.184-.406.246-.633l.008-.023-.004.008.008-.023a3.44 3.44 0 0 0 .121-.852v-.004l.004-.078V67.804a3.569 3.569 0 0 0-3.57-3.57h-.055.004z" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-4">
                                    <div className="flex items-center justify-between gap-2 mb-1.5">
                                        <h3
                                            className="text-[var(--text-primary)] font-semibold text-sm truncate flex-1 group-hover/card:text-[#FF6B4A] transition-colors"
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

                                    <div className="flex items-center text-[var(--text-secondary)] text-xs mb-2.5 truncate">
                                        <MapPin className="h-3 w-3 mr-1 flex-shrink-0 text-[#FF9F0A]" aria-hidden="true" />
                                        <span className="truncate">{room.location}</span>
                                    </div>

                                    {/* Staggered Uiverse Reveal Pills */}
                                    <div className="uiverse-room-pills mb-3">
                                        {room.rating > 0 && (
                                            <span className="uiverse-room-pill uiverse-room-pill-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[10px] font-semibold text-[#FF9F0A] tabular-nums">
                                                ★ {room.rating}
                                            </span>
                                        )}
                                        <span className="uiverse-room-pill uiverse-room-pill-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[10px] font-semibold text-[#1F8A3D] dark:text-[#30D158]">
                                            Verified
                                        </span>
                                        <span className="uiverse-room-pill uiverse-room-pill-3 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[10px] font-semibold text-[#FF6B4A]">
                                            0% Brokerage
                                        </span>
                                    </div>

                                    <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                                        <div className="text-[var(--text-primary)] font-semibold text-base tabular-nums flex items-baseline">
                                            <span>₹{room.price.toLocaleString("en-IN")}</span>
                                            <span className="text-[11px] font-normal text-[var(--text-secondary)] ml-1">
                                                /month
                                            </span>
                                        </div>
                                        <span className="uiverse-room-cta text-[11px] font-medium px-3 py-1">
                                            View
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
