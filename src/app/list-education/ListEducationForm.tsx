'use client'

import { useState, useRef } from 'react'
import { MapPin, CheckCircle2, ChevronRight, ChevronLeft, Upload, Camera, X, GraduationCap, BookOpen, Book, PenTool, ShoppingBag } from 'lucide-react'
import dynamic from 'next/dynamic'
import imageCompression from 'browser-image-compression'
import { submitEducationListing } from './actions'

const LocationPickerMap = dynamic(() => import('@/components/maps/LocationPickerMap'), {
    ssr: false,
    loading: () => (
        <div className="w-full h-[400px] flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-secondary)] text-sm font-medium border border-[var(--border-subtle)] rounded-xl">
            <div className="w-7 h-7 rounded-full border-2 border-[var(--border-subtle)] border-t-[#B24B2B] animate-spin mr-3"></div>
            Loading location picker...
        </div>
    )
})

const CATEGORIES = [
    { id: 'library', label: 'Library', icon: BookOpen, desc: 'Quiet study spaces, Wi-Fi, AC' },
    { id: 'coaching', label: 'Coaching', icon: Book, desc: 'JEE, NEET, Board, Govt Exams' },
    { id: 'school', label: 'School', icon: GraduationCap, desc: 'CBSE, ICSE, MP Board' },
    { id: 'stationary', label: 'Stationary', icon: PenTool, desc: 'Books, Engineering Supplies' },
    { id: 'shop', label: 'Shop / Services', icon: ShoppingBag, desc: 'Tiffins, Groceries, Electronics' },
]

