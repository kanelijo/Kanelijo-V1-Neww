import { ShieldCheck, IndianRupee, SearchCheck, HeartHandshake } from "lucide-react";
import Image from "next/image";

export default function FeaturesHighlight() {
    const features = [
        {
            icon: <IndianRupee className="w-5 h-5 text-white" />,
            iconBg: "bg-blue-600",
            title: "Free Listings for Owners",
            desc: "Are you a property owner? List up to 2 rooms completely free — no hidden charges, no brokerage. Start connecting directly with students today.",
        },
        {
            icon: <ShieldCheck className="w-5 h-5 text-white" />,
            iconBg: "bg-[#E83A30]",
            title: "100% Verified Homes",
            desc: "We personally verify every owner and property in person. Sleep peacefully knowing you're stepping into a safe, trusted space.",
        },
        {
            icon: <SearchCheck className="w-5 h-5 text-white" />,
            iconBg: "bg-purple-600",
            title: "No Endless Scrolling",
            desc: "Tell us exactly what you want — budget, AC, Wi-Fi. We cut the noise and show you the perfect matches instantly.",
        },
        {
            icon: <HeartHandshake className="w-5 h-5 text-white" />,
            iconBg: "bg-emerald-600",
            title: "Built by Students",
            desc: "We've been in your shoes. We built Kanelijo to solve the exact headaches we faced when hunting for a decent room.",
        },
    ];

    return (
        <section className="py-16 border-t border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Section Header + Community Banner */}
                <div className="mb-10 rounded-xl overflow-hidden border border-gray-200 relative">
                    <div className="relative w-full h-52 md:h-64">
                        <Image
                            src="/community-students.webp"
                            alt="Kanelijo Student Community"
                            fill
                            className="object-cover object-center"
                            sizes="(max-width: 768px) 100vw, 1280px"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-gray-900/80 via-gray-900/50 to-transparent" />
                    </div>
                    <div className="absolute inset-0 flex flex-col justify-center px-8 md:px-14 max-w-2xl">
                        <h2 className="text-3xl md:text-4xl font-black text-white mb-2 tracking-tight">
                            Why Choose Kanelijo?
                        </h2>
                        <p className="text-base text-white/80 leading-relaxed font-medium">
                            Transparent, safe, and free of hidden charges. We bring premium living to your fingertips.
                        </p>
                    </div>
                </div>

                {/* Feature Cards — pdfFiller flat style */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {features.map((f, i) => (
                        <div
                            key={i}
                            className="bg-white border border-gray-200 rounded-xl p-6 hover:border-gray-300 hover:shadow-md transition-all duration-200 group"
                        >
                            <div className={`w-9 h-9 ${f.iconBg} rounded-lg flex items-center justify-center mb-4`}>
                                {f.icon}
                            </div>
                            <h3 className="text-base font-bold text-gray-900 mb-2">{f.title}</h3>
                            <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
                        </div>
                    ))}
                </div>

            </div>
        </section>
    );
}
