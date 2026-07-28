'use client'

import React, { useState } from 'react'
import { approveWithdrawalRequest, denyWithdrawalRequest } from '@/app/admin/actions'
import { CheckCircle2, XCircle, IndianRupee, User, CreditCard, Phone, Calendar } from 'lucide-react'

interface PendingWithdrawalProps {
    transaction: {
        id: string
        amount: number
        created_at: string
        user_id: string
        profiles?: {
            full_name?: string
            email?: string
            phone?: string
        }
        referrer_profiles?: {
            upi_id?: string
            phonepe_number?: string
            bank_account_name?: string
        }
    }
}

export default function AdminWithdrawalApproval({ transaction }: PendingWithdrawalProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [isApproved, setIsApproved] = useState(false)
    const [isDenied, setIsDenied] = useState(false)
    const [denialComment, setDenialComment] = useState('')
    const [showDenyModal, setShowDenyModal] = useState(false)
    const [error, setError] = useState('')

    const handleApprove = async () => {
        setIsLoading(true)
        setError('')
        try {
            const res = await approveWithdrawalRequest(transaction.id)
            if (res?.error) {
                setError(res.error)
            } else {
                setIsApproved(true)
            }
        } catch (err: any) {
            setError(err.message || 'Approval failed')
        } finally {
            setIsLoading(false)
        }
    }

    const handleDenySubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!denialComment.trim()) {
            setError('Please enter a reason for denying this withdrawal request.')
            return
        }
        setIsLoading(true)
        setError('')
        try {
            const res = await denyWithdrawalRequest(transaction.id, denialComment.trim())
            if (res?.error) {
                setError(res.error)
            } else {
                setIsDenied(true)
                setShowDenyModal(false)
            }
        } catch (err: any) {
            setError(err.message || 'Denial failed')
        } finally {
            setIsLoading(false)
        }
    }

    if (isApproved) {
        return (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                    <div>
                        <h4 className="text-green-900 font-bold text-xs">Payout Approved & Processed!</h4>
                        <p className="text-green-700 text-[11px]">₹{transaction.amount} marked as sent in user's dashboard.</p>
                    </div>
                </div>
                <span className="text-xs font-black text-green-700 font-mono">₹{transaction.amount}</span>
            </div>
        )
    }

    if (isDenied) {
        return (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <XCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                    <div>
                        <h4 className="text-red-900 font-bold text-xs">Payout Denied</h4>
                        <p className="text-red-700 text-[11px]">Reason: "{denialComment}"</p>
                    </div>
                </div>
                <span className="text-xs font-black text-red-700 font-mono">₹{transaction.amount}</span>
            </div>
        )
    }

    const referrer = transaction.referrer_profiles

    return (
        <div className="bg-white border border-green-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 bg-green-100 text-green-700 border border-green-200 rounded-full text-[10px] font-bold uppercase tracking-wider">
                            Withdrawal Request
                        </span>
                        <span className="text-xs text-gray-400 font-medium flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(transaction.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                    </div>

                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-black text-gray-900 flex items-center">
                            <IndianRupee className="w-5 h-5 text-green-600" />{transaction.amount}
                        </span>
                        <span className="text-xs font-bold text-gray-500">
                            by {transaction.profiles?.full_name || 'Referrer User'}
                        </span>
                    </div>

                    {/* Payment Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2 bg-gray-50 p-3 rounded-xl border border-gray-100 text-xs">
                        <div>
                            <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider block">UPI ID</span>
                            <span className="font-mono font-bold text-gray-800">{referrer?.upi_id || 'N/A'}</span>
                        </div>
                        <div>
                            <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider block">PhonePe Number</span>
                            <span className="font-mono font-bold text-gray-800">{referrer?.phonepe_number || 'N/A'}</span>
                        </div>
                        <div>
                            <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider block">Bank Acc Name</span>
                            <span className="font-bold text-gray-800">{referrer?.bank_account_name || 'N/A'}</span>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col md:items-end gap-2">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleApprove}
                            disabled={isLoading}
                            className="bg-green-600 hover:bg-green-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition-colors shadow-sm disabled:opacity-50 flex items-center gap-1.5"
                        >
                            <CheckCircle2 className="w-4 h-4" /> Approve Payment
                        </button>

                        <button
                            onClick={() => setShowDenyModal(!showDenyModal)}
                            disabled={isLoading}
                            className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-bold px-4 py-2 rounded-xl text-xs transition-colors disabled:opacity-50 flex items-center gap-1.5"
                        >
                            <XCircle className="w-4 h-4" /> Deny Payment
                        </button>
                    </div>
                </div>
            </div>

            {error && <p className="text-red-600 text-xs font-bold mt-2 bg-red-50 border border-red-100 rounded-lg p-2">{error}</p>}

            {/* Inline Denial Reason Comment Box */}
            {showDenyModal && (
                <form onSubmit={handleDenySubmit} className="mt-4 p-4 bg-red-50/70 border border-red-200 rounded-xl space-y-3 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                        <label className="text-xs font-black text-red-900 flex items-center gap-1.5">
                            <XCircle className="w-4 h-4 text-red-600" /> Specify Reason for Denying Payment (Visible to User)
                        </label>
                        <button 
                            type="button" 
                            onClick={() => setShowDenyModal(false)}
                            className="text-xs font-bold text-gray-400 hover:text-gray-600"
                        >
                            Cancel
                        </button>
                    </div>
                    <textarea
                        value={denialComment}
                        onChange={(e) => setDenialComment(e.target.value)}
                        placeholder="e.g. Invalid UPI ID provided, or bank transfer failed. Please update your payout details."
                        rows={2}
                        className="w-full text-xs p-3 rounded-lg border border-red-200 focus:outline-none focus:ring-2 focus:ring-red-400 text-gray-800 font-medium"
                        required
                    />
                    <div className="flex justify-end gap-2">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2 rounded-lg text-xs shadow-sm disabled:opacity-50"
                        >
                            {isLoading ? 'Submitting...' : 'Confirm Deny Payment'}
                        </button>
                    </div>
                </form>
            )}
        </div>
    )
}
