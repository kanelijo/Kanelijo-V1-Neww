'use client';

import { useState } from 'react';
import { submitShopListing } from './actions';
import dynamic from 'next/dynamic';
const LocationPickerMap = dynamic(() => import('@/components/maps/LocationPickerMap'), {
    ssr: false,
    loading: () => (
        <div className="w-full h-[400px] flex items-center justify-center bg-gray-50 text-gray-500 font-bold border border-gray-200 rounded-xl">
            <div className="w-8 h-8 rounded-full border-4 border-[#E83A30] border-t-transparent animate-spin mr-3"></div>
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
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-6">
            
            {error && (
                <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 font-medium text-sm">
                    {error}
                </div>
            )}

            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Shop / Business Name</label>
                <input 
                    value={title} onChange={(e) => setTitle(e.target.value)} 
                    required placeholder="e.g. Verma Tiffin Center" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#E83A30] outline-none" 
                />
            </div>

            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Description</label>
                <textarea 
                    value={description} onChange={(e) => setDescription(e.target.value)} 
                    required rows={3} placeholder="Describe what you offer students..." 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#E83A30] outline-none" 
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Shop Category</label>
                    <select 
                        value={shopType} onChange={(e) => setShopType(e.target.value)} 
                        required className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#E83A30] outline-none"
                    >
                        <option value="tiffin">Tiffin Center</option>
                        <option value="bookstore">Bookstore</option>
                        <option value="grocery">Grocery / Mart</option>
                        <option value="laundry">Laundry</option>
                        <option value="cafe">Cafe / Hangout</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Avg Pricing Estimate</label>
                    <input 
                        value={priceRange} onChange={(e) => setPriceRange(e.target.value)} 
                        required placeholder="e.g. ₹2000 - ₹2500/mo" 
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#E83A30] outline-none" 
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Physical Address</label>
                <input 
                    value={address} onChange={(e) => setAddress(e.target.value)} 
                    required placeholder="Full street address in Sehore..." 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#E83A30] outline-none mb-4" 
                />

                <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 mt-2 mb-4">
                    <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                        <div className="w-full">
                            <h4 className="font-bold text-gray-900 text-sm">Pinpoint on Map</h4>
                            <p className="text-gray-500 text-xs mt-1 mb-3">
                                Click the button below to accurately pinpoint your current GPS location, or manually drag the map to your shop's register.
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

            <button 
                type="submit" 
                disabled={isSubmitting || !latitude || !longitude}
                className="mt-4 bg-[#E83A30] hover:bg-[#d03326] text-white font-bold py-3 rounded-lg transition-colors w-full disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 active:scale-[0.97]"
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
