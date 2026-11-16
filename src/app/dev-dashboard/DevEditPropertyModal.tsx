'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { 
    X, 
    Save, 
    Trash2, 
    ExternalLink, 
    Upload, 
    Image as ImageIcon, 
    Check, 
    AlertCircle 
} from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { updateDevPropertyAction } from './actions'

const PROPERTY_TYPES = [
    { value: 'plot', label: 'Plot / Land' },
    { value: 'home', label: 'Home / Flat' },
    { value: 'hall', label: 'Commercial Hall / Space' },
]

const LISTING_TYPES = [
    { value: 'sell', label: 'For Sale' },
    { value: 'rent', label: 'For Rent' },
]

const STATUS_OPTIONS = [
    { value: 'active', label: 'Active (Public)' },
    { value: 'inactive', label: 'Inactive / Hidden' },
    { value: 'sold', label: 'Sold / Rented Out' },
]

interface DevEditPropertyModalProps {
    property: any
    onClose: () => void
    onUpdated: (updated: any) => void
}

export default function DevEditPropertyModal({ property, onClose, onUpdated }: DevEditPropertyModalProps) {
    const [isSaving, setIsSaving] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [successMessage, setSuccessMessage] = useState<string | null>(null)

    // Form state
    const [title, setTitle] = useState(property.title || '')
    const [price, setPrice] = useState<number | string>(property.price ?? 0)
    const [propertyType, setPropertyType] = useState(property.property_type || 'home')
    const [listingType, setListingType] = useState(property.listing_type || 'rent')
    const [status, setStatus] = useState(property.status || 'active')
    const [city, setCity] = useState(property.city || '')
    const [address, setAddress] = useState(property.address || '')
    const [contactName, setContactName] = useState(property.contact_name || '')
    const [contactPhone, setContactPhone] = useState(property.contact_phone || '')
    const [contactWhatsapp, setContactWhatsapp] = useState(property.contact_whatsapp || '')
    const [description, setDescription] = useState(property.description || '')

    // Images
    const [images, setImages] = useState<string[]>(Array.isArray(property.images) ? property.images : [])
    const [imageUrlInput, setImageUrlInput] = useState('')
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleAddImageUrl = () => {
        const trimmed = imageUrlInput.trim()
        if (trimmed && !images.includes(trimmed)) {
            setImages(prev => [...prev, trimmed])
            setImageUrlInput('')
        }
    }

    const handleRemoveImage = (index: number) => {
        setImages(prev => prev.filter((_, i) => i !== index))
    }

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || [])
        if (files.length === 0) return

        setIsUploading(true)
        setError(null)

        try {
            const supabase = createClient()
            const uploadedUrls: string[] = []

            for (let i = 0; i < files.length; i++) {
                const file = files[i]
                const fileExt = file.name.split('.').pop() || 'jpg'
                const fileName = `properties/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`

                const { data, error: uploadError } = await supabase.storage
                    .from('room-images')
                    .upload(fileName, file)

                if (uploadError) throw uploadError

                const { data: urlData } = supabase.storage
                    .from('room-images')
                    .getPublicUrl(data.path)

                if (urlData?.publicUrl) {
                    uploadedUrls.push(urlData.publicUrl)
                }
            }

            setImages(prev => [...prev, ...uploadedUrls])
        } catch (err: any) {
            setError(err.message || 'Image upload failed.')
        } finally {
            setIsUploading(false)
            if (fileInputRef.current) fileInputRef.current.value = ''
        }
    }

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)
        setSuccessMessage(null)

        if (!title.trim()) {
            setError('Title cannot be empty.')
            return
        }

        setIsSaving(true)

        try {
            const updatePayload = {
                title: title.trim(),
                price: Number(price) || 0,
                property_type: propertyType,
                listing_type: listingType,
                status: status,
                city: city.trim(),
                address: address.trim(),
                contact_name: contactName.trim(),
                contact_phone: contactPhone.trim(),
                contact_whatsapp: contactWhatsapp.trim(),
                description: description.trim(),
                images: images
            }

            const result = await updateDevPropertyAction(property.id, updatePayload)

            if (result.error) {
                setError(result.error)
                setIsSaving(false)
                return
            }

            setSuccessMessage('Property updated successfully!')
            onUpdated({ ...property, ...updatePayload })

            setTimeout(() => {
                onClose()
            }, 700)
        } catch (err: any) {
            setError(err.message || 'Failed to update property.')
            setIsSaving(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden border border-stone-200 animate-in fade-in zoom-in-95 duration-200">
                
                {/* Header */}
                <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/80 sticky top-0 z-20">
                    <div className="flex items-center gap-3 min-w-0">
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-black uppercase tracking-wider">
                            Dev Property Edit
                        </span>
                        <div className="truncate">
                            <h2 className="text-base sm:text-lg font-bold text-stone-900 truncate">
                                {title || 'Untitled Property'}
                            </h2>
                            <p className="text-[11px] text-stone-500 font-mono truncate">
                                ID: {property.id}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <a 
                            href={`/properties/${property.id}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-stone-200 text-stone-700 hover:text-black hover:border-stone-400 text-xs font-bold transition-all shadow-2xs"
                        >
                            <span>Live Page</span>
                            <ExternalLink className="w-3.5 h-3.5 text-stone-400" />
                        </a>
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-8 h-8 rounded-full bg-stone-200/60 hover:bg-stone-300 flex items-center justify-center text-stone-600 transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSave} className="overflow-y-auto p-6 space-y-6 flex-1 text-stone-800 text-xs">
                    
                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center gap-2 font-medium">
                            <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                            <span>{error}</span>
                        </div>
                    )}

                    {successMessage && (
                        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl flex items-center gap-2 font-medium">
                            <Check className="w-4 h-4 shrink-0 text-emerald-600" />
                            <span>{successMessage}</span>
                        </div>
                    )}

                    {/* Section 1: Title & Classification */}
                    <div className="space-y-4">
                        <h3 className="text-xs font-black uppercase tracking-widest text-stone-400">
                            1. Property Classification
                        </h3>

                        <div className="space-y-1.5">
                            <label className="font-bold text-stone-700 uppercase tracking-wide block">
                                Property Title <span className="text-red-500">*</span>
                            </label>
                            <input 
                                type="text"
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white font-semibold text-sm transition-all text-stone-900"
                                placeholder="e.g. 1000 Sq Ft Commercial Plot on Main Road"
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                                <label className="font-bold text-stone-700 uppercase tracking-wide block mb-1">
                                    Property Type
                                </label>
                                <select
                                    value={propertyType}
                                    onChange={(e) => setPropertyType(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white font-semibold text-xs transition-all text-stone-900"
                                >
                                    {PROPERTY_TYPES.map(t => (
                                        <option key={t.value} value={t.value}>{t.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="font-bold text-stone-700 uppercase tracking-wide block mb-1">
                                    Listing Type
                                </label>
                                <select
                                    value={listingType}
                                    onChange={(e) => setListingType(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white font-semibold text-xs transition-all text-stone-900"
                                >
                                    {LISTING_TYPES.map(t => (
                                        <option key={t.value} value={t.value}>{t.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="font-bold text-stone-700 uppercase tracking-wide block mb-1">
                                    Status
                                </label>
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white font-semibold text-xs transition-all text-stone-900"
                                >
                                    {STATUS_OPTIONS.map(s => (
                                        <option key={s.value} value={s.value}>{s.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-stone-100" />

                    {/* Section 2: Pricing & Location */}
                    <div className="space-y-4">
                        <h3 className="text-xs font-black uppercase tracking-widest text-stone-400">
                            2. Pricing &amp; Location
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                            <div>
                                <label className="font-bold text-stone-700 uppercase tracking-wide block mb-1">
                                    Price / Rent (₹) <span className="text-red-500">*</span>
                                </label>
                                <input 
                                    type="number"
                                    required
                                    min={0}
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white font-semibold text-sm transition-all text-stone-900"
                                />
                            </div>

                            <div>
                                <label className="font-bold text-stone-700 uppercase tracking-wide block mb-1">
                                    City / Area
                                </label>
                                <input 
                                    type="text"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white font-medium text-xs transition-all text-stone-900"
                                    placeholder="e.g. Sehore / Bhopal"
                                />
                            </div>

                            <div>
                                <label className="font-bold text-stone-700 uppercase tracking-wide block mb-1">
                                    Full Address
                                </label>
                                <input 
                                    type="text"
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white font-medium text-xs transition-all text-stone-900"
                                    placeholder="Complete property address"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-stone-100" />

                    {/* Section 3: Contact Details */}
                    <div className="space-y-4">
                        <h3 className="text-xs font-black uppercase tracking-widest text-stone-400">
                            3. Contact &amp; Ownership
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                            <div>
                                <label className="font-bold text-stone-700 uppercase tracking-wide block mb-1">
                                    Contact Name
                                </label>
                                <input 
                                    type="text"
                                    value={contactName}
                                    onChange={(e) => setContactName(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white font-medium text-xs transition-all text-stone-900"
                                />
                            </div>

                            <div>
                                <label className="font-bold text-stone-700 uppercase tracking-wide block mb-1">
                                    Contact Phone
                                </label>
                                <input 
                                    type="text"
                                    value={contactPhone}
                                    onChange={(e) => setContactPhone(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white font-medium text-xs transition-all text-stone-900"
                                />
                            </div>

                            <div>
                                <label className="font-bold text-stone-700 uppercase tracking-wide block mb-1">
                                    WhatsApp Number
                                </label>
                                <input 
                                    type="text"
                                    value={contactWhatsapp}
                                    onChange={(e) => setContactWhatsapp(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white font-medium text-xs transition-all text-stone-900"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-stone-100" />

                    {/* Section 4: Description */}
                    <div className="space-y-2">
                        <h3 className="text-xs font-black uppercase tracking-widest text-stone-400">
                            4. Description
                        </h3>
                        <textarea
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white font-normal text-xs leading-relaxed transition-all text-stone-900"
                            placeholder="Property features, boundaries, documents, pricing flexibility..."
                        />
                    </div>

                    <div className="border-t border-stone-100" />

                    {/* Section 5: Photos */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xs font-black uppercase tracking-widest text-stone-400">
                                5. Photos ({images.length})
                            </h3>
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isUploading}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs transition-colors"
                            >
                                <Upload className="w-3.5 h-3.5" />
                                <span>{isUploading ? 'Uploading...' : 'Upload Photos'}</span>
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handleFileUpload}
                                className="hidden"
                            />
                        </div>

                        {/* Images Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                            {images.map((imgUrl, idx) => (
                                <div key={idx} className="relative aspect-video rounded-xl overflow-hidden border border-stone-200 bg-stone-100 group">
                                    <Image
                                        src={imgUrl}
                                        alt={`Property photo ${idx + 1}`}
                                        fill
                                        className="object-cover"
                                        sizes="160px"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveImage(idx)}
                                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity shadow-xs"
                                        title="Delete photo"
                                    >
                                        <Trash2 className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}

                            {images.length === 0 && (
                                <div className="col-span-full py-8 text-center bg-stone-50 rounded-2xl border border-dashed border-stone-300 text-stone-400">
                                    <ImageIcon className="w-8 h-8 mx-auto mb-1 text-stone-300" />
                                    <p className="text-xs">No photos attached yet.</p>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-2 pt-2">
                            <input
                                type="url"
                                value={imageUrlInput}
                                onChange={(e) => setImageUrlInput(e.target.value)}
                                placeholder="Or paste direct image URL (https://...)"
                                className="flex-1 px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs focus:bg-white"
                            />
                            <button
                                type="button"
                                onClick={handleAddImageUrl}
                                className="px-4 py-2 bg-stone-800 text-white rounded-xl text-xs font-bold hover:bg-black shrink-0"
                            >
                                Add URL
                            </button>
                        </div>
                    </div>

                    {/* Bottom Save Action */}
                    <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-3 sticky bottom-0 bg-white py-3 z-10">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSaving}
                            className="px-5 py-2.5 rounded-full border border-stone-200 text-stone-700 hover:bg-stone-50 font-bold text-xs uppercase tracking-wider transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#111111] hover:bg-black text-white font-bold text-xs uppercase tracking-wider transition-transform active:scale-95 shadow-sm disabled:bg-stone-400"
                        >
                            <Save className="w-4 h-4" />
                            <span>{isSaving ? 'Saving Changes...' : 'Save Property'}</span>
                        </button>
                    </div>

                </form>

            </div>
        </div>
    )
}
