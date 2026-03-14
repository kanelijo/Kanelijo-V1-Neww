import Link from "next/link";
import Image from "next/image";
import { IndianRupee, MapPin } from "lucide-react";
import { createClient } from "@/utils/supabase/server";

const premiumRooms = [
    { id: '1', title: "Luxury Suite in Awadhpuri", location: "Bhopal", price: 12000, img: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=2070&auto=format&fit=crop" },
    { id: '2', title: "Modern Studio Flat", location: "Indore", price: 15000, img: "https://images.unsplash.com/photo-1502672260266-1c1de2d9d000?q=80&w=2080&auto=format&fit=crop" },
    { id: '3', title: "Cozy Furnished PG", location: "Sehore", price: 6500, img: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?q=80&w=2069&auto=format&fit=crop" }
];

export default async function FeaturedSlideshow() {
    const supabase = createClient();
    
    // Fetch latest active rooms from DB
    const { data: dbRooms } = await supabase
        .from('rooms')
        .select('id, title, address, rent_monthly, images')
        .eq('status', 'Available')
        .order('created_at', { ascending: false })
        .limit(6);
        
    // Format DB rooms to match the expected format
    const mappedRooms = dbRooms?.map(r => ({
        id: r.id,
        title: r.title,
        location: r.address?.split(',')[0] || 'Unknown',
        price: r.rent_monthly,
        img: r.images && r.images.length > 0 ? r.images[0] : "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=2070&auto=format&fit=crop"
    })) || [];
    
    // Fallback to dummy data if not enough real rooms exist
    const displayRooms = mappedRooms.length > 2 ? mappedRooms : premiumRooms;

    return (
        <section className="py-12 overflow-hidden relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
                <div className="text-center max-w-2xl mx-auto">
                    <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-4 tracking-tight">
                        Featured Premium Rooms
                    </h2>
                    <p className="text-lg text-gray-500">
                        Discover top-rated accommodations handpicked for you.
                    </p>
                </div>
            </div>

            {/* Slideshow Container with Marquee Animation */}
            {/* The animation classes will be added to global css */}
            <div className="flex space-x-6 overflow-hidden relative w-full group">
                <div className="flex space-x-6 animate-marquee group-hover:[animation-play-state:paused] whitespace-nowrap">
                    {[...displayRooms, ...displayRooms].map((room, idx) => (
                        <Link 
                            href={`/rooms/${room.id}`} 
                            key={`${room.id}-${idx}`}
                            className="relative block w-64 h-72 rounded-2xl overflow-hidden flex-shrink-0 group/card shadow-lg hover:shadow-2xl transition-all duration-300"
                        >
                            <Image 
                                src={room.img} 
                                alt={room.title}
                                fill
                                className="object-cover group-hover/card:scale-110 transition-transform duration-700"
                            />
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-6 pt-20 flex flex-col justify-end">
                                <h3 className="text-white font-bold text-xl mb-1 truncate">{room.title}</h3>
                                <div className="flex items-center text-gray-300 mb-3 text-sm">
                                    <MapPin className="w-4 h-4 mr-1" />
                                    {room.location}
                                </div>
                                <div className="text-white font-black text-lg flex items-center">
                                    <IndianRupee className="w-5 h-5" />
                                    {room.price} <span className="text-sm font-medium text-gray-400 ml-1">/ month</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
            <div className="mt-12 text-center">
                <Link href="/rooms" className="inline-block bg-gradient-to-r from-[#E83A30] to-[#F0994E] hover:opacity-90 text-white font-bold py-4 px-10 rounded-2xl transition-all shadow-lg shadow-[#E83A30]/20 active:scale-95">
                    Explore All Rooms
                </Link>
            </div>
        </section>
    );
}
