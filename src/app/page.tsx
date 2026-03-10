import HeroSection from "@/components/home/HeroSection";
import RoomCard from "@/components/rooms/RoomCard";

export default function Home() {

    // Dummy data just for the UI preview (Will be replaced by Supabase data later)
    const trendingRooms = [
        {
            id: "1",
            title: "Premium Boys PG near BSSS College",
            type: "PG / Hostel",
            location: "Awadhpuri, Bhopal (Near Sehore)",
            price: 6500,
            rating: 4.8,
            beds: 2,
            baths: 1,
            imageUrl: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=2070&auto=format&fit=crop"
        },
        {
            id: "2",
            title: "Independent 1BHK for Professionals",
            type: "Private Flat",
            location: "Englishpura, Sehore",
            price: 8000,
            rating: 4.5,
            beds: 1,
            baths: 1,
            imageUrl: "https://images.unsplash.com/photo-1502672260266-1c1de2d9d000?q=80&w=2080&auto=format&fit=crop"
        },
        {
            id: "3",
            title: "Cozy Study Room near City Library",
            type: "Shared Room",
            location: "Chhaoni, Sehore",
            price: 4500,
            rating: 4.9,
            beds: 3,
            baths: 2,
            imageUrl: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?q=80&w=2069&auto=format&fit=crop"
        }
    ];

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
                        <button className="hidden md:block text-blue-600 font-semibold hover:text-blue-700 transition-colors">
                            View all blocks &rarr;
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {trendingRooms.map((room) => (
                            <RoomCard key={room.id} {...room} />
                        ))}
                    </div>

                    <button className="w-full mt-10 md:hidden bg-white border border-gray-200 text-gray-900 font-semibold py-4 rounded-2xl hover:bg-gray-50 transition-colors">
                        View all accommodations
                    </button>
                </div>
            </section>
        </div>
    );
}
