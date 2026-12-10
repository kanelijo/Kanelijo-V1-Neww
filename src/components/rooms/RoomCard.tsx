/*
 * From Uiverse.io by Praashoo7 - https://uiverse.io/Praashoo7/average-mule-31
 * MIT License, Copyright (c) Praashoo7, Praashoo7 (Prashant), Praashoo7 (Prashant)
 */
import Link from "next/link";
import ImageGallery from './ImageGallery';
import LikeButton from './LikeButton';
import ShareButton from './ShareButton';

const AMENITY_ICONS: Record<string, string> = {
    'WiFi': 'fa-solid fa-wifi',
    'AC': 'fa-solid fa-wind',
    'Parking': 'fa-solid fa-car',
    'Kitchen': 'fa-solid fa-utensils',
    'Attached Bathroom': 'fa-solid fa-shower',
    'TV': 'fa-solid fa-tv',
}

const DEFAULT_IMAGE = "/images/default_room.png"

interface RoomCardProps {
    id: string;
    title: string;
    type: string;
    location: string;
    price: number;
    rating: number;
    imageUrl: string;
    images?: string[];
    amenities?: string[];
    initialIsSaved?: boolean;
    distance_km?: number | null;
}

export default function RoomCard({
    id, title, type, location, price, rating, imageUrl, images, amenities, initialIsSaved = false, distance_km
}: RoomCardProps) {
    // Build the gallery images array (up to 5)
    const galleryImages = (images && images.length > 0)
        ? images.slice(0, 5)
        : [imageUrl || DEFAULT_IMAGE]

    // Show amenities - use actual data, or show defaults if none exist
    const displayAmenities = (amenities && amenities.length > 0)
        ? amenities.slice(0, 4)
        : ['WiFi', 'AC']
    const extraAmenityCount = (amenities && amenities.length > 4) ? amenities.length - 4 : 0

    return (
        <Link href={`/rooms/${id}`} prefetch={true} className="group uiverse-room-main block h-full">
            <div className="uiverse-room-back" aria-hidden="true" />
            <div className="h-full flex flex-col bg-[var(--bg-surface)] rounded-xl overflow-hidden border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] group-hover:border-[#FF9F0A]/45 transition-all duration-300">

                {/* Image Gallery Section */}
                <div className="relative">
                    <ImageGallery images={galleryImages} alt={title} />

                    <div className="absolute top-3 left-3 bg-[var(--bg-surface-elevated)] backdrop-blur-xl px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)] border border-[var(--border-glass)] shadow-sm z-10">
                        {type}
                    </div>

                    {/* Like Button & Share Button */}
                    <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
                        <LikeButton roomId={id} initialIsSaved={initialIsSaved} className="relative" />
                        <ShareButton 
                            title={title} 
                            text={`Check out this ${type.toLowerCase()} in ${location} on Kanelijo for ₹${price.toLocaleString('en-IN')}/month!`} 
                            url={`/rooms/${id}`}
                        />
                    </div>

                    {/* Uiverse Hover Expand Indicator */}
                    <div className="absolute bottom-3 left-3 z-10 uiverse-room-fl pointer-events-none">
                        <div className="uiverse-room-fullscreen">
                            <svg className="uiverse-room-fullscreen-svg" viewBox="0 0 100 100" aria-hidden="true">
                                <path d="M3.563-.004a3.573 3.573 0 0 0-3.527 4.09l-.004-.02v28.141c0 1.973 1.602 3.57 3.57 3.57s3.57-1.598 3.57-3.57V12.218v.004l22.461 22.461a3.571 3.571 0 0 0 6.093-2.527c0-.988-.398-1.879-1.047-2.523L12.218 7.172h19.989c1.973 0 3.57-1.602 3.57-3.57s-1.598-3.57-3.57-3.57H4.035a3.008 3.008 0 0 0-.473-.035zM96.333 0l-.398.035.02-.004h-28.16a3.569 3.569 0 0 0-3.57 3.57 3.569 3.569 0 0 0 3.57 3.57h19.989L65.323 29.632a3.555 3.555 0 0 0-1.047 2.523 3.571 3.571 0 0 0 6.093 2.527L92.83 12.221v19.985a3.569 3.569 0 0 0 3.57 3.57 3.569 3.569 0 0 0 3.57-3.57V4.034v.004a3.569 3.569 0 0 0-3.539-4.043l-.105.004zM3.548 64.23A3.573 3.573 0 0 0 .029 67.8v28.626-.004l.016.305-.004-.016.004.059v-.012l.039.289-.004-.023.023.121-.004-.023c.074.348.191.656.34.938l-.008-.02.055.098-.008-.02.148.242-.008-.012.055.082-.008-.012c.199.285.43.531.688.742l.008.008.031.027.004.004c.582.461 1.32.742 2.121.762h.004l.078.004h28.61a3.569 3.569 0 0 0 3.57-3.57 3.569 3.569 0 0 0-3.57-3.57H12.224l22.461-22.461a3.569 3.569 0 0 0-2.492-6.125l-.105.004h.008a3.562 3.562 0 0 0-2.453 1.074L7.182 87.778V67.793a3.571 3.571 0 0 0-3.57-3.57h-.055.004zm92.805 0a3.573 3.573 0 0 0-3.519 3.57v19.993-.004L70.373 65.328a3.553 3.553 0 0 0-2.559-1.082h-.004a3.573 3.573 0 0 0-3.566 3.57c0 1.004.414 1.91 1.082 2.555l22.461 22.461H67.802a3.57 3.57 0 1 0 0 7.14h28.606c.375 0 .742-.059 1.082-.168l-.023.008.027-.012-.02.008.352-.129-.023.008.039-.02-.02.008.32-.156-.02.008.023-.016-.008.008c.184-.102.34-.207.488-.32l-.008.008.137-.113-.008.004.223-.211.008-.008c.156-.164.301-.34.422-.535l.008-.016-.008.016.008-.02.164-.285.008-.02-.008.016.008-.02c.098-.188.184-.406.246-.633l.008-.023-.004.008.008-.023a3.44 3.44 0 0 0 .121-.852v-.004l.004-.078V67.804a3.569 3.569 0 0 0-3.57-3.57h-.055.004z" />
                            </svg>
                        </div>
                    </div>

                    <div className="absolute bottom-3 right-3 bg-[var(--bg-surface-elevated)] backdrop-blur-xl px-2.5 py-1 rounded-full text-xs font-semibold text-[var(--text-primary)] border border-[var(--border-glass)] shadow-sm flex items-center gap-1 z-10 tabular-nums">
                        <i className="fa-solid fa-star text-[#FF9F0A] text-[11px]" />
                        <span>{rating.toFixed(1)}</span>
                    </div>
                </div>

                {/* Content Section */}
                <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-semibold tracking-[-0.01em] text-base text-[var(--text-primary)] line-clamp-1 group-hover:text-[#FF6B4A] transition-colors mb-1.5">
                        {title}
                    </h3>

                    <div className="flex items-center text-[var(--text-secondary)] text-xs sm:text-sm mb-3">
                        <i className="fa-solid fa-location-dot text-[#FF9F0A] text-xs mr-1.5 flex-shrink-0" />
                        <span className="line-clamp-1">{location}</span>
                    </div>

                    {/* Distance Badge */}
                    {distance_km != null && (
                        <div className="flex items-center gap-1.5 mb-3 -mt-1">
                            <span className="inline-flex items-center gap-1 bg-[#FF9F0A]/15 text-[#FF6B4A] text-[11px] font-semibold uppercase px-2.5 py-1 rounded-full border border-[#FF9F0A]/30 tabular-nums">
                                <i className="fa-solid fa-location-dot text-[10px]" />
                                <span>{distance_km < 1 ? `${Math.round(distance_km * 1000)}m away` : `${distance_km.toFixed(1)} km away`}</span>
                            </span>
                        </div>
                    )}

                    {/* Amenities Tags */}
                    <div className="flex flex-wrap gap-1.5 mb-3 pb-3 border-b border-[var(--border-subtle)]">
                        {displayAmenities.map((amenity) => {
                            const iconClass = AMENITY_ICONS[amenity]
                            return (
                                <span key={amenity} className="inline-flex items-center gap-1.5 bg-[var(--bg-canvas)] text-[var(--text-secondary)] text-[11px] font-medium px-2.5 py-1 rounded-full border border-[var(--border-subtle)]">
                                    {iconClass && <i className={`${iconClass} text-[#FF9F0A] text-[10px]`} aria-hidden="true" />}
                                    <span>{amenity}</span>
                                </span>
                            )
                        })}
                        {extraAmenityCount > 0 && (
                            <span className="inline-flex items-center bg-[var(--bg-canvas)] text-[var(--text-secondary)] text-[11px] font-medium px-2.5 py-1 rounded-full border border-[var(--border-subtle)] tabular-nums">
                                +{extraAmenityCount} more
                            </span>
                        )}
                    </div>

                    {/* Uiverse staggered hover pills */}
                    <div className="uiverse-room-pills mb-3">
                        <span className="uiverse-room-pill uiverse-room-pill-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[11px] font-semibold text-[#FF9F0A] tabular-nums">
                            <i className="fa-solid fa-star text-[10px]" aria-hidden="true" />
                            {rating.toFixed(1)}
                        </span>
                        <span className="uiverse-room-pill uiverse-room-pill-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[11px] font-semibold text-[#1F8A3D] dark:text-[#30D158]">
                            Verified
                        </span>
                        <span className="uiverse-room-pill uiverse-room-pill-3 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[11px] font-semibold text-[#FF6B4A]">
                            Zero Brokerage
                        </span>
                    </div>

                    {/* Price & View Details */}
                    <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-baseline gap-1">
                            <span className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] tabular-nums">
                                ₹{price.toLocaleString('en-IN')}
                            </span>
                            <span className="text-[var(--text-secondary)] text-xs font-medium">/month</span>
                        </div>
                        <span className="uiverse-room-cta text-xs font-medium px-3.5 py-1.5">
                            View Details
                        </span>
                    </div>
                </div>

            </div>
        </Link>
    );
}
