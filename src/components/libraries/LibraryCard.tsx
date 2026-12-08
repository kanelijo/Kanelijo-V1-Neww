// Icons replaced with Font Awesome
import Link from "next/link";
import ImageGallery from '../rooms/ImageGallery';
import ShareButton from '../rooms/ShareButton';

const AMENITY_ICONS: Record<string, string> = {
    'WiFi': 'fa-solid fa-wifi',
    'AC': 'fa-solid fa-wind',
    'Water': 'fa-solid fa-mug-hot',
    'Personal Desk': 'fa-solid fa-bolt',
    'Discussion Room': 'fa-solid fa-users',
}

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=2070&auto=format&fit=crop"

interface LibraryCardProps {
    id: string;
    title: string;
    location: string;
    monthly_fee: number;
    seating_capacity: number;
    imageUrl: string;
    images?: string[];
    amenities?: string[];
    is_premium?: boolean;
    average_rating?: number;
    total_reviews?: number;
}

export default function LibraryCard({
    id, title, location, monthly_fee, seating_capacity, imageUrl, images, amenities, is_premium, average_rating = 0, total_reviews = 0
}: LibraryCardProps) {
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
        <Link href={`/libraries/${id}`} className="group block h-full">
            <div className="h-full flex flex-col bg-[var(--bg-surface)] rounded-xl overflow-hidden border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] hover:border-[rgba(255,159,10,0.34)] transition-all duration-300">

                {/* Image Gallery Section */}
                <div className="relative">
                    <ImageGallery images={galleryImages} alt={title} />

                    <div className="absolute top-3 left-3 flex flex-col gap-2 z-10">
                        {is_premium && (
                            <span className="bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] text-white px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 uppercase tracking-wider shadow-sm">
                                Sponsored
                            </span>
                        )}
                        <div className="bg-[var(--bg-surface-elevated)] backdrop-blur-xl px-2.5 py-1 w-fit rounded-full text-xs font-semibold text-[var(--text-primary)] border border-[var(--border-glass)] flex items-center gap-1.5">
                            <i className="fa-solid fa-book-open text-[#FF9F0A] text-xs" />
                            <span>Library</span>
                        </div>
                    </div>

                    {/* Share Button */}
                    <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
                        <ShareButton 
                            title={title} 
                            text={`Check out this Library in ${location} on Kanelijo for ₹${monthly_fee.toLocaleString('en-IN')}/month!`} 
                            url={`/libraries/${id}`}
                        />
                    </div>

                    <div className="absolute bottom-3 right-3 bg-[var(--bg-surface-elevated)] backdrop-blur-xl px-2.5 py-1 rounded-full text-xs font-semibold text-[var(--text-primary)] border border-[var(--border-glass)] flex items-center gap-1.5 z-10 tabular-nums">
                        <i className="fa-solid fa-users text-[#FF9F0A] text-xs" />
                        <span>{seating_capacity} Seats</span>
                    </div>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                    <div className="flex justify-between items-start gap-2 mb-1.5">
                        <h3 className="font-semibold tracking-[-0.01em] text-base text-[var(--text-primary)] line-clamp-1 group-hover:text-[#FF6B4A] transition-colors">
                            {title}
                        </h3>
                        {total_reviews > 0 && (
                            <div className="flex items-center gap-1 shrink-0 bg-[#FF9F0A]/15 px-2 py-0.5 rounded-full border border-[#FF9F0A]/25 tabular-nums">
                                <i className="fa-solid fa-star text-[#FF9F0A] text-[11px]" />
                                <span className="text-xs font-semibold text-[var(--text-primary)]">{typeof average_rating === 'number' ? average_rating.toFixed(1) : average_rating}</span>
                                <span className="text-[11px] text-[var(--text-secondary)]">({total_reviews})</span>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center text-[var(--text-secondary)] text-xs sm:text-sm mb-3">
                        <i className="fa-solid fa-location-dot text-[#FF9F0A] text-xs mr-1.5 flex-shrink-0" />
                        <span className="line-clamp-1">{location}</span>
                    </div>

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
                            <span className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] tabular-nums">₹{monthly_fee.toLocaleString('en-IN')}</span>
                            <span className="text-[var(--text-secondary)] text-xs font-medium">/month</span>
                        </div>
                        <span className="rounded-full bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] text-xs font-medium px-3.5 py-1.5 transition-all">
                            View Pass
                        </span>
                    </div>
                </div>

            </div>
        </Link>
    );
}
