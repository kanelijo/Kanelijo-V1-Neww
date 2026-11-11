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
        <Link href={`/libraries/${id}`} className="group block">
            <div className="bg-white rounded-2xl overflow-hidden border border-gray-150/70 hover:border-gray-200 hover:shadow-xl hover:shadow-gray-200/50 hover:-translate-y-1 transition-all duration-300">

                {/* Image Gallery Section */}
                <div className="relative">
                    <ImageGallery images={galleryImages} alt={title} />

                    <div className="absolute top-3 left-3 flex flex-col gap-2 z-10">
                        {is_premium && (
                            <span className="bg-yellow-400 text-yellow-900 px-2.5 py-1 rounded-xl text-xs font-black flex items-center gap-1.5 uppercase tracking-wide">
                                🔥 Sponsored
                            </span>
                        )}
                        <div className="bg-white px-2.5 py-1.5 w-fit rounded-xl text-xs font-bold text-gray-700 border border-gray-100 flex items-center gap-1.5">
                            <i className="fa-solid fa-book-open text-[#F0994E] text-xs" />
                            Library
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

                    <div className="absolute bottom-3 right-3 bg-white px-2.5 py-1 rounded-xl text-xs font-bold text-gray-700 border border-gray-100 flex items-center gap-1 z-10">
                        <i className="fa-solid fa-users text-[#E83A30] text-xs" />
                        {seating_capacity} Seats
                    </div>
                </div>

                <div className="p-5">
                    <div className="flex justify-between items-start gap-2 mb-1.5">
                        <h3 className="font-bold text-base text-gray-900 line-clamp-1 group-hover:text-[#F0994E] transition-colors flex items-center gap-2">
                            <span className="text-[#F0994E]">▪</span> {title}
                        </h3>
                        {total_reviews > 0 && (
                            <div className="flex items-center gap-1 shrink-0 bg-yellow-50 px-1.5 py-0.5 rounded-xl border border-yellow-100">
                                <i className="fa-solid fa-star text-yellow-400 text-xs" />
                                <span className="text-xs font-bold text-gray-900">{typeof average_rating === 'number' ? average_rating.toFixed(1) : average_rating}</span>
                                <span className="text-xs text-gray-400">({total_reviews})</span>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center text-gray-500 text-sm mb-3">
                        <i className="fa-solid fa-location-dot text-gray-400 text-xs mr-1 flex-shrink-0" />
                        <span className="line-clamp-1">{location}</span>
                    </div>

                    {/* Amenities Tags */}
                    <div className="flex flex-wrap gap-1.5 mb-4 pb-4 border-b border-gray-100">
                        {displayAmenities.map((amenity) => {
                            const iconClass = AMENITY_ICONS[amenity]
                            return (
                                <span key={amenity} className="inline-flex items-center gap-1 bg-orange-50/40 text-gray-600 text-xs font-semibold px-2.5 py-1 rounded-xl border border-orange-100/20">
                                    {iconClass && <i className={`${iconClass} text-[#F0994E] text-[10px]`} aria-hidden="true" />}
                                    {amenity}
                                </span>
                            )
                        })}
                        {extraAmenityCount > 0 && (
                            <span className="inline-flex items-center bg-gray-50 text-gray-400 text-xs font-semibold px-2.5 py-1 rounded-xl">
                                +{extraAmenityCount} more
                            </span>
                        )}
                    </div>

                    {/* Price & View Details */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-baseline gap-0.5">
                            <span className="text-lg font-black text-gray-900">₹{monthly_fee.toLocaleString('en-IN')}</span>
                            <span className="text-gray-400 text-sm">/month</span>
                        </div>
                        <span className="text-[#F0994E] font-semibold text-sm group-hover:underline">
                            View Pass
                        </span>
                    </div>
                </div>

            </div>
        </Link>
    );
}
