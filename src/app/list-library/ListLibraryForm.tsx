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
                
                <div className="bg-orange-50/50 p-4 rounded-xl border border-orange-100 mt-2 mb-4">
                    <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-[#F0994E] mt-0.5 flex-shrink-0" />
                        <div>
                            <h4 className="font-bold text-gray-900 text-sm">Pinpoint on Map</h4>
                            <p className="text-gray-500 text-xs mt-1">
                                Please drag the map so the pin exactly matches your library's front door. This helps students find you easily!
                            </p>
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
                    className="w-full bg-gradient-to-r from-[#F0994E] to-[#E83A30] text-white font-black text-lg py-4 rounded-xl shadow-md transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                >
                    {isSubmitting ? (
                        <><Loader2 className="w-5 h-5 animate-spin" /> Publishing...</>
                    ) : (
                        'Publish Library'
                    )}
                </button>
            </div>
        </form>
    );
}
