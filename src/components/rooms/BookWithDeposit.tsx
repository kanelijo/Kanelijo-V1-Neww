'use client';

import { useState } from 'react';
import { IndianRupee, ShieldCheck, Loader2, CheckCircle2, CreditCard, Calendar, Clock, AlertCircle } from 'lucide-react';

declare global {
    interface Window {
        Razorpay: any;
    }
}

interface BookWithDepositProps {
    roomId: string;
    ownerId: string;
    roomTitle: string;
    depositAmount: number;
    rentAmount: number;
    isLoggedIn: boolean;
}

export default function BookWithDeposit({ roomId, ownerId, roomTitle, depositAmount, rentAmount, isLoggedIn }: BookWithDepositProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);
    const [error, setError] = useState('');
    const [checkInDate, setCheckInDate] = useState('');
    const [durationMonths, setDurationMonths] = useState(6);
    const [message, setMessage] = useState('');

    // Use deposit amount if available, otherwise default to 1 month rent
    const payableAmount = depositAmount > 0 ? depositAmount : rentAmount;

    const handlePayment = async () => {
        if (!checkInDate) {
            setError('Please select a check-in date');
            return;
        }

        setIsProcessing(true);
        setError('');

        try {
            // Step 1: Create Razorpay order
            const orderRes = await fetch('/api/razorpay/create-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount: payableAmount,
                    paymentFor: 'room_deposit',
                }),
            });

            if (!orderRes.ok) {
                const err = await orderRes.json();
                throw new Error(err.error || 'Failed to create order');
            }

            const { orderId, keyId } = await orderRes.json();

            // Step 2: Open Razorpay checkout
            const options = {
                key: keyId,
                amount: payableAmount * 100,
                currency: 'INR',
                name: 'Kanelijo',
                description: `Deposit for ${roomTitle}`,
                order_id: orderId,
                handler: async function (response: any) {
                    // Step 3: Verify payment & create booking
                    try {
                        const verifyRes = await fetch('/api/booking/pay-deposit', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                                roomId,
                                ownerId,
                                checkInDate,
                                durationMonths,
                                message,
                                depositAmount: payableAmount,
                            }),
                        });

                        const result = await verifyRes.json();
                        if (result.success) {
                            setPaymentSuccess(true);
                        } else {
                            setError(result.error || 'Payment verification failed');
                        }
                    } catch (verifyErr) {
                        setError('Payment received but booking creation failed. Contact support.');
                    }
                    setIsProcessing(false);
                },
                modal: {
                    ondismiss: function () {
                        setIsProcessing(false);
                    },
                },
                prefill: {},
                theme: {
                    color: '#B24B2B',
                },
                notes: {
                    paymentFor: 'room_deposit',
                    roomId,
                },
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response: any) {
                setError(response.error?.description || 'Payment failed. Please try again.');
                setIsProcessing(false);
            });
            rzp.open();
        } catch (err: any) {
            setError(err.message || 'Something went wrong');
            setIsProcessing(false);
        }
    };

    // Not logged in — show login prompt
    if (!isLoggedIn) {
        return (
            <a
                href={`/login?redirect=/rooms/${roomId}`}
                className="w-full flex items-center justify-center gap-2 bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-white font-medium tracking-[-0.01em] py-3 px-6 rounded-full transition-colors mt-3 text-sm"
            >
                <Calendar className="w-4 h-4" /> Sign in to book
            </a>
        );
    }

    // Payment success state
    if (paymentSuccess) {
        return (
            <div className="mt-4 bg-[#EEF3ED] dark:bg-[#192018] border border-[#B5C8B2]/60 dark:border-[#4B6B46]/40 rounded-xl p-5 text-center animate-in fade-in">
                <CheckCircle2 className="w-9 h-9 text-[#4B6B46] dark:text-[#81A97B] mx-auto mb-2.5" />
                <h3 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-1">Deposit paid</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                    Your booking request has been sent to the owner for check-in confirmation.
                </p>
                <p className="text-xs text-[var(--text-secondary)] mt-2 font-medium">Saved in your dashboard.</p>
            </div>
        );
    }

    // Collapsed state — just the button
    if (!isOpen) {
        return (
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="w-full flex items-center justify-center gap-2 bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-white font-medium tracking-[-0.01em] py-3 px-6 rounded-full transition-colors mt-3 text-sm tabular-nums"
            >
                <Calendar className="w-4 h-4" />
                Book with ₹{payableAmount.toLocaleString('en-IN')} deposit
            </button>
        );
    }

    // Expanded booking form
    return (
        <div className="mt-4 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl p-5 animate-in fade-in slide-in-from-bottom-4 space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)]">Book this room</h3>
                <button type="button" onClick={() => setIsOpen(false)} className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-semibold">
                    Cancel
                </button>
            </div>

            {/* Deposit Amount Display */}
            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-4 flex items-center justify-between">
                <div>
                    <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider">Security deposit</p>
                    <p className="text-2xl font-semibold tracking-[-0.02em] text-[#B24B2B] dark:text-[#E07A5B] flex items-center mt-1 tabular-nums">
                        <IndianRupee className="w-5 h-5" />
                        {payableAmount.toLocaleString('en-IN')}
                    </p>
                </div>
                <div className="bg-[#FAF0E9] dark:bg-[#231B16] p-2.5 rounded-xl border border-[#D99B84]/45 dark:border-[#B24B2B]/35">
                    <ShieldCheck className="w-5 h-5 text-[#B24B2B] dark:text-[#E07A5B]" />
                </div>
            </div>

            {/* Check-in Date */}
            <div>
                <label className="text-xs font-semibold text-[var(--text-primary)] mb-1.5 block">Check-in date</label>
                <input
                    type="date"
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-lg px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-[#B24B2B] transition-colors tabular-nums"
                />
            </div>

            {/* Duration */}
            <div>
                <label className="text-xs font-semibold text-[var(--text-primary)] mb-1.5 block">Stay duration</label>
                <select
                    value={durationMonths}
                    onChange={(e) => setDurationMonths(Number(e.target.value))}
                    className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-lg px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-[#B24B2B] transition-colors"
                >
                    <option value={1}>1 Month</option>
                    <option value={3}>3 Months</option>
                    <option value={6}>6 Months (Recommended)</option>
                    <option value={12}>12 Months</option>
                    <option value={24}>24 Months</option>
                </select>
            </div>

            {/* Message */}
            <div>
                <label className="text-xs font-semibold text-[var(--text-primary)] mb-1.5 block">Note to owner (optional)</label>
                <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="e.g. Moving in next week for college..."
                    rows={2}
                    className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-[#B24B2B] transition-colors resize-none"
                />
            </div>

            {/* Info Banner */}
            <div className="flex items-start gap-2.5 bg-[#FBF6EA] dark:bg-[#221F18] border border-[#DFC68E]/60 dark:border-[#9A6B16]/40 rounded-xl p-3">
                <AlertCircle className="w-4 h-4 text-[#9A6B16] dark:text-[#DEC07D] flex-shrink-0 mt-0.5" />
                <p className="text-xs text-[var(--text-secondary)] font-medium leading-relaxed">
                    Refundable if the owner declines your booking request.
                </p>
            </div>

            {/* Error */}
            {error && (
                <div className="p-3 bg-[#FDF1EF] dark:bg-[#2B1917] border border-[#E8B4AE] dark:border-[#B93829]/40 rounded-xl">
                    <p className="text-sm font-semibold text-[#B93829] dark:text-[#EA7B6E]">{error}</p>
                </div>
            )}

            {/* Pay Button */}
            <button
                type="button"
                onClick={handlePayment}
                disabled={isProcessing}
                className="w-full bg-[#B24B2B] hover:bg-[#9C3F23] text-white font-medium tracking-[-0.01em] py-3 px-6 rounded-full transition-colors text-sm flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed tabular-nums"
            >
                {isProcessing ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</>
                ) : (
                    <><CreditCard className="w-4 h-4" /> Pay ₹{payableAmount.toLocaleString('en-IN')} via Razorpay</>
                )}
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5 text-[#4B6B46] dark:text-[#81A97B]" />
                UPI · Cards · Net Banking
            </div>
        </div>
    );
}
