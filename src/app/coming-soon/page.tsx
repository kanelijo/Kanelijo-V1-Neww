import Link from 'next/link'
import { HardHat } from 'lucide-react'

export default function ComingSoonPage() {
    return (
        <div className="bg-gray-50 min-h-screen pt-32 pb-24 flex flex-col items-center justify-center p-4">
            <div className="bg-white p-10 md:p-16 rounded-3xl shadow-sm border border-gray-100 text-center max-w-2xl w-full">
                <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <HardHat className="w-10 h-10" />
                </div>
                <h1 className="text-3xl md:text-5xl font-black text-gray-900 mb-4 tracking-tight">
                    Coming Soon!
                </h1>
                <p className="text-lg text-gray-600 mb-10 leading-relaxed">
                    We are working hard in the background to bring you this feature. Check back in a few days to see what we've built!
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Link href="/rooms" className="px-8 py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors w-full sm:w-auto">
                        Explore Rooms
                    </Link>
                    <Link href="/" className="px-8 py-4 bg-gray-100 text-gray-900 font-bold rounded-xl hover:bg-gray-200 transition-colors w-full sm:w-auto">
                        Back to Home
                    </Link>
                </div>
            </div>
        </div>
    )
}
