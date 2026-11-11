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
        <Link href={`/rooms/${id}`} prefetch={true} className="group block">
            <div className="bg-white rounded-[32px] overflow-hidden border border-stone-200/80 shadow-xs hover:border-stone-300 hover:shadow-md transition-all duration-300">

                {/* Image Gallery Section */}
                <div className="relative">
                    <ImageGallery images={galleryImages} alt={title} />

                    <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-stone-800 border border-stone-200/60 shadow-2xs z-10">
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

                    <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-bold text-stone-800 border border-stone-200/60 shadow-2xs flex items-center gap-1 z-10">
                        <i className="fa-solid fa-star text-yellow-500 text-xs" />
                        <span>{rating.toFixed(1)}</span>
                    </div>
                </div>

                {/* Content Section */}
                <div className="p-5 sm:p-6">
                    <h3 className="font-bold text-base text-stone-900 line-clamp-1 group-hover:text-[#D95338] transition-colors mb-1.5 flex items-center gap-2">
                        <span className="text-[#D95338]">▪</span> {title}
                    </h3>

                    <div className="flex items-center text-stone-500 text-xs sm:text-sm mb-3">
                        <i className="fa-solid fa-location-dot text-stone-400 text-xs mr-1 flex-shrink-0" />
                        <span className="line-clamp-1">{location}</span>
                    </div>

                    {/* Distance Badge */}
                    {distance_km != null && (
                        <div className="flex items-center gap-1.5 mb-3 -mt-1">
                            <span className="inline-flex items-center gap-1 bg-[#FDECE7] text-[#D95338] text-[10px] font-black uppercase px-2.5 py-1 rounded-full border border-[#D95338]/20">
                                <i className="fa-solid fa-location-dot text-[10px]" />
                                <span>{distance_km < 1 ? `${Math.round(distance_km * 1000)}m away` : `${distance_km.toFixed(1)} km away`}</span>
                            </span>
                        </div>
                    )}

                    {/* Amenities Tags */}
                    <div className="flex flex-wrap gap-1.5 mb-4 pb-4 border-b border-stone-100">
                        {displayAmenities.map((amenity) => {
                            const iconClass = AMENITY_ICONS[amenity]
                            return (
                                <span key={amenity} className="inline-flex items-center gap-1 bg-stone-50 text-stone-600 text-[11px] font-semibold px-2.5 py-1 rounded-full border border-stone-200/60">
                                    {iconClass && <i className={`${iconClass} text-[#D95338] text-[10px]`} aria-hidden="true" />}
                                    <span>{amenity}</span>
                                </span>
                            )
                        })}
                        {extraAmenityCount > 0 && (
                            <span className="inline-flex items-center bg-stone-50 text-stone-400 text-[11px] font-semibold px-2.5 py-1 rounded-full">
                                +{extraAmenityCount} more
                            </span>
                        )}
                    </div>

                    {/* Price & View Details */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-baseline gap-1">
                            <span className="text-xl font-serif text-[#111111] font-normal">₹{price.toLocaleString('en-IN')}</span>
                            <span className="text-stone-400 text-xs font-medium">/month</span>
                        </div>
                        <span className="rounded-full bg-[#111111] group-hover:bg-black text-white text-xs font-bold px-4 py-1.5 transition-all shadow-2xs">
                            View Details
                        </span>
                    </div>
                </div>

            </div>
        </Link>
    );
}
