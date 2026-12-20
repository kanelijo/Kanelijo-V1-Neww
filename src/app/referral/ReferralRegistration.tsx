'use client'

import React, { useState, useRef, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { ShieldCheck, ArrowRight, Upload, FileText, CheckCircle2, User, Landmark, Heart } from 'lucide-react'
import { registerReferrer } from './actions'
import { createClient } from '@/utils/supabase/client'
import { validateUpiId } from '@/lib/referral-constants'

export default function ReferralRegistration({
    user,
    initialProfile,
    onComplete,
}: {
    user: any
    initialProfile?: any
    onComplete: (profile: any) => void
}) {
    const router = useRouter()
    const supabase = useMemo(() => createClient(), [])
    const userId = user?.id ?? null
    const [step, setStep] = useState(1)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errors, setErrors] = useState<string[]>([])

    // Onboarding Form State
    const [fullName, setFullName] = useState(initialProfile?.full_name || '')
    const [address, setAddress] = useState('')
    const [profession, setProfession] = useState('Student')
    const [whatsappNumber, setWhatsappNumber] = useState(initialProfile?.phone || '')
    const [contactNumber, setContactNumber] = useState(initialProfile?.phone || '')
    
    // File upload
    const [avatarFile, setAvatarFile] = useState<File | null>(null)
    const [avatarPreview, setAvatarPreview] = useState<string | null>(initialProfile?.profile_image || null)
    const [uploadProgress, setUploadProgress] = useState(0)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Payout details
    const [bankAccountName, setBankAccountName] = useState(initialProfile?.full_name || '')
    const [phonepeNumber, setPhonepeNumber] = useState(initialProfile?.phone || '')
    const [upiId, setUpiId] = useState('')

    // Only fetch profile client-side if initialProfile wasn't supplied by SSR
    useEffect(() => {
        if (!userId || initialProfile) return
        const fetchProfileName = async () => {
            const { data } = await supabase
                .from('profiles')
                .select('full_name, phone, profile_image')
                .eq('id', userId)
                .maybeSingle()
            if (data) {
                if (data.full_name) {
                    setFullName(data.full_name)
                    setBankAccountName((prev: string) => prev || data.full_name)
                }
                if (data.phone) {
                    setContactNumber(data.phone)
                    setWhatsappNumber(data.phone)
                    setPhonepeNumber((prev: string) => prev || data.phone)
                }
                if (data.profile_image) setAvatarPreview(data.profile_image)
            }
        }
        fetchProfileName()
    }, [userId, supabase, initialProfile])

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
        if (!validateUpiId(upiId)) errs.push('Please enter a valid UPI ID (for example: name@okhdfcbank).')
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
                address: payload.address,
                profession: payload.profession,
                whatsapp_number: payload.whatsappNumber,
                contact_number: payload.contactNumber,
                bank_account_name: payload.bankAccountName,
                phonepe_number: payload.phonepeNumber,
                upi_id: payload.upiId.trim(),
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
        <div className="min-h-[calc(100vh-3.5rem)] pt-4 sm:pt-8 pb-16 bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col items-center">
            <div className="w-full max-w-xl px-4">
                
                {/* Process Stepper */}
                <div className="flex items-center justify-between mb-6 px-2 text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
                    <span className={`pb-2 border-b-2 transition-colors duration-300 ${step >= 1 ? 'border-[#FF9F0A] text-[var(--text-primary)]' : 'border-transparent'}`}>
                        1. Personal Details
                    </span>
                    <ArrowRight className="w-4 h-4 text-[var(--text-secondary)] opacity-50" />
                    <span className={`pb-2 border-b-2 transition-colors duration-300 ${step >= 2 ? 'border-[#FF9F0A] text-[var(--text-primary)]' : 'border-transparent'}`}>
                        2. Payout Details
                    </span>
                    <ArrowRight className="w-4 h-4 text-[var(--text-secondary)] opacity-50" />
                    <span className={`pb-2 border-b-2 transition-colors duration-300 ${step >= 3 ? 'border-[#FF9F0A] text-[var(--text-primary)]' : 'border-transparent'}`}>
                        3. Review &amp; Confirm
                    </span>
                </div>

                <div className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)] p-6 md:p-8 relative overflow-hidden">
                    
                    {/* Error Alerts */}
                    {errors.length > 0 && (
                        <div className="mb-5 bg-[#FF375F]/12 border border-[#FF375F]/25 rounded-xl p-3.5 flex flex-col gap-1 animate-in fade-in duration-200">
                            {errors.map((err, idx) => (
                                <p key={idx} className="text-[#FF375F] text-xs font-semibold flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF375F]"></span>
                                    {err}
                                </p>
                            ))}
                        </div>
                    )}

                    {step === 1 && (
                        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-300">
                            <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] pb-3.5 mb-5">
                                <User className="w-4 h-4 text-[#FF9F0A]" />
                                <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">Personal Information</h2>
                            </div>

                            <div className="flex flex-col items-center mb-4">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileSelect}
                                    className="hidden"
                                />
                                <div 
                                    onClick={() => fileInputRef.current?.click()}
                                    className="relative w-20 h-20 rounded-full border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] flex items-center justify-center cursor-pointer group hover:border-[#FF9F0A] transition-colors overflow-hidden"
                                >
                                    {avatarPreview ? (
                                        <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        <Upload className="w-5 h-5 text-[var(--text-secondary)] group-hover:text-[#FF9F0A] transition-colors" />
                                    )}
                                </div>
                                <span className="text-xs text-[var(--text-secondary)] font-medium mt-2">Upload Profile Photo</span>
                            </div>

                            <div>
                                <label className="block text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Full Name</label>
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="Enter your registered name"
                                    className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] text-sm rounded-lg px-3 focus:outline-none focus:border-[#FF9F0A] transition-colors"
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Current Profession</label>
                                <select
                                    value={profession}
                                    onChange={(e) => setProfession(e.target.value)}
                                    className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-sm rounded-lg px-3 focus:outline-none focus:border-[#FF9F0A] transition-colors cursor-pointer"
                                >
                                    <option value="Student">Student</option>
                                    <option value="Working Professional">Working Professional</option>
                                    <option value="Agent">Real Estate Agent</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Address</label>
                                <textarea
                                    rows={2}
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    placeholder="Your current residence address"
                                    className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-[#FF9F0A] transition-colors resize-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Contact Number</label>
                                    <input
                                        type="tel"
                                        maxLength={10}
                                        value={contactNumber}
                                        onChange={(e) => setContactNumber(e.target.value.replace(/\D/g, '').substring(0, 10))}
                                        placeholder="10-digit number"
                                        className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] text-sm rounded-lg px-3 tabular-nums focus:outline-none focus:border-[#FF9F0A] transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">WhatsApp Number</label>
                                    <input
                                        type="tel"
                                        maxLength={10}
                                        value={whatsappNumber}
                                        onChange={(e) => setWhatsappNumber(e.target.value.replace(/\D/g, '').substring(0, 10))}
                                        placeholder="10-digit WhatsApp"
                                        className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] text-sm rounded-lg px-3 tabular-nums focus:outline-none focus:border-[#FF9F0A] transition-colors"
                                    />
                                </div>
                            </div>

                            <button
                                onClick={validateStep1}
                                className="w-full h-10 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-all text-xs mt-4"
                            >
                                Continue to Payouts <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] pb-3.5 mb-5">
                                <Landmark className="w-4 h-4 text-[#FF9F0A]" />
                                <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">Payout Details</h2>
                            </div>

                            <div className="bg-[#FF9F0A]/10 border border-[#FF9F0A]/25 rounded-xl p-3.5 text-xs text-[var(--text-primary)] flex items-start gap-3">
                                <ShieldCheck className="w-4 h-4 text-[#FF9F0A] flex-shrink-0 mt-0.5" />
                                <p className="leading-relaxed text-[var(--text-secondary)]">
                                    Double-check your UPI ID and payment details carefully. Payouts are made manually by the team directly to your account immediately after listing verification.
                                </p>
                            </div>

                            <div>
                                <label className="block text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Name on Bank Account</label>
                                <input
                                    type="text"
                                    value={bankAccountName}
                                    onChange={(e) => setBankAccountName(e.target.value)}
                                    placeholder="Enter exact name registered in bank"
                                    className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] text-sm rounded-lg px-3 focus:outline-none focus:border-[#FF9F0A] transition-colors"
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">UPI ID</label>
                                <input
                                    type="text"
                                    value={upiId}
                                    onChange={(e) => setUpiId(e.target.value)}
                                    placeholder="username@bank / upiid@upi"
                                    className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] text-sm rounded-lg px-3 focus:outline-none focus:border-[#FF9F0A] transition-colors"
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">PhonePe Number (Optional)</label>
                                <input
                                    type="tel"
                                    maxLength={10}
                                    value={phonepeNumber}
                                    onChange={(e) => setPhonepeNumber(e.target.value.replace(/\D/g, '').substring(0, 10))}
                                    placeholder="10-digit mobile number linked to PhonePe"
                                    className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] text-sm rounded-lg px-3 tabular-nums focus:outline-none focus:border-[#FF9F0A] transition-colors"
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => setStep(1)}
                                    className="h-9 px-5 rounded-lg font-semibold border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors text-xs"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={validateStep2}
                                    className="flex-1 h-9 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-all text-xs"
                                >
                                    Confirm Details <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] pb-3.5 mb-5">
                                <CheckCircle2 className="w-4 h-4 text-[#30D158]" />
                                <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">Review &amp; Confirm</h2>
                            </div>

                            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                                Please double check and confirm your payout details below. Once confirmed, you will be taken to your dashboard to list rooms and claim payouts.
                            </p>

                            <div className="bg-[var(--bg-canvas)] rounded-xl border border-[var(--border-subtle)] p-4 space-y-3 text-xs">
                                <div className="grid grid-cols-3 gap-2 border-b border-[var(--border-subtle)] pb-2">
                                    <span className="font-semibold text-[var(--text-secondary)] text-[11px] uppercase">Name</span>
                                    <span className="col-span-2 font-semibold text-[var(--text-primary)]">{fullName}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2 border-b border-[var(--border-subtle)] pb-2">
                                    <span className="font-semibold text-[var(--text-secondary)] text-[11px] uppercase">Profession</span>
                                    <span className="col-span-2 font-semibold text-[var(--text-primary)]">{profession}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2 border-b border-[var(--border-subtle)] pb-2">
                                    <span className="font-semibold text-[var(--text-secondary)] text-[11px] uppercase">Contact</span>
                                    <span className="col-span-2 font-semibold text-[var(--text-primary)] tabular-nums">{contactNumber}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2 border-b border-[var(--border-subtle)] pb-2">
                                    <span className="font-semibold text-[var(--text-secondary)] text-[11px] uppercase">Bank Name</span>
                                    <span className="col-span-2 font-semibold text-[var(--text-primary)]">{bankAccountName}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    <span className="font-semibold text-[var(--text-secondary)] text-[11px] uppercase">UPI ID</span>
                                    <span className="col-span-2 font-semibold text-[#FF9F0A] font-mono">{upiId}</span>
                                </div>
                            </div>

                            {isSubmitting && uploadProgress > 0 && (
                                <div className="space-y-2 pt-2">
                                    <div className="flex justify-between text-xs font-semibold text-[#FF9F0A] tabular-nums">
                                        <span>Saving referrers profile...</span>
                                        <span>{uploadProgress}%</span>
                                    </div>
                                    <div className="w-full bg-[var(--border-subtle)] rounded-full h-1.5 overflow-hidden">
                                        <div className="bg-gradient-to-r from-[#FF9F0A] to-[#FF375F] h-1.5 rounded-full transition-all duration-300 ease-out" style={{ width: `${uploadProgress}%` }}></div>
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => setStep(2)}
                                    disabled={isSubmitting}
                                    className="h-9 px-5 rounded-lg font-semibold border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors disabled:opacity-50 text-xs"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={handleOnboardingSubmit}
                                    disabled={isSubmitting}
                                    className="flex-1 h-9 bg-[#30D158] hover:brightness-105 text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 text-xs"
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
