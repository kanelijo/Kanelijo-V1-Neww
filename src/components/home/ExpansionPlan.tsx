import Image from "next/image";

const locations = [
    { name: "Sehore", status: "Active Now", img: "https://images.unsplash.com/photo-1596422846543-75c6fc197f0a?q=80&w=2000&auto=format&fit=crop" },
    { name: "Bhopal", status: "Coming Soon", img: "https://images.unsplash.com/photo-1587474260584-136574528ed5?q=80&w=2070&auto=format&fit=crop" },
    { name: "Indore", status: "Coming Soon", img: "https://images.unsplash.com/photo-1601296200639-89349ce76a48?q=80&w=2070&auto=format&fit=crop" },
    { name: "Ichhawar", status: "Coming Soon", img: "https://images.unsplash.com/photo-1506462945848-ac8ea6f609cc?q=80&w=2072&auto=format&fit=crop" },
    { name: "Ashta", status: "Coming Soon", img: "https://images.unsplash.com/photo-1449844908441-8829872d2607?q=80&w=2070&auto=format&fit=crop" },
    { name: "Kotri", status: "Coming Soon", img: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=2070&auto=format&fit=crop" }
];

export default function ExpansionPlan() {
    return (
        <section className="py-24 bg-gray-50 border-t border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
                <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
                    <div className="max-w-2xl">
                        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight">
                            Our Expansion Plan
                        </h2>
                        <p className="text-lg text-gray-600 leading-relaxed">
                            We are currently operating at full force in Sehore, but our vision doesn't stop here. Kanelijo is rapidly expanding to bring zero-brokerage, verified rooms to cities all across Central India.
                        </p>
                    </div>
                    <div className="bg-blue-100 text-blue-800 px-6 py-3 rounded-2xl font-bold flex-shrink-0">
                        Target 2026
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-8">
                    {locations.map((loc, idx) => (
                        <div key={idx} className="relative group rounded-3xl overflow-hidden aspect-square md:aspect-[4/3] shadow-md border border-gray-100">
                            <Image 
                                src={loc.img} 
                                alt={loc.name}
                                fill
                                className="object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out"
                            />
                            {/* Overlay */}
                            <div className={`absolute inset-0 bg-gradient-to-t ${loc.status === 'Active Now' ? 'from-blue-900/90 via-blue-900/40' : 'from-gray-900/90 via-gray-900/40'} to-transparent transition-opacity`} />
                            
                            {/* Content */}
                            <div className="absolute inset-x-0 bottom-0 p-4 md:p-6 flex justify-between items-end">
                                <div>
                                    <h3 className="text-white font-bold text-lg md:text-2xl mb-1">{loc.name}</h3>
                                    <span className={`text-xs md:text-sm font-bold px-3 py-1 rounded-full inline-block backdrop-blur-md ${loc.status === 'Active Now' ? 'bg-green-500/20 text-green-300 border border-green-500/30' : 'bg-white/20 text-white border border-white/30'}`}>
                                        {loc.status}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
