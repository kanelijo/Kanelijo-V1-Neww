'use client'

import React, { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ShieldCheck, ArrowRight, Upload, CheckCircle2, User, Landmark } from 'lucide-react'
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

    const inputClass =
        'w-full h-10 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] text-sm rounded-xl px-3.5 focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors'

    return (
        <div className="min-h-[calc(100vh-3.5rem)] pt-6 sm:pt-10 pb-16 bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col items-center">
            <div className="w-full max-w-xl px-4">

                {/* Clean Intro Card */}
                <div className="rounded-2xl bg-[var(--tint-peach)] border border-[#D99B84]/30 p-5 mb-6">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B] mb-1">
                        Kanelijo referrals
                    </p>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        Know an owner with a room to list? Earn ₹5 for your first verified referral and ₹100 total at ten.
                    </p>
                </div>

                {/* Process Stepper */}
                <div className="flex items-center justify-between mb-5 px-2 text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
                    <span className={`pb-2 border-b-2 transition-colors ${step >= 1 ? 'border-[#B24B2B] text-[var(--text-primary)]' : 'border-transparent'}`}>
                        1. Details
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--text-secondary)] opacity-50" />
                    <span className={`pb-2 border-b-2 transition-colors ${step >= 2 ? 'border-[#B24B2B] text-[var(--text-primary)]' : 'border-transparent'}`}>
                        2. Payout
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--text-secondary)] opacity-50" />
                    <span className={`pb-2 border-b-2 transition-colors ${step >= 3 ? 'border-[#B24B2B] text-[var(--text-primary)]' : 'border-transparent'}`}>
                        3. Confirm
                    </span>
                </div>

                <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-6 md:p-8">

                    {errors.length > 0 && (
                        <div className="mb-5 bg-[#FDF2F2] dark:bg-[#2A1717] border border-[#E6B8B8] dark:border-[#633232] rounded-xl p-3.5 flex flex-col gap-1">
                            {errors.map((err, idx) => (
                                <p key={idx} className="text-[#B43B3B] dark:text-[#F28B82] text-xs font-medium flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#B43B3B] dark:bg-[#F28B82]"></span>
                                    {err}
                                </p>
                            ))}
                        </div>
                    )}

                    {step === 1 && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] pb-3.5 mb-4">
                                <User className="w-4 h-4 text-[#B24B2B] dark:text-[#E07A5B]" />
                                <h2 className="text-base font-semibold tracking-[-0.015em] text-[var(--text-primary)]">Personal details</h2>
                            </div>

                            <div className="flex flex-col items-center mb-3">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileSelect}
                                    className="hidden"
                                />
                                <div
                                    onClick={() => fileInputRef.current?.click()}
                                    className="relative w-20 h-20 rounded-full border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] flex items-center justify-center cursor-pointer group hover:border-[#B24B2B] transition-colors overflow-hidden"
                                >
                                    {avatarPreview ? (
                                        <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        <Upload className="w-5 h-5 text-[var(--text-secondary)] group-hover:text-[#B24B2B] transition-colors" />
                                    )}
                                </div>
                                <span className="text-xs text-[var(--text-secondary)] font-medium mt-2">Upload photo</span>
                            </div>

                            <div>
                                <label className="block text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Full Name</label>
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="Your full name"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Profession</label>
                                <select
                                    value={profession}
                                    onChange={(e) => setProfession(e.target.value)}
                                    className={`${inputClass} cursor-pointer`}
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
                                    placeholder="Current city and area"
                                    className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors resize-none"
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
                                        className={`${inputClass} tabular-nums`}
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
                                        className={`${inputClass} tabular-nums`}
                                    />
                                </div>
                            </div>

                            <button
                                onClick={validateStep1}
                                className="w-full h-10 bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-[#E5E4DF] font-medium rounded-full flex items-center justify-center gap-2 transition-colors text-xs mt-3"
                            >
                                Continue to Payout <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] pb-3.5 mb-4">
                                <Landmark className="w-4 h-4 text-[#B24B2B] dark:text-[#E07A5B]" />
                                <h2 className="text-base font-semibold tracking-[-0.015em] text-[var(--text-primary)]">Payout details</h2>
                            </div>

                            <div className="bg-[var(--tint-peach)] border border-[#D99B84]/30 rounded-xl p-3.5 text-xs flex items-start gap-2.5">
                                <ShieldCheck className="w-4 h-4 text-[#B24B2B] dark:text-[#E07A5B] flex-shrink-0 mt-0.5" />
                                <p className="leading-relaxed text-[var(--text-secondary)]">
                                    Double-check your UPI ID. Payouts are sent directly once your listing is verified.
                                </p>
                            </div>

                            <div>
                                <label className="block text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Name on Bank Account</label>
                                <input
                                    type="text"
                                    value={bankAccountName}
                                    onChange={(e) => setBankAccountName(e.target.value)}
                                    placeholder="Exact name registered in bank"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">UPI ID</label>
                                <input
                                    type="text"
                                    value={upiId}
                                    onChange={(e) => setUpiId(e.target.value)}
                                    placeholder="username@bank / upiid@upi"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">PhonePe Number (Optional)</label>
                                <input
                                    type="tel"
                                    maxLength={10}
                                    value={phonepeNumber}
                                    onChange={(e) => setPhonepeNumber(e.target.value.replace(/\D/g, '').substring(0, 10))}
                                    placeholder="10-digit PhonePe number"
                                    className={`${inputClass} tabular-nums`}
                                />
                            </div>

                            <div className="flex gap-3 pt-3">
                                <button
                                    onClick={() => setStep(1)}
                                    className="h-10 px-5 rounded-full font-medium border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors text-xs"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={validateStep2}
                                    className="flex-1 h-10 bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-[#E5E4DF] font-medium rounded-full flex items-center justify-center gap-2 transition-colors text-xs"
                                >
                                    Review Details <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] pb-3.5 mb-4">
                                <CheckCircle2 className="w-4 h-4 text-[#4B6B46] dark:text-[#8FB888]" />
                                <h2 className="text-base font-semibold tracking-[-0.015em] text-[var(--text-primary)]">Review &amp; confirm</h2>
                            </div>

                            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                                Confirm your payout details below to open your referral dashboard.
                            </p>

                            <div className="bg-[var(--bg-canvas)] rounded-xl border border-[var(--border-subtle)] p-4 space-y-2.5 text-xs">
                                <div className="grid grid-cols-3 gap-2 border-b border-[var(--border-subtle)] pb-2">
                                    <span className="font-semibold text-[var(--text-secondary)] text-[11px] uppercase">Name</span>
                                    <span className="col-span-2 font-medium text-[var(--text-primary)]">{fullName}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2 border-b border-[var(--border-subtle)] pb-2">
                                    <span className="font-semibold text-[var(--text-secondary)] text-[11px] uppercase">Profession</span>
                                    <span className="col-span-2 font-medium text-[var(--text-primary)]">{profession}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2 border-b border-[var(--border-subtle)] pb-2">
                                    <span className="font-semibold text-[var(--text-secondary)] text-[11px] uppercase">Contact</span>
                                    <span className="col-span-2 font-medium text-[var(--text-primary)] tabular-nums">{contactNumber}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2 border-b border-[var(--border-subtle)] pb-2">
                                    <span className="font-semibold text-[var(--text-secondary)] text-[11px] uppercase">Bank Name</span>
                                    <span className="col-span-2 font-medium text-[var(--text-primary)]">{bankAccountName}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    <span className="font-semibold text-[var(--text-secondary)] text-[11px] uppercase">UPI ID</span>
                                    <span className="col-span-2 font-semibold text-[#B24B2B] dark:text-[#E07A5B] font-mono">{upiId}</span>
                                </div>
                            </div>

                            {isSubmitting && uploadProgress > 0 && (
                                <div className="space-y-2 pt-2">
                                    <div className="flex justify-between text-xs font-medium text-[#B24B2B] dark:text-[#E07A5B] tabular-nums">
                                        <span>Saving profile...</span>
                                        <span>{uploadProgress}%</span>
                                    </div>
                                    <div className="w-full bg-[var(--border-subtle)] rounded-full h-1.5 overflow-hidden">
                                        <div className="bg-[#B24B2B] h-1.5 rounded-full transition-all duration-300 ease-out" style={{ width: `${uploadProgress}%` }}></div>
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-3 pt-3">
                                <button
                                    onClick={() => setStep(2)}
                                    disabled={isSubmitting}
                                    className="h-10 px-5 rounded-full font-medium border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors disabled:opacity-50 text-xs"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={handleOnboardingSubmit}
                                    disabled={isSubmitting}
                                    className="flex-1 h-10 bg-[#B24B2B] hover:bg-[#9C3F23] text-white font-medium rounded-full flex items-center justify-center gap-2 transition-colors disabled:opacity-50 text-xs"
                                >
                                    {isSubmitting ? 'Saving...' : 'Confirm & Save'} <CheckCircle2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
