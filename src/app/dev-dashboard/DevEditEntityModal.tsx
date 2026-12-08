'use client'

import { useState } from 'react'
import { X, Save, AlertCircle, Check } from 'lucide-react'
import { updateDevLibraryAction, updateDevShopAction } from './actions'

interface DevEditEntityModalProps {
    entity: any
    category: 'library' | 'shop'
    onClose: () => void
    onUpdated: (updated: any) => void
}

export default function DevEditEntityModal({ entity, category, onClose, onUpdated }: DevEditEntityModalProps) {
    const isLibrary = category === 'library'
    const [title, setTitle] = useState(entity.title || '')
    const [description, setDescription] = useState(entity.description || '')
    const [address, setAddress] = useState(entity.address || '')
    const [landmark, setLandmark] = useState(entity.landmark || '')
    
    // Library-specific
    const [monthlyFee, setMonthlyFee] = useState<number | string>(entity.monthly_fee ?? 0)
    const [seatingCapacity, setSeatingCapacity] = useState<number | string>(entity.seating_capacity ?? 0)

    // Shop-specific
    const [shopType, setShopType] = useState(entity.shop_type || 'Stationery')
    const [priceRange, setPriceRange] = useState(entity.price_range || 'Affordable')

    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [successMessage, setSuccessMessage] = useState<string | null>(null)

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!title.trim()) {
            setError('Title cannot be empty.')
            return
        }

        setIsSaving(true)
        setError(null)

        try {
            if (isLibrary) {
                const payload = {
                    title: title.trim(),
                    description: description.trim(),
                    address: address.trim(),
                    landmark: landmark.trim(),
                    monthly_fee: Number(monthlyFee) || 0,
                    seating_capacity: Number(seatingCapacity) || 0
                }
                const res = await updateDevLibraryAction(entity.id, payload)
                if (res.error) throw new Error(res.error)
                onUpdated({ ...entity, ...payload })
            } else {
                const payload = {
                    title: title.trim(),
                    description: description.trim(),
                    address: address.trim(),
                    landmark: landmark.trim(),
                    shop_type: shopType,
                    price_range: priceRange
                }
                const res = await updateDevShopAction(entity.id, payload)
                if (res.error) throw new Error(res.error)
                onUpdated({ ...entity, ...payload })
            }

            setSuccessMessage('Updated successfully!')
            setTimeout(onClose, 600)
        } catch (err: any) {
            setError(err.message || 'Failed to save changes.')
            setIsSaving(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-[var(--bg-surface)] rounded-2xl shadow-[var(--shadow-glass)] max-w-lg w-full overflow-hidden border border-[var(--border-subtle)] animate-in fade-in zoom-in-95 duration-200">
                
                <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-surface)]">
                    <div>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#AF52DE]/12 text-[#AF52DE] border border-[#AF52DE]/25">
                            Edit {isLibrary ? 'Library' : 'Shop'}
                        </span>
                        <h3 className="font-semibold text-[var(--text-primary)] text-sm mt-1">{title || 'Untitled'}</h3>
                    </div>
                    <button onClick={onClose} className="w-8 h-8 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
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

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block">Title</label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[#FF9F0A] text-xs font-semibold"
                        />
                    </div>

                    {isLibrary ? (
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block">Monthly Fee (₹)</label>
                                <input
                                    type="number"
                                    min={0}
                                    value={monthlyFee}
                                    onChange={(e) => setMonthlyFee(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[#FF9F0A] text-xs font-semibold tabular-nums"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block">Seating Capacity</label>
                                <input
                                    type="number"
                                    min={0}
                                    value={seatingCapacity}
                                    onChange={(e) => setSeatingCapacity(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[#FF9F0A] text-xs font-semibold tabular-nums"
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block">Shop Type</label>
                                <input
                                    type="text"
                                    value={shopType}
                                    onChange={(e) => setShopType(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[#FF9F0A] text-xs font-semibold"
                                    placeholder="e.g. Stationery / Cafe / Print"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block">Price Range</label>
                                <input
                                    type="text"
                                    value={priceRange}
                                    onChange={(e) => setPriceRange(e.target.value)}
                                    className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[#FF9F0A] text-xs font-semibold"
                                    placeholder="e.g. ₹50 - ₹500"
                                />
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block">Landmark</label>
                            <input
                                type="text"
                                value={landmark}
                                onChange={(e) => setLandmark(e.target.value)}
                                className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[#FF9F0A] text-xs"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block">Address</label>
                            <input
                                type="text"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                className="w-full h-9 px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[#FF9F0A] text-xs"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block">Description</label>
                        <textarea
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[#FF9F0A] text-xs leading-relaxed"
                        />
                    </div>

                    <div className="pt-3 flex items-center justify-end gap-2 border-t border-[var(--border-subtle)]">
                        <button
                            type="button"
                            onClick={onClose}
                            className="h-9 px-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)] font-semibold text-xs"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="h-9 px-5 rounded-lg bg-[#FF9F0A] hover:bg-[#FF9F0A]/90 text-white font-semibold text-xs inline-flex items-center gap-1.5 disabled:opacity-50"
                        >
                            <Save className="w-3.5 h-3.5" />
                            <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                        </button>
                    </div>
                </form>

            </div>
        </div>
    )
}
