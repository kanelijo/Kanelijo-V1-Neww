import HeroSection from "@/components/home/HeroSection";
import RoomCard from "@/components/rooms/RoomCard";
import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { Frown } from "lucide-react";

export default async function Home() {
    const supabase = createClient()
    
    // Fetch live data from Supabase for trending rooms (limit to 3)
    const { data: trendingRooms, error } = await supabase
        .from('rooms')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(3)

    return (
        <div className="flex flex-col min-h-screen">
            <HeroSection />

            {/* Featured Section */}
            <section className="py-24 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-end mb-12">
                        <div>
                            <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-4 tracking-tight">
                                Trending in Sehore
                            </h2>
                            <p className="text-lg text-gray-500 max-w-2xl">
                                Discover the most popular student accommodations and spaces booked this week.
                            </p>
                        </div>
                        <Link href="/rooms" className="hidden md:block text-blue-600 font-semibold hover:text-blue-700 transition-colors">
                            View all properties &rarr;
                        </Link>
                    </div>

                    {!trendingRooms || trendingRooms.length === 0 ? (
                        <div className="bg-white rounded-3xl p-8 text-center border border-gray-100 flex flex-col items-center justify-center">
                            <Frown className="w-12 h-12 text-gray-300 mb-4" />
                            <h3 className="text-lg font-bold text-gray-900 mb-2">No properties listed yet</h3>
                            <p className="text-gray-500">Be the first to list a property on Kanelijo!</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {trendingRooms.map((room) => (
                                <RoomCard 
                                    key={room.id} 
                                    id={room.id}
                                    title={room.title}
                                    type={room.room_type}
                                    location={room.landmark ? `${room.landmark}, ${room.address}` : room.address}
                                    price={room.rent_monthly}
                                    rating={5.0}
                                    beds={room.room_type === 'Single Room' ? 1 : 2}
                                    baths={1}
                                    imageUrl={room.images && room.images.length > 0 ? room.images[0] : "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=2070&auto=format&fit=crop"}
                                />
                            ))}
                        </div>
                    )}

                    <Link href="/rooms" className="block text-center w-full mt-10 md:hidden bg-white border border-gray-200 text-gray-900 font-semibold py-4 rounded-2xl hover:bg-gray-50 transition-colors">
                        View all accommodations
                    </Link>
                </div>
            </section>
        </div>
    );
}
