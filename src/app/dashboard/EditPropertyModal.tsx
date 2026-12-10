'use client'

import { useState } from 'react'
import { X, Edit3 } from 'lucide-react'
import { updatePropertyDetails } from './actions'

interface EditPropertyModalProps {
    property: any;
    onClose: () => void;
    onUpdate: (updatedProperty: any) => void;
}

export default function EditPropertyModal({ property, onClose, onUpdate }: EditPropertyModalProps) {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState('')

    // Form Data
    const [price, setPrice] = useState(property.price?.toString() || '')
    const [description, setDescription] = useState(property.description || '')
    const [status, setStatus] = useState(property.status || 'Available')
    const [title, setTitle] = useState(property.title || '')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        
        if (!price || parseInt(price) < 1000) {
            setError('Price must be at least ₹1000.')
            return
        }

        if (!description.trim() || !title.trim()) {
            setError('Title and Description are required.')
            return
        }

        setIsSubmitting(true)
        setError('')

        try {
            // Update Database
            const updatePayload = {
                title,
                price: parseInt(price),
                description,
                status,
            }

            await updatePropertyDetails(property.id, updatePayload)
            
            // Mark as success and bubble up
            onUpdate({ ...property, ...updatePayload })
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
                        <Edit3 className="w-4 h-4 text-[#B24B2B] dark:text-[#E07A5B]" /> Edit Property
                    </h2>
                    <button 
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="w-8 h-8 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto w-full">
                    {error && (
                        <div className="mb-5 p-3.5 bg-[#FDF1EF] dark:bg-[#2B1816] text-[#B93829] dark:text-[#F07A6A] border border-[#B93829]/25 rounded-xl text-xs font-semibold">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        
                        <div>
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Property Title</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#B24B2B] dark:focus:border-[#E07A5B] font-medium transition-colors"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Price (₹)</label>
                                <input
                                    type="number"
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value)}
                                    min="1000"
                                    className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#B24B2B] dark:focus:border-[#E07A5B] font-medium tabular-nums transition-colors"
                                />
                            </div>
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Availability Status</label>
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#B24B2B] dark:focus:border-[#E07A5B] font-medium transition-colors"
                                >
                                    <option value="Available">Available</option>
                                    <option value="Sold">Sold</option>
                                    <option value="Unavailable">Unavailable</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Detailed Description</label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={6}
                                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#B24B2B] dark:focus:border-[#E07A5B] font-medium resize-none transition-colors"
                            ></textarea>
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
                        className="h-9 px-5 text-xs font-semibold text-[#FAF9F6] bg-[#1A1A1A] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] rounded-full transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                        {isSubmitting ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    )
}
