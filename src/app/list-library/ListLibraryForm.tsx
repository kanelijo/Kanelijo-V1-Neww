'use client';

import { useState } from 'react';
import { submitLibraryListing } from './actions';
import LocationPickerMap from '@/components/maps/LocationPickerMap';
import { MapPin, Loader2 } from 'lucide-react';

export default function ListLibraryForm() {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [monthlyFee, setMonthlyFee] = useState('');
    const [seatingCapacity, setSeatingCapacity] = useState('');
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
            setError("Please pin the exact location of your library on the map.");
            return;
        }

        setIsSubmitting(true);
        setError(null);

        try {
            await submitLibraryListing({
                title,
                description,
                monthly_fee: parseFloat(monthlyFee),
                seating_capacity: parseInt(seatingCapacity, 10),
                address,
                latitude: parseFloat(latitude),
                longitude: parseFloat(longitude),
            });
            // The action will automatically redirect on success
        } catch (err: any) {
            setError(err.message || "An unexpected error occurred.");
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-6">
            
            {error && (
                <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 font-medium text-sm">
                    {error}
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
