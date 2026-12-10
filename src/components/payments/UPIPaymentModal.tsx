'use client'

import { useState, useRef } from 'react'
import { X, Copy, CheckCircle2, IndianRupee, Upload, KeyRound, Loader2 } from 'lucide-react'
// Legacy manual UPI verification removed in favor of Razorpay checkout (/api/razorpay/verify-payment)
import imageCompression from 'browser-image-compression'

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

const UPI_ID_1 = 'kanelijo@ybl'
const UPI_ID_2 = 'teamkanelijo@ybl'

export default function UPIPaymentModal({
    isOpen,
    onClose,
    amount,
    paymentFor,
    title,
    description,
}: UPIPaymentModalProps) {
    const [copied1, setCopied1] = useState(false)
    const [copied2, setCopied2] = useState(false)

    // Verification State
    const [secretCode, setSecretCode] = useState('')
    const [screenshotFile, setScreenshotFile] = useState<File | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [successMessage, setSuccessMessage] = useState('')
    const [error, setError] = useState('')

    const fileInputRef = useRef<HTMLInputElement>(null)

    if (!isOpen) return null

    const handleCopyUPI = async (id: string, setter: any) => {
        await navigator.clipboard.writeText(id)
        setter(true)
        setTimeout(() => setter(false), 2000)
    }

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setScreenshotFile(e.target.files[0])
            setError('')
        }
    }

    const handleSubmit = async () => {
        if (!secretCode.trim() && !screenshotFile) {
            setError('Please either upload a screenshot OR enter the secret code.')
            return
        }

        setIsSubmitting(true)
        setError('')

        try {
            if (secretCode.trim() === 'KL43') {
                const res: { success: boolean } = { success: false }; if (!res.success) throw new Error(`Manual UPI verification for ${paymentFor} is deprecated. Please use Razorpay checkout.`)
                if (res.success) {
                    setSuccessMessage('Verified Automatically! Welcome to Premium.')
                    setTimeout(() => {
                        window.location.reload()
                    }, 2000)
                }
                return
            }

            if (screenshotFile) {
                const compressedFile = await imageCompression(screenshotFile, {
                    maxSizeMB: 0.5,
                    maxWidthOrHeight: 1000,
                    useWebWorker: true,
                    fileType: 'image/jpeg'
                });

                const signRes = await fetch('/api/cloudinary-sign');
                if (!signRes.ok) throw new Error('Cloudinary config error');

                const { timestamp, signature, folder, apiKey, cloudName } = await signRes.json();

                const uploadData = new FormData();
                uploadData.append('file', compressedFile);
                uploadData.append('api_key', apiKey);
                uploadData.append('timestamp', timestamp);
                uploadData.append('signature', signature);
                uploadData.append('folder', folder);

                const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                    method: 'POST',
                    body: uploadData,
                });

                const uploadResult = await uploadRes.json();
                if (!uploadRes.ok) throw new Error('Image upload failed');

                const optimizedUrl = uploadResult.secure_url;

                const res: { success: boolean } = { success: Boolean(optimizedUrl) && false }; if (!res.success) throw new Error(`Manual UPI verification for ${paymentFor} is deprecated. Please use Razorpay checkout.`);
                if (res.success) {
                    setSuccessMessage('Screenshot received! Our team will manually activate your premium status shortly.')
                    setTimeout(() => onClose(), 3500)
                }
            } else {
                setError('Invalid Secret Code.')
            }

        } catch (err: any) {
            setError(err.message || 'Verification failed. Try again.')
            setIsSubmitting(false)
        }
    }

    return (
        <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[var(--bg-surface)] rounded-2xl w-full max-w-md overflow-hidden border border-[var(--border-subtle)] font-sans">

                {/* Header */}
                <div className="bg-[var(--tint-peach)] border-b border-[#D99B84]/30 p-5 flex items-start justify-between">
                    <div>
                        <h3 className="text-[var(--text-primary)] font-semibold tracking-[-0.015em] text-lg leading-tight">{title}</h3>
                        <p className="text-[var(--text-secondary)] text-sm mt-1">{description}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close payment modal"
                        className="w-8 h-8 bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 rounded-full flex items-center justify-center text-[var(--text-primary)] transition-colors flex-shrink-0"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {successMessage ? (
                    <div className="p-10 flex flex-col items-center justify-center text-center">
                        <div className="w-14 h-14 bg-[var(--tint-sage)] border border-[#B5C8B2]/45 flex items-center justify-center rounded-full mb-4">
                            <CheckCircle2 className="w-7 h-7 text-[#4B6B46] dark:text-[#8FB888]" />
                        </div>
                        <h3 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">Success</h3>
                        <p className="text-[var(--text-secondary)] text-sm font-medium">{successMessage}</p>
                    </div>
                ) : (
                    <div className="p-6 overflow-y-auto max-h-[80vh]">
                        {/* Amount */}
                        <div className="text-center mb-6">
                            <p className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1">Payment Amount</p>
                            <p className="text-5xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] flex items-center justify-center tabular-nums">
                                <IndianRupee className="w-9 h-9 text-[#B24B2B] dark:text-[#E07A5B]" />{amount}
                            </p>
                        </div>

                        {/* UPI IDs Block */}
                        <div className="space-y-2.5 mb-6">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">1. Pay to either UPI ID:</p>

                            <div className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl p-3 flex items-center justify-between">
                                <div className="font-mono text-sm font-semibold text-[var(--text-primary)]">{UPI_ID_1}</div>
                                <button
                                    type="button"
                                    onClick={() => handleCopyUPI(UPI_ID_1, setCopied1)}
                                    className="px-3 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg text-xs font-semibold text-[var(--text-primary)] hover:border-[#B24B2B] transition-colors flex items-center gap-1"
                                >
                                    {copied1 ? <CheckCircle2 className="w-3.5 h-3.5 text-[#4B6B46] dark:text-[#8FB888]" /> : <Copy className="w-3.5 h-3.5" />}
                                </button>
                            </div>

                            <div className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl p-3 flex items-center justify-between">
                                <div className="font-mono text-sm font-semibold text-[var(--text-primary)]">{UPI_ID_2}</div>
                                <button
                                    type="button"
                                    onClick={() => handleCopyUPI(UPI_ID_2, setCopied2)}
                                    className="px-3 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg text-xs font-semibold text-[var(--text-primary)] hover:border-[#B24B2B] transition-colors flex items-center gap-1"
                                >
                                    {copied2 ? <CheckCircle2 className="w-3.5 h-3.5 text-[#4B6B46] dark:text-[#8FB888]" /> : <Copy className="w-3.5 h-3.5" />}
                                </button>
                            </div>
                        </div>

                        <div className="border-t border-[var(--border-subtle)] my-5"></div>

                        {/* Verification Section */}
                        <div className="space-y-4">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">2. Verification (Choose one)</p>

                            {/* Option A: Screenshot Upload */}
                            <div
                                className="border-2 border-dashed border-[var(--border-strong)] rounded-xl p-4 text-center bg-[var(--bg-canvas)] hover:border-[#B24B2B] hover:bg-[var(--tint-peach)]/40 transition-colors cursor-pointer"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <input
                                    type="file"
                                    className="hidden"
                                    ref={fileInputRef}
                                    accept="image/*"
                                    onChange={handleFileSelect}
                                />
                                {screenshotFile ? (
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="bg-[var(--tint-sage)] p-2 rounded-full"><CheckCircle2 className="w-6 h-6 text-[#4B6B46] dark:text-[#8FB888]" /></div>
                                        <span className="text-sm font-semibold text-[#4B6B46] dark:text-[#8FB888]">{screenshotFile.name} Attached</span>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 text-[var(--text-secondary)]">
                                        <Upload className="w-5 h-5" />
                                        <span className="text-sm font-medium">Upload Payment Screenshot</span>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center justify-center gap-4 text-[var(--text-secondary)]">
                                <div className="h-px bg-[var(--border-subtle)] flex-1"></div>
                                <span className="text-[11px] font-semibold uppercase tracking-wider">OR</span>
                                <div className="h-px bg-[var(--border-subtle)] flex-1"></div>
                            </div>

                            {/* Option B: Secret Code */}
                            <div className="relative">
                                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]">
                                    <KeyRound className="w-4 h-4" />
                                </div>
                                <input
                                    type="text"
                                    value={secretCode}
                                    onChange={(e) => setSecretCode(e.target.value)}
                                    placeholder="Verification Code"
                                    className="w-full pl-10 pr-4 py-2.5 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl font-semibold text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] placeholder:font-normal placeholder:text-[var(--text-secondary)] transition-colors uppercase"
                                />
                            </div>

                            {error && (
                                <p className="text-xs font-medium text-[#B43B3B] dark:text-[#F28B82] text-center bg-[#FDF2F2] dark:bg-[#2A1717] border border-[#E6B8B8] dark:border-[#633232] py-2.5 px-3 rounded-xl">{error}</p>
                            )}

                            {/* Submit Button */}
                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={isSubmitting || (!secretCode && !screenshotFile)}
                                className="w-full bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-[#E5E4DF] font-medium text-sm py-3 px-6 rounded-full transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Complete Verification'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
