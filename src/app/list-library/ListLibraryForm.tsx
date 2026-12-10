'use client';

import { useState, useRef } from 'react';
import { submitLibraryListing } from './actions';
import dynamic from 'next/dynamic';
const LocationPickerMap = dynamic(() => import('@/components/maps/LocationPickerMap'), {
    ssr: false,
    loading: () => (
        <div className="w-full h-[400px] flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-secondary)] text-sm font-medium border border-[var(--border-subtle)] rounded-xl">
            <div className="w-7 h-7 rounded-full border-2 border-[var(--border-subtle)] border-t-[#FF9F0A] animate-spin mr-3"></div>
            Loading interactive location picker...
        </div>
    )
});
import { MapPin, Loader2, Camera, Upload, X, Check } from 'lucide-react';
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
        <form onSubmit={handleSubmit} className="bg-[var(--bg-surface)] p-5 sm:p-8 rounded-[20px] shadow-[var(--shadow-bento)] border border-[var(--border-subtle)] flex flex-col gap-6">
            
            {/* Celebration Screen Overlay */}
            {showCelebration && publishedLibraryId && (
                <CelebrationScreen 
                    listingId={publishedLibraryId} 
                    listingType="library" 
                    title={title} 
                />
            )}

            {error && (
                <div className="p-4 bg-[#FF375F]/10 text-[#FF375F] rounded-xl border border-[#FF375F]/25 font-medium text-sm">
                    {error}
                </div>
            )}

            {isGuestMode && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-5 bg-[#FF9F0A]/10 border border-[#FF9F0A]/25 rounded-xl mb-1">
                    <div className="col-span-1 md:col-span-2">
                        <h3 className="font-semibold tracking-[-0.01em] text-[var(--text-primary)] flex items-center gap-2 text-sm">
                            Guest Contact Details
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)] mt-1">We need this so students and admins can contact you about your library.</p>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Owner Name <span className="text-[#FF375F]">*</span></label>
                        <input
                            value={ownerName}
                            onChange={(e) => setOwnerName(e.target.value)}
                            placeholder="Your full name"
                            className="w-full bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#FF9F0A] transition-colors"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">WhatsApp / Call Number <span className="text-[#FF375F]">*</span></label>
                        <input
                            type="tel"
                            value={ownerPhone}
                            onChange={(e) => setOwnerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                            placeholder="10 digit number"
                            className="w-full bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-lg px-4 py-3 text-sm tabular-nums focus:outline-none focus:border-[#FF9F0A] transition-colors"
                        />
                    </div>
                </div>
            )}

            <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Library Name</label>
                <input 
                    value={title} onChange={(e) => setTitle(e.target.value)} 
                    required placeholder="e.g. Focus Library & Study Zone" 
                    className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-lg px-4 py-3 text-sm focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] outline-none transition-all" 
                />
            </div>

            <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Atmosphere &amp; Description</label>
                <textarea 
                    value={description} onChange={(e) => setDescription(e.target.value)} 
                    required rows={4} placeholder="Describe the silence, air conditioning, RO water availability, and desk quality..." 
                    className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-lg px-4 py-3 text-sm focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] outline-none transition-all resize-none" 
                />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Opening Time</label>
                    <input 
                        type="time" value={openTime} onChange={(e) => setOpenTime(e.target.value)} 
                        required className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-lg px-4 py-3 text-sm tabular-nums focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] outline-none transition-all" 
                    />
                </div>
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Closing Time</label>
                    <input 
                        type="time" value={closeTime} onChange={(e) => setCloseTime(e.target.value)} 
                        required className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-lg px-4 py-3 text-sm tabular-nums focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] outline-none transition-all" 
                    />
                </div>
            </div>

            <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-3">Library Facilities</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {['RO Water', 'Washroom', 'Food/Lunch Space', 'AC', 'Wi-Fi', 'Power Backup', 'CCTV'].map(amenity => (
                        <button
                            key={amenity}
                            type="button"
                            onClick={() => toggleAmenity(amenity)}
                            className={`flex items-center gap-2.5 p-3 border rounded-xl text-sm font-medium transition-all text-left ${
                                amenities.includes(amenity)
                                    ? 'bg-[#FF9F0A]/12 border-[#FF9F0A] text-[#FF9F0A]'
                                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                            }`}
                        >
                            <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${amenities.includes(amenity) ? 'bg-[#FF9F0A] border-[#FF9F0A]' : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'}`}>
                                {amenities.includes(amenity) && <Check className="w-3 h-3 text-white stroke-[3]" />}
                            </div>
                            <span>{amenity}</span>
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Monthly Fee (₹)</label>
                    <input 
                        value={monthlyFee} onChange={(e) => setMonthlyFee(e.target.value)} 
                        type="number" required placeholder="e.g. 800" 
                        className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-lg px-4 py-3 text-sm tabular-nums focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] outline-none transition-all" 
                    />
                </div>
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Total Seats</label>
                    <input 
                        value={seatingCapacity} onChange={(e) => setSeatingCapacity(e.target.value)} 
                        type="number" required placeholder="e.g. 50" 
                        className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-lg px-4 py-3 text-sm tabular-nums focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] outline-none transition-all" 
                    />
                </div>
            </div>

            <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Location / Address</label>
                <input 
                    value={address} onChange={(e) => setAddress(e.target.value)} 
                    required placeholder="Exact street location..." 
                    className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-lg px-4 py-3 text-sm focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] outline-none transition-all mb-4" 
                />
                
                <div className="bg-[var(--bg-canvas)] p-4 rounded-xl border border-[var(--border-subtle)] mt-2 mb-4">
                    <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-[#FF9F0A] mt-0.5 flex-shrink-0" />
                        <div className="w-full">
                            <h4 className="font-semibold tracking-[-0.01em] text-[var(--text-primary)] text-sm">Pinpoint on Map</h4>
                            <p className="text-[var(--text-secondary)] text-xs mt-1 mb-3">
                                Click the button below to instantly find your location, or manually drag the map to your library&apos;s front door.
                            </p>
                            <button
                                type="button"
                                onClick={handleGetLocation}
                                className="w-full bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] font-semibold px-4 h-9 rounded-lg hover:opacity-90 transition-all flex justify-center items-center gap-2 text-xs shadow-xs"
                            >
                                {locationStatus === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
                                {locationStatus === 'loading' ? 'Locating you...' : 'Use Current Location'}
                            </button>
                        </div>
                    </div>
                </div>

                <div className="h-[300px] w-full rounded-xl overflow-hidden border border-[var(--border-subtle)] relative">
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
                    <p className="text-xs text-[#30D158] font-semibold mt-2 flex items-center gap-1 tabular-nums">
                        Map coordinates saved successfully.
                    </p>
                )}
            </div>

            {/* Image Upload */}
            <div className="pt-4 border-t border-[var(--border-subtle)]">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-3">
                    Library Photos <span className="text-[#FF375F]">*</span>{' '}
                    <span className="font-normal normal-case tracking-normal text-[var(--text-secondary)]">(At least 2 photos required)</span>
                </label>

                {/* Image Previews */}
                {imagePreviews.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                        {imagePreviews.map((preview, idx) => (
                            <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-canvas)] group">
                                <img src={preview} alt={`Library photo ${idx + 1}`} className="w-full h-full object-cover" />
                                <button
                                    type="button"
                                    onClick={() => removeImage(idx)}
                                    className="absolute top-1.5 right-1.5 w-6 h-6 bg-[#FF375F] text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                                {idx === 0 && (
                                    <span className="absolute bottom-1.5 left-1.5 bg-[#0B0B0F]/75 backdrop-blur-sm text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">Cover</span>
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
                            className="flex-1 flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-[var(--border-strong)] rounded-xl bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[#FF9F0A] hover:text-[#FF9F0A] hover:bg-[#FF9F0A]/5 transition-all cursor-pointer"
                        >
                            <Upload className="w-7 h-7" />
                            <span className="text-sm font-medium">Upload File</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => cameraInputRef.current?.click()}
                            className="flex-1 flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-[var(--border-strong)] rounded-xl bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[#FF9F0A] hover:text-[#FF9F0A] hover:bg-[#FF9F0A]/5 transition-all cursor-pointer"
                        >
                            <Camera className="w-7 h-7" />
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
                
                <p className="text-xs text-[var(--text-secondary)] mt-2 tabular-nums">
                    {imageFiles.length} photos added. First photo will be the cover image. Max 5 photos.
                </p>
            </div>
            
            {/* Upload Progress */}
            {isSubmitting && uploadProgress > 0 && uploadProgress < 100 && (
                <div className="bg-[#FF9F0A]/10 p-4 rounded-xl border border-[#FF9F0A]/25 mt-2 mb-4">
                    <p className="text-sm font-medium text-[#FF9F0A] mb-2 tabular-nums">Uploading photos... {uploadProgress}%</p>
                    <div className="w-full bg-[var(--border-subtle)] rounded-full h-2 overflow-hidden">
                        <div className="bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] h-2 rounded-full transition-all" style={{ width: `${uploadProgress}%` }}></div>
                    </div>
                </div>
            )}

            <div className="pt-2">
                <button 
                    type="submit" 
                    disabled={isSubmitting || !latitude || !longitude}
                    className="w-full bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-medium text-sm py-3.5 rounded-full shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 active:scale-[0.98]"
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
