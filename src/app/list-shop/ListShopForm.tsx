'use client';

import { useState } from 'react';
import { submitShopListing } from './actions';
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
import { MapPin, Loader2 } from 'lucide-react';

export default function ListShopForm() {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [shopType, setShopType] = useState('tiffin');
    const [priceRange, setPriceRange] = useState('');
    const [address, setAddress] = useState('');
    
    // Map Coordinates
    const [latitude, setLatitude] = useState<string>('');
    const [longitude, setLongitude] = useState<string>('');
    const [locationStatus, setLocationStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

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

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!latitude || !longitude) {
            setError("Please pin the exact location of your shop/store on the map.");
            return;
        }

        setIsSubmitting(true);
        setError(null);

        try {
            await submitShopListing({
                title,
                description,
                shop_type: shopType,
                price_range: priceRange,
                address,
                latitude: parseFloat(latitude),
                longitude: parseFloat(longitude),
            });
            // The action redirects immediately on success.
        } catch (err: any) {
            setError(err.message || "An unexpected error occurred.");
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="bg-[var(--bg-surface)] p-5 sm:p-8 rounded-[20px] shadow-[var(--shadow-bento)] border border-[var(--border-subtle)] flex flex-col gap-6">
            
            {error && (
                <div className="p-4 bg-[#FF375F]/10 text-[#FF375F] rounded-xl border border-[#FF375F]/25 font-medium text-sm">
                    {error}
                </div>
            )}

            <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Shop / Business Name</label>
                <input 
                    value={title} onChange={(e) => setTitle(e.target.value)} 
                    required placeholder="e.g. Verma Tiffin Center" 
                    className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-lg px-4 py-3 text-sm focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] outline-none transition-colors" 
                />
            </div>

            <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Description</label>
                <textarea 
                    value={description} onChange={(e) => setDescription(e.target.value)} 
                    required rows={3} placeholder="Describe what you offer students..." 
                    className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-lg px-4 py-3 text-sm focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] outline-none transition-colors resize-none" 
                />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Shop Category</label>
                    <select 
                        value={shopType} onChange={(e) => setShopType(e.target.value)} 
                        required className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-lg px-4 py-3 text-sm focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] outline-none transition-colors"
                    >
                        <option value="tiffin">Tiffin Center</option>
                        <option value="bookstore">Bookstore</option>
                        <option value="grocery">Grocery / Mart</option>
                        <option value="laundry">Laundry</option>
                        <option value="cafe">Cafe / Hangout</option>
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Avg Pricing Estimate</label>
                    <input 
                        value={priceRange} onChange={(e) => setPriceRange(e.target.value)} 
                        required placeholder="e.g. ₹2000 - ₹2500/mo" 
                        className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-lg px-4 py-3 text-sm focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] outline-none transition-colors tabular-nums" 
                    />
                </div>
            </div>

            <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Physical Address</label>
                <input 
                    value={address} onChange={(e) => setAddress(e.target.value)} 
                    required placeholder="Full street address..." 
                    className="w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-lg px-4 py-3 text-sm focus:border-[#FF9F0A] focus:bg-[var(--bg-surface)] outline-none transition-colors mb-4" 
                />

                <div className="bg-[var(--bg-canvas)] p-4 rounded-xl border border-[var(--border-subtle)] mt-2 mb-4">
                    <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-[#FF9F0A] mt-0.5 flex-shrink-0" />
                        <div className="w-full">
                            <h4 className="font-semibold tracking-[-0.01em] text-[var(--text-primary)] text-sm">Pinpoint on Map</h4>
                            <p className="text-[var(--text-secondary)] text-xs mt-1 mb-3">
                                Click the button below to accurately pinpoint your current GPS location, or manually drag the map to your shop&apos;s location.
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

            <button 
                type="submit" 
                disabled={isSubmitting || !latitude || !longitude}
                className="mt-2 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-medium text-sm py-3.5 rounded-full transition-all w-full shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 active:scale-[0.98]"
            >
                {isSubmitting ? (
                    <><Loader2 className="w-4 h-4 animate-spin flex-shrink-0" /><span>Publishing<span className="loading-dots" /></span></>
                ) : (
                    'Publish Shop Listing'
                )}
            </button>
        </form>
    );
}
