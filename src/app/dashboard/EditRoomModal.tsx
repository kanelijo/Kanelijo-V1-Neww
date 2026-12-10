'use client'

import { useState, useRef } from 'react'
import { X, Upload, Camera, CheckCircle2, Building2, MapPin, Edit3 } from 'lucide-react'
import { updateRoomDetails } from './actions'
import { createClient } from '@/utils/supabase/client'

interface EditRoomModalProps {
    room: any;
    onClose: () => void;
    onUpdate: (updatedRoom: any) => void;
}

export default function EditRoomModal({ room, onClose, onUpdate }: EditRoomModalProps) {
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
            onUpdate({ ...room, ...updatePayload })
        } catch (err: any) {
            setError(err.message || 'Something went wrong while saving.')
            setIsSubmitting(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] shadow-[var(--shadow-glass)] w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                
                <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between sticky top-0 bg-[var(--bg-surface)] z-10">
                    <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)] flex items-center gap-2">
                        <Edit3 className="w-4 h-4 text-[#FF9F0A]" /> Edit Listing
                    </h2>
                    <button 
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="w-8 h-8 bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] border border-[var(--border-subtle)] rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto w-full">
                    {error && (
                        <div className="mb-5 p-3.5 bg-[#FF375F]/12 text-[#FF375F] border border-[#FF375F]/25 rounded-xl text-xs font-semibold">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Monthly Rent (₹)</label>
                                <input
                                    type="number"
                                    value={rentMonthly}
                                    onChange={(e) => setRentMonthly(e.target.value)}
                                    min="500"
                                    className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#FF9F0A] font-medium tabular-nums transition-colors"
                                />
                            </div>
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Availability Status</label>
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#FF9F0A] font-medium transition-colors"
                                >
                                    <option value="Available">Available</option>
                                    <option value="Occupied">Occupied</option>
                                    <option value="Unavailable">Unavailable</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Detailed Description</label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={4}
                                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#FF9F0A] font-medium resize-none transition-colors"
                            ></textarea>
                        </div>

                        <div className="pt-4 border-t border-[var(--border-subtle)]">
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">Nearby Ecosystem (Optional)</label>
                            
                            {nearbyPlaces.length > 0 && (
                                <div className="flex flex-col gap-2 mb-3">
                                    {nearbyPlaces.map((place, idx) => (
                                        <div key={idx} className="flex items-center justify-between bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-2.5 rounded-xl">
                                            <div className="flex items-center gap-3">
                                                <div className="bg-[#FF9F0A]/12 p-2 rounded-lg">
                                                    <MapPin className="w-4 h-4 text-[#FF9F0A]" />
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-[var(--text-primary)] text-sm">{place.name}</p>
                                                    <p className="text-xs text-[var(--text-secondary)] capitalize tabular-nums">{place.category} • {place.distance}</p>
                                                </div>
                                            </div>
                                            <button type="button" onClick={() => removeNearbyPlace(idx)} className="text-[#FF375F] hover:bg-[#FF375F]/12 p-1.5 rounded-lg transition-colors">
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
                                        className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[#FF9F0A] font-medium"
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
                                        className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[#FF9F0A] font-medium"
                                    />
                                </div>
                                <div className="sm:col-span-4">
                                    <input
                                        value={newPlaceDistance}
                                        onChange={(e) => setNewPlaceDistance(e.target.value)}
                                        placeholder="eg. 500m"
                                        className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[#FF9F0A] font-medium"
                                    />
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={addNearbyPlace}
                                disabled={!newPlaceName.trim() || !newPlaceDistance.trim()}
                                className="mt-2 h-8 text-xs bg-[#FF9F0A]/12 text-[#FF9F0A] font-semibold px-3.5 rounded-lg border border-[#FF9F0A]/25 hover:bg-[#FF9F0A]/20 transition-colors disabled:opacity-50"
                            >
                                + Add Place
                            </button>
                        </div>

                        <div className="pt-4 border-t border-[var(--border-subtle)]">
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-3">Room Photos <span className="font-normal lowercase">(exactly 5 required)</span></label>
                            
                            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-4">
                                {/* Existing Images */}
                                {existingImages.map((img, idx) => (
                                    <div key={`existing-${idx}`} className="relative aspect-square rounded-xl overflow-hidden border border-[var(--border-subtle)] group">
                                        <img src={img} alt="Room" className="w-full h-full object-cover" />
                                        <button
                                            type="button"
                                            onClick={() => removeExistingImage(idx)}
                                            className="absolute top-1 right-1 w-6 h-6 bg-[#FF375F] text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}

                                {/* New Images Previews */}
                                {newImagePreviews.map((img, idx) => (
                                    <div key={`new-${idx}`} className="relative aspect-square rounded-xl overflow-hidden border border-[#FF9F0A] group">
                                        <img src={img} alt="New Room" className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 border-2 border-[#FF9F0A] rounded-xl pointer-events-none"></div>
                                        <button
                                            type="button"
                                            onClick={() => removeNewImage(idx)}
                                            className="absolute top-1 right-1 w-6 h-6 bg-[#FF375F] text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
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
                                        className="flex-1 flex flex-col items-center justify-center gap-1 p-4 border-2 border-dashed border-[var(--border-strong)] rounded-xl text-[var(--text-secondary)] hover:border-[#FF9F0A] hover:text-[#FF9F0A] hover:bg-[#FF9F0A]/5 transition-all"
                                    >
                                        <Upload className="w-5 h-5" />
                                        <span className="text-xs font-semibold">Upload</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => cameraInputRef.current?.click()}
                                        className="flex-1 flex flex-col items-center justify-center gap-1 p-4 border-2 border-dashed border-[var(--border-strong)] rounded-xl text-[var(--text-secondary)] hover:border-[#FF9F0A] hover:text-[#FF9F0A] hover:bg-[#FF9F0A]/5 transition-all"
                                    >
                                        <Camera className="w-5 h-5" />
                                        <span className="text-xs font-semibold">Camera</span>
                                    </button>
                                    <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleImageSelect} className="hidden" />
                                    <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handleImageSelect} className="hidden" />
                                </div>
                            )}

                            {isSubmitting && newImageFiles.length > 0 && uploadProgress > 0 && uploadProgress < 100 && (
                                <div className="mt-4 bg-[#FF9F0A]/10 p-3.5 rounded-xl border border-[#FF9F0A]/25">
                                    <p className="text-xs font-semibold text-[#FF9F0A] mb-2 tabular-nums">Uploading new photos... {uploadProgress}%</p>
                                    <div className="w-full bg-[var(--border-subtle)] rounded-full h-1.5">
                                        <div className="bg-gradient-to-r from-[#FF9F0A] to-[#FF375F] h-1.5 rounded-full transition-all" style={{ width: `${uploadProgress}%` }}></div>
                                    </div>
                                </div>
                            )}
                        </div>

                    </form>
                </div>

                <div className="px-6 py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] flex justify-end gap-2.5 sticky bottom-0">
                    <button 
                        type="button" 
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="h-9 px-4 text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg hover:border-[var(--border-strong)] transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="h-9 px-5 text-xs font-semibold text-white bg-[#FF9F0A] hover:bg-[#FF9F0A]/90 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                        {isSubmitting ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    )
}