export default function ListEducationForm() {
    const [step, setStep] = useState(1)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errors, setErrors] = useState<string[]>([])
    
    // Form State
    const [category, setCategory] = useState('')
    
    // Step 2: Common Details
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [contact, setContact] = useState('')
    const [whatsapp, setWhatsapp] = useState('')
    const [address, setAddress] = useState('')
    const [latitude, setLatitude] = useState('')
    const [longitude, setLongitude] = useState('')
    const [locationStatus, setLocationStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
    const [timings, setTimings] = useState('')
    const [instagram, setInstagram] = useState('')
    const [youtube, setYoutube] = useState('')
    const [hasCctv, setHasCctv] = useState(false)
    
    const [servicesText, setServicesText] = useState('')
    const [servicesTags, setServicesTags] = useState<string[]>([])

    // Step 3: Specific Details
    const [specificDetails, setSpecificDetails] = useState<Record<string, string>>({})

    // Step 4: Images
    const [imageFiles, setImageFiles] = useState<File[]>([])
    const [imagePreviews, setImagePreviews] = useState<string[]>([])
    const [uploadProgress, setUploadProgress] = useState(0)

    const fileInputRef = useRef<HTMLInputElement>(null)
    const cameraInputRef = useRef<HTMLInputElement>(null)

    const handleSpecificChange = (key: string, value: string) => {
        setSpecificDetails(prev => ({ ...prev, [key]: value }))
    }

    const addServiceTag = () => {
        if (!servicesText.trim()) return
        if (!servicesTags.includes(servicesText.trim())) {
            setServicesTags(prev => [...prev, servicesText.trim()])
        }
        setServicesText('')
    }

    const removeServiceTag = (tag: string) => {
        setServicesTags(prev => prev.filter(t => t !== tag))
    }

    const validateStep = (currentStep: number) => {
        setErrors([])
        const newErrors = []

        if (currentStep === 1) {
            if (!category) newErrors.push('Please select a category.')
        } else if (currentStep === 2) {
            if (!name.trim()) newErrors.push('Business Name is required.')
            if (!contact.trim()) newErrors.push('Contact Number is required.')
            if (!address.trim()) newErrors.push('Address is required.')
            if (!latitude || !longitude) newErrors.push('Location Pin is required.')
        } else if (currentStep === 3) {
            // Basic validation for specific fields
            if (category === 'library') {
                if (!specificDetails.seatingCapacity) newErrors.push('Seating Capacity is required.')
            } else if (category === 'coaching') {
                if (!specificDetails.targetExams) newErrors.push('Target Exams/Classes is required.')
            }
        } else if (currentStep === 4) {
            if (imageFiles.length < 1) newErrors.push('At least 1 photo is required.')
        }

        if (newErrors.length > 0) {
            setErrors(newErrors)
            window.scrollTo({ top: 0, behavior: 'smooth' })
            return false
        }
        return true
    }

    const nextStep = () => {
        if (validateStep(step)) setStep(s => Math.min(s + 1, 4))
    }

    const prevStep = () => {
        setErrors([])
        setStep(s => Math.max(s - 1, 1))
    }

    // ---- GEOLOCATION ----
    const handleGetLocation = () => {
        setLocationStatus('loading')
        if ('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLatitude(position.coords.latitude.toString())
                    setLongitude(position.coords.longitude.toString())
                    setLocationStatus('success')
                },
                () => setLocationStatus('error'),
                { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
            )
        } else {
            setLocationStatus('error')
        }
    }

    // ---- IMAGE HANDLING ----
    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || [])
        if (files.length === 0) return

        const remaining = 5 - imageFiles.length
        const newFiles = files.slice(0, remaining)

        newFiles.forEach((file) => {
            const reader = new FileReader()
            reader.onloadend = () => setImagePreviews((prev) => [...prev, reader.result as string])
            reader.readAsDataURL(file)
        })

        setImageFiles((prev) => [...prev, ...newFiles])
        e.target.value = ''
    }

    const removeImage = (index: number) => {
        setImageFiles((prev) => prev.filter((_, i) => i !== index))
        setImagePreviews((prev) => prev.filter((_, i) => i !== index))
    }

    // ---- SUBMIT ----
    const handleSubmit = async () => {
        if (!validateStep(4)) return
        
        setIsSubmitting(true)
        setErrors([])

        try {
            // Upload to Cloudinary
            let imageUrls: string[] = []

            if (imageFiles.length > 0) {
                setUploadProgress(0)
                const signRes = await fetch('/api/cloudinary-sign');
                if (!signRes.ok) throw new Error('Failed to securely contact image server.')
                
                const { timestamp, signature, folder, apiKey, cloudName } = await signRes.json();

                const uploadPromises = imageFiles.map(async (file) => {
                    const compressedFile = await imageCompression(file, {
                        maxSizeMB: 0.8,
                        maxWidthOrHeight: 1200,
                        useWebWorker: true,
                        fileType: 'image/jpeg'
                    });
                    
                    setUploadProgress(prev => Math.min(prev + (50 / imageFiles.length), 50));

                    const uploadData = new FormData();
                    uploadData.append('file', compressedFile);
                    uploadData.append('api_key', apiKey);
                    uploadData.append('timestamp', timestamp);
                    uploadData.append('signature', signature);
                    uploadData.append('folder', folder);

                    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                        method: 'POST',
                        body: uploadData,
                    });

                    if (!res.ok) throw new Error('Image Upload failed');
                    const uploadResult = await res.json();
                    
                    setUploadProgress(prev => Math.min(prev + (50 / imageFiles.length), 100));
                    return uploadResult.secure_url.replace('/upload/', '/upload/f_auto,q_auto,w_1200/');
                });

                imageUrls = await Promise.all(uploadPromises);
            }

            // Prepare Data
            const formData = new FormData()
            formData.append('category', category)
            formData.append('name', name.trim())
            formData.append('description', description.trim())
            formData.append('contact_number', contact.trim())
            formData.append('whatsapp_number', whatsapp.trim())
            formData.append('address', address.trim())
            formData.append('latitude', latitude)
            formData.append('longitude', longitude)
            formData.append('timings', timings)
            formData.append('instagram_handle', instagram)
            formData.append('youtube_handle', youtube)
            formData.append('has_cctv', hasCctv.toString())
            formData.append('services_tags', JSON.stringify(servicesTags))
            formData.append('images', JSON.stringify(imageUrls))
            formData.append('specific_details', JSON.stringify(specificDetails))

            const result = await submitEducationListing(formData)
            
            if (result.success) {
                window.location.href = `/education?category=${result.category}&submitted=true`
            }
        } catch (err: any) {
            setErrors([err.message || 'Something went wrong.'])
            setIsSubmitting(false)
            setUploadProgress(0)
            window.scrollTo({ top: 0, behavior: 'smooth' })
        }
    }

    return (
        <form className="max-w-4xl mx-auto" onSubmit={e => e.preventDefault()}>

            {/* Step Indicators */}
            <div className="flex items-center justify-between mb-8 relative">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-[var(--border-subtle)] rounded-full z-0">
                    <div className="h-full bg-[#B24B2B] rounded-full transition-all duration-500 ease-out" style={{ width: `${((step - 1) / 3) * 100}%` }}></div>
                </div>
                {[1, 2, 3, 4].map((num) => (
                    <div key={num} className={`relative z-10 w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm tabular-nums transition-colors ${step >= num ? 'bg-[#B24B2B] text-white' : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-strong)]'}`}>
                        {step > num ? <CheckCircle2 className="w-4 h-4" /> : num}
                    </div>
                ))}
            </div>

            {/* Error Messages */}
            {errors.length > 0 && (
                <div className="mb-6 p-4 bg-[#FDF2F2] dark:bg-[#2A1717] rounded-xl border border-[#E6B8B8] dark:border-[#633232]">
                    <ul className="list-disc pl-5 text-sm text-[#B43B3B] dark:text-[#F28B82] font-medium space-y-1">
                        {errors.map((err, i) => <li key={i}>{err}</li>)}
                    </ul>
                </div>
            )}

            {/* STEP 1: Select Category */}
            <div className={step === 1 ? "space-y-4" : "hidden"}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {CATEGORIES.map((cat) => {
                        const Icon = cat.icon
                        const isSelected = category === cat.id
                        return (
                            <div
                                key={cat.id}
                                onClick={() => setCategory(cat.id)}
                                className={`cursor-pointer border rounded-xl p-5 flex items-start gap-4 transition-colors ${isSelected ? 'border-[#B24B2B] bg-[var(--tint-peach)]' : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface)]'}`}
                            >
                                <div className={`p-3 rounded-xl transition-colors ${isSelected ? 'bg-[#B24B2B] text-white' : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'}`}>
                                    <Icon className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="font-semibold tracking-[-0.01em] text-[var(--text-primary)]">{cat.label}</h3>
                                    <p className="text-xs text-[var(--text-secondary)] mt-1">{cat.desc}</p>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* STEP 2: Common Details */}
            <div className={step === 2 ? "space-y-4" : "hidden"}>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Business / Institute Name <span className="text-[#B43B3B] dark:text-[#F28B82]">*</span></label>
                        <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="e.g., Saraswati Library" className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors" />
                    </div>

                    <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Description</label>
                        <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} placeholder="Describe your service and facilities..." className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors resize-none"></textarea>
                    </div>

                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Contact Number <span className="text-[#B43B3B] dark:text-[#F28B82]">*</span></label>
                        <input type="tel" value={contact} onChange={e => setContact(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit number" maxLength={10} className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm tabular-nums focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors" />
                    </div>

                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">WhatsApp Number <span className="text-[var(--text-secondary)] font-normal normal-case">(Optional)</span></label>
                        <input type="tel" value={whatsapp} onChange={e => setWhatsapp(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit number" maxLength={10} className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm tabular-nums focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors" />
                    </div>

                    <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Timings</label>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs text-[var(--text-secondary)] mb-1">Opens at</label>
                                <select value={timings.split(' - ')[0] || ''} onChange={e => setTimings(`${e.target.value} - ${timings.split(' - ')[1] || ''}`)} className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] text-sm">
                                    <option value="">Select time</option>
                                    {['5:00 AM','6:00 AM','7:00 AM','8:00 AM','9:00 AM','10:00 AM','11:00 AM','12:00 PM'].map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs text-[var(--text-secondary)] mb-1">Closes at</label>
                                <select value={timings.split(' - ')[1] || ''} onChange={e => setTimings(`${timings.split(' - ')[0] || ''} - ${e.target.value}`)} className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] text-sm">
                                    <option value="">Select time</option>
                                    {['6:00 PM','7:00 PM','8:00 PM','9:00 PM','10:00 PM','11:00 PM','12:00 AM','1:00 AM','2:00 AM'].map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 bg-[var(--bg-canvas)] p-4 rounded-xl border border-[var(--border-subtle)] mt-auto">
                        <input type="checkbox" id="cctv" checked={hasCctv} onChange={e => setHasCctv(e.target.checked)} className="w-4 h-4 accent-[#B24B2B] rounded" />
                        <label htmlFor="cctv" className="text-sm font-medium text-[var(--text-primary)] cursor-pointer">Security / CCTV Cameras Installed?</label>
                    </div>

                    <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Full Address <span className="text-[#B43B3B] dark:text-[#F28B82]">*</span></label>
                        <input type="text" value={address} onChange={e => setAddress(e.target.value)} placeholder="Street, Landmark, Area" className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors" />
                    </div>
                </div>

                {/* Map Location */}
                <div className="pt-2">
                    <div className="flex items-center justify-between mb-2">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Pinpoint Exact Location <span className="text-[#B43B3B] dark:text-[#F28B82]">*</span></label>
                        <button type="button" onClick={handleGetLocation} className="text-xs font-semibold text-[#B24B2B] dark:text-[#E07A5B] bg-[var(--tint-peach)] hover:opacity-90 px-3 h-8 rounded-full border border-[#D99B84]/30 transition-opacity flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5" /> Use Current Location
                        </button>
                    </div>
                    <div className="w-full -mx-5 sm:mx-0 sm:w-auto sm:rounded-xl overflow-hidden border border-[var(--border-subtle)]" style={{ height: 320, position: 'relative', zIndex: 0 }}>
                        <LocationPickerMap
                            latitude={latitude}
                            longitude={longitude}
                            onLocationSelect={(lat, lng) => {
                                setLatitude(lat)
                                setLongitude(lng)
                            }}
                        />
                    </div>
                    {latitude && longitude && (
                        <p className="text-xs text-[#4B6B46] dark:text-[#8FB888] font-semibold mt-1.5 flex items-center gap-1 tabular-nums">✓ Location pinned</p>
                    )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[var(--border-subtle)]">
                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Instagram Handle <span className="font-normal normal-case">(Optional)</span></label>
                        <input type="text" value={instagram} onChange={e => setInstagram(e.target.value)} placeholder="@username" className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors" />
                    </div>
                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">YouTube Handle/Link <span className="font-normal normal-case">(Optional)</span></label>
                        <input type="text" value={youtube} onChange={e => setYoutube(e.target.value)} placeholder="Channel link or handle" className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors" />
                    </div>
                </div>
            </div>

            {/* STEP 3: Specific Details */}
            <div className={step === 3 ? "space-y-4" : "hidden"}>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {category === 'library' && (
                        <>
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Seating Capacity <span className="text-[#B43B3B] dark:text-[#F28B82]">*</span></label>
                                <input type="number" value={specificDetails.seatingCapacity || ''} onChange={e => handleSpecificChange('seatingCapacity', e.target.value)} placeholder="e.g. 100" className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm tabular-nums focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors" />
                            </div>
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Cooling System</label>
                                <select value={specificDetails.cooling || ''} onChange={e => handleSpecificChange('cooling', e.target.value)} className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors">
                                    <option value="">Select Cooling</option>
                                    <option value="AC + Fan">AC + Fan</option>
                                    <option value="Cooler + Fan">Cooler + Fan</option>
                                    <option value="Fan Only">Fan Only</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Reserved Seat Fees (Monthly)</label>
                                <input type="number" value={specificDetails.reservedFee || ''} onChange={e => handleSpecificChange('reservedFee', e.target.value)} placeholder="₹" className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm tabular-nums focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors" />
                            </div>
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Unreserved Seat Fees (Monthly)</label>
                                <input type="number" value={specificDetails.unreservedFee || ''} onChange={e => handleSpecificChange('unreservedFee', e.target.value)} placeholder="₹" className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm tabular-nums focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors" />
                            </div>
                            <div className="sm:col-span-2 flex flex-wrap gap-6 mt-2">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={specificDetails.hasWifi === 'true'} onChange={e => handleSpecificChange('hasWifi', e.target.checked.toString())} className="w-4 h-4 accent-[#B24B2B] rounded" />
                                    <span className="font-medium text-sm text-[var(--text-primary)]">Free Wi-Fi</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={specificDetails.hasRoWater === 'true'} onChange={e => handleSpecificChange('hasRoWater', e.target.checked.toString())} className="w-4 h-4 accent-[#B24B2B] rounded" />
                                    <span className="font-medium text-sm text-[var(--text-primary)]">RO Water</span>
                                </label>
                            </div>
                        </>
                    )}

                    {category === 'coaching' && (
                        <>
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Target Exams / Classes <span className="text-[#B43B3B] dark:text-[#F28B82]">*</span></label>
                                <input type="text" value={specificDetails.targetExams || ''} onChange={e => handleSpecificChange('targetExams', e.target.value)} placeholder="e.g. JEE, NEET, 10th Board, UPSC" className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors" />
                            </div>
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Subjects Taught</label>
                                <input type="text" value={specificDetails.subjects || ''} onChange={e => handleSpecificChange('subjects', e.target.value)} placeholder="e.g. Physics, Math, General Studies" className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors" />
                            </div>
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Fees Structure</label>
                                <input type="text" value={specificDetails.fees || ''} onChange={e => handleSpecificChange('fees', e.target.value)} placeholder="e.g. ₹500/mo or ₹5000/course" className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm tabular-nums focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors" />
                            </div>
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Medium</label>
                                <select value={specificDetails.medium || ''} onChange={e => handleSpecificChange('medium', e.target.value)} className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors">
                                    <option value="">Select Medium</option>
                                    <option value="English">English</option>
                                    <option value="Hindi">Hindi</option>
                                    <option value="Both (Bilingual)">Both (Bilingual)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Average Batch Size</label>
                                <input type="text" value={specificDetails.batchSize || ''} onChange={e => handleSpecificChange('batchSize', e.target.value)} placeholder="e.g. 30 students" className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors" />
                            </div>
                            <div className="flex items-center gap-6 mt-6">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={specificDetails.demoClasses === 'true'} onChange={e => handleSpecificChange('demoClasses', e.target.checked.toString())} className="w-4 h-4 accent-[#B24B2B] rounded" />
                                    <span className="font-medium text-sm text-[var(--text-primary)]">Free Demo Classes</span>
                                </label>
                            </div>
                        </>
                    )}

                    {category === 'school' && (
                        <>
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Board Affiliation</label>
                                <select value={specificDetails.board || ''} onChange={e => handleSpecificChange('board', e.target.value)} className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors">
                                    <option value="">Select Board</option>
                                    <option value="CBSE">CBSE</option>
                                    <option value="MP Board">MP Board</option>
                                    <option value="ICSE">ICSE</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Classes Available</label>
                                <input type="text" value={specificDetails.classes || ''} onChange={e => handleSpecificChange('classes', e.target.value)} placeholder="e.g. Nursery to 12th" className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors" />
                            </div>
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Medium</label>
                                <select value={specificDetails.medium || ''} onChange={e => handleSpecificChange('medium', e.target.value)} className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors">
                                    <option value="">Select Medium</option>
                                    <option value="English">English</option>
                                    <option value="Hindi">Hindi</option>
                                    <option value="Both (Bilingual)">Both (Bilingual)</option>
                                </select>
                            </div>
                        </>
                    )}

                    {category === 'stationary' && (
                        <>
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Key Items Sold</label>
                                <input type="text" value={specificDetails.items || ''} onChange={e => handleSpecificChange('items', e.target.value)} placeholder="e.g. Note books, Engineering Supplies, Exam Books" className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors" />
                            </div>
                            <div className="flex items-center gap-6 mt-6">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={specificDetails.hasPrint === 'true'} onChange={e => handleSpecificChange('hasPrint', e.target.checked.toString())} className="w-4 h-4 accent-[#B24B2B] rounded" />
                                    <span className="font-medium text-sm text-[var(--text-primary)]">Xerox / Print available</span>
                                </label>
                            </div>
                        </>
                    )}

                    {category === 'shop' && (
                        <>
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Shop Category</label>
                                <input type="text" value={specificDetails.shopType || ''} onChange={e => handleSpecificChange('shopType', e.target.value)} placeholder="e.g. Tiffin Service, Grocery, Medical" className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors" />
                            </div>
                            <div className="flex items-center gap-6 mt-6">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={specificDetails.homeDelivery === 'true'} onChange={e => handleSpecificChange('homeDelivery', e.target.checked.toString())} className="w-4 h-4 accent-[#B24B2B] rounded" />
                                    <span className="font-medium text-sm text-[var(--text-primary)]">Home / Hostel Delivery Available</span>
                                </label>
                            </div>
                        </>
                    )}
                </div>

                {/* General Service Tags */}
                <div className="pt-6 border-t border-[var(--border-subtle)]">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">Services or Tags</label>
                    <div className="flex flex-col sm:flex-row gap-2 mb-3">
                        <input
                            type="text"
                            value={servicesText}
                            onChange={e => setServicesText(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addServiceTag())}
                            placeholder="Type a tag then press Add or Enter"
                            className="flex-1 bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors"
                        />
                        <button type="button" onClick={addServiceTag} className="bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-[#E5E4DF] font-medium px-5 h-10 rounded-full transition-colors text-xs shrink-0">+ Add Tag</button>
                    </div>
                    {servicesTags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {servicesTags.map((tag) => (
                                <div key={tag} className="flex items-center gap-2 bg-[var(--tint-peach)] border border-[#D99B84]/30 text-[#B24B2B] dark:text-[#E07A5B] font-medium text-xs px-3 py-1.5 rounded-full">
                                    {tag}
                                    <button type="button" onClick={() => removeServiceTag(tag)} className="text-[#B24B2B] dark:text-[#E07A5B] hover:text-[#B43B3B] transition-colors">
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* STEP 4: Images & Media */}
            <div className={step === 4 ? "space-y-4" : "hidden"}>

                <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Upload Photos <span className="text-[#B43B3B] dark:text-[#F28B82]">*</span></label>
                    <p className="text-xs text-[var(--text-secondary)] mb-4">Add 1 to 5 clear photos of your {category || 'service'}.</p>

                    {imagePreviews.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                            {imagePreviews.map((preview, idx) => (
                                <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-canvas)] group">
                                    <img src={preview} alt={`preview ${idx + 1}`} className="w-full h-full object-cover" />
                                    <button type="button" onClick={() => removeImage(idx)} className="absolute top-2 right-2 w-6 h-6 bg-[#B43B3B] text-white rounded-full flex items-center justify-center transition-opacity hover:opacity-90">
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                    {idx === 0 && <span className="absolute bottom-2 left-2 bg-[#1A1A1A]/80 text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-full">Cover</span>}
                                </div>
                            ))}
                        </div>
                    )}

                    {imageFiles.length < 5 && (
                        <div className="flex gap-3">
                            <button type="button" onClick={() => fileInputRef.current?.click()} className="flex-1 flex flex-col items-center justify-center gap-2 p-6 bg-[var(--bg-canvas)] border-2 border-dashed border-[var(--border-strong)] rounded-xl text-[var(--text-secondary)] hover:border-[#B24B2B] hover:text-[#B24B2B] dark:hover:text-[#E07A5B] hover:bg-[var(--tint-peach)]/40 transition-colors cursor-pointer">
                                <Upload className="w-6 h-6" />
                                <span className="text-sm font-medium">Upload Photos</span>
                            </button>
                            <button type="button" onClick={() => cameraInputRef.current?.click()} className="flex-1 flex flex-col items-center justify-center gap-2 p-6 bg-[var(--bg-canvas)] border-2 border-dashed border-[var(--border-strong)] rounded-xl text-[var(--text-secondary)] hover:border-[#B24B2B] hover:text-[#B24B2B] dark:hover:text-[#E07A5B] hover:bg-[var(--tint-peach)]/40 transition-colors cursor-pointer">
                                <Camera className="w-6 h-6" />
                                <span className="text-sm font-medium">Take Photo</span>
                            </button>
                            <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleImageSelect} className="hidden" />
                            <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handleImageSelect} className="hidden" />
                        </div>
                    )}
                </div>

                {isSubmitting && uploadProgress > 0 && uploadProgress < 100 && (
                    <div className="bg-[var(--tint-peach)] p-4 rounded-xl border border-[#D99B84]/30">
                        <p className="text-sm font-medium text-[#B24B2B] dark:text-[#E07A5B] mb-2 tabular-nums">
                            {uploadProgress < 50 ? 'Optimizing photos...' : 'Uploading...'} {Math.round(uploadProgress)}%
                        </p>
                        <div className="w-full bg-[var(--border-subtle)] rounded-full h-2 overflow-hidden">
                            <div className="bg-[#B24B2B] h-full rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                        </div>
                    </div>
                )}
            </div>

            {/* Bottom Controls */}
            <div className="flex items-center justify-between pt-5 mt-6 border-t border-[var(--border-subtle)]">
                <button
                    type="button"
                    onClick={prevStep}
                    disabled={step === 1 || isSubmitting}
                    className="flex items-center gap-1 font-medium text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-30 transition-colors px-3 py-2 rounded-full"
                >
                    <ChevronLeft className="w-4 h-4" /> Back
                </button>

                {step < 4 ? (
                    <button
                        type="button"
                        onClick={nextStep}
                        className="bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-[#E5E4DF] font-medium text-sm rounded-full px-7 py-3 transition-colors flex items-center gap-1.5"
                    >
                        Next Step <ChevronRight className="w-4 h-4" />
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-[#E5E4DF] font-medium text-sm rounded-full px-8 py-3 transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                        {isSubmitting ? 'Publishing...' : 'Publish Listing'}
                    </button>
                )}
            </div>
        </form>
    )
}
