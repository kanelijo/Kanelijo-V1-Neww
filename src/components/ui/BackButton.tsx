'use client'

import { useRouter } from 'next/navigation'
// Icons replaced with Font Awesome

export default function BackButton({ 
    className = "absolute top-4 left-4 md:top-6 md:left-6 z-50",
    label = "Back"
}: { 
    className?: string,
    label?: string
}) {
    const router = useRouter()

    return (
        <button
            onClick={() => router.back()}
            className={`flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-md border border-gray-200 shadow-sm rounded-full text-gray-700 font-medium hover:text-[#E83A30] hover:border-[#E83A30]/30 hover:bg-white transition-all transform hover:-translate-x-1 ${className}`}
        >
            <i className="fa-solid fa-arrow-left text-sm" />
            <span className="hidden sm:inline">{label}</span>
        </button>
    )
}
