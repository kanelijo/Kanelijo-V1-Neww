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
            router.push(`/login?redirect=/rooms/${roomId}?action=contact`)
        } else {
            setIsModalOpen(true)
            logInquiry(roomId, ownerId).catch(console.error)
            // Send inquiry notification email to room owner
            fetch('/api/email/room-inquiry', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ roomId, ownerId }),
            }).catch(console.error)
        }
    }

    return (
        <>
            <div className="flex flex-col gap-2 w-full mt-5">
                <button 
                    type="button"
                    onClick={handleContactClick}
                    className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] text-white font-medium tracking-[-0.01em] hover:brightness-105 transition-all shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                    {isLoggedIn ? (
                        <>
                            <Phone className="w-4 h-4" /> 
                            Contact Owner
                        </>
                    ) : (
                        <>
                            <Lock className="w-4 h-4" /> 
                            Log in to Call
                        </>
                    )}
                </button>
                {!isLoggedIn && (
                    <p className="text-xs text-center text-[var(--text-secondary)] font-medium">
                        You must be logged in to contact the owner.
                    </p>
                )}
            </div>

            {/* Owner Contact Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 bg-[#0B0B0F]/60 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setIsModalOpen(false)}>
                    <div
                        className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[24px] shadow-[var(--shadow-glass)] w-full max-w-sm flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] p-5 flex items-center justify-between">
                            <h3 className="text-white font-semibold tracking-[-0.01em] text-lg">Owner Verified</h3>
                            <button 
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                aria-label="Close modal"
                                className="w-8 h-8 bg-black/20 hover:bg-black/30 rounded-full flex items-center justify-center text-white transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        
                        {/* Body */}
                        <div className="p-6 flex flex-col items-center text-center">
                            <div className="w-20 h-20 bg-[#FF9F0A]/15 border-2 border-[var(--border-subtle)] shadow-sm rounded-full flex items-center justify-center mb-3 overflow-hidden bg-cover bg-center" style={{backgroundImage: ownerImage ? `url(${ownerImage})` : undefined}}>
                                {!ownerImage && (
                                    <span className="text-3xl font-semibold text-[#FF6B4A]">
                                        {ownerName.charAt(0).toUpperCase()}
                                    </span>
                                )}
                            </div>
                            <h4 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">{ownerName}</h4>
                            <div className="flex items-center text-xs font-semibold text-[#30D158] mt-1.5 mb-6 bg-[#30D158]/15 border border-[#30D158]/25 px-3 py-1 rounded-full">
                                <Shield className="w-3.5 h-3.5 mr-1.5" /> Verified Identity
                            </div>
                            
                            <div className="w-full space-y-2.5">
                                <a 
                                    href={`tel:${ownerPhone}`}
                                    className="w-full py-3.5 bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[#FF9F0A]/40 font-semibold rounded-full transition-colors flex items-center justify-center gap-2 tabular-nums text-sm"
                                >
                                    <Phone className="w-4 h-4 text-[#FF9F0A]" /> Call {ownerPhone}
                                </a>
                                <a 
                                    href={`https://wa.me/91${ownerPhone}?text=Hi%2C%20I%20am%20interested%20in%20your%20room%20listed%20on%20Kanelijo.`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="w-full py-3.5 bg-[#30D158]/15 text-[#30D158] font-semibold rounded-full border border-[#30D158]/30 hover:bg-[#30D158]/20 transition-colors flex items-center justify-center gap-2 text-sm"
                                >
                                    <MessageCircle className="w-4 h-4" /> WhatsApp
                                </a>
                            </div>
                        </div>
                        
                        {/* Footer Warning */}
                        <div className="bg-[var(--bg-canvas)] p-4 border-t border-[var(--border-subtle)] flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
                            <Info className="w-4 h-4 flex-shrink-0 text-[#FF9F0A] mt-0.5" />
                            <p className="leading-relaxed">Never pay any amount upfront before physically visiting the property and verifying the owner.</p>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
