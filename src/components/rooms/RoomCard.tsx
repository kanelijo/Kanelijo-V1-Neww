// Icons replaced with Font Awesome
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
        <Link href={`/rooms/${id}`} prefetch={true} className="group block h-full">
            <div className="h-full flex flex-col bg-[var(--bg-surface)] rounded-xl overflow-hidden border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] hover:border-[rgba(255,159,10,0.34)] transition-all duration-300">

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
                            imageUrl={galleryImages[0]}
                        />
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
                    <div className="flex flex-wrap gap-1.5 mb-4 pb-4 border-b border-[var(--border-subtle)]">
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

                    {/* Price & View Details */}
                    <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-baseline gap-1">
                            <span className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] tabular-nums">
                                ₹{price.toLocaleString('en-IN')}
                            </span>
                            <span className="text-[var(--text-secondary)] text-xs font-medium">/month</span>
                        </div>
                        <span className="rounded-full bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] text-xs font-medium px-3.5 py-1.5 transition-all">
                            View Details
                        </span>
                    </div>
                </div>

            </div>
        </Link>
    );
}
