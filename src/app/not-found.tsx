import Link from 'next/link'
import { Home, ArrowLeft, Search } from 'lucide-react'

export default function NotFound() {
    return (
        <div className="min-h-[70vh] bg-[#FAF9F6] flex items-center justify-center px-4 py-16 text-[#1A1A1A]">
            <div className="max-w-md w-full text-center space-y-6 bg-white p-8 sm:p-12 rounded-[36px] border border-stone-200/80 shadow-xs">
                
                <div className="w-16 h-16 rounded-3xl bg-[#FDECE7] text-[#D95338] flex items-center justify-center mx-auto text-2xl font-serif">
                    404
                </div>

                <div className="space-y-2">
                    <h1 className="text-2xl sm:text-3xl font-serif text-[#111111] font-normal">
                        Page Not Found
                    </h1>
                    <p className="text-stone-500 text-xs sm:text-sm leading-relaxed">
                        The article, room, or page you were looking for doesn&apos;t exist or may have been moved.
                    </p>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Link
                        href="/"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#111111] hover:bg-stone-800 text-white text-xs font-bold transition-all shadow-xs"
                    >
                        <Home className="w-4 h-4" />
                        <span>Go Home</span>
                    </Link>
                    <Link
                        href="/blog"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-all"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>All Articles</span>
                    </Link>
                </div>

            </div>
        </div>
    )
}
