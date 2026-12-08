'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { 
    X, 
    Save, 
    Trash2, 
    Plus, 
    ExternalLink, 
    Upload, 
    Image as ImageIcon, 
    Sparkles,
    Check,
    AlertCircle
} from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { updateDevRoomAction } from './actions'

const COMMON_AMENITIES = [
    'WiFi',
    'Attached Washroom',
    'RO Water',
    'AC',
    'Air Cooler',
    'Geyser',
    'Power Backup',
    'Bed & Mattress',
    'Wardrobe',
    'Study Table & Chair',
    'Refrigerator',
    'Cooking Allowed',
    'CCTV Security',
    'Bike Parking',
    'Car Parking',
    'Balcony',
    'Daily Cleaning',
    'Washing Machine'
]

const ROOM_TYPES = [
    'Single Room',
    'Shared Room',
    '1 BHK',
    '2 BHK',
    '3 BHK',
    'PG Room',
    'Flat',
    'Plot',
    'Luxury Room',
    'Studio Apartment'
]

const TENANT_TYPES = [
    'Boys Only',
    'Girls Only',
    'Any',
    'Family',
    'Working Professionals'
]

const STATUS_OPTIONS = [
    'Available',
    'Occupied',
    'Pending',
    'Rejected',
    'Maintenance'
]

interface DevEditRoomModalProps {
    room: any
    onClose: () => void
    onUpdated: (updatedRoom: any) => void
}

