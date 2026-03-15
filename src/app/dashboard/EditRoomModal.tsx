'use client'

import { useState, useRef } from 'react'
import { X, Upload, Camera, CheckCircle2, Building2, MapPin, Edit3 } from 'lucide-react'
import { updateRoomDetails } from './actions'
import { createClient } from '@/utils/supabase/client'

interface EditRoomModalProps {
    room: any;
    onClose: () => void;
    onSuccess: (updatedRoom: any) => void;
}

export default function EditRoomModal({ room, onClose, onSuccess }: EditRoomModalProps) {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [uploadProgress, setUploadProgress] = useState(0)
    const [error, setError] = useState('')

    // Form Data
    const [rentMonthly, setRentMonthly] = useState(room.rent_monthly.toString())
    const [description, setDescription] = useState(room.description || '')
    const [status, setStatus] = useState(room.status || 'Available')

    // Nearby Places Data
    const [nearbyPlaces, setNearbyPlaces] = useState<{name: string, category: string, distance: string}[]>(room.nearby_places || [])
    const [newPlaceName, setNewPlaceName] = useState('')
    const [newPlaceCategory, setNewPlaceCategory] = useState('library')
    const [newPlaceDistance, setNewPlaceDistance] = useState('')

    // Images Data
    const [existingImages, setExistingImages] = useState<string[]>(room.images || [])
    const [newImageFiles, setNewImageFiles] = useState<File[]>([])
    const [newImagePreviews, setNewImagePreviews] = useState<string[]>([])
    
    const fileInputRef = useRef<HTMLInputElement>(null)
    const cameraInputRef = useRef<HTMLInputElement>(null)

    // Handlers
    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || [])
        if (files.length === 0) return

        const currentTotal = existingImages.length + newImageFiles.length
        const remaining = 5 - currentTotal
        const newFiles = files.slice(0, remaining)

        newFiles.forEach((file) => {
            const reader = new FileReader()
            reader.onloadend = () => {
                setNewImagePreviews((prev) => [...prev, reader.result as string])
            }
            reader.readAsDataURL(file)
        })

        setNewImageFiles((prev) => [...prev, ...newFiles])
        e.target.value = ''
    }

    const addNearbyPlace = () => {
        if (!newPlaceName.trim() || !newPlaceDistance.trim() || !newPlaceCategory) return
        setNearbyPlaces(prev => [...prev, { name: newPlaceName.trim(), category: newPlaceCategory, distance: newPlaceDistance.trim() }])
        setNewPlaceName('')
        setNewPlaceDistance('')
    }

    const removeNearbyPlace = (index: number) => {
        setNearbyPlaces(prev => prev.filter((_, i) => i !== index))
    }

    const removeExistingImage = (index: number) => {
        setExistingImages((prev) => prev.filter((_, i) => i !== index))
    }

    const removeNewImage = (index: number) => {
        setNewImageFiles((prev) => prev.filter((_, i) => i !== index))
        setNewImagePreviews((prev) => prev.filter((_, i) => i !== index))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        
        const totalImages = existingImages.length + newImageFiles.length
        if (totalImages !== 5) {
            setError(`Please provide exactly 5 images. You currently have ${totalImages}.`)
            return
        }
        
        if (!rentMonthly || parseInt(rentMonthly) < 500) {
            setError('Monthly rent must be at least ₹500.')
            return
        }

        if (!description.trim()) {
            setError('Description is required.')
            return
        }

        setIsSubmitting(true)
        setError('')

        try {
            let finalImageUrls = [...existingImages]

            // Upload new images
            if (newImageFiles.length > 0) {
                const supabase = createClient()
                
                for (let i = 0; i < newImageFiles.length; i++) {
                    const file = newImageFiles[i]
                    const fileExt = file.name.split('.').pop()
                    const fileName = `${Date.now()}-${i}.${fileExt}`
                    const filePath = `listings/${fileName}`

                    const { data, error: uploadError } = await supabase.storage
                        .from('room-images')
                        .upload(filePath, file)

                    if (uploadError) throw uploadError

                    const { data: urlData } = supabase.storage
                        .from('room-images')
                        .getPublicUrl(data.path)

                    finalImageUrls.push(urlData.publicUrl)
                    setUploadProgress(Math.round(((i + 1) / newImageFiles.length) * 100))
                }
            }

            // Update Database
            const updatePayload = {
                rent_monthly: parseInt(rentMonthly),
                description,
                status,
                images: finalImageUrls,
                nearby_places: nearbyPlaces
            }

            await updateRoomDetails(room.id, updatePayload)
            
            // Mark as success and bubble up
            onSuccess({ ...room, ...updatePayload })
        } catch (err: any) {
            setError(err.message || 'Something went wrong while saving.')
            setIsSubmitting(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                    <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
                        <Edit3 className="w-5 h-5 text-blue-600" /> Edit Listing
                    </h2>
                    <button 
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="w-10 h-10 bg-gray-50 hover:bg-gray-100 rounded-full flex items-center justify-center text-gray-500 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto w-full">
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-bold">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Monthly Rent (₹)</label>
                                <input
                                    type="number"
                                    value={rentMonthly}
                                    onChange={(e) => setRentMonthly(e.target.value)}
                                    min="500"
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none font-medium"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Availability Status</label>
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none font-medium"
                                >
                                    <option value="Available">Available</option>
                                    <option value="Occupied">Occupied</option>
                                    <option value="Unavailable">Unavailable</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Detailed Description</label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={4}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none font-medium resize-none"
                            ></textarea>
                        </div>

                        <div className="pt-4 border-t border-gray-100">
                            <label className="block text-sm font-bold text-gray-700 mb-2">Nearby Ecosystem (Optional)</label>
                            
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

                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                                <div className="sm:col-span-4">
                                    <select
                                        value={newPlaceCategory}
                                        onChange={(e) => setNewPlaceCategory(e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                                    >
                                        <option value="library">Library</option>
                                        <option value="school">School/College</option>
                                        <option value="coaching">Coaching</option>
                                        <option value="shop">Shop/Store</option>
                                        <option value="hospital">Hospital</option>
                                        <option value="transport">Transport</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                <div className="sm:col-span-4">
                                    <input
                                        value={newPlaceName}
                                        onChange={(e) => setNewPlaceName(e.target.value)}
                                        placeholder="Place name"
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                                    />
                                </div>
                                <div className="sm:col-span-4">
                                    <input
                                        value={newPlaceDistance}
                                        onChange={(e) => setNewPlaceDistance(e.target.value)}
                                        placeholder="eg. 500m"
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                                    />
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={addNearbyPlace}
                                disabled={!newPlaceName.trim() || !newPlaceDistance.trim()}
                                className="mt-2 text-sm bg-blue-50 text-blue-600 font-bold px-4 py-2 rounded-xl border border-blue-200 hover:bg-blue-100 transition-colors disabled:opacity-50"
                            >
                                + Add Place
                            </button>
                        </div>

                        <div className="pt-4 border-t border-gray-100">
                            <label className="block text-sm font-bold text-gray-700 mb-3">Room Photos <span className="text-gray-400 font-normal">(Exactly 5 required)</span></label>
                            
                            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-4">
                                {/* Existing Images */}
                                {existingImages.map((img, idx) => (
                                    <div key={`existing-${idx}`} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 group">
                                        <img src={img} alt="Room" className="w-full h-full object-cover" />
                                        <button
                                            type="button"
                                            onClick={() => removeExistingImage(idx)}
                                            className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}

                                {/* New Images Previews */}
                                {newImagePreviews.map((img, idx) => (
                                    <div key={`new-${idx}`} className="relative aspect-square rounded-xl overflow-hidden border border-blue-200 group">
                                        <img src={img} alt="New Room" className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 border-2 border-blue-500 rounded-xl pointer-events-none"></div>
                                        <button
                                            type="button"
                                            onClick={() => removeNewImage(idx)}
                                            className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            {/* Upload Controls */}
                            {(existingImages.length + newImageFiles.length) < 5 && (
                                <div className="flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="flex-1 flex flex-col items-center justify-center gap-1 p-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50/50 transition-all"
                                    >
                                        <Upload className="w-6 h-6" />
                                        <span className="text-sm font-medium">Upload</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => cameraInputRef.current?.click()}
                                        className="flex-1 flex flex-col items-center justify-center gap-1 p-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50/50 transition-all"
                                    >
                                        <Camera className="w-6 h-6" />
                                        <span className="text-sm font-medium">Camera</span>
                                    </button>
                                    <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleImageSelect} className="hidden" />
                                    <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handleImageSelect} className="hidden" />
                                </div>
                            )}

                            {isSubmitting && newImageFiles.length > 0 && uploadProgress > 0 && uploadProgress < 100 && (
                                <div className="mt-4 bg-blue-50 p-4 rounded-xl border border-blue-100">
                                    <p className="text-sm font-medium text-blue-700 mb-2">Uploading new photos... {uploadProgress}%</p>
                                    <div className="w-full bg-blue-200 rounded-full h-2">
                                        <div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: `${uploadProgress}%` }}></div>
                                    </div>
                                </div>
                            )}
                        </div>

                    </form>
                </div>

                <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 sticky bottom-0">
                    <button 
                        type="button" 
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="px-6 py-3 font-bold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="px-8 py-3 font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20 disabled:opacity-50 flex items-center gap-2"
                    >
                        {isSubmitting ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    )
}
