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
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-stone-200 animate-in fade-in zoom-in-95 duration-200">
                
                <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between bg-stone-50">
                    <div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-100 text-purple-800">
                            Edit {isLibrary ? 'Library' : 'Shop'}
                        </span>
                        <h3 className="font-bold text-stone-900 text-sm mt-1">{title || 'Untitled'}</h3>
                    </div>
                    <button onClick={onClose} className="p-1 rounded-full text-stone-400 hover:text-stone-700">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
                    {error && (
                        <div className="p-3 bg-red-50 text-red-700 rounded-xl flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}
                    {successMessage && (
                        <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl flex items-center gap-2">
                            <Check className="w-4 h-4 shrink-0" />
                            <span>{successMessage}</span>
                        </div>
                    )}

                    <div className="space-y-1">
                        <label className="font-bold text-stone-700 uppercase">Title</label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white text-xs font-semibold"
                        />
                    </div>

                    {isLibrary ? (
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <label className="font-bold text-stone-700 uppercase">Monthly Fee (₹)</label>
                                <input
                                    type="number"
                                    min={0}
                                    value={monthlyFee}
                                    onChange={(e) => setMonthlyFee(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white text-xs font-semibold"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="font-bold text-stone-700 uppercase">Seating Capacity</label>
                                <input
                                    type="number"
                                    min={0}
                                    value={seatingCapacity}
                                    onChange={(e) => setSeatingCapacity(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white text-xs font-semibold"
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <label className="font-bold text-stone-700 uppercase">Shop Type</label>
                                <input
                                    type="text"
                                    value={shopType}
                                    onChange={(e) => setShopType(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white text-xs font-semibold"
                                    placeholder="e.g. Stationery / Cafe / Print"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="font-bold text-stone-700 uppercase">Price Range</label>
                                <input
                                    type="text"
                                    value={priceRange}
                                    onChange={(e) => setPriceRange(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white text-xs font-semibold"
                                    placeholder="e.g. ₹50 - ₹500"
                                />
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                            <label className="font-bold text-stone-700 uppercase">Landmark</label>
                            <input
                                type="text"
                                value={landmark}
                                onChange={(e) => setLandmark(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white text-xs"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="font-bold text-stone-700 uppercase">Address</label>
                            <input
                                type="text"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white text-xs"
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="font-bold text-stone-700 uppercase">Description</label>
                        <textarea
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 focus:bg-white text-xs leading-relaxed"
                        />
                    </div>

                    <div className="pt-3 flex items-center justify-end gap-2 border-t border-stone-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-full border border-stone-200 text-stone-700 font-bold"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="px-5 py-2 rounded-full bg-[#111111] text-white font-bold hover:bg-black"
                        >
                            {isSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>

            </div>
        </div>
    )
}
