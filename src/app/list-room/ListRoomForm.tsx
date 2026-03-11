'use client'

import { useState } from 'react'
import { MapPin, Home, CheckCircle2, ChevronRight, ChevronLeft, Building2 } from 'lucide-react'
import { submitRoomListing } from './actions'

export default function ListRoomForm() {
    const [step, setStep] = useState(1)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [locationInput, setLocationInput] = useState('')

    // Geolocation state
    const [latitude, setLatitude] = useState<string>('')
    const [longitude, setLongitude] = useState<string>('')
    const [locationStatus, setLocationStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

    const nextStep = () => setStep((s) => Math.min(s + 1, 4))
    const prevStep = () => setStep((s) => Math.max(s - 1, 1))

    const handleGetLocation = () => {
        setLocationStatus('loading')
        if ('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLatitude(position.coords.latitude.toString())
                    setLongitude(position.coords.longitude.toString())
                    setLocationStatus('success')
                },
                (error) => {
                    console.error('Error getting location:', error)
                    setLocationStatus('error')
                },
                { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
            )
        } else {
            setLocationStatus('error')
        }
    }

    return (
        <form action={submitRoomListing} onSubmit={() => setIsSubmitting(true)} className="flex flex-col gap-6">

            {/* Hidden Inputs for Geolocation */}
            <input type="hidden" name="latitude" value={latitude} />
            <input type="hidden" name="longitude" value={longitude} />

            {/* Step Indicators */}
            <div className="flex items-center justify-between mb-8 px-4 relative">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-100 -z-10 rounded-full"></div>
                <div className={`absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-blue-600 -z-10 rounded-full transition-all duration-500`} style={{ width: `${((step - 1) / 3) * 100}%` }}></div>

                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300 ${step >= i ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' : 'bg-white border-2 border-gray-200 text-gray-400'}`}>
                        {step > i ? <CheckCircle2 className="w-5 h-5 text-white" /> : i}
                    </div>
                ))}
            </div>

            {/* STEP 1: Basics */}
            <div className={step === 1 ? "space-y-6 animate-in slide-in-from-right-8 duration-300" : "hidden"}>
                <h2 className="text-2xl font-bold text-gray-900 pb-2 border-b border-gray-100 flex items-center gap-2">
                    <Home className="w-6 h-6 text-blue-600" /> Basic Information
                </h2>

                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Property Title</label>
                    <input name="title" required placeholder="e.g., Premium Single Room near MP Nagar" className="w-full bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Property Type</label>
                        <select name="roomType" required className="w-full bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="Single Room">Single Room</option>
                            <option value="Shared Room">Shared Room</option>
                            <option value="PG / Hostel">PG / Hostel</option>
                            <option value="Independent Flat">Independent Flat</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Who is this for?</label>
                        <select name="tenantType" required className="w-full bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="Boys Only">Boys Only</option>
                            <option value="Girls Only">Girls Only</option>
                            <option value="Anyone (Co-ed)">Anyone (Co-ed)</option>
                            <option value="Family">Family Only</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* STEP 2: Location */}
            <div className={step === 2 ? "space-y-6 animate-in slide-in-from-right-8 duration-300" : "hidden"}>
                <h2 className="text-2xl font-bold text-gray-900 pb-2 border-b border-gray-100 flex items-center gap-2">
                    <MapPin className="w-6 h-6 text-blue-600" /> Location Details
                </h2>

                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Full Address</label>
                    <textarea name="address" required rows={3} placeholder="Complete address including house number and street..." className="w-full bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors resize-none"></textarea>
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Famous Landmark</label>
                    <input name="landmark" placeholder="e.g., Near City Library, Behind BSSS College" className="w-full bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors" />
                </div>

                <div className="p-5 bg-blue-50 rounded-2xl border border-blue-100 flex flex-col items-start gap-4">
                    <div className="flex items-start gap-3">
                        <MapPin className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
                        <div>
                            <h4 className="font-bold text-gray-900">Pinpoint on Map</h4>
                            <p className="text-sm text-gray-600 mt-1">Help students find your room by grabbing your exact GPS coordinates right now.</p>
                        </div>
                    </div>

                    <div className="w-full flex items-center justify-between">
                        <button
                            type="button"
                            onClick={handleGetLocation}
                            className="bg-white border text-sm font-bold border-gray-200 text-gray-800 px-4 py-2.5 rounded-xl hover:bg-gray-50 transition-colors flex items-center gap-2"
                        >
                            {locationStatus === 'loading' ? 'Locating...' : 'Use Current Location'}
                        </button>

                        {locationStatus === 'success' && <span className="text-green-600 text-sm font-medium flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Location Saved</span>}
                        {locationStatus === 'error' && <span className="text-red-600 text-sm font-medium">Please allow location access</span>}
                    </div>
                </div>
            </div>

            {/* STEP 3: Pricing & Description */}
            <div className={step === 3 ? "space-y-6 animate-in slide-in-from-right-8 duration-300" : "hidden"}>
                <h2 className="text-2xl font-bold text-gray-900 pb-2 border-b border-gray-100 flex items-center gap-2">
                    <Building2 className="w-6 h-6 text-blue-600" /> Pricing & Description
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Monthly Rent (₹)</label>
                        <input type="number" name="rentMonthly" required min="500" placeholder="e.g., 4000" className="w-full bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Security Deposit (₹) <span className="text-gray-400 font-normal">(Optional)</span></label>
                        <input type="number" name="securityDeposit" placeholder="e.g., 4000" className="w-full bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Detailed Description</label>
                    <textarea name="description" rows={4} required placeholder="Describe the room, building, neighborhood, and any strict rules..." className="w-full bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors resize-none"></textarea>
                </div>
            </div>

            {/* STEP 4: Amenities */}
            <div className={step === 4 ? "space-y-6 animate-in slide-in-from-right-8 duration-300" : "hidden"}>
                <h2 className="text-2xl font-bold text-gray-900 pb-2 border-b border-gray-100 flex items-center gap-2">
                    <CheckCircle2 className="w-6 h-6 text-blue-600" /> Facilities Included
                </h2>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pb-4">
                    {['Wi-Fi', 'AC', 'Cooler', 'Geyser', 'RO Water', 'Food Included', 'Attached Bath', 'Study Table', 'Parking', 'Washing Machine', 'Balcony', 'Tiffin Service'].map((amenity) => (
                        <label key={amenity} className="flex items-center gap-3 p-3 border border-gray-200 rounded-xl hover:bg-blue-50 hover:border-blue-200 cursor-pointer transition-colors group">
                            <input type="checkbox" name="amenities" value={amenity} className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 border-gray-300 group-hover:border-blue-500" />
                            <span className="text-gray-700 font-medium text-sm">{amenity}</span>
                        </label>
                    ))}
                </div>

                <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 text-sm text-orange-800">
                    <span className="font-bold">Note:</span> Photo uploads will be enabled in the next phase from your dashboard. For now, please publish to save your basic listing!
                </div>
            </div>

            {/* Form Controls */}
            <div className="flex items-center justify-between pt-6 border-t border-gray-100 mt-4">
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
                        className="bg-gray-900 hover:bg-black text-white font-bold rounded-xl px-6 py-3 transition-shadow shadow-md flex items-center gap-1"
                    >
                        Next Step <ChevronRight className="w-5 h-5" />
                    </button>
                ) : (
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-8 py-3 transition-shadow shadow-md shadow-blue-600/20 disabled:opacity-50 flex items-center gap-2"
                    >
                        {isSubmitting ? 'Publishing...' : 'Publish Listing'}
                    </button>
                )}
            </div>
        </form>
    )
}
