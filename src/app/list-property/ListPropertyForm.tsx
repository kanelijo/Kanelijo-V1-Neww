'use client'

import { useState, useRef } from 'react'
import { MapPin, Home, CheckCircle2, ChevronRight, ChevronLeft, Building2, Map as MapIcon, Image as ImageIcon, Camera, Loader2, IndianRupee, Store, X } from 'lucide-react'
import imageCompression from 'browser-image-compression'
import { submitPropertyListing } from './actions'
import dynamic from 'next/dynamic'
const LocationPickerMap = dynamic(() => import('@/components/maps/LocationPickerMap'), {
    ssr: false,
    loading: () => (
        <div className="w-full h-[400px] flex items-center justify-center bg-gray-50 text-gray-500 font-bold border border-gray-200 rounded-xl">
            <div className="w-8 h-8 rounded-full border-4 border-[#E83A30] border-t-transparent animate-spin mr-3"></div>
            Loading interactive location picker...
        </div>
    )
})

export default function ListPropertyForm() {
    const [step, setStep] = useState(1)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errors, setErrors] = useState<string[]>([])

    // Common State
    const [propertyType, setPropertyType] = useState('home') // home, plot, hall
    const [listingType, setListingType] = useState('sale') // sale, rent
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [price, setPrice] = useState('')
    
    // Contact State
    const [contactName, setContactName] = useState('')
    const [contactPhone, setContactPhone] = useState('')
    const [contactWhatsapp, setContactWhatsapp] = useState('')

    // Home Specific State
    const [bhkType, setBhkType] = useState('')
    const [homeArea, setHomeArea] = useState('')
    const [homeFurnishing, setHomeFurnishing] = useState('')
    const [floorNumber, setFloorNumber] = useState('')
    const [totalFloors, setTotalFloors] = useState('')
    const [parking, setParking] = useState('yes')
    const [propertyAge, setPropertyAge] = useState('')
    const [readyToMove, setReadyToMove] = useState('yes')
    const [homeAmenities, setHomeAmenities] = useState<string[]>([])

    // Plot Specific State
    const [plotArea, setPlotArea] = useState('')
    const [plotAreaUnit, setPlotAreaUnit] = useState('Square Feet')
    const [plotLength, setPlotLength] = useState('')
    const [plotWidth, setPlotWidth] = useState('')
    const [plotFacing, setPlotFacing] = useState('')
    const [plotBoundary, setPlotBoundary] = useState('yes')
    const [plotCorner, setPlotCorner] = useState('no')
    const [plotApproved, setPlotApproved] = useState('yes')

    // Hall Specific State
    const [hallArea, setHallArea] = useState('')
    const [hallWashrooms, setHallWashrooms] = useState('')
    const [hallFurnishing, setHallFurnishing] = useState('')
    const [hallPower, setHallPower] = useState('yes')
    const [hallIdealFor, setHallIdealFor] = useState('')
    const [hallLockIn, setHallLockIn] = useState('')

    // Location State
    const [address, setAddress] = useState('')
    const [city, setCity] = useState('')
    const [latitude, setLatitude] = useState('')
    const [longitude, setLongitude] = useState('')

    // Image State
    const [imageFiles, setImageFiles] = useState<File[]>([])
    const [imagePreviews, setImagePreviews] = useState<string[]>([])
    const [uploadProgress, setUploadProgress] = useState(0)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // --- Validation ---
    const validateStep = (currentStep: number): boolean => {
        const stepErrors: string[] = []

        if (currentStep === 1) {
            if (!propertyType) stepErrors.push('Please select a property type.')
            if (!listingType) stepErrors.push('Please select whether it is for sale or rent.')
        }

        if (currentStep === 2) {
            if (!title.trim()) stepErrors.push('Property Title is required.')
            if (!description.trim()) stepErrors.push('Description is required.')

            if (propertyType === 'home') {
                if (!bhkType) stepErrors.push('BHK Type is required.')
                if (!homeArea) stepErrors.push('Carpet Area is required.')
                if (!homeFurnishing) stepErrors.push('Furnishing status is required.')
            } else if (propertyType === 'plot') {
                if (!plotArea) stepErrors.push('Plot Area is required.')
            } else if (propertyType === 'hall') {
                if (!hallArea) stepErrors.push('Carpet Area is required.')
            }
        }

        if (currentStep === 3) {
            if (!address.trim()) stepErrors.push('Complete Address is required.')
            if (!city.trim()) stepErrors.push('City is required.')
            if (!latitude || !longitude) stepErrors.push('Please pinpoint your property on the map.')
        }

        if (currentStep === 4) {
            if (!price || parseInt(price) <= 0) stepErrors.push('Valid price/rent is required.')
            if (!contactName.trim()) stepErrors.push('Contact Name is required.')
            if (!contactPhone.trim() || contactPhone.length < 10) stepErrors.push('Valid 10-digit Phone Number is required.')
        }

        if (currentStep === 5) {
            if (imageFiles.length < 3) stepErrors.push('Please add at least 3 high-quality images.')
        }

        setErrors(stepErrors)
        return stepErrors.length === 0
    }

    const nextStep = () => {
        if (validateStep(step)) {
            setStep((s) => Math.min(s + 1, 5))
        }
    }
    
    const prevStep = () => {
        setErrors([])
        setStep((s) => Math.max(s - 1, 1))
    }


    // --- Image Handling ---
    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const files = Array.from(e.target.files)
            if (imageFiles.length + files.length > 10) {
                setErrors(['You can upload a maximum of 10 images.'])
                return
            }

            const options = { maxSizeMB: 1, maxWidthOrHeight: 1920, useWebWorker: true }
            const compressedFiles: File[] = []
            const previews: string[] = []

            for (const file of files) {
                try {
                    const compressed = await imageCompression(file, options)
                    compressedFiles.push(compressed)
                    previews.push(URL.createObjectURL(compressed))
                } catch (error) {
                    console.error('Error compressing image:', error)
                }
            }

            setImageFiles(prev => [...prev, ...compressedFiles])
            setImagePreviews(prev => [...prev, ...previews])
        }
    }

    const removeImage = (index: number) => {
        setImageFiles(prev => prev.filter((_, i) => i !== index))
        setImagePreviews(prev => prev.filter((_, i) => i !== index))
    }

    // --- Submission ---
    const handleSubmit = async () => {
        if (!validateStep(5)) return
        setIsSubmitting(true)
        setErrors([])

        try {
            // 1. Upload images to Cloudinary via Signed Upload
            let imageUrls: string[] = []

            if (imageFiles.length > 0) {
                setUploadProgress(0)

                // 1a. Fetch signature from our backend
                const signRes = await fetch('/api/cloudinary-sign?folder=kanelijo-properties')
                if (!signRes.ok) {
                    setErrors(['Failed to securely contact image server. Check configuration.'])
                    setIsSubmitting(false)
                    return
                }

                const { timestamp, signature, folder, apiKey, cloudName } = await signRes.json()

                if (!cloudName || !apiKey || !signature || !timestamp) {
                    setErrors([`Server Configuration Error: Missing Cloudinary keys. (API Key: ${apiKey ? 'Present' : 'Missing'}, Cloud: ${cloudName ? 'Present' : 'Missing'})`]);
                    setIsSubmitting(false);
                    return;
                }

                // 1b. Upload all images concurrently
                const uploadPromises = imageFiles.map(async (file) => {
                    const options = {
                        maxSizeMB: 0.8,
                        maxWidthOrHeight: 1200,
                        useWebWorker: true,
                        fileType: 'image/jpeg' as const
                    }
                    const compressedFile = await imageCompression(file, options)
                    setUploadProgress(prev => Math.min(prev + (50 / imageFiles.length), 50))

                    const uploadData = new FormData()
                    uploadData.append('file', compressedFile)
                    uploadData.append('api_key', apiKey)
                    uploadData.append('timestamp', timestamp)
                    uploadData.append('signature', signature)
                    uploadData.append('folder', folder)

                    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                        method: 'POST',
                        body: uploadData,
                        signal: AbortSignal.timeout(600000) // 10 minute timeout
                    })

                    const uploadResult = await res.json()
                    if (!res.ok) throw new Error(uploadResult.error?.message || 'Upload failed')

                    const optimizedUrl = uploadResult.secure_url.replace('/upload/', '/upload/f_auto,q_auto,w_1200/')
                    setUploadProgress(prev => Math.min(prev + (50 / imageFiles.length), 100))
                    return optimizedUrl
                })

                try {
                    imageUrls = await Promise.all(uploadPromises)
                    setUploadProgress(100)
                } catch (error: any) {
                    console.error('Cloudinary Upload error:', error)
                    
                    // Robust error message extraction
                    let errorMessage = 'Unknown upload error';
                    if (error && typeof error === 'object' && error.message) {
                        errorMessage = String(error.message);
                    } else if (typeof error === 'string') {
                        errorMessage = error;
                    }
                    
                    const lowerMsg = errorMessage.toLowerCase();
                    if (lowerMsg.includes('fetch') || lowerMsg.includes('timeout') || lowerMsg.includes('abort') || lowerMsg.includes('network')) {
                        errorMessage = "Network Timeout. Your internet connection is too slow to upload images. Please move to a better network area and try again.";
                    }
                    
                    setErrors([`Failed to upload images: ${errorMessage}`])
                    setIsSubmitting(false)
                    return
                }
            }

            // 2. Prepare Form Data
            const formData = new FormData()
            formData.append('propertyType', propertyType)
            formData.append('listingType', listingType)
            formData.append('title', title)
            formData.append('description', description)
            formData.append('price', price)
            formData.append('address', address)
            formData.append('city', city)
            formData.append('latitude', latitude)
            formData.append('longitude', longitude)
            formData.append('contactName', contactName)
            formData.append('contactPhone', contactPhone)
            formData.append('contactWhatsapp', contactWhatsapp)

            if (propertyType === 'home') {
                formData.append('bhkType', bhkType)
                formData.append('homeArea', homeArea)
                formData.append('homeFurnishing', homeFurnishing)
                formData.append('floorNumber', floorNumber)
                formData.append('totalFloors', totalFloors)
                formData.append('parking', parking)
                formData.append('propertyAge', propertyAge)
                formData.append('readyToMove', readyToMove)
                homeAmenities.forEach(a => formData.append('homeAmenities', a))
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
                formData.append('hallWashrooms', hallWashrooms)
                formData.append('hallFurnishing', hallFurnishing)
                formData.append('hallPower', hallPower)
                formData.append('hallIdealFor', hallIdealFor)
                formData.append('hallLockIn', hallLockIn)
            }

            const result = await submitPropertyListing(formData, imageUrls)
            
            if (result.success) {
                window.location.href = '/properties?success=true'
            } else {
                setErrors([result.error || 'Failed to submit property'])
                setIsSubmitting(false)
            }
        } catch (error: any) {
            console.error(error)
            setErrors([error.message || 'An unexpected error occurred.'])
            setIsSubmitting(false)
        }
    }

    // --- Render Helpers ---
    const toggleAmenity = (amenity: string) => {
        setHomeAmenities(prev => 
            prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
        )
    }

    return (
        <div>
            {/* Steps Indicator */}
            <div className="flex items-center justify-between mb-8 relative">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-100 rounded-full z-0"></div>
                <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-[#E83A30] rounded-full z-0 transition-all duration-300" style={{ width: `${((step - 1) / 4) * 100}%` }}></div>
                
                {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${step >= i ? 'bg-[#E83A30] text-white shadow-md shadow-red-200' : 'bg-white text-gray-400 border-2 border-gray-100'}`}>
                        {step > i ? <CheckCircle2 className="w-5 h-5" /> : i}
                    </div>
                ))}
            </div>

            {errors.length > 0 && (
                <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm">
                    <ul className="list-disc pl-4 space-y-1 font-medium">
                        {errors.map((err, i) => <li key={i}>{err}</li>)}
                    </ul>
                </div>
            )}

            {/* STEP 1: Type & Intent */}
            {step === 1 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">What kind of property are you listing?</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div onClick={() => setPropertyType('home')} className={`p-4 border-2 rounded-2xl cursor-pointer transition-all ${propertyType === 'home' ? 'border-[#E83A30] bg-orange-50' : 'border-gray-100 hover:border-gray-300'}`}>
                            <Home className={`w-8 h-8 mb-3 ${propertyType === 'home' ? 'text-[#E83A30]' : 'text-gray-400'}`} />
                            <h3 className="font-bold text-gray-900">Home / Apartment</h3>
                            <p className="text-xs text-gray-500 mt-1">Houses, Flats, Villas</p>
                        </div>
                        <div onClick={() => setPropertyType('plot')} className={`p-4 border-2 rounded-2xl cursor-pointer transition-all ${propertyType === 'plot' ? 'border-[#E83A30] bg-orange-50' : 'border-gray-100 hover:border-gray-300'}`}>
                            <MapIcon className={`w-8 h-8 mb-3 ${propertyType === 'plot' ? 'text-[#E83A30]' : 'text-gray-400'}`} />
                            <h3 className="font-bold text-gray-900">Plot / Land</h3>
                            <p className="text-xs text-gray-500 mt-1">Empty plots, Agricultural land</p>
                        </div>
                        <div onClick={() => setPropertyType('hall')} className={`p-4 border-2 rounded-2xl cursor-pointer transition-all ${propertyType === 'hall' ? 'border-[#E83A30] bg-orange-50' : 'border-gray-100 hover:border-gray-300'}`}>
                            <Store className={`w-8 h-8 mb-3 ${propertyType === 'hall' ? 'text-[#E83A30]' : 'text-gray-400'}`} />
                            <h3 className="font-bold text-gray-900">Commercial Hall</h3>
                            <p className="text-xs text-gray-500 mt-1">Shops, Godowns, Offices</p>
                        </div>
                    </div>

                    <h2 className="text-2xl font-bold text-gray-900 mb-6 mt-8">What do you want to do?</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div onClick={() => setListingType('sale')} className={`p-4 border-2 rounded-2xl cursor-pointer text-center transition-all ${listingType === 'sale' ? 'border-[#E83A30] bg-orange-50 text-[#E83A30] font-bold' : 'border-gray-100 hover:border-gray-300 text-gray-600 font-medium'}`}>
                            Sell Property
                        </div>
                        <div onClick={() => setListingType('rent')} className={`p-4 border-2 rounded-2xl cursor-pointer text-center transition-all ${listingType === 'rent' ? 'border-[#E83A30] bg-orange-50 text-[#E83A30] font-bold' : 'border-gray-100 hover:border-gray-300 text-gray-600 font-medium'}`}>
                            Rent / Lease
                        </div>
                    </div>
                </div>
            )}

            {/* STEP 2: Core Details */}
            {step === 2 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Property Details</h2>
                    
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Title of Listing *</label>
                            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Beautiful 2BHK in Center of Sehore" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] focus:border-transparent outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Description *</label>
                            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Describe the property, nearby landmarks, and key features..." className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] focus:border-transparent outline-none resize-none"></textarea>
                        </div>
                    </div>

                    <div className="h-px bg-gray-100 my-8"></div>

                    {/* Home Fields */}
                    {propertyType === 'home' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">BHK Type *</label>
                                <select value={bhkType} onChange={(e) => setBhkType(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none bg-white">
                                    <option value="">Select</option>
                                    <option value="1RK">1 RK</option>
                                    <option value="1BHK">1 BHK</option>
                                    <option value="2BHK">2 BHK</option>
                                    <option value="3BHK">3 BHK</option>
                                    <option value="4+BHK">4+ BHK</option>
                                    <option value="Villa">Villa / Independent House</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Carpet Area (sq. ft) *</label>
                                <input type="number" value={homeArea} onChange={(e) => setHomeArea(e.target.value)} placeholder="e.g. 1200" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Furnishing *</label>
                                <select value={homeFurnishing} onChange={(e) => setHomeFurnishing(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none bg-white">
                                    <option value="">Select</option>
                                    <option value="Fully Furnished">Fully Furnished</option>
                                    <option value="Semi Furnished">Semi Furnished</option>
                                    <option value="Unfurnished">Unfurnished</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Floor Number</label>
                                <input type="text" value={floorNumber} onChange={(e) => setFloorNumber(e.target.value)} placeholder="e.g. 2nd" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Total Floors in Building</label>
                                <input type="number" value={totalFloors} onChange={(e) => setTotalFloors(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Parking Available?</label>
                                <select value={parking} onChange={(e) => setParking(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none bg-white">
                                    <option value="yes">Yes</option>
                                    <option value="no">No</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Age of Property (Years)</label>
                                <input type="number" value={propertyAge} onChange={(e) => setPropertyAge(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Ready to Move?</label>
                                <select value={readyToMove} onChange={(e) => setReadyToMove(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none bg-white">
                                    <option value="yes">Yes</option>
                                    <option value="no">No (Under Construction)</option>
                                </select>
                            </div>

                            <div className="col-span-1 md:col-span-2 mt-4">
                                <label className="block text-sm font-bold text-gray-700 mb-3">Optional Amenities</label>
                                <div className="flex flex-wrap gap-2">
                                    {['24/7 Water Supply', 'Gated Community', 'Security Guard', 'Power Backup', 'Gym', 'Swimming Pool', 'Lift/Elevator', 'Park/Garden'].map((amenity) => (
                                        <div 
                                            key={amenity}
                                            onClick={() => toggleAmenity(amenity)}
                                            className={`px-4 py-2 rounded-full border text-sm font-medium cursor-pointer transition-all ${homeAmenities.includes(amenity) ? 'bg-[#E83A30] border-[#E83A30] text-white' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}
                                        >
                                            {amenity}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Plot Fields */}
                    {propertyType === 'plot' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex gap-2">
                                <div className="flex-1">
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Total Plot Area *</label>
                                    <input type="number" value={plotArea} onChange={(e) => setPlotArea(e.target.value)} placeholder="e.g. 1500" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none" />
                                </div>
                                <div className="w-1/3">
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Unit</label>
                                    <select value={plotAreaUnit} onChange={(e) => setPlotAreaUnit(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none bg-white">
                                        <option value="Square Feet">Sq ft</option>
                                        <option value="Gaj">Gaj</option>
                                        <option value="Square Meter">Sq m</option>
                                        <option value="Acre">Acre</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Facing Direction</label>
                                <select value={plotFacing} onChange={(e) => setPlotFacing(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none bg-white">
                                    <option value="">Select</option>
                                    <option value="East">East</option>
                                    <option value="West">West</option>
                                    <option value="North">North</option>
                                    <option value="South">South</option>
                                    <option value="North-East">North-East</option>
                                    <option value="North-West">North-West</option>
                                    <option value="South-East">South-East</option>
                                    <option value="South-West">South-West</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Length (ft)</label>
                                <input type="number" value={plotLength} onChange={(e) => setPlotLength(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Width (ft)</label>
                                <input type="number" value={plotWidth} onChange={(e) => setPlotWidth(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Boundary Wall Built?</label>
                                <select value={plotBoundary} onChange={(e) => setPlotBoundary(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none bg-white">
                                    <option value="yes">Yes</option>
                                    <option value="no">No</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Corner Plot?</label>
                                <select value={plotCorner} onChange={(e) => setPlotCorner(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none bg-white">
                                    <option value="yes">Yes</option>
                                    <option value="no">No</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Authority Approved?</label>
                                <select value={plotApproved} onChange={(e) => setPlotApproved(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none bg-white">
                                    <option value="yes">Yes (T&CP / RERA)</option>
                                    <option value="no">No</option>
                                </select>
                            </div>
                        </div>
                    )}

                    {/* Hall Fields */}
                    {propertyType === 'hall' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Carpet Area (sq. ft) *</label>
                                <input type="number" value={hallArea} onChange={(e) => setHallArea(e.target.value)} placeholder="e.g. 5000" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Ideal For</label>
                                <select value={hallIdealFor} onChange={(e) => setHallIdealFor(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none bg-white">
                                    <option value="">Select</option>
                                    <option value="Shop / Retail">Shop / Retail Store</option>
                                    <option value="Office Space">Office Space</option>
                                    <option value="Godown / Warehouse">Godown / Warehouse</option>
                                    <option value="Coaching Center">Coaching Center</option>
                                    <option value="Restaurant / Cafe">Restaurant / Cafe</option>
                                    <option value="Any Commercial">Any Commercial Use</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Washrooms</label>
                                <select value={hallWashrooms} onChange={(e) => setHallWashrooms(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none bg-white">
                                    <option value="">Select</option>
                                    <option value="Private">Private</option>
                                    <option value="Shared">Shared</option>
                                    <option value="None">None</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Furnished Status</label>
                                <select value={hallFurnishing} onChange={(e) => setHallFurnishing(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none bg-white">
                                    <option value="">Select</option>
                                    <option value="Fully Furnished">Fully Furnished</option>
                                    <option value="Bare Shell">Bare Shell / Unfurnished</option>
                                    <option value="Warm Shell">Warm Shell</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Power Backup Available?</label>
                                <select value={hallPower} onChange={(e) => setHallPower(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none bg-white">
                                    <option value="yes">Yes</option>
                                    <option value="no">No</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Minimum Lock-in Period (Months)</label>
                                <input type="number" value={hallLockIn} onChange={(e) => setHallLockIn(e.target.value)} placeholder="e.g. 11" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none" />
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* STEP 3: Location */}
            {step === 3 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Where is your property located?</h2>
                    
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">City / Region *</label>
                            <input type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Sehore" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] focus:border-transparent outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Full Address *</label>
                            <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={3} placeholder="Flat no, Building Name, Street..." className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] focus:border-transparent outline-none resize-none"></textarea>
                        </div>
                    </div>

                    <div className="mt-6">
                        <h3 className="font-bold text-gray-900 mb-1 flex items-center gap-2"><MapPin className="w-5 h-5 text-[#E83A30]" /> Pinpoint on Map *</h3>
                        <p className="text-sm text-gray-600 mb-4">This is mandatory to help buyers/tenants find the exact location.</p>
                        
                        <LocationPickerMap
                            latitude={latitude}
                            longitude={longitude}
                            onLocationSelect={(lat, lng) => {
                                setLatitude(lat)
                                setLongitude(lng)
                            }}
                            className="w-full h-[350px] md:h-[450px]"
                        />
                        
                        {latitude && longitude && (
                            <p className="text-xs font-semibold text-green-600 flex items-center gap-1 mt-3"><CheckCircle2 className="w-3 h-3"/> Location pinned successfully. You can drag the map to adjust.</p>
                        )}
                    </div>
                </div>
            )}

            {/* STEP 4: Pricing & Contact */}
            {step === 4 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Pricing & Contact</h2>
                    
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">
                            {listingType === 'sale' ? 'Expected Selling Price (₹) *' : 'Expected Monthly Rent (₹) *'}
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <IndianRupee className="w-5 h-5 text-gray-400" />
                            </div>
                            <input 
                                type="number" 
                                value={price} 
                                onChange={(e) => setPrice(e.target.value)} 
                                placeholder={listingType === 'sale' ? "e.g. 5000000" : "e.g. 15000"} 
                                className="w-full pl-11 pr-4 py-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] font-bold text-lg outline-none" 
                            />
                        </div>
                    </div>

                    <div className="h-px bg-gray-100 my-8"></div>
                    <h3 className="font-bold text-gray-900 mb-4">Owner / Contact Details</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-bold text-gray-700 mb-1">Contact Name *</label>
                            <input type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Phone Number *</label>
                            <input type="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} maxLength={10} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">WhatsApp Number</label>
                            <input type="tel" value={contactWhatsapp} onChange={(e) => setContactWhatsapp(e.target.value)} maxLength={10} placeholder="Optional" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#E83A30] outline-none" />
                        </div>
                    </div>
                </div>
            )}

            {/* STEP 5: Media Upload */}
            {step === 5 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Property Images</h2>
                    <p className="text-gray-500 text-sm mb-4">Buyers and tenants rely heavily on images. Add at least 3 clear, high-quality photos. For plots, upload layout documents or real ground images.</p>
                    
                    {uploadProgress > 0 && uploadProgress < 100 && (
                        <div className="mb-4">
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-[#E83A30] rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                            </div>
                            <p className="text-xs text-gray-500 mt-1 font-medium">Uploading images... {Math.round(uploadProgress)}%</p>
                        </div>
                    )}
                    
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 transition-colors rounded-2xl p-10 text-center cursor-pointer flex flex-col items-center justify-center"
                    >
                        <ImageIcon className="w-12 h-12 text-gray-400 mb-3" />
                        <p className="font-bold text-gray-700 text-lg">Click to browse images</p>
                        <p className="text-gray-500 mt-1 text-sm">Upload up to 10 photos (Max 1MB each automatically optimized)</p>
                        <input 
                            ref={fileInputRef}
                            type="file" 
                            accept="image/*" 
                            multiple 
                            onChange={handleImageChange}
                            className="hidden" 
                        />
                    </div>

                    {imagePreviews.length > 0 && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                            {imagePreviews.map((url, idx) => (
                                <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 shadow-sm group">
                                    <img src={url} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                                    <button 
                                        onClick={() => removeImage(idx)}
                                        className="absolute top-2 right-2 bg-black/60 hover:bg-red-500 text-white w-7 h-7 rounded-full flex items-center justify-center transition-colors backdrop-blur-sm"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Footer Buttons */}
            <div className="flex items-center justify-between mt-10 pt-6 border-t border-gray-100">
                {step > 1 ? (
                    <button onClick={prevStep} disabled={isSubmitting} className="flex items-center gap-2 px-6 py-3 font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors disabled:opacity-50">
                        <ChevronLeft className="w-5 h-5" /> Back
                    </button>
                ) : <div></div>}
                
                {step < 5 ? (
                    <button onClick={nextStep} className="flex items-center gap-2 bg-gray-900 hover:bg-black text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md shadow-gray-200 hover:-translate-y-0.5">
                        Continue <ChevronRight className="w-5 h-5" />
                    </button>
                ) : (
                    <button onClick={handleSubmit} disabled={isSubmitting} className="flex items-center gap-2 bg-[#E83A30] hover:bg-[#d03326] text-white px-10 py-3.5 rounded-xl font-black text-lg transition-all shadow-xl shadow-red-200 hover:-translate-y-1 disabled:opacity-70 disabled:hover:translate-y-0">
                        {isSubmitting ? (
                            <><Loader2 className="w-5 h-5 animate-spin" /> Publishing...</>
                        ) : (
                            <>Publish Property <CheckCircle2 className="w-5 h-5" /></>
                        )}
                    </button>
                )}
            </div>
        </div>
    )
}
