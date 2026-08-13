'use client'

import React, { useEffect, useState } from 'react'
import { Landmark, ArrowRight, ShieldCheck, CheckCircle2, ChevronDown, ChevronUp, Award, DollarSign, List, Activity, User } from 'lucide-react'
import { requestWithdrawal } from './actions'
import { createClient } from '@/utils/supabase/client'
import Link from 'next/link'

export default function ReferralDashboard({ user, profile, setProfile }: { user: any; profile: any; setProfile: any }) {
    const supabase = createClient()
    const [stats, setStats] = useState({
        totalListed: 0,
        pendingVerification: 0,
        verifiedCount: 0,
        totalEarned: 0,
        totalWithdrawn: 0,
        pendingPayouts: 0,
        withdrawable: 0,
        pendingWallet: 0
    })
    
    const [minWithdraw, setMinWithdraw] = useState(5)
    const [rooms, setRooms] = useState<any[]>([])
    const [payouts, setPayouts] = useState<any[]>([])
    const [leaderboard, setLeaderboard] = useState<any[]>([])
    
    const [expandedRoomId, setExpandedRoomId] = useState<string | null>(null)
    const [isWithdrawing, setIsWithdrawing] = useState(false)
    const [withdrawMessage, setWithdrawMessage] = useState('')
    const [withdrawError, setWithdrawError] = useState('')
    const [loading, setLoading] = useState(true)

    const fetchDashboardData = async () => {
        try {
            // 1. Fetch user's listings
            const { data: userRooms } = await supabase
                .from('rooms')
                .select('*')
                .eq('owner_id', user.id)
                .order('created_at', { ascending: false })
            
            const roomsList = userRooms || []
            setRooms(roomsList)

            // 2. Fetch user's wallet transactions
            const { data: txs } = await supabase
                .from('wallet_transactions')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })

            const txList = txs || []
            setPayouts(txList)

            // Calculate wallet metrics
            const totalEarned = txList
                .filter(t => t.type === 'listing_credit' && t.status === 'completed')
                .reduce((sum, t) => sum + Number(t.amount), 0)

            const totalWithdrawn = txList
                .filter(t => t.type === 'withdrawal' && t.status === 'completed')
                .reduce((sum, t) => sum + Number(t.amount), 0)

            const pendingPayouts = txList
                .filter(t => t.type === 'withdrawal' && t.status === 'pending')
                .reduce((sum, t) => sum + Number(t.amount), 0)

            const pendingWallet = txList
                .filter(t => t.type === 'listing_credit' && t.status === 'pending')
                .reduce((sum, t) => sum + Number(t.amount), 0)

            // Total credits minus completed withdrawals and pending withdrawals
            const withdrawable = Math.max(0, totalEarned - totalWithdrawn - pendingPayouts)

            // 3. Count historical withdrawals to calculate minimum withdrawal threshold dynamically
            const completedOrPendingWithdrawalsCount = txList.filter(t => t.type === 'withdrawal').length
            let calculatedMin = 5
            if (completedOrPendingWithdrawalsCount === 1) {
                calculatedMin = 50
            } else if (completedOrPendingWithdrawalsCount >= 2) {
                calculatedMin = 100
            }
            setMinWithdraw(calculatedMin)

            // Stats summaries
            const totalListed = roomsList.length
            const pendingVerification = roomsList.filter(r => r.status !== 'Available').length
            const verifiedCount = roomsList.filter(r => r.status === 'Available').length

            setStats({
                totalListed,
                pendingVerification,
                verifiedCount,
                totalEarned,
                totalWithdrawn,
                pendingPayouts,
                withdrawable,
                pendingWallet
            })

            // 4. Fetch leaderboard (Top Referrers)
            // Get all referrer profiles and aggregate their completed credits
            const { data: allReferrers } = await supabase
                .from('referrer_profiles')
                .select('user_id, profiles(full_name, profile_image)')

            const { data: allCredits } = await supabase
                .from('wallet_transactions')
                .select('user_id, amount')
                .eq('type', 'listing_credit')
                .eq('status', 'completed')

            // Fetch rooms count for leaderboard listers
            const { data: allVerifiedRooms } = await supabase
                .from('rooms')
                .select('owner_id')
                .eq('status', 'Available')

            const board = (allReferrers || []).map((ref: any) => {
                const userId = ref.user_id
                const name = ref.profiles?.full_name || 'Lister'
                const image = ref.profiles?.profile_image || ''
                
                const earned = (allCredits || [])
                    .filter(c => c.user_id === userId)
                    .reduce((sum, c) => sum + Number(c.amount), 0)

                const verifiedRoomsCount = (allVerifiedRooms || [])
                    .filter(r => r.owner_id === userId).length

                return {
                    userId,
                    name,
                    image,
                    earned,
                    roomsCount: verifiedRoomsCount
                }
            })
            // Sort by earnings first, then room count desc
            .sort((a, b) => b.earned - a.earned || b.roomsCount - a.roomsCount)
            .slice(0, 10)

            setLeaderboard(board)

        } catch (err) {
            console.error('Error loading dashboard stats:', err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchDashboardData()
    }, [user])

    const handleWithdrawRequest = async () => {
        if (stats.withdrawable < minWithdraw) return
        setIsWithdrawing(true)
        setWithdrawError('')
        setWithdrawMessage('')

        try {
            const res = await requestWithdrawal(stats.withdrawable)
            if (res.error) {
                throw new Error(res.error)
            }
            setWithdrawMessage('Payout request submitted successfully! Your payout is guaranteed after the room verification is confirmed.')
            // Refresh stats
            await fetchDashboardData()
        } catch (err: any) {
            setWithdrawError(err.message || 'Withdrawal request failed.')
        } finally {
            setIsWithdrawing(false)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <svg className="animate-spin h-10 w-10 text-[#E83A30] mx-auto mb-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <p className="text-gray-500 font-medium">Loading Referral Dashboard...</p>
                </div>
            </div>
        )
    }

    return (
        <main className="min-h-screen pt-20 pb-16 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Header Welcome Card */}
                <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-xl shadow-gray-100 flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
                    <div className="flex items-center gap-4 text-center md:text-left">
                        <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-orange-100">
                            {profile.profiles?.profile_image || user.user_metadata?.avatar_url || user.photoURL ? (
                                <img src={profile.profiles?.profile_image || user.user_metadata?.avatar_url || user.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full bg-orange-50 flex items-center justify-center text-lg font-black text-[#E83A30]">
                                    {(profile.profiles?.full_name || profile.bank_account_name || 'U').substring(0, 1)}
                                </div>
                            )}
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Welcome, {profile.profiles?.full_name || profile.bank_account_name}!</h1>
                            <p className="text-sm text-gray-500 font-medium mt-1">Kanelijo Ambassador Program Dashboard</p>
                        </div>
                    </div>
                    <Link
                        href="/list-room"
                        className="bg-gradient-to-r from-[#E83A30] to-[#F0994E] text-white px-6 py-3.5 rounded-xl font-bold text-sm shadow-md hover:scale-105 active:scale-[0.98] transition-all whitespace-nowrap"
                    >
                        + List New Room
                    </Link>
                </div>

                {/* Grid Analytics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-[#E83A30]">
                            <List className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-gray-400 text-xs font-bold uppercase">Total Listed</p>
                            <p className="text-2xl font-black text-gray-900 tracking-tight">{stats.totalListed}</p>
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                            <Activity className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-gray-400 text-xs font-bold uppercase">Pending</p>
                            <p className="text-2xl font-black text-gray-900 tracking-tight">{stats.pendingVerification}</p>
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-green-600">
                            <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-gray-400 text-xs font-bold uppercase">Verified</p>
                            <p className="text-2xl font-black text-gray-900 tracking-tight">{stats.verifiedCount}</p>
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center text-green-700">
                            <DollarSign className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-gray-400 text-xs font-bold uppercase">Total Earned</p>
                            <p className="text-2xl font-black text-gray-900 tracking-tight">₹{stats.totalEarned || 0}</p>
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-yellow-50 flex items-center justify-center text-yellow-600">
                            <Activity className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-gray-400 text-xs font-bold uppercase">Pending Wallet</p>
                            <p className="text-2xl font-black text-gray-900 tracking-tight">₹{stats.pendingWallet}</p>
                        </div>
                    </div>
                </div>

                {/* Dashboard Core Columns */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left & Middle Column (Rooms & Withdrawals) */}
                    <div className="lg:col-span-2 space-y-8">
                        
                        {/* Wallet & Payout Card */}
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
                            <div className="flex items-center gap-3 border-b border-gray-50 pb-4 mb-6">
                                <Landmark className="w-5 h-5 text-[#E83A30]" />
                                <h2 className="text-lg font-black text-gray-900">Wallet & Withdrawal</h2>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8 bg-gray-50 p-6 rounded-2xl border border-gray-100/50">
                                <div>
                                    <p className="text-gray-400 text-xs font-bold uppercase mb-1">Withdrawable</p>
                                    <p className="text-3xl font-black text-green-600 tracking-tight">₹{stats.withdrawable}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400 text-xs font-bold uppercase mb-1">Pending Payouts</p>
                                    <p className="text-3xl font-black text-orange-500 tracking-tight">₹{stats.pendingPayouts}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400 text-xs font-bold uppercase mb-1">Total Paid</p>
                                    <p className="text-3xl font-black text-gray-700 tracking-tight">₹{stats.totalWithdrawn}</p>
                                </div>
                            </div>

                            {/* Withdrawal Trigger */}
                            {stats.withdrawable >= minWithdraw ? (
                                <div className="space-y-4 animate-in fade-in duration-200">
                                    <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
                                        <ShieldCheck className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-xs text-green-800 font-bold">Withdrawal Available!</p>
                                            <p className="text-xs text-green-700/95 mt-0.5">
                                                You can withdraw ₹{stats.withdrawable} directly to your registered UPI: <strong>{profile.upi_id}</strong>
                                            </p>
                                        </div>
                                    </div>
                                    
                                    {withdrawMessage && (
                                        <p className="text-xs font-semibold text-green-600 bg-green-50 border border-green-100 rounded-lg p-3">{withdrawMessage}</p>
                                    )}
                                    {withdrawError && (
                                        <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-100 rounded-lg p-3">{withdrawError}</p>
                                    )}

                                    {stats.pendingWallet > 0 && (
                                        <div className="text-xs font-bold text-orange-600 bg-orange-50 border border-orange-100 rounded-xl p-3 flex gap-2 items-start mt-2">
                                            <span className="text-lg">⚠️</span>
                                            <p>Caution: You have ₹{stats.pendingWallet} in pending credits. These cannot be withdrawn until the Admin manually verifies the newly listed rooms.</p>
                                        </div>
                                    )}

                                    <button
                                        onClick={handleWithdrawRequest}
                                        disabled={isWithdrawing}
                                        className="bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-3 rounded-xl text-sm transition-all shadow-md active:scale-95 disabled:opacity-50"
                                    >
                                        {isWithdrawing ? 'Requesting...' : 'Request Payout Now'}
                                    </button>
                                </div>
                            ) : (
                                <div className="text-xs font-semibold text-gray-400 bg-gray-50 border border-gray-200/50 rounded-xl p-4">
                                    🔒 Minimum threshold for your next withdrawal is <strong>₹{minWithdraw}</strong>. Complete more room verifications to unlock payouts.
                                    {stats.pendingPayouts > 0 && (
                                        <p className="text-orange-500 mt-2 flex items-center gap-1 font-bold">
                                            ⚠️ Request pending. Your payout is guaranteed after the room verification is confirmed.
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Transaction History & Denial Reasons */}
                            {payouts && payouts.length > 0 && (
                                <div className="mt-8 pt-6 border-t border-gray-100 space-y-3">
                                    <h3 className="text-xs font-black uppercase text-gray-400 tracking-wider">Recent Payout Activity</h3>
                                    <div className="space-y-2">
                                        {payouts.slice(0, 5).map((t, idx) => (
                                            <div key={idx} className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex flex-col gap-1">
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="font-bold text-gray-800">
                                                        {t.type === 'withdrawal' ? 'Payout Withdrawal' : 'Listing Credit'}
                                                    </span>
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-black text-gray-900">₹{t.amount}</span>
                                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                                            t.status === 'completed' 
                                                                ? 'bg-green-100 text-green-700' 
                                                                : t.status === 'rejected'
                                                                ? 'bg-red-100 text-red-700'
                                                                : 'bg-orange-100 text-orange-700'
                                                        }`}>
                                                            {t.status === 'completed' ? 'Payment Sent' : t.status === 'rejected' ? 'Denied' : 'Pending'}
                                                        </span>
                                                    </div>
                                                </div>
                                                {t.status === 'rejected' && t.denial_reason && (
                                                    <p className="text-[11px] font-bold text-red-600 bg-red-50 p-2 rounded-lg border border-red-100 mt-1">
                                                        ❌ Denied Reason: {t.denial_reason}
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Collapsible Listed Rooms */}
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
                            <div className="flex items-center gap-3 border-b border-gray-50 pb-4 mb-6">
                                <List className="w-5 h-5 text-[#E83A30]" />
                                <h2 className="text-lg font-black text-gray-900">Your Submitted Rooms</h2>
                            </div>

                            {rooms.length === 0 ? (
                                <div className="text-center py-12 border-2 border-dashed border-gray-100 rounded-xl">
                                    <span className="text-4xl block mb-2">🏠</span>
                                    <p className="text-gray-400 font-bold text-sm">No rooms submitted yet.</p>
                                    <Link href="/list-room" className="text-[#E83A30] font-bold text-xs hover:underline mt-1 inline-block">
                                        Submit your first listing to start earning →
                                    </Link>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {rooms.map((room) => {
                                        const isExpanded = expandedRoomId === room.id
                                        const isVerified = room.status === 'Available'
                                        const isRejected = room.status === 'Rejected'

                                        return (
                                            <div 
                                                key={room.id}
                                                className={`border rounded-xl overflow-hidden transition-all duration-300 bg-white hover:shadow-md ${
                                                    isRejected ? 'border-red-200 bg-red-50/10' : 'border-gray-100'
                                                }`}
                                            >
                                                {/* Header Row */}
                                                <div 
                                                    onClick={() => setExpandedRoomId(isExpanded ? null : room.id)}
                                                    className="p-5 flex items-center justify-between cursor-pointer select-none"
                                                >
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-12 h-12 rounded-lg bg-gray-50 border border-gray-100 overflow-hidden flex-shrink-0">
                                                            {room.images?.[0] ? (
                                                                <img src={room.images[0]} alt="Thumbnail" className="w-full h-full object-cover" />
                                                            ) : (
                                                                <span className="w-full h-full flex items-center justify-center text-lg">🏠</span>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <h3 className="font-bold text-gray-900 text-sm md:text-base leading-snug">{room.title}</h3>
                                                            <p className="text-xs text-gray-400 font-medium mt-0.5">Rent: ₹{room.rent_monthly}/mo</p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-3">
                                                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                                                            isVerified 
                                                                ? 'bg-green-50 text-green-600 border border-green-100' 
                                                                : isRejected
                                                                ? 'bg-red-50 text-red-600 border border-red-200'
                                                                : 'bg-orange-50 text-orange-500 border border-orange-100'
                                                        }`}>
                                                            {isVerified ? 'Verified & Paid' : isRejected ? 'Listing Rejected' : 'Verification Pending'}
                                                        </span>
                                                        {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                                                    </div>
                                                </div>

                                                {/* Collapsible Details */}
                                                {isExpanded && (
                                                    <div className="p-5 border-t border-gray-50 bg-gray-50/50 space-y-4 animate-in slide-in-from-top-2 duration-300">
                                                        {/* Rejection Alert Box */}
                                                        {isRejected && (
                                                            <div className="p-3 bg-red-100/70 border border-red-200 rounded-xl text-xs text-red-900 font-medium">
                                                                <strong className="font-black flex items-center gap-1 text-red-700">
                                                                    ❌ Listing Rejected by Admin
                                                                </strong>
                                                                <p className="mt-1 font-semibold">{room.denial_reason || 'This room listing did not pass manual verification.'}</p>
                                                            </div>
                                                        )}
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                                            <div>
                                                                <p className="font-bold text-gray-400 uppercase tracking-wider mb-1">Pricing Details</p>
                                                                <ul className="space-y-1 text-gray-700 font-medium bg-white p-3 rounded-lg border border-gray-100">
                                                                    <li>Monthly Rent: ₹{room.rent_monthly}</li>
                                                                    <li>Security Deposit: ₹{room.security_deposit || 'N/A'}</li>
                                                                </ul>
                                                            </div>
                                                            <div>
                                                                <p className="font-bold text-gray-400 uppercase tracking-wider mb-1">Address Details</p>
                                                                <p className="text-gray-700 font-medium bg-white p-3 rounded-lg border border-gray-100 leading-relaxed">
                                                                    📍 {room.address} <br />
                                                                    <span className="text-gray-400 text-[10px]">Landmark: {room.landmark || 'N/A'}</span>
                                                                </p>
                                                            </div>
                                                        </div>

                                                        {/* Description */}
                                                        {room.description && (
                                                            <div>
                                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Description</p>
                                                                <p className="text-xs text-gray-600 bg-white p-3 rounded-lg border border-gray-100 leading-relaxed">{room.description}</p>
                                                            </div>
                                                        )}

                                                        {/* Photos Grid */}
                                                        {room.images && room.images.length > 0 && (
                                                            <div>
                                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Uploaded Images ({room.images.length})</p>
                                                                <div className="grid grid-cols-5 gap-2">
                                                                    {room.images.map((img: string, idx: number) => (
                                                                        <div key={idx} className="aspect-square bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                                                                            <img src={img} alt="Detail image" className="w-full h-full object-cover" />
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column (Leaderboard & Rules) */}
                    <div className="space-y-8">
                        
                        {/* Leaderboard Card */}
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
                            <div className="flex items-center gap-3 border-b border-gray-50 pb-4 mb-6">
                                <Award className="w-5 h-5 text-[#E83A30]" />
                                <h2 className="text-lg font-black text-gray-900">Top Gainers List</h2>
                            </div>

                            <div className="space-y-4">
                                {leaderboard.map((item, idx) => (
                                    <div 
                                        key={item.userId}
                                        className="flex items-center justify-between border-b border-gray-50 pb-3 last:border-b-0 last:pb-0"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className={`w-6 text-center text-sm font-black ${idx === 0 ? 'text-yellow-500' : idx === 1 ? 'text-gray-400' : idx === 2 ? 'text-orange-500' : 'text-gray-300'}`}>
                                                #{idx + 1}
                                            </span>
                                            <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-100">
                                                {item.image ? (
                                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full bg-orange-50 flex items-center justify-center text-xs font-bold text-[#E83A30]">
                                                        {(item.name || 'L').substring(0, 1)}
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900 text-xs leading-none">{item.name}</p>
                                                <p className="text-[10px] text-gray-400 mt-1 font-semibold">{item.roomsCount} Verified Rooms</p>
                                            </div>
                                        </div>
                                        <span className="text-sm font-black text-green-600">₹{item.earned}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Program Guideline Box */}
                        <div className="bg-gradient-to-tr from-[#FFF5F5] to-[#FFF9F5] border border-orange-100 rounded-2xl p-6">
                            <h3 className="font-black text-orange-950 flex items-center gap-2 text-sm mb-3">
                                <Award className="w-4 h-4 text-[#E83A30]" /> Guidelines & Rules
                            </h3>
                            <ul className="text-xs text-orange-850 space-y-2 leading-relaxed list-disc pl-4 font-medium">
                                <li>All rooms are reviewed by the Kanelijo team within 1 hour of submission.</li>
                                <li>Duplicate rooms or duplicate photos will result in instant account block.</li>
                                <li>Ensure correct owner contact details are filled in the form to speed up validation.</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    )
}
