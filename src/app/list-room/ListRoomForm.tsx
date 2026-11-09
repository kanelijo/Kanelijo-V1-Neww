'use client'

import { useState, useRef, useEffect } from 'react'
import { MapPin, Home, CheckCircle2, ChevronRight, ChevronLeft, Building2, Camera, Upload, X, ImageIcon, Loader2, Sparkles, PlusCircle, ArrowRight, ShieldCheck, User, Search } from 'lucide-react'
import { useRouter } from 'next/navigation'
import imageCompression from 'browser-image-compression'
import { submitRoomListing, fetchNearbyEcosystem, checkRoomListingEligibility } from './actions'
import { submitGuestRoomListing } from '@/app/quick-list/actions'
import { createClient } from '@/utils/supabase/client'
import dynamic from 'next/dynamic'
import { calculateDistance } from '@/utils/distance'
import { 
    searchMapboxAddresses, 
    extractAreaFromFeature, 
    fetchNearbyLandmarksMapbox, 
    reverseGeocodeMapbox, 
    type MapboxAddressFeature 
} from '@/utils/mapboxSuggestions'
import { getCityConfig, CITIES_CONFIG, calculateDistanceKm } from '@/utils/cityBoundaries'

const LocationPickerMap = dynamic(() => import('@/components/maps/LocationPickerMap'), {
    ssr: false,
    loading: () => (
        <div className="w-full h-[400px] flex items-center justify-center bg-gray-50 text-gray-500 font-bold border border-gray-200 rounded-xl">
            <div className="w-8 h-8 rounded-full border-4 border-[#E83A30] border-t-transparent animate-spin mr-3"></div>
            Loading interactive location picker...
        </div>
    )
})
import CelebrationScreen from '@/components/ui/CelebrationScreen'


// Native browser SHA-256 helper for client-side file verification
async function computeFileHash(file: File): Promise<string> {
    const buffer = await file.arrayBuffer()
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
    return hashHex
}

