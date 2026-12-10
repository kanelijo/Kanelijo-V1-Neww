'use client';

import { useState } from 'react';
import { submitShopListing } from './actions';
import dynamic from 'next/dynamic';
const LocationPickerMap = dynamic(() => import('@/components/maps/LocationPickerMap'), {
    ssr: false,
    loading: () => (
        <div className="w-full h-[400px] flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-secondary)] text-sm font-medium border border-[var(--border-subtle)] rounded-xl">
            <div className="w-7 h-7 rounded-full border-2 border-[var(--border-subtle)] border-t-[#B24B2B] animate-spin mr-3"></div>
            Loading location picker...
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
        } catch (err: any) {
            setError(err.message || "An unexpected error occurred.");
            setIsSubmitting(false);
        }
    };

    const inputClass =
        'w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] outline-none transition-colors';

    return (
        <form onSubmit={handleSubmit} className="bg-[var(--bg-surface)] p-5 sm:p-8 rounded-2xl border border-[var(--border-subtle)] flex flex-col gap-6">

            {error && (
                <div className="p-4 bg-[#FDF2F2] dark:bg-[#2A1717] text-[#B43B3B] dark:text-[#F28B82] rounded-xl border border-[#E6B8B8] dark:border-[#633232] font-medium text-sm">
                    {error}
                </div>
            )}

            <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Shop / Business Name</label>
                <input
                    value={title} onChange={(e) => setTitle(e.target.value)}
                    required placeholder="e.g. Verma Tiffin Center"
                    className={inputClass}
                />
            </div>

            <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Description</label>
                <textarea
                    value={description} onChange={(e) => setDescription(e.target.value)}
                    required rows={3} placeholder="What do you offer students?"
                    className={`${inputClass} resize-none`}
                />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Category</label>
                    <select
                        value={shopType} onChange={(e) => setShopType(e.target.value)}
                        required className={inputClass}
                    >
                        <option value="tiffin">Tiffin Center</option>
                        <option value="bookstore">Bookstore</option>
                        <option value="grocery">Grocery / Mart</option>
                        <option value="laundry">Laundry</option>
                        <option value="cafe">Cafe / Hangout</option>
                    </select>
                </div>
                <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Price Estimate</label>
                    <input
                        value={priceRange} onChange={(e) => setPriceRange(e.target.value)}
                        required placeholder="e.g. ₹2000 - ₹2500/mo"
                        className={`${inputClass} tabular-nums`}
                    />
                </div>
            </div>

            <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Address</label>
                <input
                    value={address} onChange={(e) => setAddress(e.target.value)}
                    required placeholder="Street address and landmark"
                    className={`${inputClass} mb-4`}
                />

                <div className="bg-[var(--bg-canvas)] p-4 rounded-xl border border-[var(--border-subtle)] mt-2 mb-4">
                    <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-[#B24B2B] dark:text-[#E07A5B] mt-0.5 flex-shrink-0" />
                        <div className="w-full">
                            <h4 className="font-semibold text-[var(--text-primary)] text-sm">Pin on map</h4>
                            <p className="text-[var(--text-secondary)] text-xs mt-1 mb-3">
                                Use your current location or drag the map pin to your shop.
                            </p>
                            <button
                                type="button"
                                onClick={handleGetLocation}
                                className="w-full bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-[#E5E4DF] font-medium px-4 h-9 rounded-full transition-colors flex justify-center items-center gap-2 text-xs"
                            >
                                {locationStatus === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
                                {locationStatus === 'loading' ? 'Locating...' : 'Use Current Location'}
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
                    <p className="text-xs text-[#4B6B46] dark:text-[#8FB888] font-semibold mt-2 flex items-center gap-1 tabular-nums">
                        Location pinned.
                    </p>
                )}
            </div>

            <button
                type="submit"
                disabled={isSubmitting || !latitude || !longitude}
                className="mt-2 bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-[#E5E4DF] font-medium text-sm py-3.5 rounded-full transition-colors w-full disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
            >
                {isSubmitting ? (
                    <><Loader2 className="w-4 h-4 animate-spin flex-shrink-0" /><span>Publishing...</span></>
                ) : (
                    'Publish Shop Listing'
                )}
            </button>
        </form>
    );
}
