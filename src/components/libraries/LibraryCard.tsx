import { MapPin, BookOpen, Users, Wifi, Wind, Coffee, Zap, Star } from "lucide-react";
import Link from "next/link";
import ImageGallery from '../rooms/ImageGallery';
import ShareButton from '../rooms/ShareButton';

const AMENITY_ICONS: Record<string, any> = {
    'WiFi': Wifi,
    'AC': Wind,
    'Water': Coffee,
    'Personal Desk': Zap,
    'Discussion Room': Users,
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
            <div className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300">

                {/* Image Gallery Section */}
                <div className="relative">
                    <ImageGallery images={galleryImages} alt={title} />

                    {/* Type Badge */}
                    <div className="absolute top-3 left-3 flex flex-col gap-2 z-10">
                        {is_premium && (
                            <span className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white px-3 py-1 rounded-full text-xs font-black shadow-lg shadow-yellow-500/30 flex items-center gap-1.5 uppercase tracking-widest border border-yellow-300">
                                🔥 Sponsored
                            </span>
                        )}
                        <div className="bg-white/90 backdrop-blur px-3 py-1 w-fit rounded-full text-xs font-bold text-gray-900 shadow-sm flex items-center gap-1.5 border border-white/20">
                            <BookOpen className="w-3.5 h-3.5 text-[#F0994E]" />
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

                    {/* Capacity Badge */}
                    <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur px-2.5 py-1 rounded-full text-xs font-bold text-gray-900 shadow-sm flex items-center gap-1 z-10">
                        <Users className="w-3.5 h-3.5 text-[#E83A30]" />
                        {seating_capacity} Seats
                    </div>
                </div>

                <div className="p-4">
                    <div className="flex justify-between items-start gap-2 mb-1.5">
                        <h3 className="font-bold text-base text-gray-900 line-clamp-1 group-hover:text-[#F0994E] transition-colors">
                            {title}
                        </h3>
                        {total_reviews > 0 && (
                            <div className="flex items-center gap-1 shrink-0 bg-yellow-50 px-1.5 py-0.5 rounded-md border border-yellow-100">
                                <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-500" />
                                <span className="text-xs font-bold text-gray-900">{typeof average_rating === 'number' ? average_rating.toFixed(1) : average_rating}</span>
                                <span className="text-xs text-gray-400">({total_reviews})</span>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center text-gray-500 text-sm mb-3">
                        <MapPin className="w-3.5 h-3.5 mr-1 flex-shrink-0" />
                        <span className="line-clamp-1">{location}</span>
                    </div>

                    {/* Amenities Tags */}
                    <div className="flex flex-wrap gap-1.5 mb-3 pb-3 border-b border-gray-100">
                        {displayAmenities.map((amenity) => {
                            const IconComp = AMENITY_ICONS[amenity] || Zap
                            return (
                                <span key={amenity} className="inline-flex items-center gap-1 bg-gray-50 text-gray-600 text-xs font-medium px-2.5 py-1 rounded-lg border border-gray-100">
                                    <IconComp className="w-3 h-3 text-gray-400" />
                                    {amenity}
                                </span>
                            )
                        })}
                        {extraAmenityCount > 0 && (
                            <span className="inline-flex items-center bg-gray-50 text-gray-400 text-xs font-medium px-2.5 py-1 rounded-lg">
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
