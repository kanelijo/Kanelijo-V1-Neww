'use client'

import { useState, useRef, useMemo } from 'react'
import {
    MapPin,
    Home,
    CheckCircle2,
    ChevronRight,
    ChevronLeft,
    Image as ImageIcon,
    Camera,
    Loader2,
    IndianRupee,
    Store,
    Map as MapIcon,
    Trash2,
    AlertCircle,
    Compass,
    Sparkles,
    Ruler
} from 'lucide-react'
import imageCompression from 'browser-image-compression'
import { submitPropertyListing } from './actions'
import dynamic from 'next/dynamic'

const LocationPickerMap = dynamic(() => import('@/components/maps/LocationPickerMap'), {
    ssr: false,
    loading: () => (
        <div className="w-full h-[280px] flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-secondary)] text-sm font-medium border border-[var(--border-subtle)] rounded-xl">
            <div className="w-7 h-7 rounded-full border-2 border-[var(--border-subtle)] border-t-[#FF9F0A] animate-spin mr-3"></div>
            Loading map pin picker...
        </div>
    )
})

export default function ListPropertyForm() {
    const [step, setStep] = useState(1)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isSubmitted, setIsSubmitted] = useState(false)
    const [errors, setErrors] = useState<string[]>([])

    // Step 1: Type, Intent & Price
    const [propertyType, setPropertyType] = useState<'home' | 'plot' | 'hall'>('home')
    const [listingType, setListingType] = useState<'sale' | 'rent'>('sale')
    const [title, setTitle] = useState('')
    const [price, setPrice] = useState('')

    // Step 2: Location
    const [city, setCity] = useState('')
    const [address, setAddress] = useState('')
    const [latitude, setLatitude] = useState('')
    const [longitude, setLongitude] = useState('')
    const [showMap, setShowMap] = useState(false)

    // Step 3: Area & Specs (Specific to Type)
    // Home
    const [bhkType, setBhkType] = useState('2 BHK')
    const [homeArea, setHomeArea] = useState('')
    const [homeAreaUnit, setHomeAreaUnit] = useState('Sq Ft')
    const [homeFurnishing, setHomeFurnishing] = useState('Semi-Furnished')
    const [floorNumber, setFloorNumber] = useState('')
    const [totalFloors, setTotalFloors] = useState('')
    const [parking, setParking] = useState('yes')
    const [readyToMove, setReadyToMove] = useState('yes')

    // Plot
    const [plotArea, setPlotArea] = useState('')
    const [plotAreaUnit, setPlotAreaUnit] = useState('Gaj')
    const [plotLength, setPlotLength] = useState('')
    const [plotWidth, setPlotWidth] = useState('')
    const [plotFacing, setPlotFacing] = useState('East')
    const [plotBoundary, setPlotBoundary] = useState('yes')
    const [plotCorner, setPlotCorner] = useState('no')
    const [plotApproved, setPlotApproved] = useState('yes')

    // Shop / Hall
    const [hallArea, setHallArea] = useState('')
    const [hallAreaUnit, setHallAreaUnit] = useState('Sq Ft')
    const [hallWashrooms, setHallWashrooms] = useState('1')
    const [hallFurnishing, setHallFurnishing] = useState('Unfurnished')
    const [hallPower, setHallPower] = useState('yes')
    const [hallIdealFor, setHallIdealFor] = useState('Shop')

    // Common Description & Contact
    const [description, setDescription] = useState('')
    const [contactName, setContactName] = useState('')
    const [contactPhone, setContactPhone] = useState('')
    const [sameWhatsapp, setSameWhatsapp] = useState(true)
    const [contactWhatsapp, setContactWhatsapp] = useState('')

    // Media
    const [imageFiles, setImageFiles] = useState<File[]>([])
    const [imagePreviews, setImagePreviews] = useState<string[]>([])
    const [uploadProgress, setUploadProgress] = useState(0)
    const galleryInputRef = useRef<HTMLInputElement>(null)
    const cameraInputRef = useRef<HTMLInputElement>(null)

    // ── Live Area / Price per Unit Calculation ──────────────────────────────
    const rateCalculation = useMemo(() => {
        const numPrice = parseFloat(price)
        let areaVal = 0
        let unit = 'Sq Ft'

        if (propertyType === 'home') {
            areaVal = parseFloat(homeArea)
            unit = homeAreaUnit
        } else if (propertyType === 'plot') {
            areaVal = parseFloat(plotArea)
            unit = plotAreaUnit
        } else {
            areaVal = parseFloat(hallArea)
            unit = hallAreaUnit
        }

        if (numPrice > 0 && areaVal > 0) {
            const rate = Math.round(numPrice / areaVal)
            return {
                rate,
                unit,
                formatted: `₹${rate.toLocaleString('en-IN')} / ${unit}`
            }
        }
        return null
    }, [price, propertyType, homeArea, homeAreaUnit, plotArea, plotAreaUnit, hallArea, hallAreaUnit])

    // Price word helper (e.g. 2500000 -> 25 Lakh)
    const priceInWords = useMemo(() => {
        const val = parseFloat(price)
        if (!val || isNaN(val)) return ''
        if (val >= 10000000) return `≈ ${(val / 10000000).toFixed(2).replace(/\.?0+$/, '')} Crore`
        if (val >= 100000) return `≈ ${(val / 100000).toFixed(2).replace(/\.?0+$/, '')} Lakh`
        if (val >= 1000) return `≈ ${(val / 1000).toFixed(1).replace(/\.?0+$/, '')} Thousand`
        return ''
    }, [price])

    // ── Validation ──────────────────────────────────────────────────────────
    const validateStep = (currentStep: number): boolean => {
        const errs: string[] = []

        if (currentStep === 1) {
            if (!propertyType) errs.push('Please select property type.')
            if (!listingType) errs.push('Please choose whether to Sell or Rent.')
            if (!title.trim()) errs.push('Please enter a short property title.')
            if (!price || parseFloat(price) <= 0) errs.push('Please enter a valid price/rent amount.')
        }

        if (currentStep === 2) {
            if (!city.trim()) errs.push('City is required.')
            if (!address.trim()) errs.push('Locality / Address is required.')
        }

        if (currentStep === 3) {
            if (propertyType === 'home' && (!homeArea || parseFloat(homeArea) <= 0)) {
                errs.push('Please enter the built-up / carpet area for the home.')
            }
            if (propertyType === 'plot' && (!plotArea || parseFloat(plotArea) <= 0)) {
                errs.push('Please enter the plot area.')
            }
            if (propertyType === 'hall' && (!hallArea || parseFloat(hallArea) <= 0)) {
                errs.push('Please enter the shop / hall area.')
            }
            if (!contactName.trim()) errs.push('Contact name is required.')
            if (!contactPhone.trim() || contactPhone.replace(/\D/g, '').length < 10) {
                errs.push('Please enter a valid 10-digit phone number.')
            }
            if (imageFiles.length === 0) {
                errs.push('Please upload at least 1 property photo.')
            }
        }

        setErrors(errs)
        return errs.length === 0
    }

    const nextStep = () => {
        if (validateStep(step)) {
            setErrors([])
            setStep((s) => Math.min(s + 1, 3))
            window.scrollTo({ top: 0, behavior: 'smooth' })
        }
    }

    const prevStep = () => {
        setErrors([])
        setStep((s) => Math.max(s - 1, 1))
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    // ── Image Handling ──────────────────────────────────────────────────────
    const handleFiles = async (files: FileList | null) => {
        if (!files || files.length === 0) return
        const newFiles = Array.from(files)

        if (imageFiles.length + newFiles.length > 8) {
            setErrors(['Maximum 8 photos allowed.'])
            return
        }

        const options = { maxSizeMB: 1, maxWidthOrHeight: 1600, useWebWorker: true }
        const compressed: File[] = []
        const previews: string[] = []

        for (const file of newFiles) {
            try {
                const comp = await imageCompression(file, options)
                compressed.push(comp)
                previews.push(URL.createObjectURL(comp))
            } catch (err) {
                console.error('Compression error:', err)
                compressed.push(file)
                previews.push(URL.createObjectURL(file))
            }
        }

        setImageFiles((prev) => [...prev, ...compressed])
        setImagePreviews((prev) => [...prev, ...previews])
        setErrors([])
    }

    const removeImage = (index: number) => {
        setImageFiles((prev) => prev.filter((_, i) => i !== index))
        setImagePreviews((prev) => prev.filter((_, i) => i !== index))
    }

    // ── Submission ──────────────────────────────────────────────────────────
    const handleSubmit = async () => {
        if (!validateStep(3)) return
        setIsSubmitting(true)
        setErrors([])

        try {
            let imageUrls: string[] = []

            if (imageFiles.length > 0) {
                const signRes = await fetch('/api/cloudinary-sign?folder=kanelijo-properties')
                if (!signRes.ok) throw new Error('Could not authorize photo upload server.')
                const { timestamp, signature, folder, apiKey, cloudName } = await signRes.json()

                const uploadPromises = imageFiles.map(async (file, idx) => {
                    const uploadData = new FormData()
                    uploadData.append('file', file)
                    uploadData.append('api_key', apiKey)
                    uploadData.append('timestamp', timestamp)
                    uploadData.append('signature', signature)
                    uploadData.append('folder', folder)

                    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                        method: 'POST',
                        body: uploadData
                    })
                    const data = await res.json()
                    if (!res.ok) throw new Error(data.error?.message || 'Upload failed')

                    setUploadProgress(Math.round(((idx + 1) / imageFiles.length) * 100))
                    return data.secure_url.replace('/upload/', '/upload/f_auto,q_auto,w_1200/')
                })

                imageUrls = await Promise.all(uploadPromises)
            }

            const formData = new FormData()
            formData.append('propertyType', propertyType)
            formData.append('listingType', listingType)
            formData.append('title', title)
            formData.append('description', description || `${title} located in ${city}.`)
            formData.append('price', price)
            formData.append('address', address)
            formData.append('city', city)
            formData.append('latitude', latitude)
            formData.append('longitude', longitude)
            formData.append('contactName', contactName)
            formData.append('contactPhone', contactPhone.replace(/\D/g, ''))
            formData.append('contactWhatsapp', sameWhatsapp ? contactPhone.replace(/\D/g, '') : (contactWhatsapp.replace(/\D/g, '') || contactPhone.replace(/\D/g, '')))

            if (propertyType === 'home') {
                formData.append('bhkType', bhkType)
                formData.append('homeArea', homeArea)
                formData.append('homeAreaUnit', homeAreaUnit)
                formData.append('homeFurnishing', homeFurnishing)
                formData.append('floorNumber', floorNumber || '1')
                formData.append('totalFloors', totalFloors || '1')
                formData.append('parking', parking)
                formData.append('readyToMove', readyToMove)
            } else if (propertyType === 'plot') {
                formData.append('plotArea', plotArea)
                formData.append('plotAreaUnit', plotAreaUnit)
                formData.append('plotLength', plotLength)
                formData.append('plotWidth', plotWidth)
                formData.append('plotFacing', plotFacing)
                formData.append('plotBoundary', plotBoundary)
                formData.append('plotCorner', plotCorner)
                formData.append('plotApproved', plotApproved)
            } else if (propertyType === 'hall') {
                formData.append('hallArea', hallArea)
                formData.append('hallAreaUnit', hallAreaUnit)
                formData.append('hallWashrooms', hallWashrooms)
                formData.append('hallFurnishing', hallFurnishing)
                formData.append('hallPower', hallPower)
                formData.append('hallIdealFor', hallIdealFor)
            }

            const result = await submitPropertyListing(formData, imageUrls)
            if (result.success) {
                setIsSubmitted(true)
            } else {
                setErrors([result.error || 'Failed to publish property. Please check details.'])
                setIsSubmitting(false)
            }
        } catch (err: any) {
            console.error('Submit property error:', err)
            setErrors([err.message || 'Something went wrong while publishing. Please try again.'])
            setIsSubmitting(false)
        }
    }

    // ── Success Screen ──────────────────────────────────────────────────────
    if (isSubmitted) {
        return (
            <div className="py-12 px-4 text-center animate-in fade-in zoom-in-95 duration-300">
                <div className="w-20 h-20 bg-[#30D158]/12 border border-[#30D158]/25 text-[#30D158] rounded-full flex items-center justify-center mx-auto mb-6 shadow-xs">
                    <CheckCircle2 className="w-11 h-11 stroke-[2.2]" />
                </div>
                <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-2">Submitted for Review!</h2>
                <p className="text-[var(--text-secondary)] text-sm sm:text-base max-w-md mx-auto mb-8 font-medium leading-relaxed">
                    Thank you! Our team has been notified and will review your property shortly. Once approved, it will go live on Kanelijo with zero brokerage.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-sm mx-auto">
                    <a
                        href="/dashboard?tab=real-estate"
                        className="w-full sm:w-auto px-7 py-3 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-medium rounded-full transition-all shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] text-sm"
                    >
                        Track in Dashboard
                    </a>
                    <a
                        href="/properties"
                        className="w-full sm:w-auto px-7 py-3 bg-[var(--bg-canvas)] hover:bg-[var(--border-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-medium rounded-full transition-all text-sm"
                    >
                        Browse Properties
                    </a>
                </div>
            </div>
        )
    }

    return (
        <div>
            {/* ── 3-Step Clean Progress Indicator ──────────────────────────── */}
            <div className="mb-8 pb-6 border-b border-[var(--border-subtle)]">
                <div className="flex items-center justify-between max-w-md mx-auto relative">
                    {/* Connecting line */}
                    <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-1 bg-[var(--border-subtle)] -z-0 rounded-full" />
                    <div
                        className="absolute top-1/2 left-0 -translate-y-1/2 h-1 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] transition-all duration-300 -z-0 rounded-full"
                        style={{ width: step === 1 ? '0%' : step === 2 ? '50%' : '100%' }}
                    />

                    {/* Step 1 */}
                    <div className="flex flex-col items-center bg-[var(--bg-surface)] px-2 z-10">
                        <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-xs tabular-nums transition-all ${
                                step >= 1
                                    ? 'bg-gradient-to-r from-[#FF9F0A] to-[#FF6B4A] text-white shadow-[0_6px_18px_-6px_rgba(255,107,74,0.6)]'
                                    : 'bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-[var(--text-secondary)]'
                            }`}
                        >
                            1
                        </div>
                        <span className="text-[11px] font-semibold text-[var(--text-secondary)] mt-1">Property</span>
                    </div>

                    {/* Step 2 */}
                    <div className="flex flex-col items-center bg-[var(--bg-surface)] px-2 z-10">
                        <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-xs tabular-nums transition-all ${
                                step >= 2
                                    ? 'bg-gradient-to-r from-[#FF9F0A] to-[#FF6B4A] text-white shadow-[0_6px_18px_-6px_rgba(255,107,74,0.6)]'
                                    : 'bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-[var(--text-secondary)]'
                            }`}
                        >
                            2
                        </div>
                        <span className="text-[11px] font-semibold text-[var(--text-secondary)] mt-1">Location</span>
                    </div>

                    {/* Step 3 */}
                    <div className="flex flex-col items-center bg-[var(--bg-surface)] px-2 z-10">
                        <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-xs tabular-nums transition-all ${
                                step >= 3
                                    ? 'bg-gradient-to-r from-[#FF9F0A] to-[#FF6B4A] text-white shadow-[0_6px_18px_-6px_rgba(255,107,74,0.6)]'
                                    : 'bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-[var(--text-secondary)]'
                            }`}
                        >
                            3
                        </div>
                        <span className="text-[11px] font-semibold text-[var(--text-secondary)] mt-1">Area &amp; Photos</span>
                    </div>
                </div>
            </div>

            {/* ── Error Banner ─────────────────────────────────────────────── */}
            {errors.length > 0 && (
                <div className="mb-6 p-4 rounded-xl bg-[#FF375F]/10 border border-[#FF375F]/25 text-[#FF375F] text-sm flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-[#FF375F] flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="font-semibold mb-1">Please fix the following:</p>
                        <ul className="list-disc list-inside space-y-0.5 text-xs font-medium">
                            {errors.map((e, i) => (
                                <li key={i}>{e}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}

            {/* ── STEP 1: What are you listing & Price ─────────────────────── */}
            {step === 1 && (
                <div className="space-y-7 animate-in fade-in duration-200">
                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-3">
                            1. Select Property Type
                        </label>
                        <div className="grid grid-cols-3 gap-3">
                            <button
                                type="button"
                                onClick={() => setPropertyType('home')}
                                className={`p-4 rounded-xl border text-center transition-all flex flex-col items-center gap-2 ${
                                    propertyType === 'home'
                                        ? 'border-[#FF9F0A] bg-[#FF9F0A]/12 text-[#FF9F0A] ring-1 ring-[#FF9F0A]/30'
                                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-[var(--text-primary)]'
                                }`}
                            >
                                <Home className="w-6 h-6" />
                                <span className="font-semibold text-xs sm:text-sm">Home / Flat</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setPropertyType('plot')}
                                className={`p-4 rounded-xl border text-center transition-all flex flex-col items-center gap-2 ${
                                    propertyType === 'plot'
                                        ? 'border-[#FF9F0A] bg-[#FF9F0A]/12 text-[#FF9F0A] ring-1 ring-[#FF9F0A]/30'
                                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-[var(--text-primary)]'
                                }`}
                            >
                                <Compass className="w-6 h-6" />
                                <span className="font-semibold text-xs sm:text-sm">Plot / Land</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setPropertyType('hall')}
                                className={`p-4 rounded-xl border text-center transition-all flex flex-col items-center gap-2 ${
                                    propertyType === 'hall'
                                        ? 'border-[#FF9F0A] bg-[#FF9F0A]/12 text-[#FF9F0A] ring-1 ring-[#FF9F0A]/30'
                                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-[var(--text-primary)]'
                                }`}
                            >
                                <Store className="w-6 h-6" />
                                <span className="font-semibold text-xs sm:text-sm">Shop / Hall</span>
                            </button>
                        </div>
                    </div>

                    {/* Listing Intent */}
                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-3">
                            2. You want to...
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setListingType('sale')}
                                className={`py-3.5 px-4 rounded-xl font-semibold text-sm transition-all border ${
                                    listingType === 'sale'
                                        ? 'bg-[#1D1D1F] text-[#F5F5F7] border-[#1D1D1F] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] dark:border-[#F5F5F7] shadow-sm'
                                        : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                                }`}
                            >
                                Sell It
                            </button>
                            <button
                                type="button"
                                onClick={() => setListingType('rent')}
                                className={`py-3.5 px-4 rounded-xl font-semibold text-sm transition-all border ${
                                    listingType === 'rent'
                                        ? 'bg-[#1D1D1F] text-[#F5F5F7] border-[#1D1D1F] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] dark:border-[#F5F5F7] shadow-sm'
                                        : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                                }`}
                            >
                                Rent It Out
                            </button>
                        </div>
                    </div>

                    {/* Title */}
                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                            3. Property Title
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder={
                                propertyType === 'home'
                                    ? 'e.g. 3 BHK Luxury Flat in Civil Lines'
                                    : propertyType === 'plot'
                                    ? 'e.g. 200 Gaj Residential Corner Plot'
                                    : 'e.g. 1200 Sqft Commercial Shop on Main Road'
                            }
                            className="w-full px-4 py-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] outline-none text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] font-medium text-sm transition-all"
                        />
                    </div>

                    {/* Price with Live Rate helper */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                                4. {listingType === 'sale' ? 'Expected Selling Price' : 'Monthly Rent'} (₹)
                            </label>
                            {priceInWords && (
                                <span className="text-xs font-semibold text-[#FF9F0A] bg-[#FF9F0A]/12 border border-[#FF9F0A]/25 px-2.5 py-0.5 rounded-full tabular-nums">
                                    {priceInWords}
                                </span>
                            )}
                        </div>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] font-semibold text-base">₹</span>
                            <input
                                type="number"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                placeholder="e.g. 3500000"
                                className="w-full pl-9 pr-4 py-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] outline-none text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] font-semibold text-lg tabular-nums transition-all"
                            />
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] mt-1.5">
                            {listingType === 'sale'
                                ? 'Total asking price without brokerage.'
                                : 'Per month rent expected from tenant.'}
                        </p>
                    </div>

                    <div className="pt-4">
                        <button
                            type="button"
                            onClick={nextStep}
                            className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-medium text-sm shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
                        >
                            Next: Location Details <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}

            {/* ── STEP 2: Location ─────────────────────────────────────────── */}
            {step === 2 && (
                <div className="space-y-6 animate-in fade-in duration-200">
                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                            City
                        </label>
                        <input
                            type="text"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="e.g. Sehore, Bhopal, Indore"
                            className="w-full px-4 py-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] outline-none text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] font-medium text-sm transition-all"
                        />
                        {/* Quick city suggestions */}
                        <div className="flex gap-2 mt-2.5 flex-wrap">
                            {['Sehore', 'Bhopal', 'Indore', 'Ashta', 'Dewas'].map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    onClick={() => setCity(c)}
                                    className={`text-xs px-3 py-1 rounded-full border font-medium transition-all ${
                                        city.toLowerCase() === c.toLowerCase()
                                            ? 'bg-[#FF9F0A]/12 text-[#FF9F0A] border-[#FF9F0A]'
                                            : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                                    }`}
                                >
                                    {c}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                            Complete Address &amp; Locality
                        </label>
                        <textarea
                            rows={3}
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="e.g. Plot No 42, Near New Bus Stand, Housing Board Colony, Civil Lines"
                            className="w-full px-4 py-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] outline-none text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] font-medium text-sm transition-all resize-none"
                        />
                    </div>

                    {/* Optional Map Pin */}
                    <div className="bg-[var(--bg-canvas)] p-4 rounded-xl border border-[var(--border-subtle)]">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-[#FF9F0A]" />
                                <span className="font-semibold text-xs uppercase tracking-wider text-[var(--text-primary)]">
                                    Pin on Map (Optional)
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowMap(!showMap)}
                                className="text-xs font-semibold text-[#FF9F0A] hover:underline"
                            >
                                {showMap ? 'Hide Map' : '+ Set Pin'}
                            </button>
                        </div>

                        {showMap ? (
                            <div className="mt-3">
                                <LocationPickerMap
                                    latitude={latitude}
                                    longitude={longitude}
                                    onLocationSelect={(lat: string, lng: string) => {
                                        setLatitude(lat)
                                        setLongitude(lng)
                                    }}
                                />
                                {latitude && (
                                    <p className="text-xs text-[#30D158] font-semibold mt-2 flex items-center gap-1 tabular-nums">
                                        <CheckCircle2 className="w-3.5 h-3.5" /> Coordinates captured: {parseFloat(latitude).toFixed(4)}, {parseFloat(longitude).toFixed(4)}
                                    </p>
                                )}
                            </div>
                        ) : (
                            <p className="text-xs text-[var(--text-secondary)]">
                                Pinning your property gives buyers exact map directions. Tap &ldquo;+ Set Pin&rdquo; to open the interactive map.
                            </p>
                        )}
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={prevStep}
                            className="w-1/3 py-3.5 rounded-full bg-[var(--bg-canvas)] hover:bg-[var(--border-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-medium text-sm transition-all flex items-center justify-center gap-1"
                        >
                            <ChevronLeft className="w-4 h-4" /> Back
                        </button>
                        <button
                            type="button"
                            onClick={nextStep}
                            className="w-2/3 py-3.5 rounded-full bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-medium text-sm shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
                        >
                            Next: Area &amp; Photos <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}

            {/* ── STEP 3: Area, Specs, Photos & Contact ─────────────────────── */}
            {step === 3 && (
                <div className="space-y-7 animate-in fade-in duration-200">
                    {/* Area Measurement & Live Price per Unit (FOCUSED SECTION) */}
                    <div className="bg-[#FF9F0A]/8 p-5 rounded-xl border border-[#FF9F0A]/25">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-1.5">
                                <Ruler className="w-4 h-4 text-[#FF9F0A]" />
                                Area Measurement &amp; Rate
                            </span>
                            {rateCalculation && (
                                <span className="text-xs font-semibold text-white bg-gradient-to-r from-[#FF9F0A] to-[#FF6B4A] px-3 py-1 rounded-full shadow-xs tabular-nums">
                                    {rateCalculation.formatted}
                                </span>
                            )}
                        </div>

                        {/* HOME AREA */}
                        {propertyType === 'home' && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="col-span-2">
                                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Carpet / Built-up Area</label>
                                        <input
                                            type="number"
                                            value={homeArea}
                                            onChange={(e) => setHomeArea(e.target.value)}
                                            placeholder="e.g. 1200"
                                            className="w-full px-4 py-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] focus:border-[#FF9F0A] outline-none text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] font-semibold text-base tabular-nums"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Unit</label>
                                        <select
                                            value={homeAreaUnit}
                                            onChange={(e) => setHomeAreaUnit(e.target.value)}
                                            className="w-full px-3 py-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-semibold text-xs text-[var(--text-primary)] outline-none focus:border-[#FF9F0A]"
                                        >
                                            <option value="Sq Ft">Sq Ft</option>
                                            <option value="Gaj">Gaj</option>
                                            <option value="Sq Meter">Sq Meter</option>
                                        </select>
                                    </div>
                                </div>

                                {/* BHK chips */}
                                <div>
                                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">BHK Configuration</label>
                                    <div className="grid grid-cols-4 gap-2">
                                        {['1 BHK', '2 BHK', '3 BHK', '4+ BHK'].map((b) => (
                                            <button
                                                key={b}
                                                type="button"
                                                onClick={() => setBhkType(b)}
                                                className={`py-2 rounded-lg text-xs font-semibold border transition-all ${
                                                    bhkType === b
                                                        ? 'bg-[#FF9F0A]/15 text-[#FF9F0A] border-[#FF9F0A]'
                                                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                                                }`}
                                            >
                                                {b}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Furnishing */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Furnishing</label>
                                        <select
                                            value={homeFurnishing}
                                            onChange={(e) => setHomeFurnishing(e.target.value)}
                                            className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-medium text-xs text-[var(--text-primary)] outline-none focus:border-[#FF9F0A]"
                                        >
                                            <option value="Semi-Furnished">Semi-Furnished</option>
                                            <option value="Fully Furnished">Fully Furnished</option>
                                            <option value="Unfurnished">Unfurnished</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Parking Available?</label>
                                        <select
                                            value={parking}
                                            onChange={(e) => setParking(e.target.value)}
                                            className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-medium text-xs text-[var(--text-primary)] outline-none focus:border-[#FF9F0A]"
                                        >
                                            <option value="yes">Yes (Reserved)</option>
                                            <option value="no">No</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* PLOT AREA */}
                        {propertyType === 'plot' && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="col-span-2">
                                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Plot Area</label>
                                        <input
                                            type="number"
                                            value={plotArea}
                                            onChange={(e) => setPlotArea(e.target.value)}
                                            placeholder="e.g. 200"
                                            className="w-full px-4 py-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] focus:border-[#FF9F0A] outline-none text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] font-semibold text-base tabular-nums"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Unit</label>
                                        <select
                                            value={plotAreaUnit}
                                            onChange={(e) => setPlotAreaUnit(e.target.value)}
                                            className="w-full px-3 py-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-semibold text-xs text-[var(--text-primary)] outline-none focus:border-[#FF9F0A]"
                                        >
                                            <option value="Gaj">Gaj (Sq Yard)</option>
                                            <option value="Sq Ft">Sq Ft</option>
                                            <option value="Sq Meter">Sq Meter</option>
                                            <option value="Acre">Acre</option>
                                            <option value="Bigha">Bigha</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Dimensions (Optional) */}
                                <div>
                                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Dimensions in Feet (Optional)</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        <input
                                            type="number"
                                            value={plotLength}
                                            onChange={(e) => setPlotLength(e.target.value)}
                                            placeholder="Length (ft)"
                                            className="px-3 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] text-xs font-medium tabular-nums outline-none focus:border-[#FF9F0A]"
                                        />
                                        <input
                                            type="number"
                                            value={plotWidth}
                                            onChange={(e) => setPlotWidth(e.target.value)}
                                            placeholder="Width (ft)"
                                            className="px-3 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] text-xs font-medium tabular-nums outline-none focus:border-[#FF9F0A]"
                                        />
                                    </div>
                                </div>

                                {/* Plot Features */}
                                <div className="grid grid-cols-3 gap-2">
                                    <div>
                                        <label className="block text-[11px] font-semibold text-[var(--text-secondary)] mb-1">Facing</label>
                                        <select
                                            value={plotFacing}
                                            onChange={(e) => setPlotFacing(e.target.value)}
                                            className="w-full px-2 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs font-medium outline-none focus:border-[#FF9F0A]"
                                        >
                                            <option value="East">East</option>
                                            <option value="North">North</option>
                                            <option value="West">West</option>
                                            <option value="South">South</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-semibold text-[var(--text-secondary)] mb-1">Corner Plot?</label>
                                        <select
                                            value={plotCorner}
                                            onChange={(e) => setPlotCorner(e.target.value)}
                                            className="w-full px-2 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs font-medium outline-none focus:border-[#FF9F0A]"
                                        >
                                            <option value="no">No</option>
                                            <option value="yes">Yes</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-semibold text-[var(--text-secondary)] mb-1">Approved?</label>
                                        <select
                                            value={plotApproved}
                                            onChange={(e) => setPlotApproved(e.target.value)}
                                            className="w-full px-2 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs font-medium outline-none focus:border-[#FF9F0A]"
                                        >
                                            <option value="yes">T&amp;CP / RERA</option>
                                            <option value="no">Unapproved</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* HALL / SHOP AREA */}
                        {propertyType === 'hall' && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="col-span-2">
                                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Carpet Area</label>
                                        <input
                                            type="number"
                                            value={hallArea}
                                            onChange={(e) => setHallArea(e.target.value)}
                                            placeholder="e.g. 800"
                                            className="w-full px-4 py-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] focus:border-[#FF9F0A] outline-none text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] font-semibold text-base tabular-nums"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Unit</label>
                                        <select
                                            value={hallAreaUnit}
                                            onChange={(e) => setHallAreaUnit(e.target.value)}
                                            className="w-full px-3 py-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-semibold text-xs text-[var(--text-primary)] outline-none focus:border-[#FF9F0A]"
                                        >
                                            <option value="Sq Ft">Sq Ft</option>
                                            <option value="Sq Meter">Sq Meter</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Ideal For</label>
                                        <select
                                            value={hallIdealFor}
                                            onChange={(e) => setHallIdealFor(e.target.value)}
                                            className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-medium text-xs text-[var(--text-primary)] outline-none focus:border-[#FF9F0A]"
                                        >
                                            <option value="Shop / Retail">Shop / Retail</option>
                                            <option value="Office / Co-working">Office / Co-working</option>
                                            <option value="Warehouse / Storage">Warehouse / Storage</option>
                                            <option value="Gym / Coaching">Gym / Coaching</option>
                                            <option value="Cafe / Restaurant">Cafe / Restaurant</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Power Backup</label>
                                        <select
                                            value={hallPower}
                                            onChange={(e) => setHallPower(e.target.value)}
                                            className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-medium text-xs text-[var(--text-primary)] outline-none focus:border-[#FF9F0A]"
                                        >
                                            <option value="yes">Available</option>
                                            <option value="no">Not Available</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                            Property Description (Optional)
                        </label>
                        <textarea
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Highlight nearby landmarks, road width, water supply, age of property, or specific buyer/tenant requirements..."
                            className="w-full px-4 py-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] outline-none text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] font-medium text-sm transition-all resize-none"
                        />
                    </div>

                    {/* Photos Upload (1–8 photos) */}
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] tabular-nums">
                                Property Photos ({imagePreviews.length}/8)
                            </label>
                            <span className="text-[11px] font-medium text-[var(--text-secondary)]">At least 1 photo</span>
                        </div>

                        {/* Hidden Inputs */}
                        <input
                            ref={galleryInputRef}
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={(e) => handleFiles(e.target.files)}
                            className="hidden"
                        />
                        <input
                            ref={cameraInputRef}
                            type="file"
                            accept="image/*"
                            capture="environment"
                            onChange={(e) => handleFiles(e.target.files)}
                            className="hidden"
                        />

                        {/* Add buttons */}
                        <div className="grid grid-cols-2 gap-3 mb-4">
                            <button
                                type="button"
                                onClick={() => galleryInputRef.current?.click()}
                                className="py-3.5 px-4 rounded-xl border-2 border-dashed border-[var(--border-strong)] hover:border-[#FF9F0A] bg-[var(--bg-canvas)] hover:bg-[#FF9F0A]/5 text-[var(--text-primary)] font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                            >
                                <ImageIcon className="w-4 h-4 text-[#FF9F0A]" /> Choose Gallery
                            </button>
                            <button
                                type="button"
                                onClick={() => cameraInputRef.current?.click()}
                                className="py-3.5 px-4 rounded-xl border-2 border-dashed border-[var(--border-strong)] hover:border-[#FF9F0A] bg-[var(--bg-canvas)] hover:bg-[#FF9F0A]/5 text-[var(--text-primary)] font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                            >
                                <Camera className="w-4 h-4 text-[#FF9F0A]" /> Take Camera Photo
                            </button>
                        </div>

                        {/* Preview grid */}
                        {imagePreviews.length > 0 && (
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                {imagePreviews.map((src, i) => (
                                    <div key={i} className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[var(--bg-canvas)] group border border-[var(--border-subtle)]">
                                        <img src={src} alt="Property preview" className="w-full h-full object-cover" />
                                        {i === 0 && (
                                            <span className="absolute bottom-2 left-2 bg-[#0B0B0F]/75 backdrop-blur-sm text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
                                                Cover
                                            </span>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => removeImage(i)}
                                            className="absolute top-2 right-2 p-1.5 bg-[#FF375F] text-white rounded-full shadow-md hover:brightness-110 transition-all"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Contact Details */}
                    <div className="bg-[var(--bg-canvas)] p-5 rounded-xl border border-[var(--border-subtle)] space-y-4">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block">
                            Direct Contact Details
                        </span>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Your Name</label>
                                <input
                                    type="text"
                                    value={contactName}
                                    onChange={(e) => setContactName(e.target.value)}
                                    placeholder="e.g. Ramesh Sharma"
                                    className="w-full px-4 py-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] font-medium text-sm outline-none focus:border-[#FF9F0A]"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">10-Digit Mobile Number</label>
                                <input
                                    type="tel"
                                    maxLength={10}
                                    value={contactPhone}
                                    onChange={(e) => setContactPhone(e.target.value)}
                                    placeholder="e.g. 9876543210"
                                    className="w-full px-4 py-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] font-semibold text-sm tabular-nums outline-none focus:border-[#FF9F0A]"
                                />
                            </div>
                        </div>

                        {/* WhatsApp Checkbox */}
                        <div className="pt-1">
                            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-[var(--text-primary)]">
                                <input
                                    type="checkbox"
                                    checked={sameWhatsapp}
                                    onChange={(e) => setSameWhatsapp(e.target.checked)}
                                    className="w-4 h-4 rounded accent-[#FF9F0A]"
                                />
                                WhatsApp number is the same as calling number
                            </label>

                            {!sameWhatsapp && (
                                <input
                                    type="tel"
                                    maxLength={10}
                                    value={contactWhatsapp}
                                    onChange={(e) => setContactWhatsapp(e.target.value)}
                                    placeholder="Enter WhatsApp Number"
                                    className="w-full mt-2 px-4 py-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] font-semibold text-sm tabular-nums outline-none focus:border-[#FF9F0A]"
                                />
                            )}
                        </div>
                    </div>

                    {/* Progress Bar during upload */}
                    {isSubmitting && (
                        <div className="p-4 bg-[#FF9F0A]/10 rounded-xl border border-[#FF9F0A]/25">
                            <div className="flex justify-between text-xs font-semibold text-[#FF9F0A] mb-1.5 tabular-nums">
                                <span>Submitting Property &amp; Uploading Photos...</span>
                                <span>{uploadProgress}%</span>
                            </div>
                            <div className="w-full h-2 bg-[var(--border-subtle)] rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] transition-all duration-300"
                                    style={{ width: `${Math.max(uploadProgress, 15)}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {/* Submit & Back buttons */}
                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={prevStep}
                            className="w-1/3 py-3.5 rounded-full bg-[var(--bg-canvas)] hover:bg-[var(--border-subtle)] border border-[var(--border-subtle)] disabled:opacity-50 text-[var(--text-primary)] font-medium text-sm transition-all flex items-center justify-center gap-1"
                        >
                            <ChevronLeft className="w-4 h-4" /> Back
                        </button>
                        <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={handleSubmit}
                            className="w-2/3 py-3.5 rounded-full bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 disabled:opacity-60 text-white font-medium text-sm shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] transition-all flex items-center justify-center gap-2"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" /> Submitting...
                                </>
                            ) : (
                                <>
                                    Submit Property for Review
                                </>
                            )}
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
