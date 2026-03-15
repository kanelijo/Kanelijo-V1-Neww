'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Calendar, X, CheckCircle2, Clock } from 'lucide-react'
import { requestBooking } from './actions'

interface RequestBookButtonProps {
    roomId: string;
    ownerId: string;
    isLoggedIn: boolean;
    monthlyRent: number;
}

export default function RequestBookButton({
    roomId,
    ownerId,
    isLoggedIn,
    monthlyRent
}: RequestBookButtonProps) {
    const router = useRouter()
    const searchParams = useSearchParams()
    
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [date, setDate] = useState('')
    const [duration, setDuration] = useState('1')
    const [message, setMessage] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)
    const [errorMsg, setErrorMsg] = useState('')

    // Check if we returned from login specifically to open book modal
    useEffect(() => {
        if (isLoggedIn && searchParams.get('action') === 'book') {
            setIsModalOpen(true)
            // Optional: clean up URL after opening
            window.history.replaceState(null, '', `/rooms/${roomId}`)
        }
    }, [isLoggedIn, searchParams, roomId])

    const handleBookClick = () => {
        if (!isLoggedIn) {
            router.push(`/login?redirect=/rooms/${roomId}?action=book`)
        } else {
            setIsModalOpen(true)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!date) {
            setErrorMsg("Please select a check-in date")
            return
        }

        setIsSubmitting(true)
        setErrorMsg('')

        try {
            const result = await requestBooking({
                roomId,
                ownerId,
                checkInDate: date,
                durationMonths: parseInt(duration),
                message
            })

            if (result.error) {
                setErrorMsg(result.error)
            } else {
                setIsSuccess(true)
                // Close modal after 3 seconds
                setTimeout(() => {
                    setIsModalOpen(false)
                    setIsSuccess(false)
                }, 3000)
            }
        } catch (err) {
            setErrorMsg("Something went wrong. Please try again.")
        } finally {
            setIsSubmitting(false)
        }
    }

    // Calculate total est
    const estimatedTotal = parseInt(duration) * monthlyRent

    return (
        <>
            <button 
                onClick={handleBookClick}
                className="w-full py-4 bg-gray-900 text-white font-bold rounded-xl hover:bg-black transition-all shadow-lg flex items-center justify-center gap-2 mb-3"
            >
                <Calendar className="w-5 h-5" />
                Request to Book
            </button>

            {/* Booking Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
                    <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-md flex flex-col overflow-hidden max-h-[95dvh] sm:max-h-[90vh]">
                        {/* Header */}
                        <div className="bg-gray-900 p-4 flex items-center justify-between">
                            <h3 className="text-white font-bold text-lg flex items-center gap-2">
                                <Calendar className="w-5 h-5" />
                                Booking Request
                            </h3>
                            <button 
                                onClick={() => !isSubmitting && setIsModalOpen(false)}
                                className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
                                disabled={isSubmitting}
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        
                        {/* Body */}
                        <div className="p-6">
                            {isSuccess ? (
                                <div className="text-center py-8">
                                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle2 className="w-8 h-8" />
                                    </div>
                                    <h4 className="text-xl font-bold text-gray-900 mb-2">Request Sent!</h4>
                                    <p className="text-gray-500 mb-4">The owner has been notified. You can track this in your dashboard.</p>
                                    <p className="text-sm font-medium text-green-600 bg-green-50 px-3 py-1.5 rounded-full inline-block">
                                        Heading back to room...
                                    </p>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                                    {errorMsg && (
                                        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium border border-red-100">
                                            {errorMsg}
                                        </div>
                                    )}

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Check-in Date *</label>
                                        <input 
                                            type="date" 
                                            required
                                            min={new Date().toISOString().split('T')[0]}
                                            value={date}
                                            onChange={(e) => setDate(e.target.value)}
                                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none transition-all"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Duration *</label>
                                        <select 
                                            value={duration}
                                            onChange={(e) => setDuration(e.target.value)}
                                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none transition-all appearance-none"
                                        >
                                            <option value="1">1 Month</option>
                                            <option value="2">2 Months</option>
                                            <option value="3">3 Months</option>
                                            <option value="6">6 Months</option>
                                            <option value="12">12 Months (1 Year)</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Message to Owner (Optional)</label>
                                        <textarea 
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            placeholder="Hi! I'm a student looking to move in..."
                                            rows={3}
                                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none transition-all resize-none"
                                        ></textarea>
                                    </div>

                                    {/* Cost Summary */}
                                    <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 mt-2">
                                        <div className="flex justify-between items-center mb-1 text-sm text-gray-600">
                                            <span>₹{monthlyRent} × {duration} month{duration !== '1' ? 's' : ''}</span>
                                            <span className="font-medium">₹{estimatedTotal}</span>
                                        </div>
                                        <div className="h-px bg-orange-200 w-full my-2"></div>
                                        <div className="flex justify-between items-center font-bold text-gray-900">
                                            <span>Estimated Total</span>
                                            <span>₹{estimatedTotal}</span>
                                        </div>
                                        <p className="text-[10px] text-gray-500 mt-2 text-center flex items-center justify-center gap-1">
                                            <Clock className="w-3 h-3" /> No payment required now. You pay directly to the owner.
                                        </p>
                                    </div>

                                    <button 
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full mt-2 py-4 bg-gray-900 text-white font-bold rounded-xl hover:bg-black transition-all disabled:opacity-70 flex justify-center items-center"
                                    >
                                        {isSubmitting ? (
                                            <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin"></div>
                                        ) : (
                                            "Submit Request"
                                        )}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
