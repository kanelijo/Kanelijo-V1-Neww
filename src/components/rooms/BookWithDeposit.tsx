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
                    color: '#FF6B4A',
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
                className="w-full flex items-center justify-center gap-2 bg-[#1D1D1F] text-[#F5F5F7] hover:bg-[#2C2C30] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] dark:hover:bg-white font-medium tracking-[-0.01em] py-3.5 px-6 rounded-full transition-all shadow-sm mt-3 active:scale-[0.98]"
            >
                <Calendar className="w-4 h-4" /> Sign in to Book & Pay Deposit
            </a>
        );
    }

    // Payment success state
    if (paymentSuccess) {
        return (
            <div className="mt-4 bg-[#30D158]/10 border border-[#30D158]/30 rounded-xl p-5 text-center animate-in fade-in">
                <CheckCircle2 className="w-10 h-10 text-[#30D158] mx-auto mb-3" />
                <h3 className="text-lg font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-1">Deposit Paid Successfully!</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                    Your booking request has been sent to the owner. They will confirm your check-in shortly.
                </p>
                <p className="text-xs text-[var(--text-secondary)] mt-2 font-medium">Payment ID saved to your dashboard.</p>
            </div>
        );
    }

    // Collapsed state — just the button
    if (!isOpen) {
        return (
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="w-full flex items-center justify-center gap-2 bg-[#1D1D1F] text-[#F5F5F7] hover:bg-[#2C2C30] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] dark:hover:bg-white font-medium tracking-[-0.01em] py-3.5 px-6 rounded-full transition-all shadow-sm mt-3 active:scale-[0.98] tabular-nums"
            >
                <Calendar className="w-4 h-4" />
                Book Now — Pay ₹{payableAmount.toLocaleString('en-IN')} Deposit
            </button>
        );
    }

    // Expanded booking form
    return (
        <div className="mt-4 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl p-5 animate-in fade-in slide-in-from-bottom-4 space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)]">Book This Room</h3>
                <button type="button" onClick={() => setIsOpen(false)} className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-semibold">
                    Cancel
                </button>
            </div>

            {/* Deposit Amount Display */}
            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-4 flex items-center justify-between">
                <div>
                    <p className="text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider">Security Deposit</p>
                    <p className="text-2xl font-semibold tracking-[-0.02em] text-[#FF6B4A] flex items-center mt-1 tabular-nums">
                        <IndianRupee className="w-5 h-5" />
                        {payableAmount.toLocaleString('en-IN')}
                    </p>
                </div>
                <div className="bg-[#FF9F0A]/15 p-3 rounded-xl border border-[#FF9F0A]/25">
                    <ShieldCheck className="w-5 h-5 text-[#FF9F0A]" />
                </div>
            </div>

            {/* Check-in Date */}
            <div>
                <label className="text-xs font-semibold text-[var(--text-primary)] mb-1.5 block">Preferred Check-in Date</label>
                <input
                    type="date"
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-lg px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-[#FF9F0A] transition-colors tabular-nums"
                />
            </div>

            {/* Duration */}
            <div>
                <label className="text-xs font-semibold text-[var(--text-primary)] mb-1.5 block">Stay Duration</label>
                <select
                    value={durationMonths}
                    onChange={(e) => setDurationMonths(Number(e.target.value))}
                    className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-lg px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-[#FF9F0A] transition-colors"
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
                <label className="text-xs font-semibold text-[var(--text-primary)] mb-1.5 block">Message to Owner (Optional)</label>
                <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="e.g. I'm a student at LNCT, looking for a room from July..."
                    rows={2}
                    className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-[#FF9F0A] transition-colors resize-none"
                />
            </div>

            {/* Info Banner */}
            <div className="flex items-start gap-2.5 bg-[#FF9F0A]/10 border border-[#FF9F0A]/25 rounded-xl p-3">
                <AlertCircle className="w-4 h-4 text-[#FF9F0A] flex-shrink-0 mt-0.5" />
                <p className="text-xs text-[var(--text-secondary)] font-medium leading-relaxed">
                    This deposit secures your booking. The owner will confirm your check-in date. Deposit is refundable if the owner declines.
                </p>
            </div>

            {/* Error */}
            {error && (
                <div className="p-3 bg-[#FF375F]/10 border border-[#FF375F]/25 rounded-xl">
                    <p className="text-sm font-semibold text-[#FF375F]">{error}</p>
                </div>
            )}

            {/* Pay Button */}
            <button
                type="button"
                onClick={handlePayment}
                disabled={isProcessing}
                className="w-full bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-medium tracking-[-0.01em] py-3.5 px-6 rounded-full transition-all shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] text-sm flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed tabular-nums"
            >
                {isProcessing ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</>
                ) : (
                    <><CreditCard className="w-4 h-4" /> Pay ₹{payableAmount.toLocaleString('en-IN')} via Razorpay</>
                )}
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-[var(--text-secondary)] font-semibold uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5 text-[#30D158]" />
                UPI · Cards · Net Banking · Wallets
            </div>
        </div>
    );
}
