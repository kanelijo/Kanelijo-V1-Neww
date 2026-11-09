'use client'

import React, { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ShieldCheck, ArrowRight, Upload, FileText, CheckCircle2, User, Landmark, Heart } from 'lucide-react'
import { registerReferrer } from './actions'
import { createClient } from '@/utils/supabase/client'

export default function ReferralRegistration({ user, onComplete }: { user: any; onComplete: (profile: any) => void }) {
    const router = useRouter()
    const supabase = createClient()
    const [step, setStep] = useState(1)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errors, setErrors] = useState<string[]>([])

    // Onboarding Form State
    const [fullName, setFullName] = useState('')
    const [address, setAddress] = useState('')
    const [profession, setProfession] = useState('Student')
    const [whatsappNumber, setWhatsappNumber] = useState('')
    const [contactNumber, setContactNumber] = useState('')
    
    // File upload
    const [avatarFile, setAvatarFile] = useState<File | null>(null)
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
    const [uploadProgress, setUploadProgress] = useState(0)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Payout details
    const [bankAccountName, setBankAccountName] = useState('')
    const [phonepeNumber, setPhonepeNumber] = useState('')
    const [upiId, setUpiId] = useState('')

    // Fetch existing profile name if available
    useEffect(() => {
        const fetchProfileName = async () => {
            const { data } = await supabase
                .from('profiles')
                .select('full_name, phone, profile_image')
                .eq('id', user.id)
                .single()
            if (data) {
                if (data.full_name) setFullName(data.full_name)
                if (data.phone) {
                    setContactNumber(data.phone)
                    setWhatsappNumber(data.phone)
                }
                if (data.profile_image) setAvatarPreview(data.profile_image)
            }
        }
        fetchProfileName()
    }, [user])

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        if (file.size > 3 * 1024 * 1024) {
            setErrors(['Please upload a profile photo smaller than 3MB.'])
            return
        }

        setAvatarFile(file)
        const reader = new FileReader()
        reader.onloadend = () => {
            setAvatarPreview(reader.result as string)
        }
        reader.readAsDataURL(file)
        setErrors([])
    }

    const validateStep1 = () => {
        const errs = []
        if (!fullName.trim()) errs.push('Full Name is required.')
        if (!address.trim()) errs.push('Address is required.')
        if (contactNumber.length < 10) errs.push('Please enter a valid 10-digit contact number.')
        if (whatsappNumber.length < 10) errs.push('Please enter a valid 10-digit WhatsApp number.')
        if (!avatarPreview) errs.push('Please upload a profile photo.')

        if (errs.length > 0) {
            setErrors(errs)
            return false
        }
        setErrors([])
        setStep(2)
        return true
    }

    const validateStep2 = () => {
        const errs = []
        if (!bankAccountName.trim()) errs.push('Bank Account Name is required.')
        if (!upiId.trim()) errs.push('UPI ID is required.')
        if (phonepeNumber && phonepeNumber.length < 10) errs.push('PhonePe Number must be a valid 10-digit number.')

        if (errs.length > 0) {
            setErrors(errs)
            return false
        }
        setErrors([])
        setStep(3)
        return true
    }

    const handleOnboardingSubmit = async () => {
        setIsSubmitting(true)
        setErrors([])
        setUploadProgress(10)

        try {
            let uploadedImageUrl = avatarPreview

            // 1. If referrer selected a new avatar file, upload to Cloudinary
            if (avatarFile) {
                const signRes = await fetch('/api/cloudinary-sign?folder=referral-avatars')
                if (!signRes.ok) throw new Error('Failed to get secure upload signature.')
                
                const { timestamp, signature, folder, apiKey, cloudName } = await signRes.json()
                setUploadProgress(40)

                const uploadData = new FormData()
                uploadData.append('file', avatarFile)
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
                    throw new Error(uploadResult.error?.message || 'Avatar upload failed. Try again.')
                }
                uploadedImageUrl = uploadResult.secure_url
            }

            setUploadProgress(80)

            // 2. Call server action to register the referrer
            const payload = {
                fullName,
                address,
                profession,
                whatsappNumber,
                contactNumber,
                bankAccountName,
                phonepeNumber,
                upiId,
                profileImage: uploadedImageUrl || ''
            }

            const actionResult = await registerReferrer(payload)
            if (actionResult.error) {
                throw new Error(actionResult.error)
            }

            setUploadProgress(100)
            
            // 3. Callback to complete registration parent state
            onComplete({
                user_id: user.id,
                ...payload,
                profiles: {
                    full_name: fullName,
                    profile_image: uploadedImageUrl || ''
                },
                created_at: new Date().toISOString()
            })

        } catch (err: any) {
            setErrors([err.message || 'An unexpected error occurred.'])
            setIsSubmitting(false)
            setUploadProgress(0)
        }
    }

    return (
        <div className="min-h-[calc(100vh-3.5rem)] pt-3 sm:pt-6 pb-16 bg-gray-50 flex flex-col items-center">
            <div className="w-full max-w-xl px-4">
                
                {/* Process Stepper */}
                <div className="flex items-center justify-between mb-8 px-4 text-xs font-bold text-gray-400">
                    <span className={`pb-2 border-b-2 transition-colors duration-300 ${step >= 1 ? 'border-[#E83A30] text-gray-900' : 'border-transparent'}`}>
                        1. Personal Details
                    </span>
                    <ArrowRight className="w-4 h-4 text-gray-300" />
                    <span className={`pb-2 border-b-2 transition-colors duration-300 ${step >= 2 ? 'border-[#E83A30] text-gray-900' : 'border-transparent'}`}>
                        2. Payout Details
                    </span>
                    <ArrowRight className="w-4 h-4 text-gray-300" />
                    <span className={`pb-2 border-b-2 transition-colors duration-300 ${step >= 3 ? 'border-[#E83A30] text-gray-900' : 'border-transparent'}`}>
                        3. Review & Confirm
                    </span>
                </div>

                <div className="bg-white rounded-2xl shadow-xl shadow-gray-100 border border-gray-100 p-8 md:p-10 relative overflow-hidden">
                    
                    {/* Error Alerts */}
                    {errors.length > 0 && (
                        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex flex-col gap-1.5 animate-in fade-in duration-200">
                            {errors.map((err, idx) => (
                                <p key={idx} className="text-red-700 text-xs font-semibold flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                    {err}
                                </p>
                            ))}
                        </div>
                    )}

                    {step === 1 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
                            <div className="flex items-center gap-3 border-b border-gray-100 pb-4 mb-6">
                                <User className="w-5 h-5 text-[#E83A30]" />
                                <h2 className="text-xl font-black text-gray-900">Personal Information</h2>
                            </div>

                            <div className="flex flex-col items-center mb-6">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileSelect}
                                    className="hidden"
                                />
                                <div 
                                    onClick={() => fileInputRef.current?.click()}
                                    className="relative w-24 h-24 rounded-full border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center cursor-pointer group hover:border-[#E83A30] transition-colors overflow-hidden"
                                >
                                    {avatarPreview ? (
                                        <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        <Upload className="w-6 h-6 text-gray-400 group-hover:text-[#E83A30] transition-colors" />
                                    )}
                                </div>
                                <span className="text-xs text-gray-400 font-bold mt-2">Upload Profile Photo</span>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Full Name</label>
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="Enter your registered name"
                                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Current Profession</label>
                                <select
                                    value={profession}
                                    onChange={(e) => setProfession(e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors cursor-pointer"
                                >
                                    <option value="Student">Student</option>
                                    <option value="Working Professional">Working Professional</option>
                                    <option value="Agent">Real Estate Agent</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Address</label>
                                <textarea
                                    rows={2}
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    placeholder="Your current residence address"
                                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors resize-none"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Contact Number</label>
                                    <input
                                        type="tel"
                                        maxLength={10}
                                        value={contactNumber}
                                        onChange={(e) => setContactNumber(e.target.value.replace(/\D/g, '').substring(0, 10))}
                                        placeholder="10-digit number"
                                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">WhatsApp Number</label>
                                    <input
                                        type="tel"
                                        maxLength={10}
                                        value={whatsappNumber}
                                        onChange={(e) => setWhatsappNumber(e.target.value.replace(/\D/g, '').substring(0, 10))}
                                        placeholder="10-digit WhatsApp"
                                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                                    />
                                </div>
                            </div>

                            <button
                                onClick={validateStep1}
                                className="w-full bg-[#E83A30] hover:bg-[#d03326] text-white font-bold rounded-xl py-3.5 flex items-center justify-center gap-2 shadow-lg shadow-[#E83A30]/20 transition-all text-sm mt-8"
                            >
                                Continue to Payouts <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="flex items-center gap-3 border-b border-gray-100 pb-4 mb-6">
                                <Landmark className="w-5 h-5 text-[#E83A30]" />
                                <h2 className="text-xl font-black text-gray-900">Payout Details</h2>
                            </div>

                            <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 text-xs text-orange-800 flex items-start gap-3">
                                <ShieldCheck className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                                <p className="leading-relaxed">
                                    Double-check your UPI ID and payment details carefully. Payouts are made manually by the team directly to your account immediately after listing verification.
                                </p>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Name on Bank Account</label>
                                <input
                                    type="text"
                                    value={bankAccountName}
                                    onChange={(e) => setBankAccountName(e.target.value)}
                                    placeholder="Enter exact name registered in bank"
                                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">UPI ID</label>
                                <input
                                    type="text"
                                    value={upiId}
                                    onChange={(e) => setUpiId(e.target.value)}
                                    placeholder="username@bank / upiid@upi"
                                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">PhonePe Number (Optional)</label>
                                <input
                                    type="tel"
                                    maxLength={10}
                                    value={phonepeNumber}
                                    onChange={(e) => setPhonepeNumber(e.target.value.replace(/\D/g, '').substring(0, 10))}
                                    placeholder="10-digit mobile number linked to PhonePe"
                                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                                />
                            </div>

                            <div className="flex gap-4 pt-6">
                                <button
                                    onClick={() => setStep(1)}
                                    className="px-6 py-3.5 rounded-xl font-bold border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors text-sm"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={validateStep2}
                                    className="flex-1 bg-[#E83A30] hover:bg-[#d03326] text-white font-bold rounded-xl py-3.5 flex items-center justify-center gap-2 shadow-lg shadow-[#E83A30]/20 transition-all text-sm"
                                >
                                    Confirm Details <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="flex items-center gap-3 border-b border-gray-100 pb-4 mb-6">
                                <CheckCircle2 className="w-5 h-5 text-green-600" />
                                <h2 className="text-xl font-black text-gray-900">Review & Confirm</h2>
                            </div>

                            <p className="text-sm text-gray-500 leading-relaxed">
                                Please double check and confirm your payout details below. Once confirmed, you will be taken to your dashboard to list rooms and claim payouts.
                            </p>

                            <div className="bg-gray-50 rounded-xl border border-gray-100 p-5 space-y-4 text-sm">
                                <div className="grid grid-cols-3 gap-1 border-b border-gray-200/50 pb-2">
                                    <span className="font-bold text-gray-400 text-xs uppercase">Name</span>
                                    <span className="col-span-2 font-semibold text-gray-800">{fullName}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-1 border-b border-gray-200/50 pb-2">
                                    <span className="font-bold text-gray-400 text-xs uppercase">Profession</span>
                                    <span className="col-span-2 font-semibold text-gray-800">{profession}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-1 border-b border-gray-200/50 pb-2">
                                    <span className="font-bold text-gray-400 text-xs uppercase">Contact</span>
                                    <span className="col-span-2 font-semibold text-gray-800">{contactNumber}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-1 border-b border-gray-200/50 pb-2">
                                    <span className="font-bold text-gray-400 text-xs uppercase">Bank Name</span>
                                    <span className="col-span-2 font-semibold text-gray-800">{bankAccountName}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-1">
                                    <span className="font-bold text-gray-400 text-xs uppercase">UPI ID</span>
                                    <span className="col-span-2 font-black text-[#E83A30] tracking-tight">{upiId}</span>
                                </div>
                            </div>

                            {isSubmitting && uploadProgress > 0 && (
                                <div className="space-y-2 pt-4">
                                    <div className="flex justify-between text-xs font-bold text-orange-700">
                                        <span>Saving referrers profile...</span>
                                        <span>{uploadProgress}%</span>
                                    </div>
                                    <div className="w-full bg-orange-100 rounded-full h-2 overflow-hidden">
                                        <div className="bg-[#E83A30] h-2 rounded-full transition-all duration-300 ease-out" style={{ width: `${uploadProgress}%` }}></div>
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-4 pt-6">
                                <button
                                    onClick={() => setStep(2)}
                                    disabled={isSubmitting}
                                    className="px-6 py-3.5 rounded-xl font-bold border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50 text-sm"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={handleOnboardingSubmit}
                                    disabled={isSubmitting}
                                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl py-3.5 flex items-center justify-center gap-2 shadow-lg shadow-green-600/20 transition-all disabled:opacity-50 text-sm"
                                >
                                    {isSubmitting ? 'Registering...' : 'Confirm & Save'} <CheckCircle2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
