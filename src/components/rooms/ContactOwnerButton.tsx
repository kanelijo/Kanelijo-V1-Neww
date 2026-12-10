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
            <div className="flex flex-col gap-2 w-full mt-4">
                <button 
                    type="button"
                    onClick={handleContactClick}
                    className="w-full py-3 px-6 rounded-full bg-[#B24B2B] hover:bg-[#9C3F23] text-white font-medium tracking-[-0.01em] transition-colors flex items-center justify-center gap-2 text-sm"
                >
                    {isLoggedIn ? (
                        <>
                            <Phone className="w-4 h-4" /> 
                            Contact owner
                        </>
                    ) : (
                        <>
                            <Lock className="w-4 h-4" /> 
                            Log in to call
                        </>
                    )}
                </button>
                {!isLoggedIn && (
                    <p className="text-xs text-center text-[var(--text-secondary)]">
                        Sign in to view the owner&apos;s phone number.
                    </p>
                )}
            </div>

            {/* Owner Contact Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 bg-[#141413]/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setIsModalOpen(false)}>
                    <div
                        className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl shadow-[var(--shadow-glass)] w-full max-w-sm flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="bg-[#FAF0E9] dark:bg-[#231B16] border-b border-[var(--border-subtle)] px-5 py-4 flex items-center justify-between">
                            <h3 className="text-[var(--text-primary)] font-semibold tracking-[-0.01em] text-base">Owner details</h3>
                            <button 
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                aria-label="Close modal"
                                className="w-8 h-8 bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        
                        {/* Body */}
                        <div className="p-6 flex flex-col items-center text-center">
                            <div className="w-16 h-16 bg-[#FAF0E9] dark:bg-[#231B16] border border-[#D99B84]/45 dark:border-[#B24B2B]/35 rounded-full flex items-center justify-center mb-3 overflow-hidden bg-cover bg-center" style={{backgroundImage: ownerImage ? `url(${ownerImage})` : undefined}}>
                                {!ownerImage && (
                                    <span className="text-2xl font-semibold text-[#B24B2B] dark:text-[#E07A5B]">
                                        {ownerName.charAt(0).toUpperCase()}
                                    </span>
                                )}
                            </div>
                            <h4 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">{ownerName}</h4>
                            <div className="flex items-center text-xs font-semibold text-[#4B6B46] dark:text-[#81A97B] mt-1.5 mb-5 bg-[#EEF3ED] dark:bg-[#192018] border border-[#B5C8B2]/60 dark:border-[#4B6B46]/40 px-3 py-1 rounded-full">
                                <Shield className="w-3.5 h-3.5 mr-1.5" /> Verified Identity
                            </div>
                            
                            <div className="w-full space-y-2.5">
                                <a 
                                    href={`tel:${ownerPhone}`}
                                    className="w-full py-3 bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] font-semibold rounded-full transition-colors flex items-center justify-center gap-2 tabular-nums text-sm"
                                >
                                    <Phone className="w-4 h-4 text-[#B24B2B] dark:text-[#E07A5B]" /> Call {ownerPhone}
                                </a>
                                <a 
                                    href={`https://wa.me/91${ownerPhone}?text=Hi%2C%20I%20am%20interested%20in%20your%20room%20listed%20on%20Kanelijo.`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="w-full py-3 bg-[#EEF3ED] dark:bg-[#192018] text-[#4B6B46] dark:text-[#81A97B] font-semibold rounded-full border border-[#B5C8B2]/60 dark:border-[#4B6B46]/40 hover:opacity-90 transition-opacity flex items-center justify-center gap-2 text-sm"
                                >
                                    <MessageCircle className="w-4 h-4" /> WhatsApp
                                </a>
                            </div>
                        </div>
                        
                        {/* Footer Warning */}
                        <div className="bg-[var(--bg-canvas)] p-4 border-t border-[var(--border-subtle)] flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
                            <Info className="w-4 h-4 flex-shrink-0 text-[#B24B2B] dark:text-[#E07A5B] mt-0.5" />
                            <p className="leading-relaxed">Visit the property in person before paying any advance.</p>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