export default function DevEditRoomModal({ room, onClose, onUpdated }: DevEditRoomModalProps) {
    const [isSaving, setIsSaving] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [successMessage, setSuccessMessage] = useState<string | null>(null)

    // Form state
    const [title, setTitle] = useState(room.title || '')
    const [rentMonthly, setRentMonthly] = useState<number | string>(room.rent_monthly ?? 0)
    const [securityDeposit, setSecurityDeposit] = useState<number | string>(room.security_deposit ?? 0)
    const [roomType, setRoomType] = useState(room.room_type || 'Single Room')
    const [tenantType, setTenantType] = useState(room.tenant_type || 'Any')
    const [status, setStatus] = useState(room.status || 'Available')
    const [isFeatured, setIsFeatured] = useState<boolean>(Boolean(room.is_featured))
    const [address, setAddress] = useState(room.address || '')
    const [landmark, setLandmark] = useState(room.landmark || '')
    const [ownerName, setOwnerName] = useState(room.owner_name || room.profiles?.full_name || '')
    const [ownerPhone, setOwnerPhone] = useState(room.owner_phone || room.profiles?.phone || '')
    const [description, setDescription] = useState(room.description || '')
    
    // Amenities state
    const [amenities, setAmenities] = useState<string[]>(Array.isArray(room.amenities) ? room.amenities : [])
    const [customAmenity, setCustomAmenity] = useState('')

    // Images state
    const [images, setImages] = useState<string[]>(Array.isArray(room.images) ? room.images : [])
    const [imageUrlInput, setImageUrlInput] = useState('')

    const fileInputRef = useRef<HTMLInputElement>(null)

    const toggleAmenity = (amenity: string) => {
        setAmenities(prev => 
            prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
        )
    }

    const handleAddCustomAmenity = () => {
        const trimmed = customAmenity.trim()
        if (trimmed && !amenities.includes(trimmed)) {
            setAmenities(prev => [...prev, trimmed])
            setCustomAmenity('')
        }
    }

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
                const fileName = `dev-uploads/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`

                const { data, error: uploadError } = await supabase.storage
                    .from('room-images')
                    .upload(fileName, file)

                if (uploadError) {
                    console.error('Upload error:', uploadError)
                    throw uploadError
                }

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
                rent_monthly: Number(rentMonthly) || 0,
                security_deposit: Number(securityDeposit) || 0,
                room_type: roomType,
                tenant_type: tenantType,
                status: status,
                is_featured: isFeatured,
                address: address.trim(),
                landmark: landmark.trim(),
                owner_name: ownerName.trim(),
                owner_phone: ownerPhone.trim(),
                description: description.trim(),
                amenities: amenities,
                images: images
            }

            const result = await updateDevRoomAction(room.id, updatePayload)

            if (result.error) {
                setError(result.error)
                setIsSaving(false)
                return
            }

            setSuccessMessage('Room updated successfully!')
            onUpdated({ ...room, ...updatePayload })

            setTimeout(() => {
                onClose()
            }, 700)
        } catch (err: any) {
            setError(err.message || 'Failed to update room.')
            setIsSaving(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
            <div className="bg-[var(--bg-surface)] rounded-2xl shadow-[var(--shadow-glass)] w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden border border-[var(--border-subtle)] animate-in fade-in zoom-in-95 duration-200">
                
                {/* Header */}
                <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-surface)] sticky top-0 z-20">
                    <div className="flex items-center gap-3 min-w-0">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FF9F0A]/12 border border-[#FF9F0A]/25 text-[#FF9F0A] text-[10px] font-semibold uppercase tracking-wider">
                            Dev Edit
                        </span>
                        <div className="truncate">
                            <h2 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] truncate">
                                {title || 'Untitled Room'}
                            </h2>
                            <p className="text-[11px] text-[var(--text-secondary)] font-mono truncate">
                                ID: {room.id}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <a 
                            href={`/rooms/${room.id}`} 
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

                    {/* Section 1: Title, Status, Featured */}
                    <div className="space-y-4">
                        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            1. Core Identifiers
                        </h3>

                        <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block">
                                Room Title <span className="text-[#FF375F]">*</span>
                            </label>
                            <input 
                                type="text"
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-semibold text-sm transition-all text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
                                placeholder="e.g. Spacious Single Room near Oxford College"
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                                        <option key={s} value={s}>{s}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5">
                                    Room Type
                                </label>
                                <select
                                    value={roomType}
                                    onChange={(e) => setRoomType(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-semibold text-xs transition-all text-[var(--text-primary)]"
                                >
                                    {ROOM_TYPES.map(t => (
                                        <option key={t} value={t}>{t}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5">
                                    Tenant Type
                                </label>
                                <select
                                    value={tenantType}
                                    onChange={(e) => setTenantType(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-semibold text-xs transition-all text-[var(--text-primary)]"
                                >
                                    {TENANT_TYPES.map(t => (
                                        <option key={t} value={t}>{t}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 pt-1">
                            <label className="flex items-center gap-2 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={isFeatured}
                                    onChange={(e) => setIsFeatured(e.target.checked)}
                                    className="w-4 h-4 rounded border-[var(--border-strong)] accent-[#FF9F0A]"
                                />
                                <span className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                                    <Sparkles className="w-3.5 h-3.5 text-[#FF9F0A]" />
                                    <span>Feature on Homepage &amp; Top of Search</span>
                                </span>
                            </label>
                        </div>
                    </div>

                    <div className="border-t border-[var(--border-subtle)]" />

                    {/* Section 2: Pricing & Location */}
                    <div className="space-y-4">
                        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            2. Pricing &amp; Location
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5">
                                    Monthly Rent (₹) <span className="text-[#FF375F]">*</span>
                                </label>
                                <input 
                                    type="number"
                                    required
                                    min={0}
                                    value={rentMonthly}
                                    onChange={(e) => setRentMonthly(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-semibold text-sm tabular-nums transition-all text-[var(--text-primary)]"
                                />
                            </div>

                            <div>
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5">
                                    Security Deposit (₹)
                                </label>
                                <input 
                                    type="number"
                                    min={0}
                                    value={securityDeposit}
                                    onChange={(e) => setSecurityDeposit(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-semibold text-sm tabular-nums transition-all text-[var(--text-primary)]"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5">
                                    Landmark / City
                                </label>
                                <input 
                                    type="text"
                                    value={landmark}
                                    onChange={(e) => setLandmark(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-medium text-xs transition-all text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
                                    placeholder="e.g. Near Bus Stand, Sehore"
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
                                    placeholder="e.g. House #14, Housing Board Colony, Sehore"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-[var(--border-subtle)]" />

                    {/* Section 3: Owner Details */}
                    <div className="space-y-4">
                        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            3. Owner &amp; Contact Info
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5">
                                    Owner Name
                                </label>
                                <input 
                                    type="text"
                                    value={ownerName}
                                    onChange={(e) => setOwnerName(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-medium text-xs transition-all text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
                                    placeholder="Landlord / Owner name"
                                />
                            </div>

                            <div>
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5">
                                    Owner Phone (WhatsApp / Calling)
                                </label>
                                <input 
                                    type="text"
                                    value={ownerPhone}
                                    onChange={(e) => setOwnerPhone(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-medium text-xs tabular-nums transition-all text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
                                    placeholder="10-digit mobile number"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-[var(--border-subtle)]" />

                    {/* Section 4: Description */}
                    <div className="space-y-2">
                        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            4. Room Description
                        </h3>
                        <textarea
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#FF9F0A] font-normal text-xs leading-relaxed transition-all text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
                            placeholder="Write comprehensive room details, rules, deposit refund conditions..."
                        />
                    </div>

                    <div className="border-t border-[var(--border-subtle)]" />

                    {/* Section 5: Amenities */}
                    <div className="space-y-3">
                        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] tabular-nums">
                            5. Amenities ({amenities.length} selected)
                        </h3>

                        <div className="flex flex-wrap gap-1.5">
                            {COMMON_AMENITIES.map(amenity => {
                                const selected = amenities.includes(amenity)
                                return (
                                    <button
                                        type="button"
                                        key={amenity}
                                        onClick={() => toggleAmenity(amenity)}
                                        className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all border ${
                                            selected 
                                                ? 'bg-[#1D1D1F] text-[#F5F5F7] border-[#1D1D1F] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] dark:border-[#F5F5F7]' 
                                                : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                                        }`}
                                    >
                                        {amenity} {selected && '✓'}
                                    </button>
                                )
                            })}
                        </div>

                        {/* Add custom amenity */}
                        <div className="flex gap-2 pt-1">
                            <input
                                type="text"
                                value={customAmenity}
                                onChange={(e) => setCustomAmenity(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault()
                                        handleAddCustomAmenity()
                                    }
                                }}
                                placeholder="Add custom amenity..."
                                className="flex-1 max-w-xs h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[#FF9F0A]"
                            />
                            <button
                                type="button"
                                onClick={handleAddCustomAmenity}
                                className="h-9 px-3.5 bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] rounded-lg text-xs font-semibold hover:opacity-90"
                            >
                                Add
                            </button>
                        </div>
                    </div>

                    <div className="border-t border-[var(--border-subtle)]" />

                    {/* Section 6: Images Management */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] tabular-nums">
                                6. Photos ({images.length})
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
                                        alt={`Room photo ${idx + 1}`}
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
                                    <div className="absolute bottom-1 left-1 bg-black/70 text-white text-[9px] px-1.5 py-0.5 rounded font-mono font-semibold tabular-nums">
                                        #{idx + 1}
                                    </div>
                                </div>
                            ))}

                            {images.length === 0 && (
                                <div className="col-span-full py-8 text-center bg-[var(--bg-canvas)] rounded-xl border border-dashed border-[var(--border-strong)] text-[var(--text-secondary)]">
                                    <ImageIcon className="w-8 h-8 mx-auto mb-1 opacity-50" />
                                    <p className="text-xs">No photos attached yet.</p>
                                </div>
                            )}
                        </div>

                        {/* Add image URL directly */}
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
                            <span>{isSaving ? 'Saving Changes...' : 'Save Room'}</span>
                        </button>
                    </div>

                </form>

            </div>
        </div>
    )
}
