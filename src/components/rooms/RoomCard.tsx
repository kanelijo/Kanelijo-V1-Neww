import { MapPin, Star, Bed, Bath, IndianRupee } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import LikeButton from './LikeButton';

interface RoomCardProps {
    id: string;
    title: string;
    type: string;
    location: string;
    price: number;
    rating: number;
    beds: number;
    baths: number;
    imageUrl: string;
    initialIsSaved?: boolean;
}

export default function RoomCard({
    id, title, type, location, price, rating, beds, baths, imageUrl, initialIsSaved = false
}: RoomCardProps) {
    return (
        <Link href={`/rooms/${id}`} className="group block">
            <div className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">

                {/* Image Section */}
                <div className="relative h-56 w-full bg-gray-200 overflow-hidden">
                    {/* Using standard div with background image for placeholder. 
              In production with real images, replace with next/image */}
                    <div
                        className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-500"
                        style={{ backgroundImage: `url(${imageUrl})` }}
                    />
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-gray-900 shadow-sm z-10">
                        {type}
                    </div>
                    {/* The new interactive Like Button (Client Component) */}
                    <LikeButton roomId={id} initialIsSaved={initialIsSaved} />
                    <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur px-2 py-1 rounded-full text-xs font-bold text-gray-900 shadow-sm flex items-center gap-1 z-10">
                        <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                        {rating}
                    </div>
                </div>

                {/* Content Section */}
                <div className="p-5">
                    <div className="flex items-start justify-between mb-2 gap-2">
                        <h3 className="font-bold text-lg text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors">
                            {title}
                        </h3>
                    </div>

                    <div className="flex items-center text-gray-500 text-sm mb-4">
                        <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
                        <span className="line-clamp-1">{location}</span>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-5 pb-5 border-b border-gray-100">
                        <div className="flex items-center gap-1.5">
                            <Bed className="w-4 h-4 text-gray-400" />
                            <span>{beds} Beds</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <Bath className="w-4 h-4 text-gray-400" />
                            <span>{baths} Baths</span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-end gap-1">
                            <IndianRupee className="w-5 h-5 text-gray-900 font-bold" />
                            <span className="text-xl font-black text-gray-900">{price}</span>
                            <span className="text-gray-500 text-sm mb-0.5">/month</span>
                        </div>
                        <div className="text-blue-600 font-semibold text-sm group-hover:underline">
                            View Details
                        </div>
                    </div>
                </div>

            </div>
        </Link>
    );
}
