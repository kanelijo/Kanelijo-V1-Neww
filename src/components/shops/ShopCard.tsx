import { MapPin, ShoppingBag, Store, Tag, Star } from "lucide-react";
import Link from "next/link";
import ImageGallery from '../rooms/ImageGallery';
import ShareButton from '../rooms/ShareButton';

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?q=80&w=2069&auto=format&fit=crop"

interface ShopCardProps {
    id: string;
    title: string;
    location: string;
    shop_type: string;
    price_range: string;
    imageUrl: string;
    images?: string[];
    is_premium?: boolean;
    average_rating?: number;
    total_reviews?: number;
}

export default function ShopCard({
    id, title, location, shop_type, price_range, imageUrl, images, is_premium, average_rating = 0, total_reviews = 0
}: ShopCardProps) {
    // Build the gallery images array (up to 5)
    const galleryImages = (images && images.length > 0)
        ? images.slice(0, 5)
        : [imageUrl || DEFAULT_IMAGE]

    return (
        <Link href={`/shops/${id}`} className="group block">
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
                        <div className="bg-white/90 backdrop-blur px-3 py-1 w-fit rounded-full text-xs font-bold text-gray-900 shadow-sm flex items-center gap-1.5 uppercase border border-white/20">
                            <Store className="w-3.5 h-3.5 text-[#E83A30]" />
                            {shop_type}
                        </div>
                    </div>

                    {/* Share Button */}
                    <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
                        <ShareButton 
                            title={title} 
                            text={`Check out this ${shop_type} in ${location} on Kanelijo: ${price_range}`} 
                            url={`/shops/${id}`}
                        />
                    </div>
                </div>

                <div className="p-4">
                    <div className="flex justify-between items-start gap-2 mb-1.5">
                        <h3 className="font-bold text-base text-gray-900 line-clamp-1 group-hover:text-[#E83A30] transition-colors">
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

                    {/* Price Range & View Details */}
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                        <div className="flex flex-col">
                            <span className="text-xs text-gray-400 font-medium mb-0.5 uppercase tracking-wider">Avg. Pricing</span>
                            <span className="text-sm font-black text-gray-900 flex items-center gap-1">
                                <Tag className="w-3.5 h-3.5 text-gray-400" />
                                {price_range || "Contact for details"}
                            </span>
                        </div>
                        <span className="text-[#E83A30] font-semibold text-sm group-hover:underline bg-red-50 px-3 py-1.5 rounded-lg">
                            Visit Shop
                        </span>
                    </div>
                </div>

            </div>
        </Link>
    );
}
