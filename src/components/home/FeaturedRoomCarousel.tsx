"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight, MapPin, ShieldCheck, Star } from "lucide-react";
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

export default function FeaturedRoomCarousel({
  initialRooms,
}: {
  initialRooms: RoomDisplay[];
}) {
  const [rooms, setRooms] = useState<RoomDisplay[]>(initialRooms);
  const scrollRef = useRef<HTMLDivElement>(null);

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
            if (
              room.latitude &&
              room.longitude &&
              !isNaN(room.latitude) &&
              !isNaN(room.longitude)
            ) {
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
        },
        () => {},
        { timeout: 10000, enableHighAccuracy: false }
      );
    }
    return () => {
      mounted = false;
    };
  }, [initialRooms]);

  if (rooms.length === 0) return null;

  const scrollByCard = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const offset = dir === "left" ? -300 : 300;
    el.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <section aria-label="Featured verified rooms">
      {/* Section Header matching Screenshot 1 */}
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck
            className="w-5 h-5 text-[#4B6B46] dark:text-[#8FB888] shrink-0"
            aria-hidden="true"
          />
          <h2 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] tracking-[-0.015em] truncate">
            Featured verified rooms
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            href="/rooms"
            className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] mr-2 hidden sm:inline"
          >
            View all
          </Link>
          <button
            type="button"
            onClick={() => scrollByCard("left")}
            aria-label="Scroll left"
            className="w-8 h-8 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[var(--text-primary)] flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard("right")}
            aria-label="Scroll right"
            className="w-8 h-8 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[var(--text-primary)] flex items-center justify-center transition-colors"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Horizontal Clean Cards */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto no-scrollbar pb-2 scroll-smooth snap-x"
      >
        {rooms.map((room, idx) => (
          <Link
            href={`/rooms/${room.id}`}
            key={room.id}
            className="snap-start relative block w-64 sm:w-[272px] rounded-2xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] flex-shrink-0 group transition-colors"
          >
            <div className="relative w-full h-44 overflow-hidden bg-[var(--bg-canvas)]">
              <Image
                src={room.img}
                alt={room.title}
                fill
                className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
                sizes="272px"
                priority={idx < 3}
                loading={idx < 3 ? undefined : "lazy"}
              />
              {room.distance !== undefined && (
                <div className="absolute bottom-2.5 left-2.5 bg-white/95 dark:bg-[#1A1A17]/95 backdrop-blur-sm px-2.5 py-0.5 rounded-full text-[11px] font-medium text-[var(--text-primary)] tabular-nums">
                  {room.distance < 1
                    ? `${Math.round(room.distance * 1000)}m away`
                    : `${room.distance.toFixed(1)}km away`}
                </div>
              )}
            </div>

            <div className="p-3.5">
              <div className="flex items-start justify-between gap-2 mb-1">
                <h3 className="text-sm font-semibold text-[var(--text-primary)] line-clamp-1">
                  {room.title}
                </h3>
                {room.rating > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-xs font-medium text-[var(--text-primary)] tabular-nums shrink-0">
                    <Star className="h-3 w-3 fill-[#D9822B] text-[#D9822B]" aria-hidden="true" />
                    {room.rating}
                  </span>
                )}
              </div>

              <p className="flex items-center text-xs text-[var(--text-secondary)] truncate mb-2.5">
                <MapPin className="h-3 w-3 mr-1 shrink-0" aria-hidden="true" />
                <span className="truncate">{room.location}</span>
              </p>

              <div className="flex items-baseline justify-between text-xs pt-2 border-t border-[var(--border-subtle)]">
                <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                  ₹{room.price.toLocaleString("en-IN")}
                  <span className="text-xs font-normal text-[var(--text-secondary)]">/mo</span>
                </span>
                <span className="text-[var(--text-secondary)]">{room.type}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
