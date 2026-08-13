import { MapPin, Star, Wifi, Wind, Car, CookingPot, ShowerHead, Tv } from "lucide-react";
import Link from "next/link";
import ImageGallery from './ImageGallery';
import LikeButton from './LikeButton';
import ShareButton from './ShareButton';

const AMENITY_ICONS: Record<string, any> = {
    'WiFi': Wifi,
    'AC': Wind,
    'Parking': Car,
    'Kitchen': CookingPot,
    'Attached Bathroom': ShowerHead,
    'TV': Tv,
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
            <div className="bg-white rounded-2xl overflow-hidden border border-gray-150/70 hover:border-gray-200 hover:shadow-xl hover:shadow-gray-200/50 hover:-translate-y-1 transition-all duration-300">

                {/* Image Gallery Section */}
                <div className="relative">
                    <ImageGallery images={galleryImages} alt={title} />

                    <div className="absolute top-3 left-3 bg-white px-2.5 py-1 rounded-xl text-xs font-bold text-gray-700 border border-gray-100 shadow-sm z-10">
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

                    <div className="absolute bottom-3 right-3 bg-white px-2.5 py-1 rounded-xl text-xs font-bold text-gray-700 border border-gray-100 shadow-sm flex items-center gap-1 z-10">
                        <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                        {rating.toFixed(1)}
                    </div>
                </div>

                {/* Content Section */}
                <div className="p-5">
                    <h3 className="font-bold text-base text-gray-900 line-clamp-1 group-hover:text-[#E83A30] transition-colors mb-1.5 flex items-center gap-2">
                        <span className="text-[#E83A30]">▪</span> {title}
                    </h3>

                    <div className="flex items-center text-gray-500 text-sm mb-3">
                        <MapPin className="w-3.5 h-3.5 mr-1 flex-shrink-0 text-gray-400" />
                        <span className="line-clamp-1">{location}</span>
                    </div>

                    {/* Distance Badge — shown during geo search */}
                    {distance_km != null && (
                        <div className="flex items-center gap-1.5 mb-3 -mt-1">
                            <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-xs font-bold px-2.5 py-1 rounded-xl border border-blue-100/50">
                                <MapPin className="w-3 h-3" />
                                {distance_km < 1 ? `${Math.round(distance_km * 1000)}m away` : `${distance_km.toFixed(1)} km away`}
                            </span>
                        </div>
                    )}

                    {/* Amenities Tags */}
                    <div className="flex flex-wrap gap-1.5 mb-4 pb-4 border-b border-gray-100">
                        {displayAmenities.map((amenity) => {
                            const IconComp = AMENITY_ICONS[amenity]
                            return (
                                <span key={amenity} className="inline-flex items-center gap-1 bg-orange-50/40 text-gray-600 text-xs font-semibold px-2.5 py-1 rounded-xl border border-orange-100/20">
                                    {IconComp && <IconComp className="w-3 h-3 text-[#E83A30]" />}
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
                            <span className="text-lg font-black text-gray-900">₹{price.toLocaleString('en-IN')}</span>
                            <span className="text-gray-400 text-sm">/month</span>
                        </div>
                        <span className="text-[#E83A30] font-semibold text-sm group-hover:underline">
                            View Details
                        </span>
                    </div>
                </div>

            </div>
        </Link>
    );
}
