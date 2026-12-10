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

    const [phoneNumber, setPhoneNumber] = useState('')
    const [documentType, setDocumentType] = useState('Aadhar Card')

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

            const signRes = await fetch('/api/cloudinary-sign?folder=host-documents')
            if (!signRes.ok) throw new Error('Failed to get secure upload signature.')

            const { timestamp, signature, folder, apiKey, cloudName } = await signRes.json()
            setUploadProgress(30)

            const uploadData = new FormData()
            uploadData.append('file', documentFile)
            uploadData.append('api_key', apiKey)
            uploadData.append('timestamp', timestamp)
            uploadData.append('signature', signature)
            uploadData.append('folder', folder)

            const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                method: 'POST',
                body: uploadData,
            })

            const uploadResult = await res.json()

            if (!res.ok) {
                throw new Error(uploadResult.error?.message || 'Document upload failed. Try again.')
            }

            const documentUrl = uploadResult.secure_url
            setUploadProgress(80)

            const actionResult = await upgradeToHost({
                phoneNumber,
                documentType,
                documentUrl,
            })

            if (actionResult.error) {
                throw new Error(actionResult.error)
            }

            setUploadProgress(100)
            router.push('/list-room')
        } catch (err: any) {
            setErrors([err.message || 'An unexpected error occurred.'])
            setIsSubmitting(false)
            setUploadProgress(0)
        }
    }

    return (
        <main className="min-h-screen pt-10 pb-16 bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col items-center">
            <div className="w-full max-w-xl px-4">

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#EEF3ED] dark:bg-[#192018] text-[#4B6B46] dark:text-[#81A97B] mb-4">
                        <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-2">
                        Become a verified host
                    </h1>
                    <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
                        Complete a quick one-time ID check to list rooms and properties on Kanelijo.
                    </p>
                </div>

                <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-6 sm:p-8">
                    {errors.length > 0 && (
                        <div className="mb-5 bg-[#FAF0E9] dark:bg-[#231B16] border border-[#B24B2B]/25 rounded-xl p-3.5 space-y-1">
                            {errors.map((err, idx) => (
                                <p key={idx} className="text-[#B24B2B] dark:text-[#E07A5B] text-xs font-medium flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#B24B2B] shrink-0" />
                                    <span>{err}</span>
                                </p>
                            ))}
                        </div>
                    )}

                    {step === 1 ? (
                        <div className="space-y-5">
                            <div>
                                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                                    Phone Number
                                </label>
                                <input
                                    type="tel"
                                    maxLength={10}
                                    pattern="[0-9]{10}"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').substring(0, 10))}
                                    placeholder="10-digit mobile number"
                                    className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-3 focus:outline-none focus:border-[#B24B2B] text-sm font-medium tabular-nums transition-colors"
                                />
                                <p className="text-xs text-[var(--text-secondary)] mt-2 flex items-center gap-1.5">
                                    <ShieldCheck className="w-3.5 h-3.5 text-[#4B6B46] dark:text-[#81A97B] shrink-0" aria-hidden="true" />
                                    <span>Used only for verification and student inquiries you accept.</span>
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={validateStep1}
                                disabled={phoneNumber.length < 10}
                                className="w-full bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-white font-semibold rounded-full px-6 py-3 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
                            >
                                <span>Continue</span>
                                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="bg-[#EEF3ED] dark:bg-[#192018] border border-[var(--border-subtle)] p-4 rounded-xl">
                                <h2 className="font-semibold text-[var(--text-primary)] flex items-center gap-2 text-sm">
                                    <ShieldCheck className="w-4 h-4 text-[#4B6B46] dark:text-[#81A97B]" aria-hidden="true" />
                                    <span>Private ID check</span>
                                </h2>
                                <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                                    Your ID is used solely for host verification and never shown publicly.
                                </p>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                                    Document Type
                                </label>
                                <div className="relative">
                                    <select
                                        value={documentType}
                                        onChange={(e) => setDocumentType(e.target.value)}
                                        className="w-full appearance-none bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-xl px-4 py-3 focus:outline-none focus:border-[#B24B2B] font-medium text-sm pr-10 cursor-pointer"
                                    >
                                        <option value="Aadhar Card">Aadhar Card</option>
                                        <option value="PAN Card">PAN Card</option>
                                    </select>
                                    <FileText className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)] pointer-events-none" aria-hidden="true" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                                    Upload Front Side
                                </label>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileSelect}
                                    className="hidden"
                                />

                                {documentPreview ? (
                                    <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-canvas)] group">
                                        <img src={documentPreview} alt="Document Preview" className="w-full h-full object-contain" />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <button
                                                type="button"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="bg-[var(--bg-surface)] text-[var(--text-primary)] font-medium text-xs px-4 py-2 rounded-full border border-[var(--border-subtle)]"
                                            >
                                                Change Photo
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="w-full flex flex-col items-center justify-center gap-3 py-10 border border-dashed border-[var(--border-strong)] rounded-xl bg-[var(--bg-canvas)] hover:border-[#B24B2B] transition-colors cursor-pointer"
                                    >
                                        <div className="w-11 h-11 rounded-full bg-[var(--bg-surface)] flex items-center justify-center border border-[var(--border-subtle)]">
                                            <Upload className="w-5 h-5 text-[var(--text-secondary)]" aria-hidden="true" />
                                        </div>
                                        <div className="text-center">
                                            <p className="font-medium text-sm text-[var(--text-primary)]">
                                                Tap to upload {documentType}
                                            </p>
                                            <p className="text-xs text-[var(--text-secondary)] mt-0.5">JPEG or PNG up to 5MB</p>
                                        </div>
                                    </button>
                                )}
                            </div>

                            {isSubmitting && uploadProgress > 0 && (
                                <div className="space-y-1.5">
                                    <div className="flex justify-between text-xs font-medium text-[#B24B2B] dark:text-[#E07A5B] tabular-nums">
                                        <span>Uploading &amp; verifying...</span>
                                        <span>{uploadProgress}%</span>
                                    </div>
                                    <div className="w-full bg-[var(--border-subtle)] rounded-full h-1.5 overflow-hidden">
                                        <div className="bg-[#B24B2B] h-1.5 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center gap-3 pt-3 border-t border-[var(--border-subtle)]">
                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    disabled={isSubmitting}
                                    className="px-5 py-2.5 rounded-full font-medium text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors disabled:opacity-50"
                                >
                                    Back
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSubmit}
                                    disabled={isSubmitting || !documentFile}
                                    className="flex-1 bg-[#B24B2B] hover:bg-[#9C3F23] text-white font-semibold rounded-full px-6 py-2.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                                >
                                    <span>{isSubmitting ? 'Verifying...' : 'Submit & become a host'}</span>
                                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>

            </div>
        </main>
    )
}