export default function ListRoomForm({ isGuestMode = false }: { isGuestMode?: boolean }) {
    const router = useRouter()
    const [step, setStep] = useState(1)
    const [userRole, setUserRole] = useState<string | null>(null)
    const [showReferrerSuccess, setShowReferrerSuccess] = useState(false)

    useEffect(() => {
        if (!isGuestMode) {
            const fetchRole = async () => {
                const supabase = createClient()
                const { data: { user } } = await supabase.auth.getUser()
                if (user) {
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('role')
                        .eq('id', user.id)
                        .single()

                    const { data: refProfile } = await supabase
                        .from('referrer_profiles')
                        .select('id')
                        .eq('user_id', user.id)
                        .maybeSingle()

                    if (refProfile && profile?.role !== 'owner') {
                        setUserRole('referrer')
                    } else if (profile) {
                        setUserRole(profile.role)
                    }
                }
            }
            fetchRole()
        }
    }, [isGuestMode])
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errors, setErrors] = useState<string[]>([])

    // Form data state
    const [ownerName, setOwnerName] = useState('')
    const [ownerPhone, setOwnerPhone] = useState('')
    const [title, setTitle] = useState('')
    const [roomType, setRoomType] = useState('')
    const [tenantType, setTenantType] = useState('')
    const [address, setAddress] = useState('')
    const [landmark, setLandmark] = useState('')
    const [area, setArea] = useState('')
    const [rentMonthly, setRentMonthly] = useState('')
    const [securityDeposit, setSecurityDeposit] = useState('')
    const [description, setDescription] = useState('')
    const [amenities, setAmenities] = useState<string[]>([])
    const [seaterType, setSeaterType] = useState('')
    const [capacity, setCapacity] = useState('')
    const [bhkType, setBhkType] = useState('')

    // Nearby Ecosystem state
    const [nearbyPlaces, setNearbyPlaces] = useState<{name: string, category: string, distance: string, lat?: string, lng?: string}[]>([])
    const [newPlaceName, setNewPlaceName] = useState('')
    const [newPlaceCategory, setNewPlaceCategory] = useState('library')
    const [newPlaceDistance, setNewPlaceDistance] = useState('')
    const [showNearbyMap, setShowNearbyMap] = useState(false)
    const [newPlaceLat, setNewPlaceLat] = useState<string>('')
    const [newPlaceLng, setNewPlaceLng] = useState<string>('')
    
    // Auto-Ecosystem tracking
    const [autoDetectedPlaces, setAutoDetectedPlaces] = useState<any[]>([])
    const [isDetectingPlaces, setIsDetectingPlaces] = useState(false)

    // Image upload state
    const [imageFiles, setImageFiles] = useState<File[]>([])
    const [imagePreviews, setImagePreviews] = useState<string[]>([])
    const [uploadProgress, setUploadProgress] = useState(0)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const cameraInputRef = useRef<HTMLInputElement>(null)

    // Payment state
    const [paymentRequired, setPaymentRequired] = useState(false)
    const [paymentCompleted, setPaymentCompleted] = useState(false)
    const [paymentId, setPaymentId] = useState<string | null>(null)
    const [listingCount, setListingCount] = useState(0)
    const [checkingEligibility, setCheckingEligibility] = useState(false)

    // Celebration state
    const [showCelebration, setShowCelebration] = useState(false)
    const [publishedRoomId, setPublishedRoomId] = useState<string | null>(null)


    // Geolocation state
    const [latitude, setLatitude] = useState('')
    const [longitude, setLongitude] = useState('')
    const [locationStatus, setLocationStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

    // City Boundary & Auto-Detection state
    const [selectedCity, setSelectedCity] = useState<string>('Bhopal')
    const [isDetectingCity, setIsDetectingCity] = useState<boolean>(true)

    // Mapbox Address, Area & Landmark Autocomplete state
    const [addressSuggestions, setAddressSuggestions] = useState<MapboxAddressFeature[]>([])
    const [isSearchingAddress, setIsSearchingAddress] = useState(false)
    const [showAddressDropdown, setShowAddressDropdown] = useState(false)
    const [suggestedAreas, setSuggestedAreas] = useState<string[]>([])
    const [suggestedLandmarks, setSuggestedLandmarks] = useState<string[]>([])
    const [isDetectingLandmarks, setIsDetectingLandmarks] = useState(false)
    const [customAreaMode, setCustomAreaMode] = useState(false)
    const [knownAreas, setKnownAreas] = useState<string[]>(CITIES_CONFIG.Bhopal.knownAreas)
    const addressWrapperRef = useRef<HTMLDivElement>(null)
    const addressSearchTimerRef = useRef<NodeJS.Timeout | null>(null)

    // Auto-detect user city from coordinates, localStorage, or browser geolocation
    useEffect(() => {
        const detectCity = async () => {
            // 1. If coordinates are already set, detect immediately
            if (latitude && longitude) {
                const pLat = parseFloat(latitude), pLng = parseFloat(longitude)
                if (!isNaN(pLat) && !isNaN(pLng)) {
                    const matched = getCityConfig({ lat: pLat, lng: pLng })
                    setSelectedCity(matched.name)
                    setKnownAreas(matched.knownAreas)
                    setIsDetectingCity(false)
                    return
                }
            }

            // 2. Check saved city preference
            try {
                const saved = localStorage.getItem('kanelijo_user_city')
                if (saved) {
                    const matched = getCityConfig(saved)
                    setSelectedCity(matched.name)
                    setKnownAreas(matched.knownAreas)
                }
            } catch {}

            // 3. Browser geolocation auto-detection
            if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
                navigator.geolocation.getCurrentPosition(
                    (pos) => {
                        const { latitude: userLat, longitude: userLng } = pos.coords
                        const detected = getCityConfig({ lat: userLat, lng: userLng })
                        setSelectedCity(detected.name)
                        setKnownAreas(detected.knownAreas)
                        try {
                            localStorage.setItem('kanelijo_user_city', detected.name)
                        } catch {}
                        setIsDetectingCity(false)
                    },
                    () => {
                        setIsDetectingCity(false)
                    },
                    { timeout: 5000, maximumAge: 60000 }
                )
            } else {
                setIsDetectingCity(false)
            }
        }

        detectCity()
    }, [latitude, longitude])

    // Handler to manually switch city with instant boundary and autocomplete update
    const handleCitySwitch = (newCityName: string) => {
        setSelectedCity(newCityName)
        try {
            localStorage.setItem('kanelijo_user_city', newCityName)
        } catch {}
        const config = getCityConfig(newCityName)
        setKnownAreas(config.knownAreas)

        // If current coordinates are outside this city, reset pin so map flies to the new city
        if (latitude && longitude) {
            const pLat = parseFloat(latitude), pLng = parseFloat(longitude)
            const dist = calculateDistanceKm(pLat, pLng, config.center[1], config.center[0])
            if (dist > 35) {
                setLatitude('')
                setLongitude('')
                setLocationStatus('idle')
                setArea('')
                setLandmark('')
            }
        }

        // Re-query suggestions if user has text in the address input
        if (address.trim().length >= 2) {
            searchMapboxAddresses(address, {
                city: newCityName,
                strictCityBbox: true
            }).then(results => {
                setAddressSuggestions(results)
                setShowAddressDropdown(results.length > 0)
            })
        }
    }

    // Close address dropdown on outside click
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (addressWrapperRef.current && !addressWrapperRef.current.contains(event.target as Node)) {
                setShowAddressDropdown(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const handleAddressChange = (newVal: string) => {
        setAddress(newVal)
        if (addressSearchTimerRef.current) {
            clearTimeout(addressSearchTimerRef.current)
        }

        if (newVal.trim().length >= 2) {
            setIsSearchingAddress(true)
            addressSearchTimerRef.current = setTimeout(async () => {
                const results = await searchMapboxAddresses(newVal, {
                    city: selectedCity,
                    lat: latitude ? parseFloat(latitude) : undefined,
                    lng: longitude ? parseFloat(longitude) : undefined,
                    strictCityBbox: true
                })
                setAddressSuggestions(results)
                setShowAddressDropdown(results.length > 0)
                setIsSearchingAddress(false)
            }, 300)
        } else {
            setAddressSuggestions([])
            setShowAddressDropdown(false)
            setIsSearchingAddress(false)
        }
    }

    const handleSelectAddressSuggestion = async (feature: MapboxAddressFeature) => {
        setAddress(feature.place_name)
        setShowAddressDropdown(false)

        if (feature.center && feature.center.length === 2) {
            const [lng, lat] = feature.center
            setLatitude(lat.toString())
            setLongitude(lng.toString())
            setLocationStatus('success')

            // 1. Detect & suggest Area / Locality
            const detectedArea = extractAreaFromFeature(feature)
            if (detectedArea) {
                setSuggestedAreas(prev => Array.from(new Set([detectedArea, ...prev])))
                setKnownAreas(prev => prev.includes(detectedArea) ? prev : [detectedArea, ...prev])
                if (!area) {
                    setArea(detectedArea)
                }
            }

            // 2. Detect & suggest Nearby Landmarks
            setIsDetectingLandmarks(true)
            try {
                const [mapboxLandmarks, ecoPlaces] = await Promise.all([
                    fetchNearbyLandmarksMapbox(lat, lng),
                    fetchNearbyEcosystem(lat, lng).catch(() => [])
                ])

                const combinedLandmarks: string[] = [...mapboxLandmarks]
                const seen = new Set(mapboxLandmarks.map(l => l.toLowerCase()))

                for (const p of ecoPlaces || []) {
                    const landmarkLabel = `Near ${p.name}`
                    if (!seen.has(landmarkLabel.toLowerCase())) {
                        seen.add(landmarkLabel.toLowerCase())
                        combinedLandmarks.push(landmarkLabel)
                    }
                }

                const topLandmarks = combinedLandmarks.slice(0, 5)
                setSuggestedLandmarks(topLandmarks)

                // If landmark field is currently empty, pre-fill with the first landmark
                if (!landmark && topLandmarks.length > 0) {
                    setLandmark(topLandmarks[0])
                }
            } catch (err) {
                console.error('Error auto-detecting landmarks:', err)
            } finally {
                setIsDetectingLandmarks(false)
            }
        }
    }

    const handleAddressBlur = async () => {
        // If address is filled but no coordinates or no area detected, do a geocode lookup
        if (address.trim().length >= 4 && (!latitude || !longitude || !area)) {
            try {
                const results = await searchMapboxAddresses(address, {
                    city: selectedCity,
                    strictCityBbox: true
                })
                if (results && results.length > 0) {
                    const top = results[0]
                    if (!latitude || !longitude) {
                        setLatitude(top.center[1].toString())
                        setLongitude(top.center[0].toString())
                        setLocationStatus('success')
                    }
                    const detectedArea = extractAreaFromFeature(top)
                    if (detectedArea) {
                        setSuggestedAreas(prev => Array.from(new Set([detectedArea, ...prev])))
                        if (!area) setArea(detectedArea)
                    }
                    fetchNearbyLandmarksMapbox(top.center[1], top.center[0]).then(lm => {
                        if (lm.length > 0) {
                            setSuggestedLandmarks(lm)
                            if (!landmark) setLandmark(lm[0])
                        }
                    })
                }
            } catch {}
        }
    }

    // ---- STEP VALIDATION ----
    const validateStep = (currentStep: number): boolean => {
        const stepErrors: string[] = []

        if (currentStep === 1) {
            if (!ownerName.trim()) stepErrors.push('Room Owner / Landlord Name is required')
            if (!ownerPhone.trim() || ownerPhone.length < 10) stepErrors.push('Valid 10-digit Owner Phone Number is required')
            if (!title.trim()) stepErrors.push('Property title is required')
            if (!roomType) stepErrors.push('Property type must be selected')
            if (roomType === 'Independent Flat' && !bhkType) stepErrors.push('Please specify the BHK configuration (e.g. 1 BHK, 2 BHK)')
            if (!tenantType) stepErrors.push('Tenant type must be selected')
        }

        if (currentStep === 2) {
            if (!address.trim()) stepErrors.push('Full address is required')
            if (!area) stepErrors.push('Please select an area / locality')
            if (!latitude || !longitude) stepErrors.push('Please allow location access to pinpoint your property on the map. This is mandatory.')
        }

        if (currentStep === 3) {
            if (!rentMonthly || parseInt(rentMonthly) < 500) stepErrors.push('Monthly rent is required (minimum ₹500)')
            if (roomType === 'Single Room' && !capacity) stepErrors.push('Please specify how many people will stay.')
            if (roomType === 'PG / Hostel' && !seaterType) stepErrors.push('Please specify the seater type.')
            if (roomType === 'Independent Flat' && !bhkType) stepErrors.push('Please specify the BHK configuration.')
        }

        if (currentStep === 4) {
            if (amenities.length === 0) stepErrors.push('Please select at least one facility/amenity.')
            if (imageFiles.length < 5) stepErrors.push(`Please add exactly 5 images of the room. You have added ${imageFiles.length} so far.`)
        }

        setErrors(stepErrors)
        return stepErrors.length === 0
    }

    const nextStep = () => {
        if (step === 2 && newPlaceName.trim() && newPlaceDistance.trim()) {
            addNearbyPlace()
        }
        if (validateStep(step)) {
            setStep((s) => Math.min(s + 1, 4))
        }
    }
    const prevStep = () => {
        setErrors([])
        setStep((s) => Math.max(s - 1, 1))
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
                () => {
                    setLocationStatus('error')
                },
                { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
            )
        } else {
            setLocationStatus('error')
        }
    }

    // ---- AUTO-DETECT SHARED KANELIJO MAP ----
    useEffect(() => {
        if (latitude && longitude && step === 2) {
            const detectGeospatial = async () => {
                setIsDetectingPlaces(true);
                try {
                    const places = await fetchNearbyEcosystem(parseFloat(latitude), parseFloat(longitude));
                    
                    // Filter out places already in `nearbyPlaces` list
                    const filteredPlaces = places.filter(
                        (p: any) => !nearbyPlaces.some(existing => existing.name === p.name)
                    );
                    
                    setAutoDetectedPlaces(filteredPlaces);
                } catch (error) {
                    console.error("Geospatial fetch failed:", error);
                } finally {
                    setIsDetectingPlaces(false);
                }
            };
            
            // 1.2 second debounce so map dragging doesn't spam the server
            const timer = setTimeout(() => detectGeospatial(), 1200);
            return () => clearTimeout(timer);
        }
    }, [latitude, longitude, step, nearbyPlaces.length]);

    const addAutoDetectedPlace = (place: any) => {
        if (nearbyPlaces.some(p => p.name === place.name)) return;
        
        setNearbyPlaces(prev => [...prev, {
            name: place.name,
            category: place.category,
            distance: place.distance,
            lat: place.lat,
            lng: place.lng
        }]);
        
        // Remove from suggested list visually
        setAutoDetectedPlaces(prev => prev.filter(p => p.id !== place.id));
    }

    // ---- IMAGE HANDLING ----
    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || [])
        if (files.length === 0) return

        const remaining = 5 - imageFiles.length
        const newFiles = files.slice(0, remaining)

        // Generate previews
        newFiles.forEach((file) => {
            const reader = new FileReader()
            reader.onloadend = () => {
                setImagePreviews((prev) => [...prev, reader.result as string])
            }
            reader.readAsDataURL(file)
        })

        setImageFiles((prev) => [...prev, ...newFiles])

        // Reset the input so the same file can be re-selected
        e.target.value = ''
    }

    const removeImage = (index: number) => {
        setImageFiles((prev) => prev.filter((_, i) => i !== index))
        setImagePreviews((prev) => prev.filter((_, i) => i !== index))
    }

    // ---- AMENITY TOGGLE ----
    const toggleAmenity = (amenity: string) => {
        setAmenities((prev) =>
            prev.includes(amenity)
                ? prev.filter((a) => a !== amenity)
                : [...prev, amenity]
        )
    }

    // ---- NEARBY PLACES ----
    const addNearbyPlace = () => {
        if (!newPlaceName.trim() || !newPlaceDistance.trim() || !newPlaceCategory) return
        setNearbyPlaces(prev => [...prev, { name: newPlaceName.trim(), category: newPlaceCategory, distance: newPlaceDistance.trim(), lat: newPlaceLat, lng: newPlaceLng }])
        setNewPlaceName('')
        setNewPlaceDistance('')
        setNewPlaceLat('')
        setNewPlaceLng('')
        setShowNearbyMap(false)
    }
    
    const removeNearbyPlace = (index: number) => {
        setNearbyPlaces(prev => prev.filter((_, i) => i !== index))
    }

    // ---- RAZORPAY PAYMENT FLOW ----
    const initiateRazorpay = (): Promise<string> => {
        return new Promise(async (resolve, reject) => {
            try {
                const orderRes = await fetch('/api/razorpay/create-order', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ amount: 49, paymentFor: 'room_listing_pack' }),
                })
                const orderData = await orderRes.json()
                if (!orderRes.ok || !orderData.orderId) {
                    reject(new Error(orderData.error || 'Failed to create payment order'))
                    return
                }

                // Load Razorpay script if not already loaded
                if (!(window as any).Razorpay) {
                    const script = document.createElement('script')
                    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
                    script.async = true
                    document.head.appendChild(script)
                    await new Promise(r => script.onload = r)
                }

                const options = {
                    key: orderData.keyId,
                    amount: orderData.amount,
                    currency: orderData.currency,
                    name: 'Kanelijo',
                    description: 'Room Listing Pack — List more rooms',
                    order_id: orderData.orderId,
                    handler: async function (response: any) {
                        // Verify payment
                        const verifyRes = await fetch('/api/razorpay/verify-payment', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                                paymentFor: 'room_listing_pack',
                            }),
                        })
                        if (verifyRes.ok) {
                            resolve(response.razorpay_payment_id)
                        } else {
                            reject(new Error('Payment verification failed'))
                        }
                    },
                    modal: {
                        ondismiss: function () {
                            reject(new Error('Payment was cancelled'))
                        },
                    },
                    prefill: {},
                    theme: { color: '#E83A30' },
                }

                const razorpay = new (window as any).Razorpay(options)
                razorpay.open()
            } catch (err: any) {
                reject(err)
            }
        })
    }

    // ---- FORM SUBMISSION ----
    const handleSubmit = async () => {
        // Final validation for the current step (Step 4)
        if (!validateStep(4)) {
            return
        }

        // Deep validation of all steps to be safe
        if (!title.trim() || !address.trim() || !rentMonthly || !latitude || !longitude) {
            setErrors(['Please go back and complete all required fields (marked with *) including location and photos.'])
            return
        }

        setErrors([])

        // Compute SHA-256 image hashes early for duplicate listing protection
        let hashes: string[] = []
        try {
            hashes = await Promise.all(imageFiles.map(file => computeFileHash(file)))
        } catch (hashErr) {
            console.error("Error computing image hashes:", hashErr)
        }

        // ---- PAYMENT CHECK (only for logged-in users, not guests) ----
        if (!isGuestMode) {
            setCheckingEligibility(true)
            try {
                const eligibility = await checkRoomListingEligibility()
                setListingCount(eligibility.currentCount)

                if (eligibility.needsPayment && !paymentCompleted) {
                    setCheckingEligibility(false)
                    // Show payment modal
                    try {
                        const pId = await initiateRazorpay()
                        setPaymentCompleted(true)
                        setPaymentId(pId)
                    } catch (payErr: any) {
                        setErrors([payErr.message || 'Payment failed. Please try again.'])
                        return
                    }
                }
            } catch (err) {
                console.error('Eligibility check failed:', err)
            }
            setCheckingEligibility(false)
        }

        setIsSubmitting(true)

        try {
            // 1. Upload images to Cloudinary via Signed Upload
            let imageUrls: string[] = []

            if (imageFiles.length > 0) {
                setUploadProgress(0)

                // 1a. Fetch signature from our backend
                const signRes = await fetch('/api/cloudinary-sign');
                if (!signRes.ok) {
                    setErrors(['Failed to securely contact image server. Check configuration.']);
                    setIsSubmitting(false);
                    return;
                }
                
                const { timestamp, signature, folder, apiKey, cloudName } = await signRes.json();

                if (!cloudName || !apiKey || !signature || !timestamp) {
                    setErrors([`Server Configuration Error: Missing Cloudinary keys. (API Key: ${apiKey ? 'Present' : 'Missing'}, Cloud: ${cloudName ? 'Present' : 'Missing'})`]);
                    setIsSubmitting(false);
                    return;
                }

                // Run all uploads concurrently with pure speed
                const uploadPromises = imageFiles.map(async (file, i) => {
                    
                    // 1b. Dramatically compress the image before sending over the network
                    const options = {
                        maxSizeMB: 0.4, // Further reduced for faster uploads on slow networks
                        maxWidthOrHeight: 1200,
                        useWebWorker: true,
                        fileType: 'image/jpeg'
                    };
                    
                    let compressedFile;
                    try {
                        compressedFile = await imageCompression(file, options);
                    } catch (compressErr) {
                        console.warn("Worker compression failed, trying main thread...", compressErr);
                        compressedFile = await imageCompression(file, { ...options, useWebWorker: false });
                    }
                    
                    // Update progress (combines roughly 0->50% for compression step across all images)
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
                        signal: AbortSignal.timeout(600000) // 10 minute timeout per image for extremely slow networks (2 KB/s)
                    });

                    const uploadResult = await res.json();

                    if (!res.ok) {
                        const errorMsg = uploadResult.error?.message || uploadResult.error || uploadResult.message || 'Upload failed';
                        throw new Error(errorMsg);
                    }

                    // Optimize URL
                    const optimizedUrl = uploadResult.secure_url.replace('/upload/', '/upload/f_auto,q_auto,w_1200/');
                    
                    // Update progress (combines roughly 50->100% for upload step across all images)
                    setUploadProgress(prev => Math.min(prev + (50 / imageFiles.length), 100));
                    
                    return optimizedUrl;
                });

                try {
                    imageUrls = await Promise.all(uploadPromises);
                    setUploadProgress(100);
                } catch (error: any) {
                    console.error('Room Upload Error:', error);
                    
                    // Robust error message extraction
                    let errorMessage = 'Unknown upload error';
                    if (error && typeof error === 'object' && error.message) {
                        errorMessage = String(error.message);
                    } else if (typeof error === 'string') {
                        errorMessage = error;
                    }
                    
                    // Add a helpful hint for slow networks
                    const lowerMsg = errorMessage.toLowerCase();
                    if (lowerMsg.includes('fetch') || lowerMsg.includes('timeout') || lowerMsg.includes('abort') || lowerMsg.includes('network')) {
                        errorMessage = "Network Timeout. Your internet connection (2 KB/s) is too slow to upload images. Please move to a better network area and try again.";
                    }
                    
                    setErrors([`Failed to upload images: ${errorMessage}`]);
                    setIsSubmitting(false);
                    return;
                }
            }

            // 2. Submit the form data
            const payload = {
                title,
                description,
                roomType,
                tenantType,
                rentMonthly: parseInt(rentMonthly, 10),
                securityDeposit: parseInt(securityDeposit, 10) || 0,
                address,
                landmark: area,
                nearbyLandmark: landmark,
                latitude: latitude ? parseFloat(latitude) : null,
                longitude: longitude ? parseFloat(longitude) : null,
                amenities: [
                    ...(bhkType && roomType === 'Independent Flat' ? [bhkType] : []),
                    ...amenities,
                    ...(seaterType && roomType === 'PG / Hostel' ? [seaterType] : []),
                    ...(capacity && roomType === 'Single Room' ? [`Capacity: ${capacity} Person`] : []),
                ],
                images: imageUrls,
                nearbyPlaces,
                imageHashes: hashes,
                ownerName,
                ownerPhone
            }

            const result = isGuestMode 
                ? await submitGuestRoomListing(payload)
                : await submitRoomListing(payload)

            if (result?.error) {
                setErrors([result.error])
                setIsSubmitting(false)
            } else if (result && 'success' in result && result.success) {
                if (userRole === 'referrer') {
                    // Show custom referrer success screen instead of standard CelebrationScreen
                    setShowReferrerSuccess(true)
                } else {
                    // Show standard celebration screen!
                    setPublishedRoomId((result as any).roomId)
                    setShowCelebration(true)
                }
                setIsSubmitting(false)
            } else if (!result) {
                // If result is undefined, it might be a silent crash in the server action
                setErrors(['The server did not respond correctly. Please check your internet and try again.'])
                setIsSubmitting(false)
            }
        } catch (err: any) {
            console.error('Submission error:', err)
            setErrors([err.message || 'Something went wrong during publication. Please try again.'])
            setIsSubmitting(false)
        }
    }


    return (
        <div className="flex flex-col gap-4">

            {/* Celebration Screen Overlay */}
            {showCelebration && publishedRoomId && (
                <CelebrationScreen 
                    listingId={publishedRoomId} 
                    listingType="room" 
                    title={title} 
                />
            )}

            {/* Referrer Pending Verification Screen Overlay */}
            {showReferrerSuccess && (
                <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 border border-gray-100 text-center animate-in scale-in duration-300">
                        <span className="text-6xl block mb-4 animate-bounce">⏰</span>
                        <h2 className="text-2xl font-black text-gray-900 tracking-tight">Verification Pending!</h2>
                        <p className="text-gray-500 text-sm mt-3 leading-relaxed">
                            Our team is currently verifying your submitted room data. Please wait, verification is guaranteed to complete in under <strong>1 hour</strong>.
                        </p>

                        <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 text-xs text-orange-800 text-left space-y-2 mt-6">
                            <p className="font-bold flex items-center gap-1.5">
                                <ShieldCheck className="w-4 h-4 text-orange-600" />
                                Claim Your Payout Now:
                            </p>
                            <p className="leading-relaxed">
                                You can go to your Payout details page, double check your bank/UPI information, and request your withdrawal of ₹5 immediately. Your payout will be approved as soon as the listing verification completes!
                            </p>
                        </div>

                        <button
                            onClick={() => router.push('/referral')}
                            className="w-full bg-[#E83A30] hover:bg-[#d03326] text-white font-bold rounded-xl py-3.5 mt-6 transition-all shadow-lg shadow-[#E83A30]/20 text-sm active:scale-95 flex items-center justify-center gap-2"
                        >
                            Go to Payout Dashboard & Withdraw <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}

            {/* Step Indicators */}
            <div className="flex items-center justify-between mb-8 px-4 relative">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-100 -z-10 rounded-full"></div>
                <div className={`absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-[#E83A30] -z-10 rounded-full transition-all duration-500`} style={{ width: `${((step - 1) / 3) * 100}%` }}></div>

                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300 ${step >= i ? 'bg-[#E83A30] text-white shadow-md shadow-red-600/30' : 'bg-white border-2 border-gray-200 text-gray-400'}`}>
                        {step > i ? <CheckCircle2 className="w-5 h-5 text-white" /> : i}
                    </div>
                ))}
            </div>

            {/* Validation Errors */}
            {errors.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                    {errors.map((err, idx) => (
                        <p key={idx} className="text-red-600 text-sm font-medium">{err}</p>
                    ))}
                </div>
            )}

            {/* STEP 1: Basics */}
            <div className={step === 1 ? "space-y-4" : "hidden"}>

                {/* Property Owner / Landlord Contact Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 bg-orange-50 border border-orange-200 rounded-xl mb-6">
                    <div className="col-span-1 md:col-span-2">
                        <h3 className="font-bold text-orange-800 flex items-center gap-2">
                            <User className="w-4 h-4 text-[#E83A30]" /> Property Owner / Landlord Details
                        </h3>
                        <p className="text-xs text-orange-600 mt-1">Please enter the actual Room Owner's name and contact number for verification and student contact.</p>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Room Owner Name <span className="text-red-500">*</span></label>
                        <input
                            value={ownerName}
                            onChange={(e) => setOwnerName(e.target.value)}
                            placeholder="e.g. Ramesh Kumar (Property Owner)"
                            className="w-full bg-white text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Owner WhatsApp / Call Number <span className="text-red-500">*</span></label>
                        <input
                            type="tel"
                            value={ownerPhone}
                            onChange={(e) => setOwnerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                            placeholder="10 digit contact number"
                            className="w-full bg-white text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Property Title <span className="text-red-500">*</span></label>
                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Premium Single Room near MP Nagar"
                        className="w-full bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Property Type <span className="text-red-500">*</span></label>
                        <select
                            value={roomType}
                            onChange={(e) => {
                                const newType = e.target.value
                                setRoomType(newType)
                                if (newType !== 'Independent Flat') setBhkType('')
                                if (newType === 'PG / Hostel' && (tenantType === 'Anyone (Co-ed)' || tenantType === 'Family')) {
                                    setTenantType('')
                                }
                            }}
                            className={`w-full bg-gray-50 border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] ${!roomType ? 'text-gray-400 border-red-300' : 'text-gray-900 border-gray-200'}`}
                            required
                        >
                            <option value="" disabled hidden>Select Room Type</option>
                            <option value="Single Room" className="text-gray-900">Single Room</option>
                            <option value="Shared Room" className="text-gray-900">Shared Room</option>
                            <option value="PG / Hostel" className="text-gray-900">PG / Hostel</option>
                            <option value="Independent Flat" className="text-gray-900">Independent Flat</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Who is this for? <span className="text-red-500">*</span></label>
                        <select
                            value={tenantType}
                            onChange={(e) => setTenantType(e.target.value)}
                            className={`w-full bg-gray-50 border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] ${!tenantType ? 'text-gray-400 border-red-300' : 'text-gray-900 border-gray-200'}`}
                            required
                        >
                            <option value="" disabled hidden>Select Target Tenant</option>
                            <option value="Boys Only" className="text-gray-900">Boys Only</option>
                            <option value="Girls Only" className="text-gray-900">Girls Only</option>
                            {roomType !== 'PG / Hostel' && (
                                <>
                                    <option value="Anyone (Co-ed)" className="text-gray-900">Anyone (Co-ed)</option>
                                    <option value="Family" className="text-gray-900">Family Only</option>
                                </>
                            )}
                        </select>
                    </div>
                </div>

                {/* Independent Flat: BHK Configuration in Step 1 */}
                {roomType === 'Independent Flat' && (
                    <div className="p-4 bg-orange-50/70 border border-orange-200 rounded-2xl animate-in fade-in duration-200">
                        <label className="block text-sm font-bold text-orange-900 mb-2">
                            Flat Configuration (BHK) <span className="text-red-500">*</span>
                        </label>
                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                            {['1 RK', '1 BHK', '2 BHK', '3 BHK', '4+ BHK'].map((bhk) => (
                                <button
                                    key={bhk}
                                    type="button"
                                    onClick={() => {
                                        setBhkType(bhk)
                                        if (!title || title.includes('BHK') || title.includes('1 RK') || title.toLowerCase().includes('independent flat')) {
                                            setTitle(`${bhk} Independent Flat`)
                                        }
                                    }}
                                    className={`py-2.5 px-3 border rounded-xl text-sm font-black transition-all text-center flex items-center justify-center gap-1.5 ${
                                        bhkType === bhk
                                            ? 'bg-[#E83A30] border-[#E83A30] text-white shadow-md shadow-red-500/20 scale-[1.02]'
                                            : 'bg-white border-orange-200/80 text-gray-700 hover:border-[#E83A30] hover:bg-white'
                                    }`}
                                >
                                    <Building2 className="w-3.5 h-3.5" />
                                    <span>{bhk}</span>
                                </button>
                            ))}
                        </div>
                        <p className="text-xs text-orange-700/80 mt-2 font-medium">
                            Select the room layout for your flat (e.g. 1 RK studio, 1 BHK, 2 BHK, 3 BHK).
                        </p>
                    </div>
                )}
            </div>

            {/* STEP 2: Location */}
            <div className={step === 2 ? "space-y-5" : "hidden"}>

                {/* City Boundary & Localized Search Indicator */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-gradient-to-r from-orange-50/90 to-white border border-orange-200 rounded-2xl shadow-xs">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-[#E83A30] text-white flex items-center justify-center shadow-xs flex-shrink-0">
                            <MapPin className="w-4 h-4" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] font-black uppercase tracking-wider text-orange-800">
                                    Local Search Active
                                </span>
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.2 rounded-full">
                                    Accurate City Limits
                                </span>
                            </div>
                            <p className="text-xs font-bold text-gray-800 mt-0.5">
                                Showing deep verified locations strictly in <span className="font-black text-[#E83A30]">{selectedCity}</span>
                            </p>
                        </div>
                    </div>

                    {/* Quick City Switcher */}
                    <div className="flex items-center gap-1.5 self-start sm:self-auto">
                        <span className="text-[11px] font-bold text-gray-400 mr-1 hidden sm:inline">Switch:</span>
                        {['Bhopal', 'Sehore', 'Indore'].map((cName) => (
                            <button
                                key={cName}
                                type="button"
                                onClick={() => handleCitySwitch(cName)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                    selectedCity === cName
                                        ? 'bg-[#E83A30] text-white shadow-sm'
                                        : 'bg-white border border-gray-200 text-gray-600 hover:border-orange-300 hover:text-black'
                                }`}
                            >
                                {cName}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Full Address with Mapbox Live Suggestions */}
                <div className="relative" ref={addressWrapperRef}>
                    <div className="flex items-center justify-between mb-2">
                        <label className="block text-sm font-semibold text-gray-700">
                            Full Address in {selectedCity} <span className="text-red-500">*</span>
                        </label>
                        {isSearchingAddress && (
                            <span className="text-xs text-gray-400 flex items-center gap-1 font-medium">
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#E83A30]" /> Searching {selectedCity}...
                            </span>
                        )}
                    </div>

                    <div className="relative">
                        <textarea
                            value={address}
                            onChange={(e) => handleAddressChange(e.target.value)}
                            onFocus={() => {
                                if (addressSuggestions.length > 0) setShowAddressDropdown(true)
                            }}
                            onBlur={() => {
                                setTimeout(() => setShowAddressDropdown(false), 250)
                                handleAddressBlur()
                            }}
                            rows={3}
                            placeholder={
                                selectedCity === 'Bhopal'
                                    ? "e.g. Plot 14, Zone 1, MP Nagar or House 12, Arera Colony, Bhopal..."
                                    : selectedCity === 'Sehore'
                                    ? "e.g. Near Crescent Water Park, Englishpura or House 8, Chanakyapuri, Sehore..."
                                    : "Type street, colony, house number, or market in " + selectedCity + "..."
                            }
                            className="w-full bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors resize-none"
                        ></textarea>

                        {isSearchingAddress && (
                            <div className="absolute right-3 top-3">
                                <Loader2 className="w-4 h-4 text-[#E83A30] animate-spin" />
                            </div>
                        )}
                    </div>

                    {/* Mapbox Live Address Dropdown with Precise Locations */}
                    {showAddressDropdown && addressSuggestions.length > 0 && (
                        <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden divide-y divide-gray-100 max-h-72 overflow-y-auto">
                            <div className="px-3 py-1.5 bg-orange-50/70 border-b border-orange-100 text-[11px] font-bold text-orange-800 flex items-center justify-between">
                                <span className="flex items-center gap-1.5">
                                    <MapPin className="w-3.5 h-3.5 text-[#E83A30]" /> {selectedCity} Locations
                                </span>
                                <span className="text-[10px] text-gray-500 font-medium">Auto-pins boundary & landmarks</span>
                            </div>
                            {addressSuggestions.map((item, idx) => (
                                <button
                                    key={item.id || idx}
                                    type="button"
                                    onMouseDown={(e) => {
                                        e.preventDefault()
                                        handleSelectAddressSuggestion(item)
                                    }}
                                    className="w-full text-left p-3 hover:bg-orange-50/70 transition-colors flex items-start gap-2.5 text-xs group cursor-pointer"
                                >
                                    <div className="p-1.5 bg-gray-100 rounded-lg group-hover:bg-orange-100 text-[#E83A30] flex-shrink-0 mt-0.5">
                                        <MapPin className="w-3.5 h-3.5" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="font-bold text-gray-900 truncate">
                                            {item.mainText || item.text || item.place_name.split(',')[0]}
                                        </p>
                                        <p className="text-[11px] text-gray-500 truncate mt-0.5">
                                            {item.subText || item.place_name}
                                        </p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}

                    <p className="text-[11px] text-gray-400 mt-1">
                        Mapbox suggests deep local places strictly within {selectedCity}. Out-of-state results are filtered out.
                    </p>
                </div>

                {/* Area / Locality and Nearby Landmark Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    
                    {/* Area / Locality with Mapbox Auto-Detection */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-sm font-semibold text-gray-700">
                                Area / Locality <span className="text-red-500">*</span>
                            </label>
                            <button
                                type="button"
                                onClick={() => setCustomAreaMode(!customAreaMode)}
                                className="text-xs text-[#E83A30] hover:underline font-medium"
                            >
                                {customAreaMode ? 'Select from list' : '+ Enter custom'}
                            </button>
                        </div>

                        {customAreaMode ? (
                            <input
                                value={area}
                                onChange={(e) => setArea(e.target.value)}
                                placeholder="Enter area / mohalla name..."
                                className="w-full bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                            />
                        ) : (
                            <select
                                value={area}
                                onChange={(e) => {
                                    if (e.target.value === '__custom__') {
                                        setCustomAreaMode(true)
                                        setArea('')
                                    } else {
                                        setArea(e.target.value)
                                    }
                                }}
                                className={`w-full bg-gray-50 border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] ${!area ? 'text-gray-400 border-red-300' : 'text-gray-900 border-gray-200'}`}
                                required
                            >
                                <option value="" disabled hidden>Select Area / Locality</option>
                                {knownAreas.map((loc) => (
                                    <option key={loc} value={loc} className="text-gray-900">{loc}</option>
                                ))}
                                <option value="__custom__" className="text-[#E83A30] font-semibold">+ Other / Custom area...</option>
                            </select>
                        )}

                        {/* Mapbox Suggested Area Chips */}
                        {suggestedAreas.length > 0 && (
                            <div className="flex items-center gap-1.5 flex-wrap mt-2">
                                <span className="text-[11px] font-medium text-gray-400">Suggested Area:</span>
                                {suggestedAreas.map((sArea, idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => {
                                            setArea(sArea)
                                            if (!knownAreas.includes(sArea)) {
                                                setKnownAreas(prev => [sArea, ...prev])
                                            }
                                            setCustomAreaMode(false)
                                        }}
                                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition-all flex items-center gap-1 ${
                                            area === sArea
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                                                : 'bg-white hover:bg-orange-50 text-gray-700 border-gray-200 hover:border-orange-200'
                                        }`}
                                    >
                                        <MapPin className="w-3 h-3 text-[#E83A30]" />
                                        <span>{sArea}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Nearby Landmark with Mapbox Suggestions */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-sm font-semibold text-gray-700">
                                Nearby Landmark <span className="text-gray-400 font-normal">(Optional)</span>
                            </label>
                            {isDetectingLandmarks && (
                                <span className="text-xs text-gray-400 flex items-center gap-1 font-medium">
                                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#E83A30]" /> Detecting...
                                </span>
                            )}
                        </div>

                        <input
                            value={landmark}
                            onChange={(e) => setLandmark(e.target.value)}
                            placeholder="e.g., Near BSS College, Behind City Library"
                            className="w-full bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] transition-colors"
                        />

                        {/* Mapbox Suggested Landmark Chips */}
                        {suggestedLandmarks.length > 0 && (
                            <div className="flex items-center gap-1.5 flex-wrap mt-2">
                                <span className="text-[11px] font-medium text-gray-400">Suggested Landmarks:</span>
                                {suggestedLandmarks.map((sLandmark, idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => setLandmark(sLandmark)}
                                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition-all flex items-center gap-1 ${
                                            landmark === sLandmark
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                                                : 'bg-white hover:bg-orange-50 text-gray-700 border-gray-200 hover:border-orange-200'
                                        }`}
                                    >
                                        <span>+ {sLandmark}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Mapbox Pinpoint Location */}
                <div className="flex flex-col gap-3 pt-2">
                    <div className="flex items-center justify-between">
                        <label className="block text-sm font-semibold text-gray-700">
                            Pinpoint Exact Location <span className="text-red-500">*</span>
                        </label>
                        {latitude && longitude ? (
                            <span className="text-green-600 text-xs font-bold flex items-center gap-1 bg-green-50 px-2.5 py-1 rounded-full border border-green-200">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Coordinates Saved
                            </span>
                        ) : (
                            <span className="text-orange-500 text-xs font-bold flex items-center gap-1 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200">
                                <MapPin className="w-3.5 h-3.5" /> Needs Location
                            </span>
                        )}
                    </div>
                    
                    <div className="w-full -mx-5 sm:mx-0 sm:w-auto h-[400px]">
                        <LocationPickerMap 
                            latitude={latitude} 
                            longitude={longitude} 
                            city={selectedCity}
                            onLocationSelect={async (latStr, lngStr) => {
                                setLatitude(latStr)
                                setLongitude(lngStr)
                                setLocationStatus('success')

                                // Reverse geocode the new pin location to keep area & landmarks synced
                                const lat = parseFloat(latStr)
                                const lng = parseFloat(lngStr)
                                if (!isNaN(lat) && !isNaN(lng)) {
                                    setIsDetectingLandmarks(true)
                                    try {
                                        const { address: revAddress, area: revArea, city: revCity, landmarks: revLandmarks } = await reverseGeocodeMapbox(lat, lng)
                                        if (revCity) {
                                            const matched = getCityConfig(revCity)
                                            if (matched.name !== selectedCity) {
                                                setSelectedCity(matched.name)
                                                setKnownAreas(matched.knownAreas)
                                            }
                                        }
                                        if (revArea) {
                                            setSuggestedAreas(prev => Array.from(new Set([revArea, ...prev])))
                                            setKnownAreas(prev => prev.includes(revArea) ? prev : [revArea, ...prev])
                                            if (!area) setArea(revArea)
                                        }
                                        if (revLandmarks.length > 0) {
                                            setSuggestedLandmarks(revLandmarks)
                                            if (!landmark) setLandmark(revLandmarks[0])
                                        }
                                        if (!address && revAddress) {
                                            setAddress(revAddress)
                                        }
                                    } catch (err) {
                                        console.error('Reverse geocode error:', err)
                                    } finally {
                                        setIsDetectingLandmarks(false)
                                    }
                                }
                            }} 
                            className="w-full h-full"
                        />
                    </div>
                    <p className="text-xs text-gray-500 font-medium">Mapbox automatically finds you. Move the map to place the pin on your building.</p>
                </div>

                    <div className="pt-6 border-t border-gray-100">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Nearby Ecosystem <span className="text-gray-400 font-normal text-sm">(Optional)</span></h3>
                        <p className="text-sm text-gray-500 mb-4">Help students find you by adding nearby verified Kanelijo libraries or shops.</p>

                        {/* Kanelijo Auto-Magic Ecosystem Discovery */}
                        {isDetectingPlaces && (
                            <div className="flex items-center gap-2 mb-4 p-4 bg-orange-50/50 border border-orange-100 rounded-xl text-orange-600 text-sm font-bold animate-pulse">
                                <Sparkles className="w-4 h-4" /> Scanning Kanelijo Database for nearby Verified Ecosystems...
                            </div>
                        )}

                        {!isDetectingPlaces && autoDetectedPlaces.length > 0 && (
                            <div className="mb-6 p-4 bg-gradient-to-r from-orange-50/80 to-yellow-50/80 border border-orange-200/60 rounded-xl">
                                <div className="flex items-center gap-2 mb-3 text-orange-700 font-bold text-sm">
                                    <Sparkles className="w-4 h-4 text-orange-500" />
                                    We found verified businesses near your pinned location!
                                </div>
                                <div className="flex flex-col gap-2">
                                    {autoDetectedPlaces.map((place) => (
                                        <div key={place.id} className="flex items-center justify-between bg-white border border-gray-100 p-2.5 rounded-lg shadow-sm hover:border-orange-200 transition-colors">
                                            <div className="flex items-center gap-2.5">
                                                <div className="bg-orange-100 p-1.5 rounded-md">
                                                    <MapPin className="w-3.5 h-3.5 text-orange-600" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900 text-sm leading-tight">{place.name}</p>
                                                    <p className="text-[11px] text-gray-500 capitalize leading-none mt-0.5">{place.category} • {place.distance}</p>
                                                </div>
                                            </div>
                                            <button 
                                                type="button" 
                                                onClick={() => addAutoDetectedPlace(place)}
                                                className="text-orange-600 hover:bg-orange-50 p-1.5 rounded-lg transition-colors font-bold text-xs flex items-center gap-1 active:scale-95 border border-orange-100 bg-white"
                                            >
                                                <PlusCircle className="w-3.5 h-3.5" /> Add
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {nearbyPlaces.length > 0 && (
                            <div className="flex flex-col gap-2 mb-4">
                                {nearbyPlaces.map((place, idx) => (
                                <div key={idx} className="flex items-center justify-between bg-white border border-gray-200 p-3 rounded-xl shadow-sm">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-blue-50 p-2 rounded-lg">
                                            <MapPin className="w-4 h-4 text-blue-600" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900 text-sm">{place.name}</p>
                                            <p className="text-xs text-gray-500 capitalize">{place.category} • {place.distance}</p>
                                        </div>
                                    </div>
                                    <button type="button" onClick={() => removeNearbyPlace(idx)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors">
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        <div className="sm:col-span-4">
                            <select
                                value={newPlaceCategory}
                                onChange={(e) => setNewPlaceCategory(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E83A30]"
                            >
                                <option value="library">Library</option>
                                <option value="school">School / College</option>
                                <option value="coaching">Coaching Center</option>
                                <option value="shop">Shop / Store</option>
                                <option value="hospital">Hospital</option>
                                <option value="transport">Bus / Metro Stop</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        <div className="sm:col-span-5">
                            <input
                                value={newPlaceName}
                                onChange={(e) => setNewPlaceName(e.target.value)}
                                placeholder="e.g., Central Library"
                                className="w-full bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div className="sm:col-span-3">
                            <input
                                value={newPlaceDistance}
                                onChange={(e) => setNewPlaceDistance(e.target.value)}
                                placeholder="e.g., 500m or 5 min"
                                className="w-full bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-between mt-3 mb-2">
                        <button type="button" onClick={() => setShowNearbyMap(!showNearbyMap)} className={`text-sm font-bold flex items-center gap-1 transition-colors ${showNearbyMap ? 'text-[#E83A30]' : 'text-blue-600 hover:text-blue-700'}`}>
                            <MapPin className="w-4 h-4" /> 
                            {showNearbyMap ? 'Hide Map' : 'Pin on Map to Auto-Calculate Distance'}
                        </button>
                    </div>

                    {showNearbyMap && (
                        <div className="w-full h-[300px] mb-4 rounded-xl overflow-hidden border border-gray-200">
                            <LocationPickerMap 
                                latitude={latitude} 
                                longitude={longitude} 
                                onLocationSelect={(lat, lng) => {
                                    setNewPlaceLat(lat);
                                    setNewPlaceLng(lng);
                                    if (latitude && longitude) {
                                        const distKm = calculateDistance(parseFloat(latitude), parseFloat(longitude), parseFloat(lat), parseFloat(lng));
                                        if (distKm < 1) {
                                            setNewPlaceDistance(`${Math.round(distKm * 1000)}m away`);
                                        } else {
                                            setNewPlaceDistance(`${distKm.toFixed(1)} km away`);
                                        }
                                    }
                                }} 
                                className="w-full h-full"
                            />
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={addNearbyPlace}
                        disabled={!newPlaceName.trim() || !newPlaceDistance.trim()}
                        className="mt-3 w-full sm:w-auto bg-red-50 text-[#E83A30] font-bold px-4 py-2.5 rounded-xl border border-red-200 hover:bg-red-100 transition-colors text-sm disabled:opacity-50"
                    >
                        + Add Place
                    </button>
                </div>
            </div>

            {/* STEP 3: Pricing & Description */}
            <div className={step === 3 ? "space-y-4" : "hidden"}>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Monthly Rent (₹) <span className="text-red-500">*</span></label>
                        <input
                            type="number"
                            value={rentMonthly}
                            onChange={(e) => setRentMonthly(e.target.value)}
                            min="500"
                            placeholder="e.g., 4000"
                            className="w-full bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Security Deposit (₹) <span className="text-gray-400 font-normal">(Optional)</span></label>
                        <input
                            type="number"
                            value={securityDeposit}
                            onChange={(e) => setSecurityDeposit(e.target.value)}
                            placeholder="e.g., 4000"
                            className="w-full bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Detailed Description <span className="text-gray-400 font-normal">(Optional)</span></label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={4}
                        placeholder="Describe the room, building, neighborhood, and any strict rules..."
                        className="w-full bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors resize-none"
                    ></textarea>
                </div>

                {/* PG/Hostel: Seater Type */}
                {roomType === 'PG / Hostel' && (
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Seater Type <span className="text-red-500">*</span></label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {['Single Seater', 'Double Seater', 'Triple Seater'].map((type) => (
                                <button
                                    key={type}
                                    type="button"
                                    onClick={() => setSeaterType(type)}
                                    className={`p-3 border rounded-xl text-sm font-semibold transition-all ${
                                        seaterType === type
                                            ? 'bg-[#E83A30] border-[#E83A30] text-white shadow-md'
                                            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                        <p className="text-xs text-gray-400 mt-2">How many students share one room?</p>
                    </div>
                )}

                {/* Single Room: Capacity */}
                {roomType === 'Single Room' && (
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">How many people will stay? <span className="text-red-500">*</span></label>
                        <select
                            value={capacity}
                            onChange={(e) => setCapacity(e.target.value)}
                            className={`w-full bg-gray-50 border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] ${!capacity ? 'text-gray-400 border-red-300' : 'text-gray-900 border-gray-200'}`}
                            required
                        >
                            <option value="" disabled hidden>Select Capacity</option>
                            <option value="1" className="text-gray-900">1 Person (Only Me)</option>
                            <option value="2" className="text-gray-900">2 People</option>
                            <option value="3" className="text-gray-900">3 People</option>
                            <option value="4+" className="text-gray-900">4+ People</option>
                        </select>
                        <p className="text-xs text-gray-400 mt-2">Specify the occupant limit for this single unit.</p>
                    </div>
                )}

                {/* Independent Flat: BHK Configuration */}
                {roomType === 'Independent Flat' && (
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Flat Configuration (BHK) <span className="text-red-500">*</span></label>
                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                            {['1 RK', '1 BHK', '2 BHK', '3 BHK', '4+ BHK'].map((bhk) => (
                                <button
                                    key={bhk}
                                    type="button"
                                    onClick={() => setBhkType(bhk)}
                                    className={`p-3 border rounded-xl text-sm font-bold transition-all text-center flex items-center justify-center gap-1.5 ${
                                        bhkType === bhk
                                            ? 'bg-[#E83A30] border-[#E83A30] text-white shadow-md shadow-red-500/20'
                                            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    <Building2 className="w-3.5 h-3.5" />
                                    <span>{bhk}</span>
                                </button>
                            ))}
                        </div>
                        <p className="text-xs text-gray-400 mt-2">Selected flat layout: {bhkType || 'None selected'}</p>
                    </div>
                )}
            </div>

            {/* STEP 4: Amenities & Images */}
            <div className={step === 4 ? "space-y-4" : "hidden"}>

                {/* Amenities Checkboxes */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">Facilities Included <span className="text-red-500">*</span></label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {[
                            'Wi-Fi', 'AC', 'Fan', 'Cooler', 'Geyser', 'RO Water',
                            'Food Included', 'Attached Bath', 'Study Table', 'Parking',
                            'Washing Machine', 'Balcony', 'Tiffin Service',
                            'CCTV', 'Power Backup', 'Housekeeping', 'Wardrobe', 'Fridge',
                            'Study Lamp', 'Mirror', 'Curtains', 'Dustbin',
                            ...(roomType === 'PG / Hostel' ? ['Mess', 'Beds Provided', 'Almirah', 'Light Bill Included'] : []),
                            ...(roomType === 'Independent Flat' ? ['Modular Kitchen', 'Gated Society', 'Lift / Elevator', 'Gas Pipeline'] : [])
                        ].map((amenity) => (
                            <button
                                key={amenity}
                                type="button"
                                onClick={() => toggleAmenity(amenity)}
                                className={`flex items-center gap-2 p-3 border rounded-xl text-sm font-medium transition-all ${
                                    amenities.includes(amenity)
                                        ? 'bg-red-50 border-red-300 text-[#E83A30]'
                                        : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                                }`}
                            >
                                <div className={`w-4 h-4 rounded border flex items-center justify-center ${amenities.includes(amenity) ? 'bg-[#E83A30] border-[#E83A30]' : 'border-gray-300'}`}>
                                    {amenities.includes(amenity) && <CheckCircle2 className="w-3 h-3 text-white" />}
                                </div>
                                {amenity}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Image Upload */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">Room Photos <span className="text-red-500">*</span> <span className="text-gray-400 font-normal">(Exactly 5 photos required)</span></label>

                    {/* Image Previews */}
                    {imagePreviews.length > 0 && (
                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-4">
                            {imagePreviews.map((preview, idx) => (
                                <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 group">
                                    <img src={preview} alt={`Room photo ${idx + 1}`} className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={() => removeImage(idx)}
                                        className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                    {idx === 0 && (
                                        <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Cover</span>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Upload Buttons */}
                    {imageFiles.length < 5 && (
                        <div className="flex gap-3">
                            {/* Upload from Gallery */}
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="flex-1 flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-red-400 hover:text-[#E83A30] hover:bg-red-50/50 transition-all cursor-pointer"
                            >
                                <Upload className="w-8 h-8" />
                                <span className="text-sm font-medium">Upload Photos</span>
                            </button>

                            {/* Capture from Camera */}
                            <button
                                type="button"
                                onClick={() => cameraInputRef.current?.click()}
                                className="flex-1 flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-red-400 hover:text-[#E83A30] hover:bg-red-50/50 transition-all cursor-pointer"
                            >
                                <Camera className="w-8 h-8" />
                                <span className="text-sm font-medium">Take Photo</span>
                            </button>

                            {/* Hidden file inputs */}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleImageSelect}
                                className="hidden"
                            />
                            <input
                                ref={cameraInputRef}
                                type="file"
                                accept="image/*"
                                capture="environment"
                                onChange={handleImageSelect}
                                className="hidden"
                            />
                        </div>
                    )}

                    <p className="text-xs text-gray-400 mt-2">
                        {imageFiles.length}/5 photos added. First photo will be the cover image.
                    </p>
                </div>

                {/* Upload Progress */}
                {isSubmitting && uploadProgress > 0 && uploadProgress < 100 && (
                    <div className="bg-red-50 p-4 rounded-xl border border-red-100">
                        <p className="text-sm font-medium text-[#E83A30] mb-2">
                            {uploadProgress < 50 ? 'Compressing photos...' : 'Uploading photos...'} {Math.round(uploadProgress)}%
                        </p>
                        <div className="w-full bg-red-100 rounded-full h-2">
                            <div className="bg-[#E83A30] h-2 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                        </div>
                    </div>
                )}
            </div>

            {/* Form Controls */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-2">
                <button
                    type="button"
                    onClick={prevStep}
                    disabled={step === 1 || isSubmitting}
                    className="flex items-center gap-1 font-semibold text-gray-600 hover:text-gray-900 disabled:opacity-30 transition-colors"
                >
                    <ChevronLeft className="w-5 h-5" /> Back
                </button>

                {step < 4 ? (
                    <button
                        type="button"
                        onClick={nextStep}
                        className="bg-[#E83A30] hover:bg-[#d03326] text-white font-bold rounded-xl px-6 py-3 transition-shadow shadow-md flex items-center gap-1"
                    >
                        Next Step <ChevronRight className="w-5 h-5" />
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="bg-[#E83A30] hover:bg-[#d03326] text-white font-bold rounded-xl px-8 py-3 transition-shadow shadow-md shadow-red-600/20 disabled:opacity-50 flex items-center gap-2"
                    >
                        {isSubmitting ? 'Publishing...' : 'Publish Listing'}
                    </button>
                )}
            </div>
        </div>
    )
}
