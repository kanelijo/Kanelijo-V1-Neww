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
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
            <div className="bg-[var(--bg-surface)] rounded-2xl shadow-[var(--shadow-glass)] w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden border border-[var(--border-subtle)] animate-in fade-in zoom-in-95 duration-200">
                
                {/* Header */}
                <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-surface)] sticky top-0 z-20">
                    <div className="flex items-center gap-3 min-w-0">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#30D158]/12 border border-[#30D158]/25 text-[#30D158] text-[10px] font-semibold uppercase tracking-wider">
                            Dev Property Edit
                        </span>
                        <div className="truncate">
                            <h2 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] truncate">
                                {title || 'Untitled Property'}
                            </h2>
                            <p className="text-[11px] text-[var(--text-secondary)] font-mono truncate">
                                ID: {property.id}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <a 
                            href={`/properties/${property.id}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] text-xs font-semibold transition-all"
                        >
                            <span>Live Page</span>
                            <ExternalLink className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                        </a>
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-8 h-8 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSave} className="overflow-y-auto p-6 space-y-6 flex-1 text-[var(--text-primary)] text-xs">
                    
                    {error && (
                        <div className="p-3 bg-[#FF375F]/12 border border-[#FF375F]/25 text-[#FF375F] rounded-xl flex items-center gap-2 font-medium">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    {successMessage && (
                        <div className="p-3 bg-[#30D158]/12 border border-[#30D158]/25 text-[#30D158] rounded-xl flex items-center gap-2 font-medium">
                            <Check className="w-4 h-4 shrink-0" />
                            <span>{successMessage}</span>
                        </div>
                    )}

                    {/* Section 1: Title & Classification */}
                    <div className="space-y-4">
                        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            1. Property Classification
                        </h3>

                        <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block">
                                Property Title <span className="text-[#FF375F]">*</span>
                            </label>
                            <input 
                                type="text"
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-semibold text-sm transition-all text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
                                placeholder="e.g. 1000 Sq Ft Commercial Plot on Main Road"
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5">
                                    Property Type
                                </label>
                                <select
                                    value={propertyType}
                                    onChange={(e) => setPropertyType(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-semibold text-xs transition-all text-[var(--text-primary)]"
                                >
                                    {PROPERTY_TYPES.map(t => (
                                        <option key={t.value} value={t.value}>{t.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5">
                                    Listing Type
                                </label>
                                <select
                                    value={listingType}
                                    onChange={(e) => setListingType(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-semibold text-xs transition-all text-[var(--text-primary)]"
                                >
                                    {LISTING_TYPES.map(t => (
                                        <option key={t.value} value={t.value}>{t.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5">
                                    Status
                                </label>
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-semibold text-xs transition-all text-[var(--text-primary)]"
                                >
                                    {STATUS_OPTIONS.map(s => (
                                        <option key={s.value} value={s.value}>{s.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-[var(--border-subtle)]" />

                    {/* Section 2: Pricing & Location */}
                    <div className="space-y-4">
                        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            2. Pricing &amp; Location
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                            <div>
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5">
                                    Price / Rent (₹) <span className="text-[#FF375F]">*</span>
                                </label>
                                <input 
                                    type="number"
                                    required
                                    min={0}
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-semibold text-sm tabular-nums transition-all text-[var(--text-primary)]"
                                />
                            </div>

                            <div>
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5">
                                    City / Area
                                </label>
                                <input 
                                    type="text"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-medium text-xs transition-all text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
                                    placeholder="e.g. Sehore / Bhopal"
                                />
                            </div>

                            <div>
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5">
                                    Full Address
                                </label>
                                <input 
                                    type="text"
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-medium text-xs transition-all text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
                                    placeholder="Complete property address"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-[var(--border-subtle)]" />

                    {/* Section 3: Contact Details */}
                    <div className="space-y-4">
                        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            3. Contact &amp; Ownership
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                            <div>
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5">
                                    Contact Name
                                </label>
                                <input 
                                    type="text"
                                    value={contactName}
                                    onChange={(e) => setContactName(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-medium text-xs transition-all text-[var(--text-primary)]"
                                />
                            </div>

                            <div>
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5">
                                    Contact Phone
                                </label>
                                <input 
                                    type="text"
                                    value={contactPhone}
                                    onChange={(e) => setContactPhone(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-medium text-xs tabular-nums transition-all text-[var(--text-primary)]"
                                />
                            </div>

                            <div>
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5">
                                    WhatsApp Number
                                </label>
                                <input 
                                    type="text"
                                    value={contactWhatsapp}
                                    onChange={(e) => setContactWhatsapp(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-medium text-xs tabular-nums transition-all text-[var(--text-primary)]"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-[var(--border-subtle)]" />

                    {/* Section 4: Description */}
                    <div className="space-y-2">
                        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            4. Description
                        </h3>
                        <textarea
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-normal text-xs leading-relaxed transition-all text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
                            placeholder="Property features, boundaries, documents, pricing flexibility..."
                        />
                    </div>

                    <div className="border-t border-[var(--border-subtle)]" />

                    {/* Section 5: Photos */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] tabular-nums">
                                5. Photos ({images.length})
                            </h3>
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isUploading}
                                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)] font-semibold text-xs transition-colors"
                            >
                                <Upload className="w-3.5 h-3.5 text-[#FF9F0A]" />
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
                                <div key={idx} className="relative aspect-video rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-canvas)] group">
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
                                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-[#FF375F] text-white flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity"
                                        title="Delete photo"
                                    >
                                        <Trash2 className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}

                            {images.length === 0 && (
                                <div className="col-span-full py-8 text-center bg-[var(--bg-canvas)] rounded-xl border border-dashed border-[var(--border-strong)] text-[var(--text-secondary)]">
                                    <ImageIcon className="w-8 h-8 mx-auto mb-1 opacity-50" />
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
                                className="flex-1 h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[#FF9F0A]"
                            />
                            <button
                                type="button"
                                onClick={handleAddImageUrl}
                                className="h-9 px-4 bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] rounded-lg text-xs font-semibold hover:opacity-90 shrink-0"
                            >
                                Add URL
                            </button>
                        </div>
                    </div>

                    {/* Bottom Save Action */}
                    <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-end gap-2.5 sticky bottom-0 bg-[var(--bg-surface)] py-3 z-10">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSaving}
                            className="h-9 px-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)] font-semibold text-xs transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="inline-flex items-center gap-1.5 h-9 px-5 rounded-lg bg-[#FF9F0A] hover:bg-[#FF9F0A]/90 text-white font-semibold text-xs transition-all active:scale-[0.98] disabled:opacity-50"
                        >
                            <Save className="w-3.5 h-3.5" />
                            <span>{isSaving ? 'Saving Changes...' : 'Save Property'}</span>
                        </button>
                    </div>

                </form>

            </div>
        </div>
    )
}
