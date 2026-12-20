'use client'

import { useState, useEffect } from 'react'
import { Edit3, CheckCircle2, AlertTriangle, Loader2, X } from 'lucide-react'
import { updateReferrerPaymentDetails } from '@/app/referral/actions'
import { normalizePhone10, validateUpiId } from '@/lib/referral-constants'

export interface ReferrerPayoutData {
    upi_id?: string | null
    phonepe_number?: string | null
    bank_account_name?: string | null
    whatsapp_number?: string | null
}

interface PayoutDetailsCardProps {
    profile: ReferrerPayoutData
    onUpdated: (updated: ReferrerPayoutData) => void
    defaultEditing?: boolean
    title?: string
    compact?: boolean
}

export default function PayoutDetailsCard({
    profile,
    onUpdated,
    defaultEditing = false,
    title = 'Payout Account',
    compact = false,
}: PayoutDetailsCardProps) {
    const [isEditing, setIsEditing] = useState(defaultEditing)
    const [upiId, setUpiId] = useState(profile?.upi_id || '')
    const [phonepeNumber, setPhonepeNumber] = useState(profile?.phonepe_number || '')
    const [bankAccountName, setBankAccountName] = useState(profile?.bank_account_name || '')
    const [whatsappNumber, setWhatsappNumber] = useState(profile?.whatsapp_number || '')
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        if (!isEditing) {
            setUpiId(profile?.upi_id || '')
            setPhonepeNumber(profile?.phonepe_number || '')
            setBankAccountName(profile?.bank_account_name || '')
            setWhatsappNumber(profile?.whatsapp_number || '')
        }
    }, [profile, isEditing])

    useEffect(() => {
        if (defaultEditing) {
            setIsEditing(true)
        }
    }, [defaultEditing])

    const handleCancel = () => {
        setUpiId(profile?.upi_id || '')
        setPhonepeNumber(profile?.phonepe_number || '')
        setBankAccountName(profile?.bank_account_name || '')
        setWhatsappNumber(profile?.whatsapp_number || '')
        setError('')
        setIsEditing(false)
    }

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        const trimmedUpi = upiId.trim()
        const cleanPhonepe = normalizePhone10(phonepeNumber)
        const cleanWhatsapp = normalizePhone10(whatsappNumber)
        const trimmedName = bankAccountName.trim()

        if (!validateUpiId(trimmedUpi)) {
            setError('Please enter a valid UPI ID (for example: name@okhdfcbank).')
            return
        }
        if (phonepeNumber.trim() && cleanPhonepe.length !== 10) {
            setError('PhonePe number must be a valid 10-digit mobile number.')
            return
        }
        if (whatsappNumber.trim() && cleanWhatsapp.length !== 10) {
            setError('WhatsApp number must be a valid 10-digit mobile number.')
            return
        }

        setIsSaving(true)
        try {
            const res = await updateReferrerPaymentDetails({
                upiId: trimmedUpi,
                phonepeNumber: cleanPhonepe,
                bankAccountName: trimmedName,
                whatsappNumber: cleanWhatsapp || undefined,
            })

            if (res.error) {
                setError(res.error)
            } else {
                const updated: ReferrerPayoutData = {
                    upi_id: trimmedUpi,
                    phonepe_number: cleanPhonepe,
                    bank_account_name: trimmedName,
                    whatsapp_number: cleanWhatsapp || profile?.whatsapp_number || '',
                }
                onUpdated(updated)
                setSuccess('Payment details updated.')
                setIsEditing(false)
                setTimeout(() => setSuccess(''), 4000)
            }
        } catch (err: any) {
            setError(err?.message || 'Failed to update payment details.')
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <div className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="font-semibold text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                    {title}
                </h3>
                {!isEditing ? (
                    <button
                        type="button"
                        onClick={() => {
                            setError('')
                            setSuccess('')
                            setIsEditing(true)
                        }}
                        className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] font-semibold text-[var(--text-primary)] hover:border-[#FF9F0A] hover:text-[#FF9F0A] transition-colors"
                    >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={handleCancel}
                        disabled={isSaving}
                        className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors disabled:opacity-50"
                    >
                        <X className="w-3 h-3" />
                        <span>Cancel</span>
                    </button>
                )}
            </div>

            {success && !isEditing && (
                <div className="mb-3 p-2.5 bg-[#30D158]/12 border border-[#30D158]/25 rounded-lg text-xs text-[#30D158] font-medium flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{success}</span>
                </div>
            )}

            {isEditing ? (
                <form onSubmit={handleSave} className="space-y-3">
                    {error && (
                        <div className="p-2.5 bg-[#FF375F]/12 border border-[#FF375F]/25 rounded-lg text-xs text-[#FF375F] font-medium flex items-center gap-2">
                            <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <div className={`grid grid-cols-1 ${compact ? '' : 'sm:grid-cols-2'} gap-3`}>
                        <div>
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block mb-1">
                                UPI ID <span className="text-[#FF375F]">*</span>
                            </label>
                            <input
                                type="text"
                                value={upiId}
                                onChange={(e) => setUpiId(e.target.value)}
                                placeholder="yourname@okhdfcbank"
                                required
                                className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-3 text-xs sm:text-sm font-mono focus:border-[#FF9F0A] focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block mb-1">
                                Account Holder Name
                            </label>
                            <input
                                type="text"
                                value={bankAccountName}
                                onChange={(e) => setBankAccountName(e.target.value)}
                                placeholder="Name registered with bank"
                                className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-3 text-xs sm:text-sm focus:border-[#FF9F0A] focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block mb-1">
                                PhonePe Number (Optional)
                            </label>
                            <input
                                type="tel"
                                inputMode="numeric"
                                maxLength={10}
                                value={phonepeNumber}
                                onChange={(e) => setPhonepeNumber(normalizePhone10(e.target.value))}
                                placeholder="10-digit mobile number"
                                className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-3 text-xs sm:text-sm tabular-nums focus:border-[#FF9F0A] focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block mb-1">
                                WhatsApp Number (Optional)
                            </label>
                            <input
                                type="tel"
                                inputMode="numeric"
                                maxLength={10}
                                value={whatsappNumber}
                                onChange={(e) => setWhatsappNumber(normalizePhone10(e.target.value))}
                                placeholder="10-digit WhatsApp number"
                                className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-3 text-xs sm:text-sm tabular-nums focus:border-[#FF9F0A] focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                            type="button"
                            onClick={handleCancel}
                            disabled={isSaving}
                            className="h-9 px-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="h-9 px-4 rounded-lg bg-[#FF9F0A] hover:brightness-105 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-all disabled:opacity-50"
                        >
                            {isSaving ? (
                                <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    <span>Saving...</span>
                                </>
                            ) : (
                                <span>Save Payment Details</span>
                            )}
                        </button>
                    </div>
                </form>
            ) : (
                <div className={`grid grid-cols-1 ${compact ? '' : 'sm:grid-cols-3'} gap-2.5 text-xs`}>
                    <div className="bg-[var(--bg-canvas)] p-3 rounded-lg border border-[var(--border-subtle)]">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block">UPI ID</span>
                        <span className="font-mono font-semibold text-[var(--text-primary)] truncate block mt-0.5">
                            {profile?.upi_id || 'Not set'}
                        </span>
                    </div>
                    <div className="bg-[var(--bg-canvas)] p-3 rounded-lg border border-[var(--border-subtle)]">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block">PhonePe Number</span>
                        <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums truncate block mt-0.5">
                            {profile?.phonepe_number || 'Not set'}
                        </span>
                    </div>
                    <div className="bg-[var(--bg-canvas)] p-3 rounded-lg border border-[var(--border-subtle)]">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block">Account Holder</span>
                        <span className="font-semibold text-[var(--text-primary)] truncate block mt-0.5">
                            {profile?.bank_account_name || 'Not set'}
                        </span>
                    </div>
                </div>
            )}
        </div>
    )
}
