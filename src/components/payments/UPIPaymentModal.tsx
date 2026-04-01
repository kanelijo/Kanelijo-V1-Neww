'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { X, Smartphone, Copy, CheckCircle2, Loader2, AlertCircle, IndianRupee, ArrowRight, ClipboardPaste } from 'lucide-react'
import { generateUPILink, getUPIId, validateUTR } from '@/lib/upi'
import { verifyUPIPayment } from '@/app/actions/upi-payment'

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

type Step = 'pay' | 'verify' | 'success'

export default function UPIPaymentModal({
    isOpen,
    onClose,
    amount,
    paymentFor,
    referenceId,
    title,
    description,
}: UPIPaymentModalProps) {
    const router = useRouter()
    const [step, setStep] = useState<Step>('pay')
    const [utr, setUtr] = useState('')
    const [error, setError] = useState('')
    const [isVerifying, setIsVerifying] = useState(false)
    const [copied, setCopied] = useState(false)
    const utrInputRef = useRef<HTMLInputElement>(null)

    if (!isOpen) return null

    const upiId = getUPIId()
    const txnNote = `KNLJ_${paymentFor}_${Date.now()}`
    const upiLink = generateUPILink(amount, txnNote)

    const handleCopyUPI = async () => {
        await navigator.clipboard.writeText(upiId)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const handlePasteUTR = async () => {
        try {
            const text = await navigator.clipboard.readText()
            setUtr(text.trim())
            utrInputRef.current?.focus()
        } catch {
            // Clipboard API not available
        }
    }

    const handlePayNow = () => {
        // Open UPI intent on mobile
        window.location.href = upiLink
        // After a short delay, show verify step (user will come back to browser)
        setTimeout(() => setStep('verify'), 1500)
    }

    const handleVerify = async () => {
        setError('')

        if (!validateUTR(utr)) {
            setError('Please enter a valid 12-digit UTR number from your UPI app receipt.')
            return
        }

        setIsVerifying(true)

        const result = await verifyUPIPayment({
            utrNumber: utr.trim(),
            amount,
            paymentFor,
            referenceId,
        })

        if (result.error) {
            setError(result.error)
            setIsVerifying(false)
            return
        }

        setStep('success')
        setIsVerifying(false)

        // Refresh page data after 2 seconds
        setTimeout(() => {
            router.refresh()
            onClose()
        }, 2500)
    }

    const handleClose = () => {
        if (step === 'success') {
            router.refresh()
        }
        setStep('pay')
        setUtr('')
        setError('')
        onClose()
    }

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

                {/* Step 1: Pay */}
                {step === 'pay' && (
                    <div className="p-6">
                        {/* Amount */}
                        <div className="text-center mb-6">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Amount to Pay</p>
                            <p className="text-5xl font-black text-gray-900 flex items-center justify-center">
                                <IndianRupee className="w-10 h-10" />{amount}
                            </p>
                        </div>

                        {/* UPI ID display */}
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 flex items-center justify-between mb-4">
                            <div>
                                <p className="text-xs font-semibold text-gray-400 uppercase">UPI ID</p>
                                <p className="text-sm font-bold text-gray-900 font-mono">{upiId}</p>
                            </div>
                            <button
                                onClick={handleCopyUPI}
                                className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors flex items-center gap-1"
                            >
                                {copied ? <><CheckCircle2 className="w-3 h-3 text-green-600" /> Copied!</> : <><Copy className="w-3 h-3" /> Copy</>}
                            </button>
                        </div>

                        {/* Pay button — opens UPI apps on mobile */}
                        <button
                            onClick={handlePayNow}
                            className="w-full py-3.5 bg-[#E83A30] hover:bg-[#d03326] text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 active:scale-[0.97] mb-3"
                        >
                            <Smartphone className="w-5 h-5" />
                            Pay ₹{amount} via UPI App
                        </button>

                        {/* Desktop fallback */}
                        <p className="text-xs text-center text-gray-400">
                            On mobile, this opens your UPI app (GPay, PhonePe, Paytm). On desktop, copy the UPI ID above and pay from your phone.
                        </p>

                        {/* Already paid? */}
                        <button
                            onClick={() => setStep('verify')}
                            className="w-full mt-4 py-2.5 bg-gray-50 border border-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-100 transition-colors text-sm flex items-center justify-center gap-1"
                        >
                            Already paid? Enter UTR <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {/* Step 2: Verify UTR */}
                {step === 'verify' && (
                    <div className="p-6">
                        <div className="text-center mb-5">
                            <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-3">
                                <CheckCircle2 className="w-7 h-7 text-green-500" />
                            </div>
                            <h4 className="font-bold text-gray-900 text-lg">Payment Sent?</h4>
                            <p className="text-sm text-gray-500 mt-1">
                                Enter the UTR (Transaction ID) from your UPI app receipt to activate your purchase.
                            </p>
                        </div>

                        {/* Where to find UTR */}
                        <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 mb-4">
                            <p className="text-xs font-bold text-blue-700 mb-1">📱 Where to find UTR?</p>
                            <p className="text-xs text-blue-600">
                                Open your UPI app → Tap on the transaction → Look for "UTR Number" or "Transaction ID" (12 digits). Copy it and paste below.
                            </p>
                        </div>

                        {/* UTR Input with paste button */}
                        <div className="relative mb-4">
                            <input
                                ref={utrInputRef}
                                type="text"
                                value={utr}
                                onChange={(e) => {
                                    setUtr(e.target.value.replace(/[^A-Za-z0-9]/g, ''))
                                    setError('')
                                }}
                                placeholder="Paste your 12-digit UTR here"
                                maxLength={22}
                                className="w-full px-4 py-3.5 pr-20 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 font-mono font-bold text-center text-lg tracking-widest placeholder:text-gray-300 placeholder:text-sm placeholder:tracking-normal placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-[#E83A30] focus:border-transparent"
                            />
                            <button
                                onClick={handlePasteUTR}
                                className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-white border border-gray-200 rounded-md text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors flex items-center gap-1"
                            >
                                <ClipboardPaste className="w-3 h-3" /> Paste
                            </button>
                        </div>

                        {error && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-start gap-2">
                                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                                <p className="text-sm text-red-600 font-medium">{error}</p>
                            </div>
                        )}

                        <button
                            onClick={handleVerify}
                            disabled={isVerifying || utr.length < 12}
                            className="w-full py-3.5 bg-[#E83A30] hover:bg-[#d03326] text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isVerifying ? (
                                <><Loader2 className="w-4 h-4 animate-spin" /><span>Verifying<span className="loading-dots" /></span></>
                            ) : (
                                'Verify & Activate'
                            )}
                        </button>

                        <button
                            onClick={() => { setStep('pay'); setError('') }}
                            className="w-full mt-3 text-sm text-gray-500 font-medium hover:text-gray-700"
                        >
                            ← Go back to payment
                        </button>
                    </div>
                )}

                {/* Step 3: Success */}
                {step === 'success' && (
                    <div className="p-8 text-center">
                        <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle2 className="w-10 h-10 text-green-500" />
                        </div>
                        <h4 className="font-black text-gray-900 text-xl mb-2">Payment Verified! 🎉</h4>
                        <p className="text-sm text-gray-500">
                            Your purchase has been activated. Redirecting...
                        </p>
                    </div>
                )}

                {/* Footer */}
                {step !== 'success' && (
                    <div className="bg-gray-50 px-6 py-3 border-t border-gray-100">
                        <p className="text-xs text-center text-gray-400">
                            Payments go directly to Kanelijo via UPI • 100% Secure
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}
