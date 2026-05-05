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
                    color: '#E83A30',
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
                className="w-full flex items-center justify-center gap-2 bg-gray-900 hover:bg-black text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-md mt-4 active:scale-[0.97]"
            >
                <Calendar className="w-5 h-5" /> Sign in to Book & Pay Deposit
            </a>
        );
    }

    // Payment success state
    if (paymentSuccess) {
        return (
            <div className="mt-4 bg-green-50 border border-green-200 rounded-2xl p-5 text-center animate-in fade-in">
                <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto mb-3" />
                <h3 className="text-lg font-black text-gray-900 mb-1">Deposit Paid Successfully!</h3>
                <p className="text-sm text-gray-600 font-medium">
                    Your booking request has been sent to the owner. They will confirm your check-in shortly.
                </p>
                <p className="text-xs text-gray-400 mt-2 font-medium">Payment ID saved to your dashboard.</p>
            </div>
        );
    }

    // Collapsed state — just the button
    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="w-full flex items-center justify-center gap-2 bg-gray-900 hover:bg-black text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-md mt-4 active:scale-[0.97]"
            >
                <Calendar className="w-5 h-5" />
                Book Now — Pay ₹{payableAmount.toLocaleString('en-IN')} Deposit
            </button>
        );
    }

    // Expanded booking form
    return (
        <div className="mt-4 bg-gray-50 border border-gray-200 rounded-2xl p-5 animate-in fade-in slide-in-from-bottom-4 space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-gray-900">Book This Room</h3>
                <button onClick={() => setIsOpen(false)} className="text-xs text-gray-400 hover:text-gray-600 font-bold">
                    Cancel
                </button>
            </div>

            {/* Deposit Amount Display */}
            <div className="bg-white border border-gray-100 rounded-xl p-4 flex items-center justify-between">
                <div>
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Security Deposit</p>
                    <p className="text-2xl font-black text-[#E83A30] flex items-center mt-1">
                        <IndianRupee className="w-5 h-5" />
                        {payableAmount.toLocaleString('en-IN')}
                    </p>
                </div>
                <div className="bg-orange-50 p-3 rounded-xl">
                    <ShieldCheck className="w-6 h-6 text-[#E83A30]" />
                </div>
            </div>

            {/* Check-in Date */}
            <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 block">Preferred Check-in Date</label>
                <input
                    type="date"
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#E83A30] focus:border-transparent"
                />
            </div>

            {/* Duration */}
            <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 block">Stay Duration</label>
                <select
                    value={durationMonths}
                    onChange={(e) => setDurationMonths(Number(e.target.value))}
                    className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#E83A30] focus:border-transparent"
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
                <label className="text-xs font-bold text-gray-700 mb-1.5 block">Message to Owner (Optional)</label>
                <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="e.g. I'm a student at LNCT, looking for a room from July..."
                    rows={2}
                    className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#E83A30] focus:border-transparent resize-none"
                />
            </div>

            {/* Info Banner */}
            <div className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-xl p-3">
                <AlertCircle className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-blue-700 font-medium leading-relaxed">
                    This deposit secures your booking. The owner will confirm your check-in date. Deposit is refundable if the owner declines.
                </p>
            </div>

            {/* Error */}
            {error && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-xl">
                    <p className="text-sm font-bold text-red-600">{error}</p>
                </div>
            )}

            {/* Pay Button */}
            <button
                onClick={handlePayment}
                disabled={isProcessing}
                className="w-full bg-[#E83A30] hover:bg-[#d03326] text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-lg shadow-red-600/20 text-base flex items-center justify-center gap-2 active:scale-[0.97] disabled:opacity-60 disabled:cursor-not-allowed"
            >
                {isProcessing ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
                ) : (
                    <><CreditCard className="w-5 h-5" /> Pay ₹{payableAmount.toLocaleString('en-IN')} via Razorpay</>
                )}
            </button>

            <div className="flex items-center justify-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                <ShieldCheck className="w-3.5 h-3.5 text-green-500" />
                UPI • Cards • Net Banking • Wallets
            </div>
        </div>
    );
}
