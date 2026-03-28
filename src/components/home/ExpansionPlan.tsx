import { MapPin } from "lucide-react";

export default function ExpansionPlan() {
    return (
        <section className="py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white border border-gray-200 rounded-3xl p-8 md:p-12 text-center shadow-lg shadow-gray-200/50 flex flex-col items-center">
                    <div className="w-20 h-20 bg-gradient-to-tr from-[#E83A30] to-[#F0994E] rounded-full flex items-center justify-center mb-6 shadow-xl shadow-[#E83A30]/30 animate-bounce">
                        <MapPin className="w-10 h-10 text-white" />
                    </div>
                    
                    <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight">
                        Currently Active in Sehore
                    </h2>
                    
                    <p className="text-lg md:text-xl text-gray-600 font-medium max-w-2xl leading-relaxed">
                        Our entire team is sharply focused on making Sehore the safest and easiest city for students to live in. We love our community here, but we're working hard to spread our services to new regions very soon!
                    </p>
                    
                    <div className="mt-8 bg-gray-50 border border-gray-100 px-6 py-3 rounded-full text-gray-500 font-bold text-sm tracking-widest uppercase">
                        Expanding Central India 2026
                    </div>
                </div>
            </div>
        </section>
    );
}
