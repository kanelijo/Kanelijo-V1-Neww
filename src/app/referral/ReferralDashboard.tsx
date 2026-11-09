'use client'

import React, { useEffect, useState, useMemo } from 'react'
import { 
    Landmark, ArrowRight, ShieldCheck, CheckCircle2, ChevronDown, ChevronUp, 
    Award, DollarSign, List, Activity, User, Clock, AlertTriangle, 
    Wallet, Sparkles, Copy, Check, ExternalLink, RefreshCw, Trophy, 
    Flame, HelpCircle, Plus, Eye, Share2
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

    // ── ROBUST USER NAME EXTRACTION ──
    // Ensures name is ALWAYS visible right after "Welcome"
    const resolvedName = useMemo(() => {
        // 1. Direct joined profiles record (object or array)
        const prof = Array.isArray(profile?.profiles) ? profile?.profiles[0] : profile?.profiles
        if (prof?.full_name && typeof prof.full_name === 'string' && prof.full_name.trim().length > 0) {
            return prof.full_name.trim()
        }

        // 2. Direct full_name on profile
        if (profile?.full_name && typeof profile.full_name === 'string' && profile.full_name.trim().length > 0) {
            return profile.full_name.trim()
        }

        // 3. User metadata (from Google OAuth or Signup)
        const metaName = user?.user_metadata?.full_name || user?.user_metadata?.name
        if (metaName && typeof metaName === 'string' && metaName.trim().length > 0) {
            return metaName.trim()
        }

        // 4. Bank account holder name
        if (profile?.bank_account_name && typeof profile.bank_account_name === 'string' && profile.bank_account_name.trim().length > 0) {
            return profile.bank_account_name.trim()
        }

        // 5. Email prefix fallback
        if (user?.email) {
            const prefix = user.email.split('@')[0]
            return prefix.charAt(0).toUpperCase() + prefix.slice(1)
        }

        return 'Ambassador'
    }, [profile, user])

    const userAvatar = useMemo(() => {
        const prof = Array.isArray(profile?.profiles) ? profile?.profiles[0] : profile?.profiles
        return prof?.profile_image || profile?.profile_image || user?.user_metadata?.avatar_url || user?.photoURL || ''
    }, [profile, user])

    // Data fetching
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

            // Wallet metrics calculation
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

            // Dynamic withdrawal limit based on historical withdrawals
            const completedOrPendingWithdrawalsCount = txList.filter(t => t.type === 'withdrawal').length
            let calculatedMin = 5
            if (completedOrPendingWithdrawalsCount === 1) {
                calculatedMin = 50
            } else if (completedOrPendingWithdrawalsCount >= 2) {
                calculatedMin = 100
            }
            setMinWithdraw(calculatedMin)

            // Listing summary counts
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

            // 3. Fetch Leaderboard (Top 10 Referrers)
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
            if (res.error) {
                throw new Error(res.error)
            }
            setWithdrawMessage(`₹${stats.withdrawable} payout request submitted! Transferred to ${profile.upi_id} within 1-2 hours.`)
            await fetchDashboardData()
        } catch (err: any) {
            setWithdrawError(err.message || 'Withdrawal request failed.')
        } finally {
            setIsWithdrawing(false)
        }
    }

    // Milestones logic
    const milestoneLadder = [
        { rooms: 1, reward: 5, totalEarned: 5, label: '1st Room' },
        { rooms: 2, reward: 5, totalEarned: 10, label: '2nd Room' },
        { rooms: 3, reward: 2, totalEarned: 12, label: '3rd Room' },
        { rooms: 5, reward: 13, totalEarned: 25, label: '5th Room' },
        { rooms: 10, reward: 75, totalEarned: 100, label: '10th Room' },
    ]

    const nextMilestone = milestoneLadder.find(m => m.rooms > stats.verifiedCount) || milestoneLadder[milestoneLadder.length - 1]
    const roomsToNext = Math.max(0, nextMilestone.rooms - stats.verifiedCount)
    const milestoneProgressPercent = Math.min(100, Math.round((stats.verifiedCount / 10) * 100))

    // Filtered rooms
    const filteredRooms = useMemo(() => {
        if (roomFilter === 'verified') return rooms.filter(r => r.status === 'Available')
        if (roomFilter === 'pending') return rooms.filter(r => r.status !== 'Available' && r.status !== 'Rejected')
        if (roomFilter === 'rejected') return rooms.filter(r => r.status === 'Rejected')
        return rooms
    }, [rooms, roomFilter])

    // Current user's rank in leaderboard
    const userRankIndex = leaderboard.findIndex(item => item.userId === user?.id)
    const userRank = userRankIndex !== -1 ? userRankIndex + 1 : null

    if (loading) {
        return (
            <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center bg-slate-50/70 p-4">
                <div className="text-center">
                    <div className="relative w-12 h-12 mx-auto mb-4">
                        <div className="w-12 h-12 rounded-full border-4 border-orange-100 border-t-[#E83A30] animate-spin" />
                    </div>
                    <p className="text-gray-600 font-bold text-sm">Syncing Ambassador Dashboard...</p>
                    <p className="text-gray-400 text-xs mt-1">Retrieving verified listings & earnings</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-[calc(100vh-3.5rem)] bg-[#F8FAFC] pb-24 md:pb-16 pt-3 sm:pt-5">
            <div className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">

                {/* ── 1. COMPACT WELCOME HEADER (MOBILE-FIRST) ── */}
                <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200/70 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 sm:gap-4 w-full sm:w-auto">
                        <div className="relative flex-shrink-0">
                            <div className="w-13 h-13 sm:w-16 sm:h-16 rounded-2xl overflow-hidden border-2 border-orange-200/80 bg-orange-50 shadow-sm flex items-center justify-center">
                                {userAvatar ? (
                                    <img src={userAvatar} alt={resolvedName} className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-xl sm:text-2xl font-black text-[#E83A30]">
                                        {resolvedName.charAt(0).toUpperCase()}
                                    </span>
                                )}
                            </div>
                            <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full flex items-center justify-center" title="Active Ambassador" />
                        </div>
                        
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200/60 text-[#E83A30] text-[10px] sm:text-xs font-black uppercase tracking-wider">
                                    <Sparkles className="w-3 h-3 text-[#E83A30]" />
                                    Ambassador
                                </span>
                                {stats.verifiedCount > 0 && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/70 text-emerald-700 text-[10px] font-bold">
                                        <ShieldCheck className="w-3 h-3" />
                                        Verified Lister
                                    </span>
                                )}
                            </div>
                            
                            {/* Prominently Show Name after Welcome */}
                            <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-gray-900 tracking-tight mt-0.5 truncate">
                                Welcome, <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E83A30] to-[#F0994E]">{resolvedName}</span>! 👋
                            </h1>
                            
                            <p className="text-xs text-gray-500 font-medium truncate mt-0.5">
                                Earn up to ₹100 direct UPI cash per milestone verified
                            </p>
                        </div>
                    </div>

                    {/* Header Action Buttons */}
                    <div className="flex items-center gap-2 w-full sm:w-auto pt-2 sm:pt-0 border-t border-slate-100 sm:border-t-0">
                        <button
                            onClick={handleRefresh}
                            disabled={isRefreshing}
                            className="p-3 sm:p-3.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors flex items-center justify-center"
                            title="Refresh dashboard data"
                            aria-label="Refresh"
                        >
                            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#E83A30]' : ''}`} />
                        </button>
                        
                        <Link
                            href="/list-room"
                            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#E83A30] to-[#F0994E] hover:from-[#d63026] hover:to-[#df883e] text-white px-5 sm:px-6 py-3.5 rounded-xl sm:rounded-2xl font-black text-xs sm:text-sm shadow-md shadow-orange-500/20 active:scale-[0.98] transition-all whitespace-nowrap"
                        >
                            <Plus className="w-4 h-4 stroke-[3]" />
                            <span>List New Room</span>
                        </Link>
                    </div>
                </div>

                {/* ── 2. HERO FINTECH WALLET & EARNINGS CARD (MOBILE-FIRST) ── */}
                <div className="rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-zinc-900 text-white p-5 sm:p-7 border border-slate-800/80 shadow-xl shadow-slate-950/20 relative overflow-hidden">
                    {/* Subtle Background Glow Elements */}
                    <div className="absolute -top-16 -right-16 w-52 h-52 bg-[#E83A30]/15 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-16 -left-16 w-52 h-52 bg-[#F0994E]/15 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 space-y-5">
                        {/* Top Bar of the Card */}
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-xs font-bold text-slate-200">
                                <Wallet className="w-3.5 h-3.5 text-[#F0994E]" />
                                <span>Withdrawable Balance</span>
                            </div>

                            {/* Registered UPI Pill with Copy */}
                            <button
                                onClick={handleCopyUpi}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-[11px] font-mono text-slate-300 transition-colors"
                                title="Click to copy registered UPI ID"
                            >
                                <span className="text-slate-400">UPI:</span>
                                <span className="font-bold text-white max-w-[140px] sm:max-w-none truncate">{profile.upi_id}</span>
                                {copiedUpi ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-slate-400" />}
                            </button>
                        </div>

                        {/* Central Balance & Payout CTA */}
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
                            <div>
                                <div className="flex items-baseline gap-1.5">
                                    <span className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white font-mono">
                                        ₹{stats.withdrawable}
                                    </span>
                                    <span className="text-xs sm:text-sm font-bold text-emerald-400 uppercase tracking-wider">
                                        Ready to withdraw
                                    </span>
                                </div>
                                <p className="text-xs text-slate-400 mt-1">
                                    Direct NEFT/IMPS payout to UPI ID: <strong className="text-slate-200">{profile.upi_id}</strong>
                                </p>
                            </div>

                            {/* Withdraw CTA */}
                            <div className="w-full sm:w-auto">
                                {stats.withdrawable >= minWithdraw ? (
                                    <button
                                        onClick={handleWithdrawRequest}
                                        disabled={isWithdrawing}
                                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black px-6 py-3.5 rounded-2xl text-sm shadow-lg shadow-emerald-500/25 active:scale-[0.98] transition-all disabled:opacity-50"
                                    >
                                        <Landmark className="w-4 h-4" />
                                        <span>{isWithdrawing ? 'Processing Request...' : `Withdraw ₹${stats.withdrawable} Now`}</span>
                                    </button>
                                ) : (
                                    <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-3 px-4 text-xs">
                                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-300 mb-1">
                                            <span>Next Payout Threshold</span>
                                            <span className="text-amber-400">₹{stats.withdrawable} / ₹{minWithdraw}</span>
                                        </div>
                                        <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                                            <div 
                                                className="bg-gradient-to-r from-amber-400 to-[#F0994E] h-full rounded-full transition-all duration-500" 
                                                style={{ width: `${Math.min(100, (stats.withdrawable / minWithdraw) * 100)}%` }}
                                            />
                                        </div>
                                        <span className="block text-[10px] text-slate-400 mt-1.5">
                                            Earn ₹{Math.max(0, minWithdraw - stats.withdrawable)} more to unlock your next instant withdrawal
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Inline Feedback Alerts */}
                        {withdrawMessage && (
                            <div className="bg-emerald-500/15 border border-emerald-500/30 rounded-2xl p-3 flex items-start gap-2.5 text-xs text-emerald-200">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                                <p className="font-semibold">{withdrawMessage}</p>
                            </div>
                        )}
                        {withdrawError && (
                            <div className="bg-red-500/15 border border-red-500/30 rounded-2xl p-3 flex items-start gap-2.5 text-xs text-red-200">
                                <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                                <p className="font-semibold">{withdrawError}</p>
                            </div>
                        )}
                        {stats.pendingPayouts > 0 && (
                            <div className="bg-amber-500/15 border border-amber-500/30 rounded-2xl p-3 flex items-center justify-between gap-2 text-xs text-amber-200">
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-amber-400 flex-shrink-0" />
                                    <span>Withdrawal of <strong>₹{stats.pendingPayouts}</strong> is being processed.</span>
                                </div>
                                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 font-bold">
                                    Processing
                                </span>
                            </div>
                        )}

                        {/* 4 Micro-Metric Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 pt-2 border-t border-slate-800">
                            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 sm:p-3.5">
                                <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Total Earned</span>
                                <span className="text-lg sm:text-xl font-black text-emerald-400 font-mono mt-0.5 block">
                                    ₹{stats.totalEarned}
                                </span>
                            </div>
                            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 sm:p-3.5">
                                <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block">In Review</span>
                                <span className="text-lg sm:text-xl font-black text-amber-400 font-mono mt-0.5 block">
                                    ₹{stats.pendingWallet}
                                </span>
                            </div>
                            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 sm:p-3.5">
                                <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Verified Rooms</span>
                                <span className="text-lg sm:text-xl font-black text-white font-mono mt-0.5 block">
                                    {stats.verifiedCount}
                                </span>
                            </div>
                            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 sm:p-3.5">
                                <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Total Listed</span>
                                <span className="text-lg sm:text-xl font-black text-slate-300 font-mono mt-0.5 block">
                                    {stats.totalListed}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── 3. MILESTONE PROGRESS LADDER ── */}
                <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200/70 shadow-sm">
                    <div className="flex items-center justify-between gap-3 mb-3">
                        <div className="flex items-center gap-2">
                            <Flame className="w-4 h-4 text-[#E83A30]" />
                            <h2 className="text-xs sm:text-sm font-black text-gray-900 uppercase tracking-wider">
                                Milestone Earnings Ladder
                            </h2>
                        </div>
                        <span className="text-xs font-bold text-gray-500">
                            Verified: <strong className="text-gray-900 font-mono">{stats.verifiedCount} / 10</strong>
                        </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden mb-4">
                        <div 
                            className="bg-gradient-to-r from-[#E83A30] to-[#F0994E] h-full rounded-full transition-all duration-700"
                            style={{ width: `${milestoneProgressPercent}%` }}
                        />
                    </div>

                    {/* Milestone Steps Carousel/Flex */}
                    <div className="grid grid-cols-5 gap-1.5 sm:gap-3 text-center">
                        {milestoneLadder.map((tier) => {
                            const isReached = stats.verifiedCount >= tier.rooms
                            const isNext = !isReached && stats.verifiedCount < tier.rooms && tier.rooms === nextMilestone.rooms

                            return (
                                <div 
                                    key={tier.rooms}
                                    className={`p-2 sm:p-3 rounded-xl sm:rounded-2xl border transition-all ${
                                        isReached
                                            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                                            : isNext
                                            ? 'bg-orange-50/80 border-[#E83A30]/40 ring-2 ring-[#E83A30]/20 text-orange-950 shadow-sm'
                                            : 'bg-slate-50 border-slate-200/60 text-slate-400'
                                    }`}
                                >
                                    <div className="flex items-center justify-center mb-1">
                                        {isReached ? (
                                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                        ) : isNext ? (
                                            <span className="w-2 h-2 rounded-full bg-[#E83A30] animate-ping" />
                                        ) : (
                                            <span className="w-2 h-2 rounded-full bg-slate-300" />
                                        )}
                                    </div>
                                    <p className="text-[10px] sm:text-xs font-bold truncate">{tier.label}</p>
                                    <p className={`text-xs sm:text-sm font-black font-mono mt-0.5 ${
                                        isReached ? 'text-emerald-700' : isNext ? 'text-[#E83A30]' : 'text-slate-500'
                                    }`}>
                                        ₹{tier.totalEarned}
                                    </p>
                                </div>
                            )
                        })}
                    </div>

                    {stats.verifiedCount < 10 && (
                        <p className="text-xs text-gray-500 text-center font-medium mt-3">
                            🎯 Next goal: List <strong>{roomsToNext}</strong> more verified room to reach <strong>₹{nextMilestone.totalEarned}</strong> milestone!
                        </p>
                    )}
                </div>

                {/* ── 4. SEGMENTED NAVIGATION TABS (MOBILE-OPTIMIZED) ── */}
                <div className="flex items-center gap-1.5 p-1 bg-slate-200/60 rounded-2xl overflow-x-auto no-scrollbar">
                    <button
                        onClick={() => setActiveTab('listings')}
                        className={`flex-1 min-w-[90px] py-2.5 px-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
                            activeTab === 'listings'
                                ? 'bg-white text-gray-900 shadow-sm shadow-slate-300/50'
                                : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        <List className="w-3.5 h-3.5 text-[#E83A30]" />
                        <span>My Rooms</span>
                        <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                            activeTab === 'listings' ? 'bg-orange-100 text-[#E83A30]' : 'bg-slate-200/70 text-gray-600'
                        }`}>
                            {rooms.length}
                        </span>
                    </button>

                    <button
                        onClick={() => setActiveTab('wallet')}
                        className={`flex-1 min-w-[90px] py-2.5 px-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
                            activeTab === 'wallet'
                                ? 'bg-white text-gray-900 shadow-sm shadow-slate-300/50'
                                : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        <Landmark className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Wallet & UPI</span>
                    </button>

                    <button
                        onClick={() => setActiveTab('leaderboard')}
                        className={`flex-1 min-w-[90px] py-2.5 px-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
                            activeTab === 'leaderboard'
                                ? 'bg-white text-gray-900 shadow-sm shadow-slate-300/50'
                                : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        <Trophy className="w-3.5 h-3.5 text-amber-500" />
                        <span>Leaderboard</span>
                    </button>

                    <button
                        onClick={() => setActiveTab('rules')}
                        className={`flex-1 min-w-[90px] py-2.5 px-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
                            activeTab === 'rules'
                                ? 'bg-white text-gray-900 shadow-sm shadow-slate-300/50'
                                : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        <HelpCircle className="w-3.5 h-3.5 text-blue-500" />
                        <span>Rules & FAQ</span>
                    </button>
                </div>

                {/* ── 5. TAB CONTENT PANELS ── */}

                {/* TAB 1: MY ROOMS LISTINGS */}
                {activeTab === 'listings' && (
                    <div className="space-y-4 animate-in fade-in duration-200">
                        {/* Filter pills */}
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                                <button
                                    onClick={() => setRoomFilter('all')}
                                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                                        roomFilter === 'all'
                                            ? 'bg-gray-900 text-white'
                                            : 'bg-white border border-slate-200 text-gray-600 hover:bg-slate-50'
                                    }`}
                                >
                                    All ({rooms.length})
                                </button>
                                <button
                                    onClick={() => setRoomFilter('verified')}
                                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                                        roomFilter === 'verified'
                                            ? 'bg-emerald-600 text-white'
                                            : 'bg-white border border-slate-200 text-gray-600 hover:bg-slate-50'
                                    }`}
                                >
                                    Verified ({stats.verifiedCount})
                                </button>
                                <button
                                    onClick={() => setRoomFilter('pending')}
                                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                                        roomFilter === 'pending'
                                            ? 'bg-amber-500 text-white'
                                            : 'bg-white border border-slate-200 text-gray-600 hover:bg-slate-50'
                                    }`}
                                >
                                    In Review ({stats.pendingVerification})
                                </button>
                                <button
                                    onClick={() => setRoomFilter('rejected')}
                                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                                        roomFilter === 'rejected'
                                            ? 'bg-red-600 text-white'
                                            : 'bg-white border border-slate-200 text-gray-600 hover:bg-slate-50'
                                    }`}
                                >
                                    Rejected ({rooms.filter(r => r.status === 'Rejected').length})
                                </button>
                            </div>

                            <Link
                                href="/list-room"
                                className="text-xs font-bold text-[#E83A30] hover:underline flex items-center gap-1"
                            >
                                + Add another room
                            </Link>
                        </div>

                        {/* Rooms List */}
                        {filteredRooms.length === 0 ? (
                            <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-dashed border-slate-200">
                                <span className="text-5xl block mb-3">🏠</span>
                                <h3 className="text-base sm:text-lg font-black text-gray-900">
                                    {roomFilter === 'all' ? 'No rooms listed yet' : `No ${roomFilter} listings found`}
                                </h3>
                                <p className="text-xs sm:text-sm text-gray-500 mt-1 max-w-sm mx-auto">
                                    {roomFilter === 'all'
                                        ? 'Start adding verified rooms in your area. Each approved listing earns cash directly into your wallet!'
                                        : 'Switch back to All or submit a new room listing to get started.'}
                                </p>
                                <Link
                                    href="/list-room"
                                    className="mt-4 inline-flex items-center gap-2 bg-gradient-to-r from-[#E83A30] to-[#F0994E] text-white px-6 py-3 rounded-2xl font-bold text-xs shadow-md shadow-orange-500/20 active:scale-95 transition-all"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>List First Property</span>
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {filteredRooms.map((room) => {
                                    const isExpanded = expandedRoomId === room.id
                                    const isVerified = room.status === 'Available'
                                    const isRejected = room.status === 'Rejected'
                                    const isPending = !isVerified && !isRejected

                                    return (
                                        <div
                                            key={room.id}
                                            className={`bg-white rounded-2xl border transition-all overflow-hidden ${
                                                isRejected 
                                                    ? 'border-red-200 shadow-sm' 
                                                    : isVerified 
                                                    ? 'border-emerald-200/80 shadow-sm' 
                                                    : 'border-slate-200/80 hover:shadow-md'
                                            }`}
                                        >
                                            {/* Room Card Summary Header */}
                                            <div
                                                onClick={() => setExpandedRoomId(isExpanded ? null : room.id)}
                                                className="p-3.5 sm:p-5 flex items-center justify-between gap-3 cursor-pointer select-none active:bg-slate-50 transition-colors"
                                            >
                                                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                                                    <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-slate-100 overflow-hidden flex-shrink-0 border border-slate-200">
                                                        {room.images?.[0] ? (
                                                            <img src={room.images[0]} alt={room.title} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-xl">🏠</div>
                                                        )}
                                                        {room.images && room.images.length > 1 && (
                                                            <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] font-bold px-1 rounded">
                                                                +{room.images.length - 1}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <span className="text-[10px] uppercase font-bold text-slate-400">
                                                                {room.room_type || 'Room'}
                                                            </span>
                                                            <span className="text-slate-300">•</span>
                                                            <span className="text-xs font-black text-gray-900 font-mono">
                                                                ₹{room.rent_monthly}/mo
                                                            </span>
                                                        </div>

                                                        <h3 className="font-bold text-gray-900 text-sm sm:text-base leading-snug truncate mt-0.5">
                                                            {room.title}
                                                        </h3>

                                                        <p className="text-xs text-slate-500 font-medium truncate mt-0.5 flex items-center gap-1">
                                                            <span>📍</span>
                                                            <span>{room.address || room.landmark || 'Location specified'}</span>
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2 flex-shrink-0">
                                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                                        isVerified
                                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                            : isRejected
                                                            ? 'bg-red-50 text-red-700 border border-red-200'
                                                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                                                    }`}>
                                                        {isVerified ? 'Verified & Paid' : isRejected ? 'Rejected' : 'In Review'}
                                                    </span>

                                                    <div className="p-1 text-slate-400">
                                                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Expandable Details */}
                                            {isExpanded && (
                                                <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50/60 space-y-4 animate-in slide-in-from-top-2 duration-200 text-xs">
                                                    {/* Rejection Alert Box */}
                                                    {isRejected && (
                                                        <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-red-900 space-y-1">
                                                            <div className="flex items-center gap-1.5 font-black text-red-800 text-xs">
                                                                <AlertTriangle className="w-4 h-4 text-red-600" />
                                                                <span>Listing Rejection Reason</span>
                                                            </div>
                                                            <p className="text-xs text-red-700 leading-relaxed">
                                                                {room.denial_reason || 'This listing did not pass manual verification (e.g. invalid owner contact, blurred photos, or duplicate listing).'}
                                                            </p>
                                                        </div>
                                                    )}

                                                    {/* Property Specs */}
                                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                                        <div className="bg-white p-3 rounded-xl border border-slate-200/70">
                                                            <span className="text-[10px] font-bold text-slate-400 uppercase">Monthly Rent</span>
                                                            <p className="font-black text-gray-900 font-mono text-sm mt-0.5">₹{room.rent_monthly}</p>
                                                        </div>
                                                        <div className="bg-white p-3 rounded-xl border border-slate-200/70">
                                                            <span className="text-[10px] font-bold text-slate-400 uppercase">Security Deposit</span>
                                                            <p className="font-black text-gray-900 font-mono text-sm mt-0.5">₹{room.security_deposit || '0'}</p>
                                                        </div>
                                                        <div className="bg-white p-3 rounded-xl border border-slate-200/70 col-span-2 sm:col-span-1">
                                                            <span className="text-[10px] font-bold text-slate-400 uppercase">Landmark</span>
                                                            <p className="font-semibold text-gray-800 truncate text-xs mt-0.5">{room.landmark || 'N/A'}</p>
                                                        </div>
                                                    </div>

                                                    {/* Full Address */}
                                                    <div className="bg-white p-3 rounded-xl border border-slate-200/70">
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Full Property Address</span>
                                                        <p className="text-slate-700 leading-relaxed font-medium">
                                                            {room.address}
                                                        </p>
                                                    </div>

                                                    {/* Description */}
                                                    {room.description && (
                                                        <div className="bg-white p-3 rounded-xl border border-slate-200/70">
                                                            <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Description</span>
                                                            <p className="text-slate-600 leading-relaxed">{room.description}</p>
                                                        </div>
                                                    )}

                                                    {/* Photos Gallery */}
                                                    {room.images && room.images.length > 0 && (
                                                        <div>
                                                            <span className="text-[10px] font-bold text-slate-400 uppercase block mb-2">
                                                                Uploaded Photos ({room.images.length})
                                                            </span>
                                                            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                                                                {room.images.map((img: string, idx: number) => (
                                                                    <div key={idx} className="aspect-square rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                                                                        <img src={img} alt={`Room ${idx + 1}`} className="w-full h-full object-cover" />
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Public view link if verified */}
                                                    {isVerified && (
                                                        <div className="pt-2 flex justify-end">
                                                            <Link
                                                                href={`/rooms/${room.id}`}
                                                                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E83A30] hover:underline"
                                                            >
                                                                <span>View Public Room Page</span>
                                                                <ExternalLink className="w-3.5 h-3.5" />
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

                {/* TAB 2: WALLET & UPI PAYOUTS */}
                {activeTab === 'wallet' && (
                    <div className="space-y-4 animate-in fade-in duration-200">
                        {/* Payout Details Card */}
                        <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/70 shadow-sm space-y-4">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <div className="flex items-center gap-2">
                                    <Landmark className="w-4 h-4 text-emerald-600" />
                                    <h3 className="font-black text-gray-900 text-sm">Registered UPI & Account</h3>
                                </div>
                                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    Verified Payout Destination
                                </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/60">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase">Primary UPI ID</span>
                                    <p className="font-mono font-bold text-gray-900 text-sm mt-0.5 truncate">{profile.upi_id}</p>
                                </div>
                                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/60">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase">PhonePe Mobile</span>
                                    <p className="font-mono font-bold text-gray-900 text-sm mt-0.5 truncate">{profile.phonepe_number || 'N/A'}</p>
                                </div>
                                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/60">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase">Account Holder</span>
                                    <p className="font-semibold text-gray-900 text-sm mt-0.5 truncate">{profile.bank_account_name}</p>
                                </div>
                            </div>
                        </div>

                        {/* Recent Activity Ledger */}
                        <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/70 shadow-sm space-y-4">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <h3 className="font-black text-gray-900 text-sm flex items-center gap-2">
                                    <Activity className="w-4 h-4 text-[#E83A30]" />
                                    <span>Payout & Credit History</span>
                                </h3>
                                <span className="text-xs text-slate-400 font-semibold">{payouts.length} Transactions</span>
                            </div>

                            {payouts.length === 0 ? (
                                <div className="text-center py-10 text-slate-400 text-xs">
                                    <p className="font-bold">No transactions yet.</p>
                                    <p className="mt-1">Verified listing credits and withdrawal requests will appear here.</p>
                                </div>
                            ) : (
                                <div className="space-y-2.5">
                                    {payouts.map((t, idx) => {
                                        const isWithdrawal = t.type === 'withdrawal'
                                        const isCompleted = t.status === 'completed'
                                        const isRejected = t.status === 'rejected'

                                        return (
                                            <div key={idx} className="p-3.5 bg-slate-50/70 rounded-2xl border border-slate-200/60 space-y-1.5">
                                                <div className="flex items-center justify-between gap-3 text-xs">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold ${
                                                            isWithdrawal ? 'bg-orange-100 text-[#E83A30]' : 'bg-emerald-100 text-emerald-700'
                                                        }`}>
                                                            {isWithdrawal ? '↓' : '↑'}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-gray-900">
                                                                {isWithdrawal ? 'UPI Payout Withdrawal' : 'Room Milestone Credit'}
                                                            </p>
                                                            <p className="text-[10px] text-slate-400">
                                                                {new Date(t.created_at).toLocaleDateString('en-IN', {
                                                                    day: 'numeric',
                                                                    month: 'short',
                                                                    year: 'numeric',
                                                                    hour: '2-digit',
                                                                    minute: '2-digit'
                                                                })}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="text-right">
                                                        <p className={`font-mono font-black text-sm ${
                                                            isWithdrawal ? 'text-gray-900' : 'text-emerald-600'
                                                        }`}>
                                                            {isWithdrawal ? `-₹${t.amount}` : `+₹${t.amount}`}
                                                        </p>
                                                        <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                                                            isCompleted
                                                                ? 'bg-emerald-100 text-emerald-700'
                                                                : isRejected
                                                                ? 'bg-red-100 text-red-700'
                                                                : 'bg-amber-100 text-amber-700'
                                                        }`}>
                                                            {isCompleted ? 'Sent to UPI' : isRejected ? 'Rejected' : 'Processing'}
                                                        </span>
                                                    </div>
                                                </div>

                                                {isRejected && t.denial_reason && (
                                                    <div className="p-2 bg-red-100/60 rounded-xl text-[11px] font-semibold text-red-700 border border-red-200">
                                                        Denial Reason: {t.denial_reason}
                                                    </div>
                                                )}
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
                    <div className="space-y-4 animate-in fade-in duration-200">
                        {/* Current User Standings Banner */}
                        {userRank && (
                            <div className="bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 border border-orange-200 rounded-2xl p-4 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-[#E83A30] text-white flex items-center justify-center font-black text-sm shadow-sm">
                                        #{userRank}
                                    </div>
                                    <div>
                                        <p className="font-black text-gray-900 text-xs">Your Current Ranking</p>
                                        <p className="text-[11px] text-gray-500 font-medium">
                                            {stats.verifiedCount} verified rooms • ₹{stats.totalEarned} earned
                                        </p>
                                    </div>
                                </div>
                                <span className="text-xs font-black text-emerald-600 font-mono">
                                    ₹{stats.totalEarned}
                                </span>
                            </div>
                        )}

                        <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/70 shadow-sm space-y-4">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                <div className="flex items-center gap-2">
                                    <Trophy className="w-4 h-4 text-amber-500" />
                                    <h3 className="font-black text-gray-900 text-sm">Top Ambassador Gainers</h3>
                                </div>
                                <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Top 10 Listers</span>
                            </div>

                            {/* Top 3 Podium Cards */}
                            {leaderboard.length >= 3 && (
                                <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-2 pb-2">
                                    {/* 2nd Place */}
                                    <div className="bg-slate-50 rounded-2xl p-3 sm:p-4 text-center border border-slate-200/80 flex flex-col items-center justify-between order-1">
                                        <div className="relative">
                                            <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 border-slate-300 mx-auto bg-white">
                                                {leaderboard[1].image ? (
                                                    <img src={leaderboard[1].image} alt={leaderboard[1].name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center font-black text-slate-600">
                                                        {leaderboard[1].name.charAt(0)}
                                                    </div>
                                                )}
                                            </div>
                                            <span className="absolute -top-1.5 -right-1 text-sm">🥈</span>
                                        </div>
                                        <p className="font-bold text-gray-900 text-xs truncate max-w-full mt-2">{leaderboard[1].name}</p>
                                        <p className="text-[10px] text-slate-400 font-medium">{leaderboard[1].roomsCount} rooms</p>
                                        <span className="font-mono font-black text-emerald-600 text-xs sm:text-sm mt-1">₹{leaderboard[1].earned}</span>
                                    </div>

                                    {/* 1st Place (Gold Champion) */}
                                    <div className="bg-gradient-to-b from-amber-50 to-orange-50/40 rounded-2xl p-3.5 sm:p-5 text-center border-2 border-amber-300 flex flex-col items-center justify-between order-2 -mt-2 shadow-sm">
                                        <div className="relative">
                                            <div className="w-13 h-13 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 border-amber-400 mx-auto bg-white shadow-md">
                                                {leaderboard[0].image ? (
                                                    <img src={leaderboard[0].image} alt={leaderboard[0].name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center font-black text-amber-600 text-lg">
                                                        {leaderboard[0].name.charAt(0)}
                                                    </div>
                                                )}
                                            </div>
                                            <span className="absolute -top-2.5 -right-1 text-base">👑</span>
                                        </div>
                                        <p className="font-black text-gray-900 text-xs sm:text-sm truncate max-w-full mt-2">{leaderboard[0].name}</p>
                                        <p className="text-[10px] text-amber-800 font-bold">{leaderboard[0].roomsCount} verified rooms</p>
                                        <span className="font-mono font-black text-emerald-600 text-sm sm:text-base mt-1">₹{leaderboard[0].earned}</span>
                                    </div>

                                    {/* 3rd Place */}
                                    <div className="bg-slate-50 rounded-2xl p-3 sm:p-4 text-center border border-slate-200/80 flex flex-col items-center justify-between order-3">
                                        <div className="relative">
                                            <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 border-amber-700/40 mx-auto bg-white">
                                                {leaderboard[2].image ? (
                                                    <img src={leaderboard[2].image} alt={leaderboard[2].name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center font-black text-amber-800">
                                                        {leaderboard[2].name.charAt(0)}
                                                    </div>
                                                )}
                                            </div>
                                            <span className="absolute -top-1.5 -right-1 text-sm">🥉</span>
                                        </div>
                                        <p className="font-bold text-gray-900 text-xs truncate max-w-full mt-2">{leaderboard[2].name}</p>
                                        <p className="text-[10px] text-slate-400 font-medium">{leaderboard[2].roomsCount} rooms</p>
                                        <span className="font-mono font-black text-emerald-600 text-xs sm:text-sm mt-1">₹{leaderboard[2].earned}</span>
                                    </div>
                                </div>
                            )}

                            {/* Remaining Rankings (4 to 10) */}
                            <div className="space-y-2 pt-2">
                                {leaderboard.slice(3).map((item, idx) => (
                                    <div 
                                        key={item.userId}
                                        className={`p-3 rounded-2xl border flex items-center justify-between gap-3 text-xs transition-colors ${
                                            item.userId === user?.id 
                                                ? 'bg-orange-50/70 border-orange-200 ring-1 ring-orange-200' 
                                                : 'bg-slate-50/60 border-slate-200/60 hover:bg-slate-50'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <span className="w-6 text-center font-black text-slate-400 font-mono text-xs">
                                                #{idx + 4}
                                            </span>
                                            <div className="w-9 h-9 rounded-xl overflow-hidden bg-white border border-slate-200 flex-shrink-0 flex items-center justify-center font-bold text-slate-600">
                                                {item.image ? (
                                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <span>{item.name.charAt(0)}</span>
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="font-bold text-gray-900 truncate">{item.name}</p>
                                                <p className="text-[10px] text-slate-400 font-medium">{item.roomsCount} verified listings</p>
                                            </div>
                                        </div>

                                        <span className="font-mono font-black text-emerald-600 text-sm flex-shrink-0">
                                            ₹{item.earned}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 4: RULES & FAQ */}
                {activeTab === 'rules' && (
                    <div className="space-y-4 animate-in fade-in duration-200">
                        {/* Rules Card */}
                        <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-slate-200/70 shadow-sm space-y-4">
                            <h3 className="font-black text-gray-900 text-base flex items-center gap-2">
                                <ShieldCheck className="w-5 h-5 text-[#E83A30]" />
                                <span>Ambassador Guidelines & Rules</span>
                            </h3>

                            <div className="space-y-3 text-xs text-slate-600 leading-relaxed font-medium">
                                <div className="p-3.5 bg-orange-50/60 border border-orange-100 rounded-2xl">
                                    <strong className="text-orange-950 block font-bold mb-1">⚡ Fast 1-Hour Verification</strong>
                                    All submitted rooms are manually verified by our team in Sehore & Bhopal within 60 minutes. Make sure the landlord's contact number is active.
                                </div>
                                <div className="p-3.5 bg-slate-50 border border-slate-200/60 rounded-2xl">
                                    <strong className="text-slate-900 block font-bold mb-1">📸 Real Photos Only</strong>
                                    Take 5 clear, unblurred photos of the actual room, bathroom, and building entrance. Stock photos or internet downloads are rejected automatically.
                                </div>
                                <div className="p-3.5 bg-slate-50 border border-slate-200/60 rounded-2xl">
                                    <strong className="text-slate-900 block font-bold mb-1">🚫 No Duplicates</strong>
                                    Submitting already listed properties or fake phone numbers leads to permanent account suspension.
                                </div>
                                <div className="p-3.5 bg-emerald-50/60 border border-emerald-200/60 rounded-2xl">
                                    <strong className="text-emerald-950 block font-bold mb-1">💸 Instant UPI Withdrawals</strong>
                                    Once your balance reaches the minimum threshold (starts at ₹5 on listing #2), request a withdrawal with 1 tap. Payments are delivered straight to your UPI.
                                </div>
                            </div>

                            <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                                <p className="text-xs text-slate-500 font-medium">Need help with your listings or payout?</p>
                                <a
                                    href="https://wa.me/919340822602?text=Hi%20Kanelijo%20Team,%20I%20have%20a%20question%20about%20my%20Ambassador%20earnings"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-colors shadow-sm"
                                >
                                    <span>Contact Team on WhatsApp</span>
                                    <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    )
}
