'use client'

import { useState, useRef } from 'react'
import { CheckCircle2, Upload, ShieldCheck, ArrowRight, FileText } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { upgradeToHost } from './actions'

export default function BecomeAHostPage() {
    const router = useRouter()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errors, setErrors] = useState<string[]>([])
    const [step, setStep] = useState(1)

    // Form Details
    const [phoneNumber, setPhoneNumber] = useState('')
    const [documentType, setDocumentType] = useState('Aadhar Card')
    
    // File
    const [documentFile, setDocumentFile] = useState<File | null>(null)
    const [documentPreview, setDocumentPreview] = useState<string | null>(null)
    const [uploadProgress, setUploadProgress] = useState(0)
    
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        if (file.size > 5 * 1024 * 1024) {
            setErrors(['Please upload a document smaller than 5MB.'])
            return
        }

        setDocumentFile(file)
        const reader = new FileReader()
        reader.onloadend = () => {
            setDocumentPreview(reader.result as string)
        }
        reader.readAsDataURL(file)
        setErrors([])
    }

    const validateStep1 = () => {
        if (phoneNumber.length < 10) {
            setErrors(['Please enter a valid 10-digit phone number.'])
            return false
        }
        setErrors([])
        setStep(2)
        return true
    }

    const handleSubmit = async () => {
        if (!documentFile) {
            setErrors(['Please upload your clear document image.'])
            return
        }

        setIsSubmitting(true)
        setErrors([])

        try {
            setUploadProgress(10)
            
            // 1. Fetch Cloudinary Signature explicitly for host-documents folder
            const signRes = await fetch('/api/cloudinary-sign?folder=host-documents');
            if (!signRes.ok) throw new Error('Failed to get secure upload signature.')
            
            const { timestamp, signature, folder, apiKey, cloudName } = await signRes.json();
            setUploadProgress(30)

            // 2. Upload to Cloudinary
            const uploadData = new FormData();
            uploadData.append('file', documentFile);
            uploadData.append('api_key', apiKey);
            uploadData.append('timestamp', timestamp);
            uploadData.append('signature', signature);
            uploadData.append('folder', folder);

            const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                method: 'POST',
                body: uploadData,
            });

            const uploadResult = await res.json();
            
            if (!res.ok) {
                throw new Error(uploadResult.error?.message || 'Document upload failed. Try again.');
            }
            
            const documentUrl = uploadResult.secure_url;
            setUploadProgress(80)

            // 3. Save to Supabase and upgrade standard user to Owner User
            const actionResult = await upgradeToHost({
                phoneNumber,
                documentType,
                documentUrl,
            })

            if (actionResult.error) {
                throw new Error(actionResult.error)
            }

            setUploadProgress(100)
            
            // 4. Success -> Redirect them smoothly to listing a room!
            router.push('/list-room')
            
        } catch (err: any) {
            setErrors([err.message || 'An unexpected error occurred.'])
            setIsSubmitting(false)
            setUploadProgress(0)
        }
    }

    return (
        <main className="min-h-screen pt-8 pb-16 bg-[var(--bg-canvas)] flex flex-col items-center">
            
            <div className="w-full max-w-2xl px-4">
                {/* Header */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] text-white mb-4 shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)]">
                        <ShieldCheck className="w-6 h-6" />
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-3">Become a Verified Host</h1>
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-xl mx-auto leading-relaxed">
                        To maintain a trusted community on Kanelijo, we require a quick one-time ID verification. You will be able to list unlimited rooms instantly.
                    </p>
                </div>

                <div className="bg-[var(--bg-surface)] rounded-[20px] border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] p-6 md:p-10 overflow-hidden relative">
                    
                    {/* Error Box */}
                    {errors.length > 0 && (
                        <div className="mb-6 bg-[#FF375F]/10 border border-[#FF375F]/25 rounded-xl p-4 flex flex-col gap-1">
                            {errors.map((err, idx) => (
                                <p key={idx} className="text-[#FF375F] text-sm font-medium flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF375F]"></span>
                                    {err}
                                </p>
                            ))}
                        </div>
                    )}

                    {step === 1 ? (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">Your Phone Number</label>
                                <input
                                    type="tel"
                                    maxLength={10}
                                    pattern="[0-9]{10}"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').substring(0, 10))}
                                    placeholder="Enter 10-digit mobile number"
                                    className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-lg px-4 py-3 focus:outline-none focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] transition-all text-base font-medium tabular-nums"
                                />
                                <p className="text-xs text-[var(--text-secondary)] mt-2 flex items-center gap-1.5">
                                    <ShieldCheck className="w-3.5 h-3.5 text-[#30D158]" /> We do not share your number with anyone until a booking is confirmed.
                                </p>
                            </div>
                            
                            <button
                                type="button"
                                onClick={validateStep1}
                                disabled={phoneNumber.length < 10}
                                className="w-full bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-medium rounded-full px-6 py-3.5 transition-all shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
                            >
                                Continue to Verification <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-8 animate-in fade-in-10 slide-in-from-right-4 duration-500">
                            
                            <div className="bg-[#FF9F0A]/10 border border-[#FF9F0A]/25 p-4 rounded-xl">
                                <h3 className="font-semibold text-[var(--text-primary)] flex items-center gap-2 text-sm">
                                    <ShieldCheck className="w-4 h-4 text-[#FF9F0A]" /> Secure Upload
                                </h3>
                                <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                                    Your documents are encrypted and instantly verified. Kanelijo deletes local copies after cloud storage.
                                </p>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">Select Identity Document</label>
                                <div className="relative">
                                    <select
                                        value={documentType}
                                        onChange={(e) => setDocumentType(e.target.value)}
                                        className="w-full appearance-none bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-lg px-4 py-3.5 focus:outline-none focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] transition-all font-medium text-sm pr-12 cursor-pointer"
                                    >
                                        <option value="Aadhar Card">Aadhar Card</option>
                                        <option value="PAN Card">PAN Card</option>
                                    </select>
                                    <FileText className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)] pointer-events-none" />
                                </div>
                            </div>
                            
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">Upload Front Side</label>
                                
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileSelect}
                                    className="hidden"
                                />

                                {documentPreview ? (
                                    <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[#0B0B0F] group">
                                        <img src={documentPreview} alt="Document Preview" className="w-full h-full object-contain" />
                                        <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                                            <button 
                                                type="button"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="bg-[var(--bg-surface)] text-[var(--text-primary)] font-medium text-sm px-6 py-2.5 rounded-full shadow-lg hover:scale-105 transition-transform"
                                            >
                                                Change Photo
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="w-full flex flex-col items-center justify-center gap-4 py-12 border-2 border-dashed border-[var(--border-strong)] rounded-xl bg-[var(--bg-canvas)] hover:bg-[#FF9F0A]/5 hover:border-[#FF9F0A] hover:text-[#FF9F0A] transition-all group cursor-pointer"
                                    >
                                        <div className="w-14 h-14 rounded-full bg-[var(--bg-surface)] shadow-xs flex items-center justify-center border border-[var(--border-subtle)] group-hover:scale-110 transition-all">
                                            <Upload className="w-6 h-6 text-[var(--text-secondary)] group-hover:text-[#FF9F0A] transition-colors" />
                                        </div>
                                        <div className="text-center">
                                            <p className="font-semibold text-sm text-[var(--text-primary)] group-hover:text-[#FF9F0A]">Tap to upload {documentType}</p>
                                            <p className="text-xs text-[var(--text-secondary)] mt-1">JPEG, PNG up to 5MB</p>
                                        </div>
                                    </button>
                                )}
                            </div>

                            {/* Progress bar */}
                            {isSubmitting && uploadProgress > 0 && (
                                <div className="space-y-2">
                                    <div className="flex justify-between text-xs font-semibold text-[#FF9F0A] tabular-nums">
                                        <span>Securing &amp; Verifying...</span>
                                        <span>{uploadProgress}%</span>
                                    </div>
                                    <div className="w-full bg-[var(--border-subtle)] rounded-full h-2 overflow-hidden">
                                        <div className="bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] h-2 rounded-full transition-all duration-300 ease-out" style={{ width: `${uploadProgress}%` }}></div>
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center gap-3 pt-4 border-t border-[var(--border-subtle)]">
                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    disabled={isSubmitting}
                                    className="px-6 py-3 rounded-full font-medium text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-canvas)] transition-colors disabled:opacity-50"
                                >
                                    Back
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSubmit}
                                    disabled={isSubmitting || !documentFile}
                                    className="flex-1 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-medium rounded-full px-6 py-3.5 shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] transition-all disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm active:scale-[0.98]"
                                >
                                    {isSubmitting ? 'Verifying...' : 'Submit & Become a Host'} <CheckCircle2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </main>
    )
}
