'use client'

import React, { useEffect, useState, useMemo } from 'react'
import { 
    ChevronDown, ChevronUp, CheckCircle2, AlertTriangle, 
    Copy, Check, ExternalLink, RefreshCw, Plus, MapPin, ArrowRight
} from 'lucide-react'
import { requestWithdrawal } from './actions'
import { createClient } from '@/utils/supabase/client'
import Link from 'next/link'

interface ReferralDashboardProps {
    user: any
    profile: any
    setProfile: React.Dispatch<React.SetStateAction<any>>
}

export default function ReferralDashboard({ user, profile, setProfile }: ReferralDashboardProps) {
    const supabase = useMemo(() => createClient(), [])
    
    // Core metrics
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
    
    // UI state
    const [activeTab, setActiveTab] = useState<'listings' | 'wallet' | 'leaderboard' | 'rules'>('listings')
    const [roomFilter, setRoomFilter] = useState<'all' | 'verified' | 'pending' | 'rejected'>('all')
    const [expandedRoomId, setExpandedRoomId] = useState<string | null>(null)
    const [isWithdrawing, setIsWithdrawing] = useState(false)
    const [withdrawMessage, setWithdrawMessage] = useState('')
    const [withdrawError, setWithdrawError] = useState('')
    const [loading, setLoading] = useState(true)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [copiedUpi, setCopiedUpi] = useState(false)

    // Name extraction: clean and direct
    const resolvedName = useMemo(() => {
        const prof = Array.isArray(profile?.profiles) ? profile?.profiles[0] : profile?.profiles
        if (prof?.full_name?.trim()) return prof.full_name.trim()
        if (profile?.full_name?.trim()) return profile.full_name.trim()
        
        const metaName = user?.user_metadata?.full_name || user?.user_metadata?.name
        if (metaName?.trim()) return metaName.trim()
        
        if (profile?.bank_account_name?.trim()) return profile.bank_account_name.trim()
        
        if (user?.email) {
            const prefix = user.email.split('@')[0]
            return prefix.charAt(0).toUpperCase() + prefix.slice(1)
        }
        return 'Partner'
    }, [profile, user])

    const userAvatar = useMemo(() => {
        const prof = Array.isArray(profile?.profiles) ? profile?.profiles[0] : profile?.profiles
        return prof?.profile_image || profile?.profile_image || user?.user_metadata?.avatar_url || user?.photoURL || ''
    }, [profile, user])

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

            // Wallet calculations
            const totalEarned = txList
                .filter(t => t.type === 'listing_credit' && t.status === 'completed')
                .reduce((sum, t) => sum + Number(t.amount || 0), 0)

            const totalWithdrawn = txList
                .filter(t => t.type === 'withdrawal' && t.status === 'completed')
                .reduce((sum, t) => sum + Number(t.amount || 0), 0)

            const pendingPayouts = txList
                .filter(t => t.type === 'withdrawal' && t.status === 'pending')
                .reduce((sum, t) => sum + Number(t.amount || 0), 0)

            const pendingWallet = txList
                .filter(t => t.type === 'listing_credit' && t.status === 'pending')
                .reduce((sum, t) => sum + Number(t.amount || 0), 0)

            const withdrawable = Math.max(0, totalEarned - totalWithdrawn - pendingPayouts)

            // Dynamic threshold
            const completedOrPendingWithdrawalsCount = txList.filter(t => t.type === 'withdrawal').length
            let calculatedMin = 5
            if (completedOrPendingWithdrawalsCount === 1) {
                calculatedMin = 50
            } else if (completedOrPendingWithdrawalsCount >= 2) {
                calculatedMin = 100
            }
            setMinWithdraw(calculatedMin)

            const totalListed = roomsList.length
            const pendingVerification = roomsList.filter(r => r.status !== 'Available' && r.status !== 'Rejected').length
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

            // 3. Leaderboard
            const { data: allReferrers } = await supabase
                .from('referrer_profiles')
                .select('user_id, bank_account_name, profiles(full_name, profile_image)')

            const { data: allCredits } = await supabase
                .from('wallet_transactions')
                .select('user_id, amount')
                .eq('type', 'listing_credit')
                .eq('status', 'completed')

            const { data: allVerifiedRooms } = await supabase
                .from('rooms')
                .select('owner_id')
                .eq('status', 'Available')

            const board = (allReferrers || []).map((ref: any) => {
                const userId = ref.user_id
                const p = Array.isArray(ref.profiles) ? ref.profiles[0] : ref.profiles
                const name = p?.full_name || ref.bank_account_name || 'Lister'
                const image = p?.profile_image || ''
                
                const earned = (allCredits || [])
                    .filter(c => c.user_id === userId)
                    .reduce((sum, c) => sum + Number(c.amount || 0), 0)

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
            .sort((a, b) => b.earned - a.earned || b.roomsCount - a.roomsCount)
            .slice(0, 10)

            setLeaderboard(board)

        } catch (err) {
            console.error('Error loading dashboard stats:', err)
        } finally {
            setLoading(false)
            setIsRefreshing(false)
        }
    }

    useEffect(() => {
        if (user) {
            fetchDashboardData()
        }
    }, [user?.id])

    const handleRefresh = async () => {
        setIsRefreshing(true)
        await fetchDashboardData()
    }

    const handleCopyUpi = () => {
        if (profile?.upi_id) {
            navigator.clipboard.writeText(profile.upi_id)
            setCopiedUpi(true)
            setTimeout(() => setCopiedUpi(false), 2000)
        }
    }

    const handleWithdrawRequest = async () => {
        if (stats.withdrawable < minWithdraw) return
        setIsWithdrawing(true)
        setWithdrawError('')
        setWithdrawMessage('')

        try {
            const res = await requestWithdrawal(stats.withdrawable)
            if (res.error) throw new Error(res.error)
            setWithdrawMessage(`Withdrawal requested. Payout will be sent to ${profile.upi_id}.`)
            await fetchDashboardData()
        } catch (err: any) {
            setWithdrawError(err.message || 'Withdrawal request failed.')
        } finally {
            setIsWithdrawing(false)
        }
    }

    // Milestones
    const milestoneLadder = [
        { rooms: 1, totalEarned: 5 },
        { rooms: 2, totalEarned: 10 },
        { rooms: 3, totalEarned: 12 },
        { rooms: 5, totalEarned: 25 },
        { rooms: 10, totalEarned: 100 },
    ]

    const milestoneProgressPercent = Math.min(100, Math.round((stats.verifiedCount / 10) * 100))

    // Filtered rooms
    const filteredRooms = useMemo(() => {
        if (roomFilter === 'verified') return rooms.filter(r => r.status === 'Available')
        if (roomFilter === 'pending') return rooms.filter(r => r.status !== 'Available' && r.status !== 'Rejected')
        if (roomFilter === 'rejected') return rooms.filter(r => r.status === 'Rejected')
        return rooms
    }, [rooms, roomFilter])

    const userRankIndex = leaderboard.findIndex(item => item.userId === user?.id)
    const userRank = userRankIndex !== -1 ? userRankIndex + 1 : null

    if (loading) {
        return (
            <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center bg-[#F8F9FA] p-4">
                <div className="text-center">
                    <div className="w-8 h-8 rounded-full border-2 border-gray-300 border-t-[#E83A30] animate-spin mx-auto mb-3" />
                    <p className="text-gray-500 font-medium text-xs">Loading dashboard...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-[calc(100vh-3.5rem)] bg-[#F8F9FA] pb-20 pt-3 sm:pt-5">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-4">

                {/* ── 1. CLEAN HEADER (MOBILE-FIRST) ── */}
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full overflow-hidden bg-gray-100 border border-gray-200/80 flex-shrink-0 flex items-center justify-center">
                            {userAvatar ? (
                                <img src={userAvatar} alt={resolvedName} className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-base font-bold text-gray-700">
                                    {resolvedName.charAt(0).toUpperCase()}
                                </span>
                            )}
                        </div>
                        <div className="min-w-0">
                            <h1 className="text-lg sm:text-xl font-bold text-gray-900 tracking-tight truncate">
                                Welcome, {resolvedName}
                            </h1>
                            <p className="text-xs text-gray-500 font-medium">
                                Referral Partner
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                            onClick={handleRefresh}
                            disabled={isRefreshing}
                            className="p-2 sm:p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:text-gray-900 hover:bg-white transition-colors"
                            title="Refresh data"
                            aria-label="Refresh"
                        >
                            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-gray-900' : ''}`} />
                        </button>

                        <Link
                            href="/list-room"
                            className="inline-flex items-center gap-1.5 bg-[#E83A30] hover:bg-[#d63026] text-white px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-all shadow-sm active:scale-95 whitespace-nowrap"
                        >
                            <Plus className="w-4 h-4" />
                            <span>List Room</span>
                        </Link>
                    </div>
                </div>

                {/* ── 2. PURE MILKY WHITE BALANCE CARD ── */}
                <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5 sm:p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-medium text-gray-500">Withdrawable Balance</span>
                                {profile?.upi_id && (
                                    <button
                                        onClick={handleCopyUpi}
                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gray-50 hover:bg-gray-100 border border-gray-200 text-[11px] font-mono text-gray-600 transition-colors"
                                        title="Click to copy UPI ID"
                                    >
                                        <span>{profile.upi_id}</span>
                                        {copiedUpi ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-gray-400" />}
                                    </button>
                                )}
                            </div>
                            <div className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mt-1 font-mono">
                                ₹{stats.withdrawable}
                            </div>
                        </div>

                        <div>
                            {stats.withdrawable >= minWithdraw ? (
                                <button
                                    onClick={handleWithdrawRequest}
                                    disabled={isWithdrawing}
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 py-2.5 rounded-xl text-xs sm:text-sm shadow-sm transition-all disabled:opacity-50"
                                >
                                    <ArrowRight className="w-4 h-4" />
                                    <span>{isWithdrawing ? 'Processing...' : `Withdraw ₹${stats.withdrawable}`}</span>
                                </button>
                            ) : (
                                <div className="bg-gray-50 border border-gray-200/70 rounded-xl px-3.5 py-2 text-left sm:text-right">
                                    <span className="text-[11px] text-gray-500 block">
                                        Min. payout: <strong className="text-gray-800">₹{minWithdraw}</strong>
                                    </span>
                                    <span className="text-[10px] text-gray-400 block mt-0.5">
                                        ₹{Math.max(0, minWithdraw - stats.withdrawable)} needed to unlock
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Messages & Notifications */}
                    {withdrawMessage && (
                        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-medium flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                            <span>{withdrawMessage}</span>
                        </div>
                    )}
                    {withdrawError && (
                        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 font-medium flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                            <span>{withdrawError}</span>
                        </div>
                    )}
                    {stats.pendingPayouts > 0 && (
                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 font-medium flex items-center justify-between">
                            <span>Payout of ₹{stats.pendingPayouts} is currently being processed.</span>
                            <span className="text-[10px] uppercase font-bold text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded">
                                Processing
                            </span>
                        </div>
                    )}

                    {/* 4 Stats Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-4 border-t border-gray-100">
                        <div className="bg-gray-50/70 rounded-xl p-3 border border-gray-100">
                            <span className="text-[11px] font-medium text-gray-500 block">Total Earned</span>
                            <span className="text-base sm:text-lg font-bold text-gray-900 mt-0.5 block font-mono">₹{stats.totalEarned}</span>
                        </div>
                        <div className="bg-gray-50/70 rounded-xl p-3 border border-gray-100">
                            <span className="text-[11px] font-medium text-gray-500 block">In Review</span>
                            <span className="text-base sm:text-lg font-bold text-gray-900 mt-0.5 block font-mono">₹{stats.pendingWallet}</span>
                        </div>
                        <div className="bg-gray-50/70 rounded-xl p-3 border border-gray-100">
                            <span className="text-[11px] font-medium text-gray-500 block">Verified Rooms</span>
                            <span className="text-base sm:text-lg font-bold text-gray-900 mt-0.5 block font-mono">{stats.verifiedCount}</span>
                        </div>
                        <div className="bg-gray-50/70 rounded-xl p-3 border border-gray-100">
                            <span className="text-[11px] font-medium text-gray-500 block">Total Submitted</span>
                            <span className="text-base sm:text-lg font-bold text-gray-900 mt-0.5 block font-mono">{stats.totalListed}</span>
                        </div>
                    </div>
                </div>

                {/* ── 3. MILESTONE PROGRESS (CLEAN & SUBTLE) ── */}
                <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-5 shadow-sm space-y-3">
                    <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-gray-800">Milestones</span>
                        <span className="text-gray-500 font-mono">{stats.verifiedCount} / 10 verified</span>
                    </div>

                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                        <div 
                            className="bg-[#E83A30] h-full rounded-full transition-all duration-500"
                            style={{ width: `${milestoneProgressPercent}%` }}
                        />
                    </div>

                    <div className="grid grid-cols-5 gap-1.5 text-center pt-1">
                        {milestoneLadder.map((tier) => {
                            const isReached = stats.verifiedCount >= tier.rooms
                            return (
                                <div
                                    key={tier.rooms}
                                    className={`py-2 px-1 rounded-lg border text-center transition-colors ${
                                        isReached
                                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                            : 'bg-gray-50/60 border-gray-100 text-gray-400'
                                    }`}
                                >
                                    <span className="block text-[10px] font-medium truncate">{tier.rooms} {tier.rooms === 1 ? 'room' : 'rooms'}</span>
                                    <span className={`block text-xs font-bold font-mono mt-0.5 ${isReached ? 'text-emerald-700' : 'text-gray-600'}`}>
                                        ₹{tier.totalEarned}
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* ── 4. SEGMENTED TABS (MINIMALIST) ── */}
                <div className="flex items-center gap-1 p-1 bg-gray-200/60 rounded-xl text-xs font-medium">
                    <button
                        onClick={() => setActiveTab('listings')}
                        className={`flex-1 py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                            activeTab === 'listings'
                                ? 'bg-white text-gray-900 font-bold shadow-sm'
                                : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        <span>Listings</span>
                        <span className="text-[10px] text-gray-400">({rooms.length})</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('wallet')}
                        className={`flex-1 py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                            activeTab === 'wallet'
                                ? 'bg-white text-gray-900 font-bold shadow-sm'
                                : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        <span>Transactions</span>
                        <span className="text-[10px] text-gray-400">({payouts.length})</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('leaderboard')}
                        className={`flex-1 py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                            activeTab === 'leaderboard'
                                ? 'bg-white text-gray-900 font-bold shadow-sm'
                                : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        <span>Leaderboard</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('rules')}
                        className={`flex-1 py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                            activeTab === 'rules'
                                ? 'bg-white text-gray-900 font-bold shadow-sm'
                                : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        <span>Rules</span>
                    </button>
                </div>

                {/* ── 5. TAB CONTENT PANELS ── */}

                {/* TAB 1: LISTINGS */}
                {activeTab === 'listings' && (
                    <div className="space-y-3">
                        {/* Filters */}
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-1.5">
                                <button
                                    onClick={() => setRoomFilter('all')}
                                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                                        roomFilter === 'all'
                                            ? 'bg-gray-900 text-white'
                                            : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                                    }`}
                                >
                                    All ({rooms.length})
                                </button>
                                <button
                                    onClick={() => setRoomFilter('verified')}
                                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                                        roomFilter === 'verified'
                                            ? 'bg-emerald-600 text-white'
                                            : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                                    }`}
                                >
                                    Verified ({stats.verifiedCount})
                                </button>
                                <button
                                    onClick={() => setRoomFilter('pending')}
                                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                                        roomFilter === 'pending'
                                            ? 'bg-amber-600 text-white'
                                            : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                                    }`}
                                >
                                    In Review ({stats.pendingVerification})
                                </button>
                                <button
                                    onClick={() => setRoomFilter('rejected')}
                                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                                        roomFilter === 'rejected'
                                            ? 'bg-rose-600 text-white'
                                            : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                                    }`}
                                >
                                    Rejected ({rooms.filter(r => r.status === 'Rejected').length})
                                </button>
                            </div>
                        </div>

                        {/* List */}
                        {filteredRooms.length === 0 ? (
                            <div className="bg-white rounded-2xl p-8 text-center border border-gray-200/80">
                                <p className="text-gray-500 font-medium text-xs">No listings found.</p>
                                <Link
                                    href="/list-room"
                                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#E83A30] hover:underline"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>List a room</span>
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-2.5">
                                {filteredRooms.map((room) => {
                                    const isExpanded = expandedRoomId === room.id
                                    const isVerified = room.status === 'Available'
                                    const isRejected = room.status === 'Rejected'

                                    return (
                                        <div
                                            key={room.id}
                                            className="bg-white rounded-xl border border-gray-200/80 overflow-hidden transition-all"
                                        >
                                            <div
                                                onClick={() => setExpandedRoomId(isExpanded ? null : room.id)}
                                                className="p-3.5 sm:p-4 flex items-center justify-between gap-3 cursor-pointer select-none hover:bg-gray-50/50"
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0 border border-gray-200">
                                                        {room.images?.[0] ? (
                                                            <img src={room.images[0]} alt={room.title} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No img</div>
                                                        )}
                                                    </div>

                                                    <div className="min-w-0">
                                                        <h3 className="font-semibold text-gray-900 text-sm truncate">
                                                            {room.title}
                                                        </h3>
                                                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                                                            <span className="font-mono font-bold text-gray-800">₹{room.rent_monthly}/mo</span>
                                                            <span>•</span>
                                                            <span className="truncate flex items-center gap-0.5">
                                                                <MapPin className="w-3 h-3 text-gray-400 flex-shrink-0" />
                                                                <span>{room.landmark || room.address || 'Address provided'}</span>
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2.5 flex-shrink-0">
                                                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                                                        isVerified
                                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                            : isRejected
                                                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                                                    }`}>
                                                        {isVerified ? 'Verified' : isRejected ? 'Rejected' : 'In Review'}
                                                    </span>

                                                    <div className="text-gray-400">
                                                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                                    </div>
                                                </div>
                                            </div>

                                            {isExpanded && (
                                                <div className="p-4 border-t border-gray-100 bg-gray-50/50 space-y-3 text-xs">
                                                    {isRejected && (
                                                        <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-800">
                                                            <strong className="block font-semibold mb-0.5">Reason for rejection:</strong>
                                                            <p className="text-rose-700">{room.denial_reason || 'Listing did not pass manual verification.'}</p>
                                                        </div>
                                                    )}

                                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                                        <div className="bg-white p-2.5 rounded-lg border border-gray-200/60">
                                                            <span className="text-[10px] text-gray-400 block">Security Deposit</span>
                                                            <span className="font-semibold text-gray-800">₹{room.security_deposit || '0'}</span>
                                                        </div>
                                                        <div className="bg-white p-2.5 rounded-lg border border-gray-200/60">
                                                            <span className="text-[10px] text-gray-400 block">Property Type</span>
                                                            <span className="font-semibold text-gray-800 capitalize">{room.room_type || 'Room'}</span>
                                                        </div>
                                                    </div>

                                                    <div className="bg-white p-2.5 rounded-lg border border-gray-200/60">
                                                        <span className="text-[10px] text-gray-400 block mb-0.5">Address</span>
                                                        <p className="text-gray-700 leading-relaxed">{room.address}</p>
                                                    </div>

                                                    {room.description && (
                                                        <div className="bg-white p-2.5 rounded-lg border border-gray-200/60">
                                                            <span className="text-[10px] text-gray-400 block mb-0.5">Description</span>
                                                            <p className="text-gray-600 leading-relaxed">{room.description}</p>
                                                        </div>
                                                    )}

                                                    {room.images && room.images.length > 0 && (
                                                        <div>
                                                            <span className="text-[10px] text-gray-400 block mb-1.5">Photos ({room.images.length})</span>
                                                            <div className="grid grid-cols-5 gap-1.5">
                                                                {room.images.map((img: string, idx: number) => (
                                                                    <div key={idx} className="aspect-square rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                                                                        <img src={img} alt="" className="w-full h-full object-cover" />
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {isVerified && (
                                                        <div className="pt-1 flex justify-end">
                                                            <Link
                                                                href={`/rooms/${room.id}`}
                                                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#E83A30] hover:underline"
                                                            >
                                                                <span>View listing page</span>
                                                                <ExternalLink className="w-3 h-3" />
                                                            </Link>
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
                )}

                {/* TAB 2: TRANSACTIONS */}
                {activeTab === 'wallet' && (
                    <div className="space-y-4">
                        <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-5 shadow-sm">
                            <h3 className="font-bold text-gray-900 text-xs uppercase tracking-wider text-gray-500 mb-3">
                                Payout Account
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                                <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                                    <span className="text-[10px] text-gray-400 block">UPI ID</span>
                                    <span className="font-mono font-bold text-gray-900 truncate block mt-0.5">{profile.upi_id}</span>
                                </div>
                                <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                                    <span className="text-[10px] text-gray-400 block">PhonePe Number</span>
                                    <span className="font-mono font-bold text-gray-900 truncate block mt-0.5">{profile.phonepe_number || 'N/A'}</span>
                                </div>
                                <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                                    <span className="text-[10px] text-gray-400 block">Account Holder</span>
                                    <span className="font-semibold text-gray-900 truncate block mt-0.5">{profile.bank_account_name}</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-5 shadow-sm space-y-3">
                            <h3 className="font-bold text-gray-900 text-xs uppercase tracking-wider text-gray-500">
                                Transaction Ledger
                            </h3>

                            {payouts.length === 0 ? (
                                <p className="text-gray-400 text-xs py-6 text-center">No transactions recorded yet.</p>
                            ) : (
                                <div className="space-y-2">
                                    {payouts.map((t, idx) => {
                                        const isWithdrawal = t.type === 'withdrawal'
                                        const isCompleted = t.status === 'completed'
                                        const isRejected = t.status === 'rejected'

                                        return (
                                            <div key={idx} className="p-3 bg-gray-50/70 rounded-xl border border-gray-100 flex items-center justify-between gap-3 text-xs">
                                                <div>
                                                    <p className="font-semibold text-gray-800">
                                                        {isWithdrawal ? 'Withdrawal' : 'Milestone Credit'}
                                                    </p>
                                                    <p className="text-[10px] text-gray-400 mt-0.5">
                                                        {new Date(t.created_at).toLocaleDateString('en-IN', {
                                                            day: 'numeric',
                                                            month: 'short',
                                                            year: 'numeric'
                                                        })}
                                                    </p>
                                                </div>

                                                <div className="text-right">
                                                    <span className={`font-mono font-bold ${isWithdrawal ? 'text-gray-900' : 'text-emerald-600'}`}>
                                                        {isWithdrawal ? `-₹${t.amount}` : `+₹${t.amount}`}
                                                    </span>
                                                    <span className={`block text-[10px] font-semibold mt-0.5 ${
                                                        isCompleted ? 'text-emerald-700' : isRejected ? 'text-rose-600' : 'text-amber-600'
                                                    }`}>
                                                        {isCompleted ? 'Completed' : isRejected ? 'Denied' : 'Pending'}
                                                    </span>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* TAB 3: LEADERBOARD */}
                {activeTab === 'leaderboard' && (
                    <div className="space-y-4">
                        {userRank && (
                            <div className="bg-white border border-gray-200/80 rounded-xl p-3.5 flex items-center justify-between text-xs shadow-sm">
                                <span className="font-medium text-gray-600">
                                    Your Rank: <strong className="text-gray-900 font-bold">#{userRank}</strong>
                                </span>
                                <span className="font-mono font-bold text-gray-900">
                                    {stats.verifiedCount} verified listings • ₹{stats.totalEarned} earned
                                </span>
                            </div>
                        )}

                        <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-5 shadow-sm space-y-2">
                            <h3 className="font-bold text-gray-900 text-xs uppercase tracking-wider text-gray-500 mb-3">
                                Top Referrers
                            </h3>

                            <div className="space-y-1.5">
                                {leaderboard.map((item, idx) => (
                                    <div 
                                        key={item.userId}
                                        className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 text-xs transition-colors ${
                                            item.userId === user?.id 
                                                ? 'bg-orange-50/40 border-orange-200' 
                                                : 'bg-gray-50/50 border-gray-100'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <span className="w-5 text-center font-bold text-gray-400 font-mono text-xs">
                                                #{idx + 1}
                                            </span>
                                            <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 flex-shrink-0 flex items-center justify-center font-semibold text-gray-700 text-xs">
                                                {item.image ? (
                                                    <img src={item.image} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    <span>{item.name.charAt(0)}</span>
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="font-semibold text-gray-800 truncate">{item.name}</p>
                                                <p className="text-[10px] text-gray-400">{item.roomsCount} verified listings</p>
                                            </div>
                                        </div>

                                        <span className="font-mono font-bold text-gray-900">
                                            ₹{item.earned}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 4: RULES */}
                {activeTab === 'rules' && (
                    <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm space-y-4 text-xs">
                        <h3 className="font-bold text-gray-900 text-sm">Program Guidelines</h3>

                        <div className="space-y-2.5 text-gray-600 leading-relaxed font-medium">
                            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                                <strong className="text-gray-900 block font-semibold mb-0.5">1. Quick Verification</strong>
                                Listings are reviewed by Kanelijo within 1 hour. Make sure the landlord's phone number is working.
                            </div>
                            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                                <strong className="text-gray-900 block font-semibold mb-0.5">2. Real Photos</strong>
                                Upload 5 clear photos of the room and amenities. Duplicate or stock photos are rejected.
                            </div>
                            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                                <strong className="text-gray-900 block font-semibold mb-0.5">3. Genuine Listings</strong>
                                Only submit real properties with genuine owner permission.
                            </div>
                            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                                <strong className="text-gray-900 block font-semibold mb-0.5">4. Payouts</strong>
                                Earnings are paid directly to your registered UPI ID once the threshold is met.
                            </div>
                        </div>

                        <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                            <span className="text-gray-400 text-xs">Questions or support?</span>
                            <a
                                href="https://wa.me/919340822602"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                            >
                                <span>WhatsApp Support</span>
                                <ExternalLink className="w-3 h-3" />
                            </a>
                        </div>
                    </div>
                )}

            </div>
        </div>
    )
}
