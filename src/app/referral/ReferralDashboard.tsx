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

    // Name extraction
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

    const milestoneLadder = [
        { rooms: 1, totalEarned: 5 },
        { rooms: 2, totalEarned: 10 },
        { rooms: 3, totalEarned: 12 },
        { rooms: 5, totalEarned: 25 },
        { rooms: 10, totalEarned: 100 },
    ]

    const milestoneProgressPercent = Math.min(100, Math.round((stats.verifiedCount / 10) * 100))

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
            <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center bg-[var(--bg-canvas)] p-4">
                <div className="text-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[var(--border-subtle)] border-t-[#B24B2B] animate-spin mx-auto mb-3" />
                    <p className="text-[var(--text-secondary)] font-medium text-xs">Loading referrals...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-[calc(100vh-3.5rem)] bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-20 pt-5 sm:pt-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-5">

                {/* ── 1. HEADER ── */}
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-full overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex-shrink-0 flex items-center justify-center">
                            {userAvatar ? (
                                <img src={userAvatar} alt={resolvedName} className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-sm font-semibold text-[var(--text-primary)]">
                                    {resolvedName.charAt(0).toUpperCase()}
                                </span>
                            )}
                        </div>
                        <div className="min-w-0">
                            <h1 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)] tracking-[-0.02em] truncate">
                                {resolvedName}
                            </h1>
                            <p className="text-xs text-[var(--text-secondary)]">
                                Know an owner with a room to list? Earn ₹5 for your first verified referral and ₹100 total at ten.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                            onClick={handleRefresh}
                            disabled={isRefreshing}
                            className="h-9 w-9 inline-flex items-center justify-center rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                            title="Refresh data"
                            aria-label="Refresh"
                        >
                            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#B24B2B]' : ''}`} />
                        </button>

                        <Link
                            href="/list-room"
                            className="inline-flex items-center gap-1.5 h-9 px-4 bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-[#E5E4DF] rounded-full font-medium text-xs transition-colors whitespace-nowrap"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            <span>List Room</span>
                        </Link>
                    </div>
                </div>

                {/* ── 2. BALANCE & METRIC CARD ── */}
                <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-5 sm:p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Withdrawable Balance</span>
                                {profile?.upi_id && (
                                    <button
                                        onClick={handleCopyUpi}
                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] border border-[var(--border-subtle)] text-[11px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                                        title="Click to copy UPI ID"
                                    >
                                        <span>{profile.upi_id}</span>
                                        {copiedUpi ? <Check className="w-3 h-3 text-[#4B6B46] dark:text-[#8FB888]" /> : <Copy className="w-3 h-3 text-[var(--text-secondary)]" />}
                                    </button>
                                )}
                            </div>
                            <div className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] tracking-[-0.03em] mt-1 tabular-nums">
                                ₹{stats.withdrawable}
                            </div>
                        </div>

                        <div>
                            {stats.withdrawable >= minWithdraw ? (
                                <button
                                    onClick={handleWithdrawRequest}
                                    disabled={isWithdrawing}
                                    className="w-full sm:w-auto h-10 inline-flex items-center justify-center gap-2 bg-[#B24B2B] hover:bg-[#9C3F23] text-white font-medium px-5 rounded-full text-xs transition-colors disabled:opacity-50 tabular-nums"
                                >
                                    <ArrowRight className="w-3.5 h-3.5" />
                                    <span>{isWithdrawing ? 'Processing...' : `Withdraw ₹${stats.withdrawable}`}</span>
                                </button>
                            ) : (
                                <div className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-left sm:text-right">
                                    <span className="text-[11px] text-[var(--text-secondary)] block tabular-nums">
                                        Min. payout: <strong className="text-[var(--text-primary)]">₹{minWithdraw}</strong>
                                    </span>
                                    <span className="text-[10px] text-[var(--text-secondary)] block mt-0.5 tabular-nums">
                                        ₹{Math.max(0, minWithdraw - stats.withdrawable)} needed to unlock
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {withdrawMessage && (
                        <div className="p-3 bg-[var(--tint-sage)] border border-[#B5C8B2]/45 rounded-xl text-xs text-[#4B6B46] dark:text-[#8FB888] font-medium flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                            <span>{withdrawMessage}</span>
                        </div>
                    )}
                    {withdrawError && (
                        <div className="p-3 bg-[#FDF2F2] dark:bg-[#2A1717] border border-[#E6B8B8] dark:border-[#633232] rounded-xl text-xs text-[#B43B3B] dark:text-[#F28B82] font-medium flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                            <span>{withdrawError}</span>
                        </div>
                    )}
                    {stats.pendingPayouts > 0 && (
                        <div className="p-3 bg-[var(--tint-amber)] border border-[#DFC68E]/45 rounded-xl text-xs text-[#9A6B16] dark:text-[#DEC07D] font-medium flex items-center justify-between tabular-nums">
                            <span>Payout of ₹{stats.pendingPayouts} is being processed.</span>
                            <span className="text-[10px] uppercase font-semibold bg-white/70 dark:bg-black/25 px-2 py-0.5 rounded-full">
                                Processing
                            </span>
                        </div>
                    )}

                    {/* 4 Metric Rows */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-4 border-t border-[var(--border-subtle)]">
                        <div className="bg-[var(--bg-canvas)] rounded-xl p-3 border border-[var(--border-subtle)]">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block">Total Earned</span>
                            <span className="text-base sm:text-lg font-semibold text-[var(--text-primary)] mt-0.5 block tabular-nums">₹{stats.totalEarned}</span>
                        </div>
                        <div className="bg-[var(--bg-canvas)] rounded-xl p-3 border border-[var(--border-subtle)]">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block">In Review</span>
                            <span className="text-base sm:text-lg font-semibold text-[#9A6B16] dark:text-[#DEC07D] mt-0.5 block tabular-nums">₹{stats.pendingWallet}</span>
                        </div>
                        <div className="bg-[var(--bg-canvas)] rounded-xl p-3 border border-[var(--border-subtle)]">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block">Verified</span>
                            <span className="text-base sm:text-lg font-semibold text-[#4B6B46] dark:text-[#8FB888] mt-0.5 block tabular-nums">{stats.verifiedCount}</span>
                        </div>
                        <div className="bg-[var(--bg-canvas)] rounded-xl p-3 border border-[var(--border-subtle)]">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block">Submitted</span>
                            <span className="text-base sm:text-lg font-semibold text-[var(--text-primary)] mt-0.5 block tabular-nums">{stats.totalListed}</span>
                        </div>
                    </div>
                </div>

                {/* ── 3. SOFT PEACH MILESTONES CARD ── */}
                <div className="bg-[var(--tint-peach)] rounded-2xl border border-[#D99B84]/30 p-5 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[var(--text-primary)]">Milestones</span>
                        <span className="text-[var(--text-secondary)] tabular-nums font-medium">{stats.verifiedCount} / 10 verified</span>
                    </div>

                    <div className="w-full bg-white/75 dark:bg-black/25 border border-[#D99B84]/25 h-2 rounded-full overflow-hidden">
                        <div
                            className="bg-[#B24B2B] h-full rounded-full transition-all duration-500"
                            style={{ width: `${milestoneProgressPercent}%` }}
                        />
                    </div>

                    <div className="grid grid-cols-5 gap-1.5 text-center pt-1">
                        {milestoneLadder.map((tier) => {
                            const isReached = stats.verifiedCount >= tier.rooms
                            return (
                                <div
                                    key={tier.rooms}
                                    className={`py-2 px-1 rounded-xl border text-center transition-colors ${
                                        isReached
                                            ? 'bg-[var(--tint-sage)] border-[#B5C8B2]/50 text-[#4B6B46] dark:text-[#8FB888]'
                                            : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                                    }`}
                                >
                                    <span className="block text-[10px] font-medium truncate tabular-nums">{tier.rooms} {tier.rooms === 1 ? 'room' : 'rooms'}</span>
                                    <span className={`block text-xs font-semibold tabular-nums mt-0.5 ${isReached ? 'text-[#4B6B46] dark:text-[#8FB888]' : 'text-[var(--text-primary)]'}`}>
                                        ₹{tier.totalEarned}
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* ── 4. SEGMENTED TABS ── */}
                <div className="flex items-center gap-1 p-1 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl text-xs font-medium">
                    <button
                        onClick={() => setActiveTab('listings')}
                        className={`flex-1 h-8 px-3 rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                            activeTab === 'listings'
                                ? 'bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] font-semibold'
                                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                    >
                        <span>Listings</span>
                        <span className="text-[10px] opacity-70 tabular-nums">({rooms.length})</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('wallet')}
                        className={`flex-1 h-8 px-3 rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                            activeTab === 'wallet'
                                ? 'bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] font-semibold'
                                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                    >
                        <span>Transactions</span>
                        <span className="text-[10px] opacity-70 tabular-nums">({payouts.length})</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('leaderboard')}
                        className={`flex-1 h-8 px-3 rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                            activeTab === 'leaderboard'
                                ? 'bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] font-semibold'
                                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                    >
                        <span>Leaderboard</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('rules')}
                        className={`flex-1 h-8 px-3 rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                            activeTab === 'rules'
                                ? 'bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] font-semibold'
                                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                    >
                        <span>Rules</span>
                    </button>
                </div>

                {/* ── 5. TAB CONTENT PANELS ── */}

                {/* TAB 1: LISTINGS */}
                {activeTab === 'listings' && (
                    <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-1.5 flex-wrap">
                                <button
                                    onClick={() => setRoomFilter('all')}
                                    className={`h-8 px-3.5 rounded-full text-xs font-medium transition-colors tabular-nums ${
                                        roomFilter === 'all'
                                            ? 'bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413]'
                                            : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                    }`}
                                >
                                    All ({rooms.length})
                                </button>
                                <button
                                    onClick={() => setRoomFilter('verified')}
                                    className={`h-8 px-3.5 rounded-full text-xs font-medium transition-colors tabular-nums ${
                                        roomFilter === 'verified'
                                            ? 'bg-[#4B6B46] text-white'
                                            : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                    }`}
                                >
                                    Verified ({stats.verifiedCount})
                                </button>
                                <button
                                    onClick={() => setRoomFilter('pending')}
                                    className={`h-8 px-3.5 rounded-full text-xs font-medium transition-colors tabular-nums ${
                                        roomFilter === 'pending'
                                            ? 'bg-[#B24B2B] text-white'
                                            : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                    }`}
                                >
                                    In Review ({stats.pendingVerification})
                                </button>
                                <button
                                    onClick={() => setRoomFilter('rejected')}
                                    className={`h-8 px-3.5 rounded-full text-xs font-medium transition-colors tabular-nums ${
                                        roomFilter === 'rejected'
                                            ? 'bg-[#B43B3B] text-white'
                                            : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                    }`}
                                >
                                    Rejected ({rooms.filter(r => r.status === 'Rejected').length})
                                </button>
                            </div>
                        </div>

                        {filteredRooms.length === 0 ? (
                            <div className="bg-[var(--bg-surface)] rounded-2xl p-8 text-center border border-[var(--border-subtle)]">
                                <p className="text-[var(--text-secondary)] font-medium text-xs">No listings yet.</p>
                                <Link
                                    href="/list-room"
                                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#B24B2B] dark:text-[#E07A5B] hover:underline"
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
                                            className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] overflow-hidden transition-colors"
                                        >
                                            <div
                                                onClick={() => setExpandedRoomId(isExpanded ? null : room.id)}
                                                className="p-3.5 sm:p-4 flex items-center justify-between gap-3 cursor-pointer select-none hover:bg-[var(--bg-canvas)]/60"
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className="w-12 h-12 rounded-xl bg-[var(--bg-canvas)] overflow-hidden flex-shrink-0 border border-[var(--border-subtle)]">
                                                        {room.images?.[0] ? (
                                                            <img src={room.images[0]} alt={room.title} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-[var(--text-secondary)] text-xs">No img</div>
                                                        )}
                                                    </div>

                                                    <div className="min-w-0">
                                                        <h3 className="font-semibold text-[var(--text-primary)] text-sm truncate">
                                                            {room.title}
                                                        </h3>
                                                        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] mt-0.5">
                                                            <span className="tabular-nums font-semibold text-[var(--text-primary)]">₹{room.rent_monthly}/mo</span>
                                                            <span>•</span>
                                                            <span className="truncate flex items-center gap-0.5">
                                                                <MapPin className="w-3 h-3 text-[#B24B2B] dark:text-[#E07A5B] flex-shrink-0" />
                                                                <span>{room.landmark || room.address || 'Address provided'}</span>
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2.5 flex-shrink-0">
                                                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                                                        isVerified
                                                            ? 'bg-[var(--tint-sage)] text-[#4B6B46] dark:text-[#8FB888] border-[#B5C8B2]/45'
                                                            : isRejected
                                                            ? 'bg-[#FDF2F2] dark:bg-[#2A1717] text-[#B43B3B] dark:text-[#F28B82] border-[#E6B8B8] dark:border-[#633232]'
                                                            : 'bg-[var(--tint-amber)] text-[#9A6B16] dark:text-[#DEC07D] border-[#DFC68E]/45'
                                                    }`}>
                                                        {isVerified ? 'Verified' : isRejected ? 'Rejected' : 'In Review'}
                                                    </span>

                                                    <div className="text-[var(--text-secondary)]">
                                                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                                    </div>
                                                </div>
                                            </div>

                                            {isExpanded && (
                                                <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 space-y-3 text-xs">
                                                    {isRejected && (
                                                        <div className="p-3 bg-[#FDF2F2] dark:bg-[#2A1717] border border-[#E6B8B8] dark:border-[#633232] rounded-xl text-[#B43B3B] dark:text-[#F28B82]">
                                                            <strong className="block font-semibold mb-0.5">Reason for rejection:</strong>
                                                            <p>{room.denial_reason || 'Listing did not pass manual verification.'}</p>
                                                        </div>
                                                    )}

                                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                                        <div className="bg-[var(--bg-surface)] p-2.5 rounded-xl border border-[var(--border-subtle)]">
                                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block">Security Deposit</span>
                                                            <span className="font-semibold text-[var(--text-primary)] tabular-nums">₹{room.security_deposit || '0'}</span>
                                                        </div>
                                                        <div className="bg-[var(--bg-surface)] p-2.5 rounded-xl border border-[var(--border-subtle)]">
                                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block">Property Type</span>
                                                            <span className="font-semibold text-[var(--text-primary)] capitalize">{room.room_type || 'Room'}</span>
                                                        </div>
                                                    </div>

                                                    <div className="bg-[var(--bg-surface)] p-2.5 rounded-xl border border-[var(--border-subtle)]">
                                                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block mb-0.5">Address</span>
                                                        <p className="text-[var(--text-primary)] leading-relaxed">{room.address}</p>
                                                    </div>

                                                    {room.description && (
                                                        <div className="bg-[var(--bg-surface)] p-2.5 rounded-xl border border-[var(--border-subtle)]">
                                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block mb-0.5">Description</span>
                                                            <p className="text-[var(--text-secondary)] leading-relaxed">{room.description}</p>
                                                        </div>
                                                    )}

                                                    {room.images && room.images.length > 0 && (
                                                        <div>
                                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block mb-1.5 tabular-nums">Photos ({room.images.length})</span>
                                                            <div className="grid grid-cols-5 gap-1.5">
                                                                {room.images.map((img: string, idx: number) => (
                                                                    <div key={idx} className="aspect-square rounded-lg overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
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
                                                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B24B2B] dark:text-[#E07A5B] hover:underline"
                                                            >
                                                                <span>View listing</span>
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
                        <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-4 sm:p-5">
                            <h3 className="font-semibold text-[11px] uppercase tracking-wider text-[var(--text-secondary)] mb-3">
                                Payout Account
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                                <div className="bg-[var(--bg-canvas)] p-3 rounded-xl border border-[var(--border-subtle)]">
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block">UPI ID</span>
                                    <span className="font-mono font-semibold text-[var(--text-primary)] truncate block mt-0.5">{profile.upi_id}</span>
                                </div>
                                <div className="bg-[var(--bg-canvas)] p-3 rounded-xl border border-[var(--border-subtle)]">
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block">PhonePe Number</span>
                                    <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums truncate block mt-0.5">{profile.phonepe_number || 'N/A'}</span>
                                </div>
                                <div className="bg-[var(--bg-canvas)] p-3 rounded-xl border border-[var(--border-subtle)]">
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] block">Account Holder</span>
                                    <span className="font-semibold text-[var(--text-primary)] truncate block mt-0.5">{profile.bank_account_name}</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-4 sm:p-5 space-y-3">
                            <h3 className="font-semibold text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                                Transaction History
                            </h3>

                            {payouts.length === 0 ? (
                                <p className="text-[var(--text-secondary)] text-xs py-6 text-center">No transactions yet.</p>
                            ) : (
                                <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-xl overflow-hidden bg-[var(--bg-canvas)]">
                                    {payouts.map((t, idx) => {
                                        const isWithdrawal = t.type === 'withdrawal'
                                        const isCompleted = t.status === 'completed'
                                        const isRejected = t.status === 'rejected'

                                        return (
                                            <div key={idx} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                                                <div>
                                                    <p className="font-semibold text-[var(--text-primary)]">
                                                        {isWithdrawal ? 'Withdrawal' : 'Milestone Credit'}
                                                    </p>
                                                    <p className="text-[11px] text-[var(--text-secondary)] tabular-nums mt-0.5">
                                                        {new Date(t.created_at).toLocaleDateString('en-IN', {
                                                            day: 'numeric',
                                                            month: 'short',
                                                            year: 'numeric'
                                                        })}
                                                    </p>
                                                </div>

                                                <div className="text-right">
                                                    <span className={`tabular-nums font-semibold ${isWithdrawal ? 'text-[var(--text-primary)]' : 'text-[#4B6B46] dark:text-[#8FB888]'}`}>
                                                        {isWithdrawal ? `-₹${t.amount}` : `+₹${t.amount}`}
                                                    </span>
                                                    <span className={`block text-[10px] font-semibold mt-0.5 ${
                                                        isCompleted
                                                            ? 'text-[#4B6B46] dark:text-[#8FB888]'
                                                            : isRejected
                                                            ? 'text-[#B43B3B] dark:text-[#F28B82]'
                                                            : 'text-[#9A6B16] dark:text-[#DEC07D]'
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
                            <div className="bg-[var(--tint-peach)] border border-[#D99B84]/30 rounded-xl p-3.5 flex items-center justify-between text-xs">
                                <span className="font-medium text-[var(--text-secondary)]">
                                    Your Rank: <strong className="text-[#B24B2B] dark:text-[#E07A5B] font-semibold tabular-nums">#{userRank}</strong>
                                </span>
                                <span className="tabular-nums font-semibold text-[var(--text-primary)]">
                                    {stats.verifiedCount} verified • ₹{stats.totalEarned} earned
                                </span>
                            </div>
                        )}

                        <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-4 sm:p-5 space-y-3">
                            <h3 className="font-semibold text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                                Top Referrers
                            </h3>

                            <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-xl overflow-hidden bg-[var(--bg-canvas)]">
                                {leaderboard.map((item, idx) => (
                                    <div
                                        key={item.userId}
                                        className={`p-3 flex items-center justify-between gap-3 text-xs transition-colors ${
                                            item.userId === user?.id
                                                ? 'bg-[var(--tint-peach)]'
                                                : ''
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <span className="w-6 text-center font-semibold text-[var(--text-secondary)] tabular-nums text-xs">
                                                #{idx + 1}
                                            </span>
                                            <div className="w-8 h-8 rounded-full overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex-shrink-0 flex items-center justify-center font-semibold text-[var(--text-primary)] text-xs">
                                                {item.image ? (
                                                    <img src={item.image} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    <span>{item.name.charAt(0)}</span>
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="font-semibold text-[var(--text-primary)] truncate">{item.name}</p>
                                                <p className="text-[11px] text-[var(--text-secondary)] tabular-nums">{item.roomsCount} verified listings</p>
                                            </div>
                                        </div>

                                        <span className="tabular-nums font-semibold text-[#4B6B46] dark:text-[#8FB888]">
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
                    <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-5 space-y-4 text-xs">
                        <h3 className="font-semibold text-[var(--text-primary)] text-sm">Program guidelines</h3>

                        <div className="space-y-2.5 text-[var(--text-secondary)] leading-relaxed">
                            <div className="p-3 bg-[var(--bg-canvas)] rounded-xl border border-[var(--border-subtle)]">
                                <strong className="text-[var(--text-primary)] block font-semibold mb-0.5">1. Quick verification</strong>
                                Listings are checked by our team within 1 hour. Make sure the owner&apos;s phone number works.
                            </div>
                            <div className="p-3 bg-[var(--bg-canvas)] rounded-xl border border-[var(--border-subtle)]">
                                <strong className="text-[var(--text-primary)] block font-semibold mb-0.5">2. Real photos</strong>
                                Upload 5 clear photos of the room. Duplicate or stock photos are rejected.
                            </div>
                            <div className="p-3 bg-[var(--bg-canvas)] rounded-xl border border-[var(--border-subtle)]">
                                <strong className="text-[var(--text-primary)] block font-semibold mb-0.5">3. Owner permission</strong>
                                Only submit real rooms with the owner&apos;s permission.
                            </div>
                            <div className="p-3 bg-[var(--bg-canvas)] rounded-xl border border-[var(--border-subtle)]">
                                <strong className="text-[var(--text-primary)] block font-semibold mb-0.5">4. Direct UPI payouts</strong>
                                Earnings are sent to your saved UPI ID once the minimum threshold is met.
                            </div>
                        </div>

                        <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
                            <span className="text-[var(--text-secondary)] text-xs">Need help?</span>
                            <a
                                href="https://wa.me/919340822602"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#4B6B46] dark:text-[#8FB888] hover:underline"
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
