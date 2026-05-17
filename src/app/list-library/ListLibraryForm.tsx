'use client';

import { useState, useRef } from 'react';
import { submitLibraryListing } from './actions';
import LocationPickerMap from '@/components/maps/LocationPickerMap';
import { MapPin, Loader2, Camera, Upload, X } from 'lucide-react';
import CelebrationScreen from '@/components/ui/CelebrationScreen';

export default function ListLibraryForm({ isGuestMode = false }: { isGuestMode?: boolean }) {
    const [ownerName, setOwnerName] = useState('');
    const [ownerPhone, setOwnerPhone] = useState('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [monthlyFee, setMonthlyFee] = useState('');
    const [seatingCapacity, setSeatingCapacity] = useState('');
    const [address, setAddress] = useState('');
    
    // New Library Specific Fields
    const [openTime, setOpenTime] = useState('');
    const [closeTime, setCloseTime] = useState('');
    const [amenities, setAmenities] = useState<string[]>([]);
    
    const toggleAmenity = (amenity: string) => {
        setAmenities(prev => prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]);
    };
    
    // Map Coordinates
    const [latitude, setLatitude] = useState<string>('');
    const [longitude, setLongitude] = useState<string>('');
    const [locationStatus, setLocationStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

    // Image upload state
    const [imageFiles, setImageFiles] = useState<File[]>([])
    const [imagePreviews, setImagePreviews] = useState<string[]>([])
    const [uploadProgress, setUploadProgress] = useState(0)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const cameraInputRef = useRef<HTMLInputElement>(null)

    // Payment state
    const [paymentCompleted, setPaymentCompleted] = useState(false)

    // Celebration state
    const [showCelebration, setShowCelebration] = useState(false)
    const [publishedLibraryId, setPublishedLibraryId] = useState<string | null>(null)

    const handleGetLocation = () => {
        setLocationStatus('loading');
        if ('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLatitude(position.coords.latitude.toString());
                    setLongitude(position.coords.longitude.toString());
                    setLocationStatus('success');
                },
                () => {
                    setLocationStatus('error');
                    setError("Failed to get your location. Please check browser permissions and allow location access.");
                },
                { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
            );
        } else {
            setLocationStatus('error');
            setError("Geolocation is not supported by your browser.");
        }
    };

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
        e.target.value = ''
    }

    const removeImage = (index: number) => {
        setImageFiles((prev) => prev.filter((_, i) => i !== index))
        setImagePreviews((prev) => prev.filter((_, i) => i !== index))
    }

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // ---- RAZORPAY PAYMENT FLOW ----
    const initiateLibraryPayment = (): Promise<string> => {
        return new Promise(async (resolve, reject) => {
            try {
                const orderRes = await fetch('/api/razorpay/create-order', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ amount: 49, paymentFor: 'library_listing' }),
                })
                const orderData = await orderRes.json()
                if (!orderRes.ok || !orderData.orderId) {
                    reject(new Error(orderData.error || 'Failed to create payment order'))
                    return
                }

                // Load Razorpay script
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
                    description: 'Library Listing Fee — ₹49',
                    order_id: orderData.orderId,
                    handler: async function (response: any) {
                        const verifyRes = await fetch('/api/razorpay/verify-payment', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                                paymentFor: 'library_listing',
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!latitude || !longitude) {
            setError("Please pin the exact location of your library on the map.");
            return;
        }

        if (imageFiles.length < 2) {
            setError("Please add at least 2 photos of your library.");
            return;
        }
        
        if (!openTime || !closeTime) {
            setError("Please specify the opening and closing times.");
            return;
        }

        if (isGuestMode) {
            if (!ownerName.trim()) {
                setError('Owner Name is required for guest listing.');
                return;
            }
            if (!ownerPhone.trim() || ownerPhone.length < 10) {
                setError('Valid 10-digit Phone Number is required.');
                return;
            }
        }

        setError(null);

        // ---- MANDATORY PAYMENT for library listing (₹49) ----
        if (!isGuestMode && !paymentCompleted) {
            try {
                await initiateLibraryPayment()
                setPaymentCompleted(true)
            } catch (payErr: any) {
                setError(payErr.message || 'Payment failed. Please try again.')
                return
            }
        }

        setIsSubmitting(true);

        try {
            // Upload images to Cloudinary via Signed Upload
            let imageUrls: string[] = []

            if (imageFiles.length > 0) {
                setUploadProgress(0)

                const signRes = await fetch('/api/cloudinary-sign');
                if (!signRes.ok) {
                    setError('Failed to securely contact image server. Check configuration.');
                    setIsSubmitting(false);
                    return;
                }
                
                const { timestamp, signature, folder, apiKey, cloudName } = await signRes.json();

                if (!cloudName || !apiKey || !signature || !timestamp) {
                    setError('Server Configuration Error: Missing Cloudinary keys.');
                    setIsSubmitting(false);
                    return;
                }

                for (let i = 0; i < imageFiles.length; i++) {
                    const file = imageFiles[i]
                    
                    const uploadData = new FormData();
                    uploadData.append('file', file);
                    uploadData.append('api_key', apiKey);
                    uploadData.append('timestamp', timestamp);
                    uploadData.append('signature', signature);
                    uploadData.append('folder', folder);

                    try {
                        const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                            method: 'POST',
                            body: uploadData,
                        });

                        const uploadResult = await res.json();

                        if (!res.ok) {
                            throw new Error(uploadResult.error?.message || 'Upload failed');
                        }

                        // Optimize URL to serve WEBP format and limit dimensions for performance
                        const optimizedUrl = uploadResult.secure_url.replace('/upload/', '/upload/f_auto,q_auto,w_1200/');
                        
                        imageUrls.push(optimizedUrl)
                        setUploadProgress(Math.round(((i + 1) / imageFiles.length) * 100))
                    } catch (err: any) {
                        console.error('Cloudinary Upload error:', err)
                        setError(`Failed to upload image ${i + 1}: ${err.message}`)
                        setIsSubmitting(false)
                        return
                    }
                }
            }

            let finalDescription = `⏰ Timings: ${openTime} to ${closeTime}\n✨ Facilities: ${amenities.join(', ') || 'Standard'}\n\n${description}`;

            if (isGuestMode) {
                finalDescription = `[🚨 GUEST LISTING - OWNER CONTACT]\nName: ${ownerName}\nPhone: ${ownerPhone}\n\n${finalDescription}`;
            }

            // If we are in guest mode, we need to call the guest submission action instead of the standard one
            if (isGuestMode) {
                const { submitGuestLibraryListing } = await import('@/app/quick-list-library/actions');
                await submitGuestLibraryListing({
                    title,
                    description: finalDescription,
                    monthly_fee: parseFloat(monthlyFee),
                    seating_capacity: parseInt(seatingCapacity, 10),
                    address,
                    latitude: parseFloat(latitude),
                    longitude: parseFloat(longitude),
                    images: imageUrls,
                });
            } else {
                const result = await submitLibraryListing({
                    title,
                    description: finalDescription,
                    monthly_fee: parseFloat(monthlyFee),
                    seating_capacity: parseInt(seatingCapacity, 10),
                    address,
                    latitude: parseFloat(latitude),
                    longitude: parseFloat(longitude),
                    images: imageUrls,
                });
                
                if (result && 'success' in result && result.success) {
                    setPublishedLibraryId((result as any).libraryId)
                    setShowCelebration(true)
                    setIsSubmitting(false)
                    return
                }
            }
            // The action will automatically redirect on success
        } catch (err: any) {
            setError(err.message || "An unexpected error occurred.");
            setIsSubmitting(false);
        }
    };


    return (
        <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-6">
            
            {/* Celebration Screen Overlay */}
            {showCelebration && publishedLibraryId && (
                <CelebrationScreen 
                    listingId={publishedLibraryId} 
                    listingType="library" 
                    title={title} 
                />
            )}

            {/* Payment Info Banner */}
            {!isGuestMode && (
                <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl">
                    <p className="text-sm font-bold text-orange-800">💰 Library Listing Fee: ₹49</p>
                    <p className="text-xs text-orange-600 mt-1">A one-time payment of ₹49 is required to publish your library. Payment will be collected when you hit "Publish".</p>
                </div>
            )}

            {error && (
                <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 font-medium text-sm">
                    {error}
                </div>
            )}

            {isGuestMode && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 bg-orange-50 border border-orange-200 rounded-xl mb-2">
                    <div className="col-span-1 md:col-span-2">
                        <h3 className="font-bold text-orange-800 flex items-center gap-2">
                            Guest Contact Details
                        </h3>
                        <p className="text-xs text-orange-600 mt-1">We need this so students and admins can contact you about your library.</p>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Owner Name <span className="text-red-500">*</span></label>
                        <input
                            value={ownerName}
                            onChange={(e) => setOwnerName(e.target.value)}
                            placeholder="Your full name"
                            className="w-full bg-white text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#F0994E] transition-colors"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">WhatsApp / Call Number <span className="text-red-500">*</span></label>
                        <input
                            type="tel"
                            value={ownerPhone}
                            onChange={(e) => setOwnerPhone(e.target.value.replace(/\\D/g, '').slice(0, 10))}
                            placeholder="10 digit number"
                            className="w-full bg-white text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#F0994E] transition-colors"
                        />
                    </div>
                </div>
            )}

            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Library Name</label>
                <input 
                    value={title} onChange={(e) => setTitle(e.target.value)} 
                    required placeholder="e.g. Focus Library & Study Zone" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#F0994E] outline-none transition-all" 
                />
            </div>

            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Atmosphere & Description</label>
                <textarea 
                    value={description} onChange={(e) => setDescription(e.target.value)} 
                    required rows={4} placeholder="Describe the silence, air conditioning, RO water availability, and desk quality..." 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#F0994E] outline-none transition-all" 
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Opening Time</label>
                    <input 
                        type="time" value={openTime} onChange={(e) => setOpenTime(e.target.value)} 
                        required className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#F0994E] outline-none transition-all" 
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Closing Time</label>
                    <input 
                        type="time" value={closeTime} onChange={(e) => setCloseTime(e.target.value)} 
                        required className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#F0994E] outline-none transition-all" 
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">Library Facilities</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {['RO Water', 'Washroom', 'Food/Lunch Space', 'AC', 'Wi-Fi', 'Power Backup', 'CCTV'].map(amenity => (
                        <button
                            key={amenity}
                            type="button"
                            onClick={() => toggleAmenity(amenity)}
                            className={`flex items-center gap-2 p-3 border rounded-xl text-sm font-medium transition-all ${
                                amenities.includes(amenity)
                                    ? 'bg-[#F0994E]/10 border-[#F0994E] text-orange-700'
                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            <div className={`w-4 h-4 rounded border flex items-center justify-center ${amenities.includes(amenity) ? 'bg-[#F0994E] border-[#F0994E]' : 'border-gray-300'}`}>
                                {amenities.includes(amenity) && <span className="text-white text-xs font-bold">✓</span>}
                            </div>
                            {amenity}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Monthly Fee (₹)</label>
                    <input 
                        value={monthlyFee} onChange={(e) => setMonthlyFee(e.target.value)} 
                        type="number" required placeholder="e.g. 800" 
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#F0994E] outline-none transition-all" 
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Total Seats</label>
                    <input 
                        value={seatingCapacity} onChange={(e) => setSeatingCapacity(e.target.value)} 
                        type="number" required placeholder="e.g. 50" 
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#F0994E] outline-none transition-all" 
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Location / Address</label>
                <input 
                    value={address} onChange={(e) => setAddress(e.target.value)} 
                    required placeholder="Exact street location..." 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#F0994E] outline-none transition-all mb-4" 
                />
                
                <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 mt-2 mb-4">
                    <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                        <div className="w-full">
                            <h4 className="font-bold text-gray-900 text-sm">Pinpoint on Map</h4>
                            <p className="text-gray-500 text-xs mt-1 mb-3">
                                Click the button below to instantly find your location, or manually drag the map to your library's front door.
                            </p>
                            <button
                                type="button"
                                onClick={handleGetLocation}
                                className="w-full bg-blue-600 text-white font-bold px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors flex justify-center items-center gap-2 text-sm shadow-sm"
                            >
                                {locationStatus === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
                                {locationStatus === 'loading' ? 'Locating you...' : 'Use Current Location'}
                            </button>
                        </div>
                    </div>
                </div>

                <div className="h-[300px] w-full rounded-xl overflow-hidden border border-gray-200 shadow-inner relative">
                    <LocationPickerMap 
                        latitude={latitude}
                        longitude={longitude}
                        onLocationSelect={(lat, lng) => {
                            setLatitude(lat.toString());
                            setLongitude(lng.toString());
                        }} 
                    />
                </div>
                {latitude && longitude && (
                    <p className="text-xs text-green-600 font-bold mt-2 flex items-center gap-1">
                        Map coordinates saved successfully.
                    </p>
                )}
            </div>

            {/* Image Upload */}
            <div className="pt-4 border-t border-gray-100">
                <label className="block text-sm font-bold text-gray-700 mb-3">Library Photos <span className="text-red-500">*</span> <span className="text-gray-400 font-normal">(At least 2 photos required)</span></label>

                {/* Image Previews */}
                {imagePreviews.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                        {imagePreviews.map((preview, idx) => (
                            <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 group">
                                <img src={preview} alt={`Library photo ${idx + 1}`} className="w-full h-full object-cover" />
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
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="flex-1 flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-[#F0994E] hover:text-[#F0994E] hover:bg-orange-50/50 transition-all cursor-pointer"
                        >
                            <Upload className="w-8 h-8" />
                            <span className="text-sm font-medium">Upload File</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => cameraInputRef.current?.click()}
                            className="flex-1 flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-[#F0994E] hover:text-[#F0994E] hover:bg-orange-50/50 transition-all cursor-pointer"
                        >
                            <Camera className="w-8 h-8" />
                            <span className="text-sm font-medium">Take Photo</span>
                        </button>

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
                    {imageFiles.length} photos added. First photo will be the cover image. Max 5 photos.
                </p>
            </div>
            
            {/* Upload Progress */}
            {isSubmitting && uploadProgress > 0 && uploadProgress < 100 && (
                <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 mt-2 mb-4">
                    <p className="text-sm font-medium text-orange-700 mb-2">Uploading photos... {uploadProgress}%</p>
                    <div className="w-full bg-orange-200 rounded-full h-2">
                        <div className="bg-[#F0994E] h-2 rounded-full transition-all" style={{ width: `${uploadProgress}%` }}></div>
                    </div>
                </div>
            )}

            <div className="pt-4">
                <button 
                    type="submit" 
                    disabled={isSubmitting || !latitude || !longitude}
                    className="w-full bg-[#E83A30] hover:bg-[#d03326] text-white font-bold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 active:scale-[0.97]"
                >
                    {isSubmitting ? (
                        <><Loader2 className="w-4 h-4 animate-spin flex-shrink-0" /><span>Publishing<span className="loading-dots" /></span></>
                    ) : (
                        'Publish Library'
                    )}
                </button>
            </div>
        </form>
    );
}
