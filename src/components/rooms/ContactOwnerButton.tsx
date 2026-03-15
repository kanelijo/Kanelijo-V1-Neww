'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Phone, MessageCircle, Info, X, Shield, Lock, Mail } from 'lucide-react'
import { logInquiry } from './actions'

interface ContactOwnerButtonProps {
    roomId: string;
    ownerId: string;
    isLoggedIn: boolean;
    ownerName: string;
    ownerPhone: string;
    ownerImage?: string;
}

export default function ContactOwnerButton({
    roomId,
    ownerId,
    isLoggedIn,
    ownerName,
    ownerPhone,
    ownerImage
}: ContactOwnerButtonProps) {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [isModalOpen, setIsModalOpen] = useState(false)

    // Check if we returned from login specifically to open contact modal
    useEffect(() => {
        if (isLoggedIn && searchParams.get('action') === 'contact') {
            setIsModalOpen(true)
            logInquiry(roomId, ownerId).catch(console.error)
            // Optional: clean up URL after opening
            window.history.replaceState(null, '', `/rooms/${roomId}`)
        }
    }, [isLoggedIn, searchParams, roomId, ownerId])

    const handleContactClick = () => {
        if (!isLoggedIn) {
            // Redirect to login with return path and action flag
            router.push(`/login?redirect=/rooms/${roomId}?action=contact`)
        } else {
            setIsModalOpen(true)
            logInquiry(roomId, ownerId).catch(console.error)
        }
    }

    return (
        <>
            <div className="flex flex-col gap-2 w-full mt-6">
                <button 
                    onClick={handleContactClick}
                    className="w-full py-4 bg-gradient-to-r from-[#E83A30] to-[#F0994E] text-white font-bold rounded-xl hover:opacity-90 transition-all shadow-lg flex items-center justify-center gap-2"
                >
                    {isLoggedIn ? (
                        <>
                            <Phone className="w-5 h-5" /> 
                            Contact Owner
                        </>
                    ) : (
                        <>
                            <Lock className="w-5 h-5" /> 
                            Log in to Call
                        </>
                    )}
                </button>
                {!isLoggedIn && (
                    <p className="text-xs text-center text-gray-500 font-medium">
                        You must be logged in to contact the owner.
                    </p>
                )}
            </div>

            {/* Owner Contact Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        {/* Header */}
                        <div className="bg-gradient-to-r from-[#E83A30] to-[#F0994E] p-4 flex items-start justify-between">
                            <h3 className="text-white font-bold text-lg">Owner Verified</h3>
                            <button 
                                onClick={() => setIsModalOpen(false)}
                                className="w-8 h-8 bg-black/20 hover:bg-black/30 rounded-full flex items-center justify-center text-white transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        
                        {/* Body */}
                        <div className="p-6 flex flex-col items-center text-center">
                            <div className="w-20 h-20 bg-orange-100 border-2 border-white shadow-md rounded-full flex items-center justify-center mb-3 overflow-hidden bg-cover bg-center" style={{backgroundImage: `url(${ownerImage || ''})`}}>
                                {!ownerImage && (
                                    <span className="text-3xl font-black text-[#E83A30]">
                                        {ownerName.charAt(0).toUpperCase()}
                                    </span>
                                )}
                            </div>
                            <h4 className="text-xl font-bold text-gray-900">{ownerName}</h4>
                            <div className="flex items-center text-sm font-medium text-green-600 mt-1 mb-6 bg-green-50 px-3 py-1 rounded-full">
                                <Shield className="w-4 h-4 mr-1" /> Verified Identity
                            </div>
                            
                            <div className="w-full space-y-3">
                                <a 
                                    href={`tel:${ownerPhone}`}
                                    className="w-full py-3.5 bg-gray-100 text-gray-900 font-bold rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                                >
                                    <Phone className="w-5 h-5" /> Call {ownerPhone}
                                </a>
                                <a 
                                    href={`https://wa.me/91${ownerPhone}?text=Hi%2C%20I%20am%20interested%20in%20your%20room%20listed%20on%20Kanelijo.`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="w-full py-3.5 bg-green-50 text-green-700 font-bold rounded-xl border border-green-200 hover:bg-green-100 transition-colors flex items-center justify-center gap-2"
                                >
                                    <MessageCircle className="w-5 h-5" /> WhatsApp
                                </a>
                                <button
                                    onClick={() => router.push(`/messages/${ownerId}?room=${roomId}`)}
                                    className="w-full py-3.5 bg-gray-900 text-white font-bold rounded-xl hover:bg-black transition-colors flex items-center justify-center gap-2"
                                >
                                    <Mail className="w-5 h-5" /> Message in App
                                </button>
                            </div>
                        </div>
                        
                        {/* Footer Warning */}
                        <div className="bg-gray-50 p-4 border-t border-gray-100 flex items-start gap-2 text-xs text-gray-500">
                            <Info className="w-4 h-4 flex-shrink-0 text-gray-400" />
                            <p>Never pay any amount upfront before physically visiting the property and verifying the owner. Kanelijo does not charge brokerage.</p>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
