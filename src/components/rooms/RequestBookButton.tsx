'use client'

import { useRouter } from 'next/navigation'
import { CreditCard } from 'lucide-react'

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
            className="w-full py-4 bg-gray-900 text-white font-bold rounded-xl hover:bg-black transition-all shadow-lg flex items-center justify-center gap-2 mb-3"
        >
            <CreditCard className="w-5 h-5" />
            Book & Pay
        </button>
    )
}
