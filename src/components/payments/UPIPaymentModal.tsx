'use client'

import { useState } from 'react'
import { X, Copy, CheckCircle2, IndianRupee, Smartphone } from 'lucide-react'

type PaymentFor = 'host_pack' | 'premium_library' | 'premium_shop'

interface UPIPaymentModalProps {
    isOpen: boolean
    onClose: () => void
    amount: number
    paymentFor: PaymentFor
    referenceId?: string
    title: string
    description: string
}

const UPI_ID = '9179960232@paytm'
const UPI_PHONE = '9179960232'

export default function UPIPaymentModal({
    isOpen,
    onClose,
    amount,
    paymentFor,
    referenceId,
    title,
    description,
}: UPIPaymentModalProps) {
    const [copied, setCopied] = useState(false)

    if (!isOpen) return null

    const handleCopyUPI = async () => {
        await navigator.clipboard.writeText(UPI_ID)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const handleClose = () => {
        setCopied(false)
        onClose()
    }

    // Generate PhonePe / UPI deep link for mobile
    const upiLink = `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent('Kanelijo')}&am=${amount}&cu=INR&tn=${encodeURIComponent(`KNLJ_${paymentFor}`)}`

    return (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden border border-gray-200 animate-in fade-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="bg-[#E83A30] p-5 flex items-start justify-between">
                    <div>
                        <h3 className="text-white font-bold text-lg">{title}</h3>
                        <p className="text-white/70 text-sm mt-1">{description}</p>
                    </div>
                    <button
                        onClick={handleClose}
                        className="w-8 h-8 bg-black/20 hover:bg-black/30 rounded-full flex items-center justify-center text-white transition-colors flex-shrink-0"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6">
                    {/* Amount */}
                    <div className="text-center mb-6">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Amount to Pay</p>
                        <p className="text-5xl font-black text-gray-900 flex items-center justify-center">
                            <IndianRupee className="w-10 h-10" />{amount}
                        </p>
                    </div>

                    {/* UPI ID display */}
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex items-center justify-between mb-4">
                        <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase">UPI ID</p>
                            <p className="text-sm font-bold text-gray-900 font-mono">{UPI_ID}</p>
                        </div>
                        <button
                            onClick={handleCopyUPI}
                            className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors flex items-center gap-1"
                        >
                            {copied ? <><CheckCircle2 className="w-3 h-3 text-green-600" /> Copied!</> : <><Copy className="w-3 h-3" /> Copy</>}
                        </button>
                    </div>

                    {/* UPI Number */}
                    <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 mb-5">
                        <p className="text-xs font-bold text-blue-700 mb-1">📱 Pay via PhonePe / GPay / Paytm</p>
                        <p className="text-sm text-blue-600 font-bold">
                            Send ₹{amount} to UPI number: <span className="font-mono">{UPI_PHONE}</span>
                        </p>
                    </div>

                    {/* Pay via UPI App button (mobile) */}
                    <a
                        href={upiLink}
                        className="w-full py-3.5 bg-[#E83A30] hover:bg-[#d03326] text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 active:scale-[0.97] mb-3 block text-center"
                    >
                        <Smartphone className="w-5 h-5" />
                        Open UPI App & Pay ₹{amount}
                    </a>

                    <div className="bg-orange-50 border border-orange-100 rounded-lg p-3 mt-4">
                        <p className="text-xs text-orange-700 font-bold mb-1">After Payment:</p>
                        <p className="text-xs text-orange-600">
                            Once you have paid, please send a screenshot of the payment to our WhatsApp at <span className="font-bold">{UPI_PHONE}</span> for instant activation.
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="bg-gray-50 px-6 py-3 border-t border-gray-100">
                    <p className="text-xs text-center text-gray-400">
                        Direct UPI Payment • 100% Secure
                    </p>
                </div>
            </div>
        </div>
    )
}
