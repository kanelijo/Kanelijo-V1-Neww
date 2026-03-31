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
        <main className="min-h-screen pt-24 pb-12 bg-gray-50 flex flex-col items-center">
            
            <div className="w-full max-w-2xl px-4">
                {/* Header */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 text-blue-600 mb-4 shadow-sm border border-blue-200">
                        <ShieldCheck className="w-8 h-8" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-4 tracking-tight">Become a Verified Host</h1>
                    <p className="text-lg text-gray-600 max-w-xl mx-auto">
                        To maintain a trusted community on Kanelijo, we require a quick one-time ID verification. You will be able to list unlimited rooms instantly.
                    </p>
                </div>

                <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 md:p-10 overflow-hidden relative">
                    
                    {/* Error Box */}
                    {errors.length > 0 && (
                        <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-4 flex flex-col gap-1">
                            {errors.map((err, idx) => (
                                <p key={idx} className="text-red-700 text-sm font-semibold flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                    {err}
                                </p>
                            ))}
                        </div>
                    )}

                    {step === 1 ? (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div>
                                <label className="block text-sm font-bold text-gray-900 mb-2">Your Phone Number</label>
                                <input
                                    type="tel"
                                    maxLength={10}
                                    pattern="[0-9]{10}"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').substring(0, 10))}
                                    placeholder="Enter 10-digit mobile number"
                                    className="w-full bg-gray-50 text-gray-900 border border-gray-200 rounded-2xl px-5 py-4 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-lg font-medium tracking-wide"
                                />
                                <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                                    <ShieldCheck className="w-3 h-3" /> We do not share your number with anyone until a booking is confirmed.
                                </p>
                            </div>
                            
                            <button
                                onClick={validateStep1}
                                disabled={phoneNumber.length < 10}
                                className="w-full bg-gradient-to-r from-gray-900 to-black hover:from-black hover:to-gray-800 text-white font-bold rounded-2xl px-8 py-4 transition-all shadow-lg active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 text-lg"
                            >
                                Continue to Verification <ArrowRight className="w-5 h-5" />
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-8 animate-in fade-in-10 slide-in-from-right-4 duration-500">
                            
                            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-xl">
                                <h3 className="font-bold text-blue-900 flex items-center gap-2 text-sm">
                                    <ShieldCheck className="w-4 h-4" /> Secure Upload
                                </h3>
                                <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                                    Your documents are encrypted and instantly verified. Kanelijo deletes local copies after cloud storage.
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-900 mb-2">Select Identity Document</label>
                                <div className="relative">
                                    <select
                                        value={documentType}
                                        onChange={(e) => setDocumentType(e.target.value)}
                                        className="w-full appearance-none bg-gray-50 text-gray-900 border border-gray-200 rounded-2xl px-5 py-4 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-lg pr-12 cursor-pointer"
                                    >
                                        <option value="Aadhar Card">Aadhar Card</option>
                                        <option value="PAN Card">PAN Card</option>
                                    </select>
                                    <FileText className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                                </div>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-bold text-gray-900 mb-2">Upload Front Side</label>
                                
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileSelect}
                                    className="hidden"
                                />

                                {documentPreview ? (
                                    <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden border-2 border-gray-200 bg-gray-900 group">
                                        <img src={documentPreview} alt="Document Preview" className="w-full h-full object-contain" />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                                            <button 
                                                onClick={() => fileInputRef.current?.click()}
                                                className="bg-white text-gray-900 font-bold px-6 py-2.5 rounded-full shadow-lg hover:scale-105 transition-transform"
                                            >
                                                Change Photo
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        className="w-full flex flex-col items-center justify-center gap-4 py-12 border-2 border-dashed border-gray-300 rounded-2xl bg-gray-50 hover:bg-blue-50 hover:border-blue-400 hover:text-blue-600 transition-all group cursor-pointer"
                                    >
                                        <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center border border-gray-100 group-hover:scale-110 group-hover:shadow-md transition-all">
                                            <Upload className="w-6 h-6 text-gray-400 group-hover:text-blue-600 transition-colors" />
                                        </div>
                                        <div className="text-center">
                                            <p className="font-bold text-gray-700 group-hover:text-blue-700">Tap to upload {documentType}</p>
                                            <p className="text-xs text-gray-400 mt-1">JPEG, PNG up to 5MB</p>
                                        </div>
                                    </button>
                                )}
                            </div>

                            {/* Progress bar */}
                            {isSubmitting && uploadProgress > 0 && (
                                <div className="space-y-2">
                                    <div className="flex justify-between text-xs font-bold text-blue-700">
                                        <span>Securing & Verifying...</span>
                                        <span>{uploadProgress}%</span>
                                    </div>
                                    <div className="w-full bg-blue-100 rounded-full h-2.5 overflow-hidden">
                                        <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-out" style={{ width: `${uploadProgress}%` }}></div>
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                                <button
                                    onClick={() => setStep(1)}
                                    disabled={isSubmitting}
                                    className="px-6 py-4 rounded-2xl font-bold text-gray-500 hover:bg-gray-100 transition-colors disabled:opacity-50"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={handleSubmit}
                                    disabled={isSubmitting || !documentFile}
                                    className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-2xl px-6 py-4 shadow-lg shadow-blue-600/20 transition-all disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg active:scale-[0.98]"
                                >
                                    {isSubmitting ? 'Verifying...' : 'Submit & Become a Host'} <CheckCircle2 className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </main>
    )
}
