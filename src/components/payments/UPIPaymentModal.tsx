'use client'

import { useState, useRef } from 'react'
import { X, Copy, CheckCircle2, IndianRupee, Upload, KeyRound, Loader2, Image as ImageIcon } from 'lucide-react'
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
                // Secret Code Flow
                const res: { success: boolean } = { success: false }; if (!res.success) throw new Error(`Manual UPI verification for ${paymentFor} is deprecated. Please use Razorpay checkout.`)
                if (res.success) {
                    setSuccessMessage('Verified Automatically! Welcome to Premium.')
                    setTimeout(() => {
                        window.location.reload() // Refresh to load premium states natively
                    }, 2000)
                }
                return
            }

            // Screenshot Upload Flow
            if (screenshotFile) {
                // Compress Image
                const compressedFile = await imageCompression(screenshotFile, {
                    maxSizeMB: 0.5,
                    maxWidthOrHeight: 1000,
                    useWebWorker: true,
                    fileType: 'image/jpeg'
                });

                // Get Cloudinary Signature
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

                // Send to Server Action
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
        <div className="fixed inset-0 z-[100] bg-[#0B0B0F]/70 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-[var(--bg-surface)] rounded-[24px] w-full max-w-md overflow-hidden shadow-[var(--shadow-glass)] border border-[var(--border-subtle)] animate-in fade-in zoom-in-95 duration-200 font-sans">

                {/* Header */}
                <div className="bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] p-5 flex items-start justify-between">
                    <div>
                        <h3 className="text-white font-semibold tracking-[-0.01em] text-lg leading-tight">{title}</h3>
                        <p className="text-white/85 text-sm mt-1">{description}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close payment modal"
                        className="w-8 h-8 bg-black/20 hover:bg-black/30 rounded-full flex items-center justify-center text-white transition-colors flex-shrink-0"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {successMessage ? (
                    <div className="p-10 flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 bg-[#30D158]/12 border border-[#30D158]/25 flex items-center justify-center rounded-full mb-4">
                            <CheckCircle2 className="w-8 h-8 text-[#30D158]" />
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
                                <IndianRupee className="w-9 h-9" />{amount}
                            </p>
                        </div>

                        {/* UPI IDs Block */}
                        <div className="space-y-3 mb-6">
                            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">1. Pay securely to either UPI ID:</p>
                            
                            <div className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl p-3 flex items-center justify-between">
                                <div className="font-mono text-sm font-semibold text-[var(--text-primary)]">{UPI_ID_1}</div>
                                <button
                                    type="button"
                                    onClick={() => handleCopyUPI(UPI_ID_1, setCopied1)}
                                    className="px-3 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg text-xs font-semibold text-[var(--text-primary)] hover:border-[#FF9F0A] transition-colors flex items-center gap-1"
                                >
                                    {copied1 ? <CheckCircle2 className="w-3.5 h-3.5 text-[#30D158]" /> : <Copy className="w-3.5 h-3.5" />}
                                </button>
                            </div>

                            <div className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl p-3 flex items-center justify-between">
                                <div className="font-mono text-sm font-semibold text-[var(--text-primary)]">{UPI_ID_2}</div>
                                <button
                                    type="button"
                                    onClick={() => handleCopyUPI(UPI_ID_2, setCopied2)}
                                    className="px-3 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg text-xs font-semibold text-[var(--text-primary)] hover:border-[#FF9F0A] transition-colors flex items-center gap-1"
                                >
                                    {copied2 ? <CheckCircle2 className="w-3.5 h-3.5 text-[#30D158]" /> : <Copy className="w-3.5 h-3.5" />}
                                </button>
                            </div>
                        </div>

                        <div className="border-t border-[var(--border-subtle)] my-6"></div>

                        {/* Verification Section */}
                        <div className="space-y-5">
                            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">2. Verification (Choose One)</p>
                            
                            {/* Option A: Screenshot Upload */}
                            <div
                                className="border-2 border-dashed border-[var(--border-strong)] rounded-xl p-4 text-center bg-[var(--bg-canvas)] hover:border-[#FF9F0A] hover:bg-[#FF9F0A]/5 transition-all cursor-pointer"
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
                                        <div className="bg-[#30D158]/12 p-2 rounded-full"><CheckCircle2 className="w-6 h-6 text-[#30D158]" /></div>
                                        <span className="text-sm font-semibold text-[#30D158]">{screenshotFile.name} Attached</span>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 text-[var(--text-secondary)]">
                                        <Upload className="w-6 h-6" />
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
                            <div>
                                <div className="relative">
                                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]">
                                        <KeyRound className="w-4 h-4" />
                                    </div>
                                    <input 
                                        type="text" 
                                        value={secretCode}
                                        onChange={(e) => setSecretCode(e.target.value)}
                                        placeholder="Secret Verification Code" 
                                        className="w-full pl-10 pr-4 py-3 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg font-semibold text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] placeholder:font-normal placeholder:text-[var(--text-secondary)] transition-all uppercase"
                                    />
                                </div>
                            </div>

                            {error && (
                                <p className="text-xs font-medium text-[#FF375F] text-center bg-[#FF375F]/10 border border-[#FF375F]/25 py-2.5 px-3 rounded-lg">{error}</p>
                            )}

                            {/* Submit Button */}
                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={isSubmitting || (!secretCode && !screenshotFile)}
                                className="w-full bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] hover:opacity-90 font-medium text-sm py-3.5 px-6 rounded-full transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100"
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
