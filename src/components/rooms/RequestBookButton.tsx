'use client'

import { useRouter } from 'next/navigation'
import { Lock } from 'lucide-react'

interface RequestBookButtonProps {
    roomId: string;
    ownerId: string;
    isLoggedIn: boolean;
    monthlyRent: number;
}

export default function RequestBookButton({
    roomId,
    isLoggedIn,
}: RequestBookButtonProps) {
    const router = useRouter()
    
    // For now, it redirects to the placeholder payment screen!
    const handleBookClick = () => {
        if (!isLoggedIn) {
            router.push(`/login?redirect=/payment/${roomId}`)
        } else {
            router.push(`/payment/${roomId}`)
        }
    }

    return (
        <button 
            onClick={handleBookClick}
            className="w-full py-4 bg-gradient-to-r from-gray-900 to-gray-800 text-white font-bold rounded-xl hover:shadow-xl transition-all shadow-lg flex flex-col items-center justify-center gap-1 mb-3 border border-gray-700 hover:scale-[1.02]"
        >
            <div className="flex items-center gap-2 text-lg">
                <Lock className="w-5 h-5 text-orange-400" />
                Unlock Owner's Contact
            </div>
            <span className="text-xs text-[#F0994E] font-medium tracking-wide">Pay exactly ₹9 to reveal phone number</span>
        </button>
    )
}
