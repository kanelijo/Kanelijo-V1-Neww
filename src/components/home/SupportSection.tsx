import Image from "next/image";
import { Heart, Coffee } from "lucide-react";

export default function SupportSection() {
    return (
        <section className="py-24 bg-white relative overflow-hidden">
            {/* Background Elements */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-72 h-72 bg-rose-50 rounded-full blur-3xl opacity-60"></div>
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-72 h-72 bg-blue-50 rounded-full blur-3xl opacity-60"></div>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="bg-gradient-to-br from-white to-gray-50 rounded-3xl shadow-xl shadow-gray-200 border border-gray-100 p-8 md:p-16 flex flex-col md:flex-row items-center gap-12">
                    
                    <div className="flex-1 text-center md:text-left">
                        <div className="inline-flex items-center gap-2 bg-rose-100 text-rose-600 px-4 py-2 rounded-full font-bold text-sm mb-6">
                            <Heart className="w-4 h-4" />
                            Support Our Mission
                        </div>
                        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight">
                            Help Us Keep Kanelijo Free.
                        </h2>
                        <p className="text-lg text-gray-600 leading-relaxed mb-8">
                            Kanelijo is built by students to help students. We don't charge brokerage or hidden fees. If our platform helped you find the perfect room, please consider donating to keep our servers running and expanding to new cities!
                        </p>
                        <button className="bg-gray-900 hover:bg-gray-800 text-white font-bold py-4 px-8 rounded-2xl transition-all shadow-md shadow-gray-900/20 flex items-center justify-center gap-3 w-full md:w-auto mx-auto md:mx-0">
                            <Coffee className="w-5 h-5" />
                            Donate / Pay as you like
                        </button>
                    </div>

                    <div className="flex-shrink-0 bg-white p-6 rounded-3xl shadow-lg border border-gray-100 flex flex-col items-center">
                        <div className="relative w-48 h-48 mb-4">
                            <Image
                                src="https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=7240324838@paytm&pn=Kanelijo&cu=INR"
                                alt="Donation QR Code"
                                fill
                                className="object-contain"
                            />
                        </div>
                        <p className="text-sm font-bold text-gray-500 text-center">
                            Scan to Donate via UPI
                        </p>
                    </div>

                </div>
            </div>
        </section>
    );
}
