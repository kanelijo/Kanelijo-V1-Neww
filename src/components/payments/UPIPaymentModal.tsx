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
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-gray-200 animate-in fade-in zoom-in-95 duration-200 font-sans">

                {/* Header */}
                <div className="bg-[#E83A30] p-5 flex items-start justify-between">
                    <div>
                        <h3 className="text-white font-bold text-lg leading-tight">{title}</h3>
                        <p className="text-white/80 text-sm mt-1">{description}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 bg-black/20 hover:bg-black/30 rounded-full flex items-center justify-center text-white transition-colors flex-shrink-0"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {successMessage ? (
                    <div className="p-10 flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 bg-green-100 flex items-center justify-center rounded-full mb-4">
                            <CheckCircle2 className="w-8 h-8 text-green-600" />
                        </div>
                        <h3 className="text-xl font-black text-gray-900 mb-2">Success</h3>
                        <p className="text-gray-500 font-medium">{successMessage}</p>
                    </div>
                ) : (
                    <div className="p-6 overflow-y-auto max-h-[80vh]">
                        {/* Amount */}
                        <div className="text-center mb-6">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Payment Amount</p>
                            <p className="text-5xl font-black text-gray-900 flex items-center justify-center">
                                <IndianRupee className="w-10 h-10" />{amount}
                            </p>
                        </div>

                        {/* UPI IDs Block */}
                        <div className="space-y-3 mb-6">
                            <p className="text-sm font-bold text-gray-800">1. Pay securely to either UPI ID:</p>
                            
                            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 flex items-center justify-between">
                                <div className="font-mono text-sm font-bold text-gray-900">{UPI_ID_1}</div>
                                <button
                                    onClick={() => handleCopyUPI(UPI_ID_1, setCopied1)}
                                    className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors flex items-center gap-1"
                                >
                                    {copied1 ? <CheckCircle2 className="w-3 h-3 text-green-600" /> : <Copy className="w-3 h-3" />}
                                </button>
                            </div>

                            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 flex items-center justify-between">
                                <div className="font-mono text-sm font-bold text-gray-900">{UPI_ID_2}</div>
                                <button
                                    onClick={() => handleCopyUPI(UPI_ID_2, setCopied2)}
                                    className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors flex items-center gap-1"
                                >
                                    {copied2 ? <CheckCircle2 className="w-3 h-3 text-green-600" /> : <Copy className="w-3 h-3" />}
                                </button>
                            </div>
                        </div>

                        <div className="border-t border-gray-100 my-6"></div>

                        {/* Verification Section */}
                        <div className="space-y-5">
                            <p className="text-sm font-bold text-gray-800">2. Verification (Choose One)</p>
                            
                            {/* Option A: Screenshot Upload */}
                            <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center hover:border-blue-400 hover:bg-blue-50/50 transition-all cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                <input 
                                    type="file" 
                                    className="hidden" 
                                    ref={fileInputRef} 
                                    accept="image/*"
                                    onChange={handleFileSelect}
                                />
                                {screenshotFile ? (
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="bg-green-100 p-2 rounded-full"><CheckCircle2 className="w-6 h-6 text-green-600" /></div>
                                        <span className="text-sm font-bold text-green-700">{screenshotFile.name} Attached</span>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 text-gray-500">
                                        <Upload className="w-6 h-6" />
                                        <span className="text-sm font-medium">Upload Payment Screenshot</span>
                                    </div>
                                )}
                            </div>
                            
                            <div className="flex items-center justify-center gap-4 text-gray-300">
                                <div className="h-px bg-gray-200 flex-1"></div>
                                <span className="text-xs font-bold uppercase tracking-wider">OR</span>
                                <div className="h-px bg-gray-200 flex-1"></div>
                            </div>

                            {/* Option B: Secret Code */}
                            <div>
                                <div className="relative">
                                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                        <KeyRound className="w-5 h-5" />
                                    </div>
                                    <input 
                                        type="text" 
                                        value={secretCode}
                                        onChange={(e) => setSecretCode(e.target.value)}
                                        placeholder="Secret Verification Code" 
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#E83A30]/20 focus:border-[#E83A30] placeholder:font-normal placeholder:text-gray-400 transition-all uppercase"
                                    />
                                </div>
                            </div>

                            {error && (
                                <p className="text-xs font-bold text-red-500 text-center bg-red-50 py-2 rounded-lg">{error}</p>
                            )}

                            {/* Submit Button */}
                            <button
                                onClick={handleSubmit}
                                disabled={isSubmitting || (!secretCode && !screenshotFile)}
                                className="w-full bg-gray-900 hover:bg-black text-white font-bold py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100"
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
