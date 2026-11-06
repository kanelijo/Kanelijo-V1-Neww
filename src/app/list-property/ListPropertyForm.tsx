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
        <div className="w-full h-[280px] flex items-center justify-center bg-stone-50 text-stone-500 font-bold border border-stone-200 rounded-2xl">
            <div className="w-7 h-7 rounded-full border-4 border-[#E83A30] border-t-transparent animate-spin mr-3"></div>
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
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                    <CheckCircle2 className="w-12 h-12 stroke-[2.2]" />
                </div>
                <h2 className="text-3xl font-black text-stone-900 mb-2">Your Property is Live! 🎉</h2>
                <p className="text-stone-600 text-base max-w-md mx-auto mb-8 font-medium">
                    Buyers and renters can now view your listing directly on Kanelijo with zero brokerage.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-sm mx-auto">
                    <a
                        href="/properties"
                        className="w-full sm:w-auto px-7 py-3.5 bg-[#111111] hover:bg-black text-white font-bold rounded-2xl transition-all shadow-md text-sm uppercase tracking-wider"
                    >
                        View in Marketplace
                    </a>
                    <a
                        href="/dashboard?tab=properties"
                        className="w-full sm:w-auto px-7 py-3.5 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold rounded-2xl transition-all text-sm uppercase tracking-wider"
                    >
                        My Dashboard
                    </a>
                </div>
            </div>
        )
    }

    return (
        <div>
            {/* ── 3-Step Clean Progress Indicator ──────────────────────────── */}
            <div className="mb-8 pb-6 border-b border-stone-100">
                <div className="flex items-center justify-between max-w-md mx-auto relative">
                    {/* Connecting line */}
                    <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-1 bg-stone-100 -z-0" />
                    <div
                        className="absolute top-1/2 left-0 -translate-y-1/2 h-1 bg-gradient-to-r from-[#E83A30] to-[#F0994E] transition-all duration-300 -z-0"
                        style={{ width: step === 1 ? '0%' : step === 2 ? '50%' : '100%' }}
                    />

                    {/* Step 1 */}
                    <div className="flex flex-col items-center bg-white px-2 z-10">
                        <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs transition-all ${
                                step >= 1
                                    ? 'bg-gradient-to-r from-[#E83A30] to-[#F0994E] text-white shadow-md shadow-orange-500/20'
                                    : 'bg-stone-100 text-stone-400'
                            }`}
                        >
                            1
                        </div>
                        <span className="text-[11px] font-bold text-stone-700 mt-1">Property</span>
                    </div>

                    {/* Step 2 */}
                    <div className="flex flex-col items-center bg-white px-2 z-10">
                        <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs transition-all ${
                                step >= 2
                                    ? 'bg-gradient-to-r from-[#E83A30] to-[#F0994E] text-white shadow-md shadow-orange-500/20'
                                    : 'bg-stone-100 text-stone-400'
                            }`}
                        >
                            2
                        </div>
                        <span className="text-[11px] font-bold text-stone-700 mt-1">Location</span>
                    </div>

                    {/* Step 3 */}
                    <div className="flex flex-col items-center bg-white px-2 z-10">
                        <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs transition-all ${
                                step >= 3
                                    ? 'bg-gradient-to-r from-[#E83A30] to-[#F0994E] text-white shadow-md shadow-orange-500/20'
                                    : 'bg-stone-100 text-stone-400'
                            }`}
                        >
                            3
                        </div>
                        <span className="text-[11px] font-bold text-stone-700 mt-1">Area & Photos</span>
                    </div>
                </div>
            </div>

            {/* ── Error Banner ─────────────────────────────────────────────── */}
            {errors.length > 0 && (
                <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="font-bold mb-1">Please fix the following:</p>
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
                        <label className="block text-xs font-black uppercase tracking-wider text-stone-500 mb-3">
                            1. Select Property Type
                        </label>
                        <div className="grid grid-cols-3 gap-3">
                            <button
                                type="button"
                                onClick={() => setPropertyType('home')}
                                className={`p-4 rounded-2xl border-2 text-center transition-all flex flex-col items-center gap-2 ${
                                    propertyType === 'home'
                                        ? 'border-[#E83A30] bg-orange-50/50 text-[#E83A30] shadow-sm'
                                        : 'border-stone-200 hover:border-stone-300 text-stone-700'
                                }`}
                            >
                                <span className="text-3xl">🏠</span>
                                <span className="font-bold text-xs sm:text-sm">Home / Flat</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setPropertyType('plot')}
                                className={`p-4 rounded-2xl border-2 text-center transition-all flex flex-col items-center gap-2 ${
                                    propertyType === 'plot'
                                        ? 'border-[#E83A30] bg-orange-50/50 text-[#E83A30] shadow-sm'
                                        : 'border-stone-200 hover:border-stone-300 text-stone-700'
                                }`}
                            >
                                <span className="text-3xl">🏗️</span>
                                <span className="font-bold text-xs sm:text-sm">Plot / Land</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setPropertyType('hall')}
                                className={`p-4 rounded-2xl border-2 text-center transition-all flex flex-col items-center gap-2 ${
                                    propertyType === 'hall'
                                        ? 'border-[#E83A30] bg-orange-50/50 text-[#E83A30] shadow-sm'
                                        : 'border-stone-200 hover:border-stone-300 text-stone-700'
                                }`}
                            >
                                <span className="text-3xl">🏢</span>
                                <span className="font-bold text-xs sm:text-sm">Shop / Hall</span>
                            </button>
                        </div>
                    </div>

                    {/* Listing Intent */}
                    <div>
                        <label className="block text-xs font-black uppercase tracking-wider text-stone-500 mb-3">
                            2. You want to...
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setListingType('sale')}
                                className={`py-3.5 px-4 rounded-2xl font-black text-sm uppercase tracking-wider transition-all border-2 ${
                                    listingType === 'sale'
                                        ? 'bg-[#111111] border-[#111111] text-white shadow-md'
                                        : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
                                }`}
                            >
                                🏷️ Sell It
                            </button>
                            <button
                                type="button"
                                onClick={() => setListingType('rent')}
                                className={`py-3.5 px-4 rounded-2xl font-black text-sm uppercase tracking-wider transition-all border-2 ${
                                    listingType === 'rent'
                                        ? 'bg-[#111111] border-[#111111] text-white shadow-md'
                                        : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
                                }`}
                            >
                                🔑 Rent It Out
                            </button>
                        </div>
                    </div>

                    {/* Title */}
                    <div>
                        <label className="block text-xs font-black uppercase tracking-wider text-stone-500 mb-2">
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
                            className="w-full px-4 py-3.5 rounded-2xl border border-stone-200 focus:border-[#E83A30] focus:ring-2 focus:ring-orange-100 outline-none text-stone-900 font-semibold text-sm transition-all"
                        />
                    </div>

                    {/* Price with Live Rate helper */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-xs font-black uppercase tracking-wider text-stone-500">
                                4. {listingType === 'sale' ? 'Expected Selling Price' : 'Monthly Rent'} (₹)
                            </label>
                            {priceInWords && (
                                <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded-full">
                                    {priceInWords}
                                </span>
                            )}
                        </div>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 font-bold text-base">₹</span>
                            <input
                                type="number"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                placeholder="e.g. 3500000"
                                className="w-full pl-9 pr-4 py-3.5 rounded-2xl border border-stone-200 focus:border-[#E83A30] focus:ring-2 focus:ring-orange-100 outline-none text-stone-900 font-black text-lg transition-all"
                            />
                        </div>
                        <p className="text-xs text-stone-400 mt-1.5 font-medium">
                            {listingType === 'sale'
                                ? 'Total asking price without brokerage.'
                                : 'Per month rent expected from tenant.'}
                        </p>
                    </div>

                    <div className="pt-4">
                        <button
                            type="button"
                            onClick={nextStep}
                            className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#E83A30] to-[#F0994E] text-white font-bold text-sm uppercase tracking-wider shadow-lg shadow-orange-500/20 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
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
                        <label className="block text-xs font-black uppercase tracking-wider text-stone-500 mb-2">
                            City
                        </label>
                        <input
                            type="text"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="e.g. Sehore, Bhopal, Indore"
                            className="w-full px-4 py-3.5 rounded-2xl border border-stone-200 focus:border-[#E83A30] focus:ring-2 focus:ring-orange-100 outline-none text-stone-900 font-semibold text-sm transition-all"
                        />
                        {/* Quick city suggestions */}
                        <div className="flex gap-2 mt-2 flex-wrap">
                            {['Sehore', 'Bhopal', 'Indore', 'Ashta', 'Dewas'].map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    onClick={() => setCity(c)}
                                    className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                                        city.toLowerCase() === c.toLowerCase()
                                            ? 'bg-stone-900 text-white border-stone-900'
                                            : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                                    }`}
                                >
                                    {c}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-black uppercase tracking-wider text-stone-500 mb-2">
                            Complete Address & Locality
                        </label>
                        <textarea
                            rows={3}
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="e.g. Plot No 42, Near New Bus Stand, Housing Board Colony, Civil Lines"
                            className="w-full px-4 py-3 rounded-2xl border border-stone-200 focus:border-[#E83A30] focus:ring-2 focus:ring-orange-100 outline-none text-stone-900 font-medium text-sm transition-all"
                        />
                    </div>

                    {/* Optional Map Pin */}
                    <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/80">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-[#E83A30]" />
                                <span className="font-bold text-xs uppercase tracking-wider text-stone-800">
                                    Pin on Map (Optional)
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowMap(!showMap)}
                                className="text-xs font-bold text-[#E83A30] hover:underline"
                            >
                                {showMap ? 'Hide Map' : '+ Set Pin'}
                            </button>
                        </div>

                        {showMap ? (
                            <div className="mt-3">
                                <LocationPickerMap
                                    initialLat={latitude ? parseFloat(latitude) : undefined}
                                    initialLng={longitude ? parseFloat(longitude) : undefined}
                                    onLocationSelect={(lat: number, lng: number) => {
                                        setLatitude(lat.toString())
                                        setLongitude(lng.toString())
                                    }}
                                />
                                {latitude && (
                                    <p className="text-xs text-green-600 font-bold mt-2 flex items-center gap-1">
                                        <CheckCircle2 className="w-3.5 h-3.5" /> Coordinates captured: {parseFloat(latitude).toFixed(4)}, {parseFloat(longitude).toFixed(4)}
                                    </p>
                                )}
                            </div>
                        ) : (
                            <p className="text-xs text-stone-500 font-medium">
                                Pinning your property gives buyers exact map directions. Tap &ldquo;+ Set Pin&rdquo; to open the interactive map.
                            </p>
                        )}
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={prevStep}
                            className="w-1/3 py-4 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-1"
                        >
                            <ChevronLeft className="w-4 h-4" /> Back
                        </button>
                        <button
                            type="button"
                            onClick={nextStep}
                            className="w-2/3 py-4 rounded-2xl bg-gradient-to-r from-[#E83A30] to-[#F0994E] text-white font-bold text-sm uppercase tracking-wider shadow-lg shadow-orange-500/20 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
                        >
                            Next: Area & Photos <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}

            {/* ── STEP 3: Area, Specs, Photos & Contact ─────────────────────── */}
            {step === 3 && (
                <div className="space-y-7 animate-in fade-in duration-200">
                    {/* Area Measurement & Live Price per Unit (FOCUSED SECTION) */}
                    <div className="bg-orange-50/60 p-5 rounded-3xl border border-orange-200/80">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-black uppercase tracking-wider text-orange-950 flex items-center gap-1.5">
                                <Ruler className="w-4 h-4 text-[#E83A30]" />
                                Area Measurement & Rate
                            </span>
                            {rateCalculation && (
                                <span className="text-xs font-black text-white bg-[#E83A30] px-3 py-1 rounded-full shadow-xs">
                                    {rateCalculation.formatted}
                                </span>
                            )}
                        </div>

                        {/* HOME AREA */}
                        {propertyType === 'home' && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="col-span-2">
                                        <label className="block text-xs font-bold text-stone-600 mb-1">Carpet / Built-up Area</label>
                                        <input
                                            type="number"
                                            value={homeArea}
                                            onChange={(e) => setHomeArea(e.target.value)}
                                            placeholder="e.g. 1200"
                                            className="w-full px-4 py-3 rounded-2xl border border-stone-200 bg-white focus:border-[#E83A30] outline-none text-stone-900 font-bold text-base"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-stone-600 mb-1">Unit</label>
                                        <select
                                            value={homeAreaUnit}
                                            onChange={(e) => setHomeAreaUnit(e.target.value)}
                                            className="w-full px-3 py-3 rounded-2xl border border-stone-200 bg-white font-bold text-xs text-stone-800 outline-none"
                                        >
                                            <option value="Sq Ft">Sq Ft</option>
                                            <option value="Gaj">Gaj</option>
                                            <option value="Sq Meter">Sq Meter</option>
                                        </select>
                                    </div>
                                </div>

                                {/* BHK chips */}
                                <div>
                                    <label className="block text-xs font-bold text-stone-600 mb-2">BHK Configuration</label>
                                    <div className="grid grid-cols-4 gap-2">
                                        {['1 BHK', '2 BHK', '3 BHK', '4+ BHK'].map((b) => (
                                            <button
                                                key={b}
                                                type="button"
                                                onClick={() => setBhkType(b)}
                                                className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                                                    bhkType === b
                                                        ? 'bg-[#111111] text-white border-[#111111]'
                                                        : 'bg-white text-stone-700 border-stone-200 hover:border-stone-300'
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
                                        <label className="block text-xs font-bold text-stone-600 mb-1">Furnishing</label>
                                        <select
                                            value={homeFurnishing}
                                            onChange={(e) => setHomeFurnishing(e.target.value)}
                                            className="w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-white font-bold text-xs text-stone-800"
                                        >
                                            <option value="Semi-Furnished">Semi-Furnished</option>
                                            <option value="Fully Furnished">Fully Furnished</option>
                                            <option value="Unfurnished">Unfurnished</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-stone-600 mb-1">Parking Available?</label>
                                        <select
                                            value={parking}
                                            onChange={(e) => setParking(e.target.value)}
                                            className="w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-white font-bold text-xs text-stone-800"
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
                                        <label className="block text-xs font-bold text-stone-600 mb-1">Plot Area</label>
                                        <input
                                            type="number"
                                            value={plotArea}
                                            onChange={(e) => setPlotArea(e.target.value)}
                                            placeholder="e.g. 200"
                                            className="w-full px-4 py-3 rounded-2xl border border-stone-200 bg-white focus:border-[#E83A30] outline-none text-stone-900 font-bold text-base"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-stone-600 mb-1">Unit</label>
                                        <select
                                            value={plotAreaUnit}
                                            onChange={(e) => setPlotAreaUnit(e.target.value)}
                                            className="w-full px-3 py-3 rounded-2xl border border-stone-200 bg-white font-bold text-xs text-stone-800 outline-none"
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
                                    <label className="block text-xs font-bold text-stone-600 mb-1">Dimensions in Feet (Optional)</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        <input
                                            type="number"
                                            value={plotLength}
                                            onChange={(e) => setPlotLength(e.target.value)}
                                            placeholder="Length (ft)"
                                            className="px-3 py-2.5 rounded-xl border border-stone-200 bg-white text-xs font-semibold"
                                        />
                                        <input
                                            type="number"
                                            value={plotWidth}
                                            onChange={(e) => setPlotWidth(e.target.value)}
                                            placeholder="Width (ft)"
                                            className="px-3 py-2.5 rounded-xl border border-stone-200 bg-white text-xs font-semibold"
                                        />
                                    </div>
                                </div>

                                {/* Plot Features */}
                                <div className="grid grid-cols-3 gap-2">
                                    <div>
                                        <label className="block text-[11px] font-bold text-stone-600 mb-1">Facing</label>
                                        <select
                                            value={plotFacing}
                                            onChange={(e) => setPlotFacing(e.target.value)}
                                            className="w-full px-2 py-2 rounded-xl border border-stone-200 bg-white text-xs font-bold"
                                        >
                                            <option value="East">East</option>
                                            <option value="North">North</option>
                                            <option value="West">West</option>
                                            <option value="South">South</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-stone-600 mb-1">Corner Plot?</label>
                                        <select
                                            value={plotCorner}
                                            onChange={(e) => setPlotCorner(e.target.value)}
                                            className="w-full px-2 py-2 rounded-xl border border-stone-200 bg-white text-xs font-bold"
                                        >
                                            <option value="no">No</option>
                                            <option value="yes">Yes</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-stone-600 mb-1">Approved?</label>
                                        <select
                                            value={plotApproved}
                                            onChange={(e) => setPlotApproved(e.target.value)}
                                            className="w-full px-2 py-2 rounded-xl border border-stone-200 bg-white text-xs font-bold"
                                        >
                                            <option value="yes">T&CP / RERA</option>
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
                                        <label className="block text-xs font-bold text-stone-600 mb-1">Carpet Area</label>
                                        <input
                                            type="number"
                                            value={hallArea}
                                            onChange={(e) => setHallArea(e.target.value)}
                                            placeholder="e.g. 800"
                                            className="w-full px-4 py-3 rounded-2xl border border-stone-200 bg-white focus:border-[#E83A30] outline-none text-stone-900 font-bold text-base"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-stone-600 mb-1">Unit</label>
                                        <select
                                            value={hallAreaUnit}
                                            onChange={(e) => setHallAreaUnit(e.target.value)}
                                            className="w-full px-3 py-3 rounded-2xl border border-stone-200 bg-white font-bold text-xs text-stone-800 outline-none"
                                        >
                                            <option value="Sq Ft">Sq Ft</option>
                                            <option value="Sq Meter">Sq Meter</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-stone-600 mb-1">Ideal For</label>
                                        <select
                                            value={hallIdealFor}
                                            onChange={(e) => setHallIdealFor(e.target.value)}
                                            className="w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-white font-bold text-xs text-stone-800"
                                        >
                                            <option value="Shop / Retail">Shop / Retail</option>
                                            <option value="Office / Co-working">Office / Co-working</option>
                                            <option value="Warehouse / Storage">Warehouse / Storage</option>
                                            <option value="Gym / Coaching">Gym / Coaching</option>
                                            <option value="Cafe / Restaurant">Cafe / Restaurant</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-stone-600 mb-1">Power Backup</label>
                                        <select
                                            value={hallPower}
                                            onChange={(e) => setHallPower(e.target.value)}
                                            className="w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-white font-bold text-xs text-stone-800"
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
                        <label className="block text-xs font-black uppercase tracking-wider text-stone-500 mb-2">
                            Property Description (Optional)
                        </label>
                        <textarea
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Highlight nearby landmarks, road width, water supply, age of property, or specific buyer/tenant requirements..."
                            className="w-full px-4 py-3 rounded-2xl border border-stone-200 focus:border-[#E83A30] focus:ring-2 focus:ring-orange-100 outline-none text-stone-900 font-medium text-sm transition-all"
                        />
                    </div>

                    {/* Photos Upload (1–8 photos) */}
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <label className="block text-xs font-black uppercase tracking-wider text-stone-500">
                                Property Photos ({imagePreviews.length}/8)
                            </label>
                            <span className="text-[11px] font-bold text-stone-400">At least 1 photo</span>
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
                                className="py-3 px-4 rounded-2xl border-2 border-dashed border-stone-300 hover:border-[#E83A30] bg-stone-50 hover:bg-orange-50/40 text-stone-700 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
                            >
                                <ImageIcon className="w-4 h-4 text-[#E83A30]" /> Choose Gallery
                            </button>
                            <button
                                type="button"
                                onClick={() => cameraInputRef.current?.click()}
                                className="py-3 px-4 rounded-2xl border-2 border-dashed border-stone-300 hover:border-[#E83A30] bg-stone-50 hover:bg-orange-50/40 text-stone-700 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
                            >
                                <Camera className="w-4 h-4 text-[#E83A30]" /> Take Camera Photo
                            </button>
                        </div>

                        {/* Preview grid */}
                        {imagePreviews.length > 0 && (
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                {imagePreviews.map((src, i) => (
                                    <div key={i} className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-stone-100 group border border-stone-200">
                                        <img src={src} alt="Property preview" className="w-full h-full object-cover" />
                                        {i === 0 && (
                                            <span className="absolute bottom-2 left-2 bg-black/70 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full">
                                                Cover
                                            </span>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => removeImage(i)}
                                            className="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-full shadow-md hover:bg-red-700 transition-colors"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Contact Details */}
                    <div className="bg-stone-50 p-5 rounded-3xl border border-stone-200/80 space-y-4">
                        <span className="text-xs font-black uppercase tracking-wider text-stone-700 block">
                            Direct Contact Details
                        </span>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[11px] font-bold text-stone-600 mb-1">Your Name</label>
                                <input
                                    type="text"
                                    value={contactName}
                                    onChange={(e) => setContactName(e.target.value)}
                                    placeholder="e.g. Ramesh Sharma"
                                    className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-white text-stone-900 font-semibold text-sm outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-stone-600 mb-1">10-Digit Mobile Number</label>
                                <input
                                    type="tel"
                                    maxLength={10}
                                    value={contactPhone}
                                    onChange={(e) => setContactPhone(e.target.value)}
                                    placeholder="e.g. 9876543210"
                                    className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-white text-stone-900 font-bold text-sm outline-none"
                                />
                            </div>
                        </div>

                        {/* WhatsApp Checkbox */}
                        <div className="pt-1">
                            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-stone-700">
                                <input
                                    type="checkbox"
                                    checked={sameWhatsapp}
                                    onChange={(e) => setSameWhatsapp(e.target.checked)}
                                    className="w-4 h-4 rounded text-[#E83A30] focus:ring-0"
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
                                    className="w-full mt-2 px-4 py-3 rounded-xl border border-stone-200 bg-white text-stone-900 font-bold text-sm outline-none"
                                />
                            )}
                        </div>
                    </div>

                    {/* Progress Bar during upload */}
                    {isSubmitting && (
                        <div className="p-4 bg-orange-50 rounded-2xl border border-orange-200">
                            <div className="flex justify-between text-xs font-bold text-orange-900 mb-1.5">
                                <span>Publishing Property & Uploading Photos...</span>
                                <span>{uploadProgress}%</span>
                            </div>
                            <div className="w-full h-2 bg-orange-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-[#E83A30] to-[#F0994E] transition-all duration-300"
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
                            className="w-1/3 py-4 rounded-2xl bg-stone-100 hover:bg-stone-200 disabled:opacity-50 text-stone-700 font-bold text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-1"
                        >
                            <ChevronLeft className="w-4 h-4" /> Back
                        </button>
                        <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={handleSubmit}
                            className="w-2/3 py-4 rounded-2xl bg-gradient-to-r from-[#E83A30] to-[#F0994E] hover:from-[#d03326] hover:to-[#e0883f] disabled:opacity-60 text-white font-black text-sm uppercase tracking-wider shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" /> Publishing...
                                </>
                            ) : (
                                <>
                                    🚀 Publish Property Now
                                </>
                            )}
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
