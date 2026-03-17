import Link from "next/link";
import Image from "next/image";
import { IndianRupee, MapPin, Star } from "lucide-react";
import { createClient } from "@/utils/supabase/server";

export default async function FeaturedSlideshow() {
    const supabase = createClient();
    
    // Fetch real rooms — prioritize those with images and ordered by newest
    const { data: dbRooms } = await supabase
        .from('rooms_with_ratings')
        .select('id, title, address, landmark, rent_monthly, images, room_type, average_rating, total_ratings')
        .eq('status', 'Available')
        .not('images', 'is', null)
        .order('average_rating', { ascending: false })
        .order('total_ratings', { ascending: false })
        .limit(8);

    const displayRooms = (dbRooms || [])
        .map(r => ({
            id: r.id,
            title: r.title,
            location: r.landmark || r.address?.split(',')[0] || 'India',
            price: r.rent_monthly,
            type: r.room_type,
            img: r.images[0],
            rating: typeof r.average_rating === 'number' ? Number((r.average_rating || 0).toFixed(1)) : 0,
            reviews: r.total_ratings || 0
        }))

    if (displayRooms.length === 0) return null // Hide section if no real rooms yet

    return (
        <section className="py-12 overflow-hidden relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
                <div className="text-center max-w-2xl mx-auto">
                    <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-3 tracking-tight">
                        Featured Rooms
                    </h2>
                    <p className="text-lg text-gray-500">
                        Real rooms from verified owners, listed on Kanelijo.
                    </p>
                </div>
            </div>

            {/* Infinite Marquee */}
            <div className="flex space-x-5 overflow-hidden relative w-full group">
                <div className="flex space-x-5 animate-marquee group-hover:[animation-play-state:paused] whitespace-nowrap">
                    {[...displayRooms, ...displayRooms].map((room, idx) => (
                        <Link 
                            href={`/rooms/${room.id}`} 
                            key={`${room.id}-${idx}`}
                            className="relative block w-64 h-72 rounded-lg overflow-hidden flex-shrink-0 group/card shadow-md hover:shadow-xl transition-all duration-300"
                        >
                            <Image 
                                src={room.img} 
                                alt={room.title}
                                fill
                                className="object-cover group-hover/card:scale-105 transition-transform duration-700"
                                sizes="256px"
                                priority={idx === 0}
                                loading={idx === 0 ? undefined : "lazy"}
                            />
                            {/* Gradient */}
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pt-16 flex flex-col justify-end">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-[10px] font-bold text-orange-300 uppercase tracking-wider">{room.type}</span>
                                    {room.rating > 0 && (
                                        <div className="flex items-center bg-black/40 px-1.5 py-0.5 rounded text-[10px] font-bold text-yellow-400">
                                            <Star className="w-3 h-3 fill-current mr-0.5" />
                                            {room.rating} <span className="text-gray-300 ml-0.5 font-medium">({room.reviews})</span>
                                        </div>
                                    )}
                                </div>
                                <h3 className="text-white font-bold text-sm mb-1 leading-tight" style={{whiteSpace: 'normal'}}>{room.title}</h3>
                                <div className="flex items-center text-gray-300 mb-2 text-xs">
                                    <MapPin className="w-3 h-3 mr-1" />
                                    {room.location}
                                </div>
                                <div className="text-white font-black text-base flex items-center">
                                    <IndianRupee className="w-4 h-4" />
                                    {room.price.toLocaleString('en-IN')} <span className="text-xs font-medium text-gray-400 ml-1">/mo</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            <div className="mt-10 text-center">
                <Link href="/rooms" className="inline-block bg-gradient-to-r from-[#E83A30] to-[#F0994E] hover:opacity-90 text-white font-bold py-4 px-10 rounded-2xl transition-all shadow-lg shadow-[#E83A30]/20 active:scale-95">
                    Explore All Rooms
                </Link>
            </div>
        </section>
    );
}

