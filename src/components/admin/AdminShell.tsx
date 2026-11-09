'use client'

import React, { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import {
    LayoutDashboard, Users, Home, ShoppingBag, BookOpen, 
    CreditCard, ShieldAlert, Activity, Database, Flame,
    IndianRupee, Globe, LogOut, ChevronRight, Star,
    CheckCircle2, XCircle, Trash2, Zap, BarChart3,
    Clock, TrendingUp, Package
} from 'lucide-react'
import DeleteUserButton from './DeleteUserButton'
import DeleteEntityButton from './DeleteEntityButton'
import GenerateCodeButton from './GenerateCodeButton'
import ToggleFeaturedButton from './ToggleFeaturedButton'
import AdminRoomApproval from './AdminRoomApproval'

// ─── Types ───────────────────────────────────────────────────────────────────
interface AdminShellProps {
    stats: {
        studentCount: number
        ownerCount: number
        roomCount: number
        libraryCount: number
        shopCount: number
        unlockCount: number
        totalRevenue: number
        paymentRevenue: number
        unlockRevenue: number
        transactionCount: number
    }
    allTransactions: any[]
    allListings: any[]
    recentUsers: any[]
    pendingRooms: any[]
    adminUser: { email?: string; id: string }
}

// ─── Sidebar Nav Items ────────────────────────────────────────────────────────
const NAV_ITEMS = [
    { id: 'overview',     label: 'Overview',         icon: LayoutDashboard,  badge: null },
    { id: 'pending',      label: 'Pending Reviews',  icon: ShieldAlert,      badge: 'pending' },
    { id: 'listings',     label: 'All Listings',     icon: Home,             badge: null },
    { id: 'users',        label: 'User Directory',   icon: Users,            badge: null },
    { id: 'transactions', label: 'Transactions',     icon: CreditCard,       badge: null },
    { id: 'bot-docs',     label: 'Bot & Passcodes',  icon: Flame,            badge: null },
]

// ─── Quick Action Cards for Overview ─────────────────────────────────────────
function QuickAction({ icon: Icon, label, color, onClick }: {
    icon: any; label: string; color: string; onClick: () => void
}) {
    return (
        <button
            onClick={onClick}
            className={`flex flex-col items-center justify-center gap-3 p-6 rounded-2xl border transition-all hover:scale-105 active:scale-95 cursor-pointer group ${color}`}
        >
            <Icon className="w-7 h-7 transition-transform group-hover:scale-110" />
            <span className="text-xs font-bold text-center leading-tight">{label}</span>
        </button>
    )
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatTile({ label, value, sub, icon: Icon, color, iconColor }: {
    label: string; value: string | number; sub?: string; icon: any; color: string; iconColor: string
}) {
    return (
        <div className={`rounded-2xl p-5 flex items-center gap-4 bg-white border border-gray-100 shadow-sm ${color}`}>
            <div className={`p-3 rounded-xl ${iconColor}`}>
                <Icon className="w-5 h-5" />
            </div>
            <div>
                <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">{label}</p>
                <p className="text-gray-900 text-2xl font-black">{value}</p>
                {sub && <p className="text-gray-400 text-[10px] font-medium mt-0.5">{sub}</p>}
            </div>
        </div>
    )
}

// ─── Role Badge ───────────────────────────────────────────────────────────────
function RoleBadge({ role }: { role: string }) {
    const map: Record<string, string> = {
        admin:    'bg-red-50 text-red-700 border border-red-100',
        owner:    'bg-orange-50 text-orange-700 border border-orange-100',
        referrer: 'bg-purple-50 text-purple-700 border border-purple-100',
        student:  'bg-blue-50 text-blue-700 border border-blue-100',
    }
    return (
        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${map[role] || map.student}`}>
            {role || 'student'}
        </span>
    )
}

// ─── Section Header ───────────────────────────────────────────────────────────
function SectionHeader({ icon: Icon, title, count }: { icon: any; title: string; count?: number }) {
    return (
        <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-xl bg-gray-100 border border-gray-200/60">
                <Icon className="w-5 h-5 text-[#E83A30]" />
            </div>
            <div>
                <h2 className="text-gray-900 font-black text-xl tracking-tight">{title}</h2>
                {count !== undefined && (
                    <p className="text-gray-400 text-xs font-bold mt-0.5">{count} records</p>
                )}
            </div>
        </div>
    )
}

// ─── Main Shell ───────────────────────────────────────────────────────────────
export default function AdminShell({ stats, allTransactions, allListings, recentUsers, pendingRooms, adminUser }: AdminShellProps) {
    const [activeView, setActiveView] = useState('overview')
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

    const [pendingList, setPendingList] = useState<any[]>(pendingRooms || [])
    const [liveAlert, setLiveAlert] = useState<{ title: string; id: string } | null>(null)
    const [isLiveActive, setIsLiveActive] = useState(true)

    const pendingCount = pendingList.length

    const handleRoomStatusUpdate = (roomId: string, newStatus: 'Available' | 'Rejected') => {
        setPendingList(prev => prev.filter(r => r.id !== roomId))
    }

    // Real-time Supabase Subscription for live referral room submissions
    useEffect(() => {
        const supabase = createClient()

        const channel = supabase
            .channel('admin-realtime-pending-rooms')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'rooms'
                },
                async (payload) => {
                    if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
                        const row = payload.new as any
                        const isPending = ['pending', 'pending review'].includes((row.status || '').toLowerCase())

                        if (isPending) {
                            const { data: fullRoom } = await supabase
                                .from('rooms')
                                .select('id, title, description, rent_monthly, security_deposit, room_type, tenant_type, address, landmark, amenities, images, owner_name, owner_phone, created_at, owner_id, profiles!owner_id(full_name, phone, email), referrer_profiles!owner_id(upi_id, phonepe_number, bank_account_name)')
                                .eq('id', row.id)
                                .single()

                            if (fullRoom) {
                                setPendingList(prev => {
                                    const exists = prev.some(r => r.id === fullRoom.id)
                                    if (exists) {
                                        return prev.map(r => r.id === fullRoom.id ? fullRoom : r)
                                    }
                                    return [fullRoom, ...prev]
                                })
                                setLiveAlert({ title: fullRoom.title, id: fullRoom.id })
                            }
                        } else {
                            setPendingList(prev => prev.filter(r => r.id !== row.id))
                        }
                    } else if (payload.eventType === 'DELETE') {
                        setPendingList(prev => prev.filter(r => r.id !== (payload.old as any).id))
                    }
                }
            )
            .subscribe((status) => {
                if (status === 'SUBSCRIBED') {
                    setIsLiveActive(true)
                }
            })

        return () => {
            supabase.removeChannel(channel)
        }
    }, [])

    return (
        <div className="flex h-full bg-[#f8f9fa] overflow-hidden font-sans">
            {/* ── Left Sidebar (Milk White) ─────────────────────────── */}
            <aside className={`flex flex-col bg-white border-r border-gray-200/80 transition-all duration-300 flex-shrink-0 ${sidebarCollapsed ? 'w-16' : 'w-60'}`}>
                {/* Logo / Brand */}
                <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-100">
                    <div className="w-8 h-8 bg-[#E83A30] rounded-lg flex items-center justify-center flex-shrink-0">
                        <Zap className="w-4 h-4 text-white" />
                    </div>
                    {!sidebarCollapsed && (
                        <div className="overflow-hidden">
                            <p className="text-gray-950 font-black text-sm leading-none">Kanelijo</p>
                            <p className="text-gray-400 text-[10px] font-bold mt-0.5">Admin Console</p>
                        </div>
                    )}
                    <button
                        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                        className="ml-auto text-gray-400 hover:text-gray-950 transition-colors flex-shrink-0"
                    >
                        <ChevronRight className={`w-4 h-4 transition-transform duration-300 ${sidebarCollapsed ? '' : 'rotate-180'}`} />
                    </button>
                </div>

                {/* Status indicator */}
                {!sidebarCollapsed && (
                    <div className="mx-3 mt-3 mb-1 px-3 py-2 rounded-xl bg-green-50 border border-green-150 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-550 animate-pulse flex-shrink-0 bg-green-600" />
                        <span className="text-green-700 text-[10px] font-bold uppercase tracking-wider">System Healthy</span>
                    </div>
                )}

                {/* Nav Links */}
                <nav className="flex-1 px-2 py-3 space-y-1 overflow-y-auto">
                    {NAV_ITEMS.map(item => {
                        const Icon = item.icon
                        const isActive = activeView === item.id
                        const badgeCount = item.badge === 'pending' ? pendingCount : null

                        return (
                            <button
                                key={item.id}
                                onClick={() => setActiveView(item.id)}
                                title={sidebarCollapsed ? item.label : undefined}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group text-left ${
                                    isActive
                                        ? 'bg-[#E83A30]/5 text-[#E83A30] border border-[#E83A30]/10 font-bold'
                                        : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50 border border-transparent'
                                }`}
                            >
                                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-[#E83A30]' : 'text-gray-400 group-hover:text-gray-650'}`} />
                                {!sidebarCollapsed && (
                                    <>
                                        <span className="text-sm font-bold flex-1">{item.label}</span>
                                        {badgeCount !== null && badgeCount > 0 && (
                                            <span className="ml-auto bg-[#E83A30] text-white text-[10px] font-black px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                                                {badgeCount}
                                            </span>
                                        )}
                                    </>
                                )}
                                {sidebarCollapsed && badgeCount !== null && badgeCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-[#E83A30] text-white text-[8px] font-black w-4 h-4 flex items-center justify-center rounded-full">
                                        {badgeCount}
                                    </span>
                                )}
                            </button>
                        )
                    })}

                    {/* Divider */}
                    <div className="border-t border-gray-100 my-2" />

                    {/* External Links */}
                    {!sidebarCollapsed && (
                        <>
                            <a href="https://vercel.com/kanelijo" target="_blank" rel="noopener noreferrer"
                               className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:text-gray-900 hover:bg-gray-50 transition-all text-left">
                                <Globe className="w-4 h-4 flex-shrink-0" />
                                <span className="text-sm font-bold">Vercel</span>
                                <ChevronRight className="w-3 h-3 ml-auto opacity-40" />
                            </a>
                            <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer"
                               className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:text-gray-900 hover:bg-gray-50 transition-all text-left">
                                <Database className="w-4 h-4 flex-shrink-0" />
                                <span className="text-sm font-bold">Supabase</span>
                                <ChevronRight className="w-3 h-3 ml-auto opacity-40" />
                            </a>
                        </>
                    )}
                </nav>

                {/* Bottom User Info */}
                <div className={`border-t border-gray-100 p-3 flex items-center gap-3 ${sidebarCollapsed ? 'justify-center' : ''}`}>
                    <div className="w-8 h-8 rounded-lg bg-[#E83A30]/10 border border-[#E83A30]/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-[#E83A30] text-xs font-black">A</span>
                    </div>
                    {!sidebarCollapsed && (
                        <div className="overflow-hidden flex-1">
                            <p className="text-gray-900 text-xs font-bold truncate">Admin</p>
                            <p className="text-gray-400 text-[10px] truncate">{adminUser?.email || 'founder@kanelijo.com'}</p>
                        </div>
                    )}
                </div>
            </aside>

            {/* ── Main Content (Milk White) ────────────────────────── */}
            <main className="flex-1 overflow-y-auto">
                {/* Top Bar */}
                <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-xl border-b border-gray-200/60 px-6 py-3 flex items-center justify-between">
                    <div>
                        <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Kanelijo Admin</p>
                        <h1 className="text-gray-900 font-black text-base tracking-tight">
                            {NAV_ITEMS.find(n => n.id === activeView)?.label || 'Overview'}
                        </h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 bg-gray-150 border border-gray-200 px-3 py-1.5 rounded-xl bg-gray-50">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-600 animate-pulse" />
                            <span className="text-gray-500 text-xs font-bold">Production · v1.0</span>
                        </div>
                    </div>
                </header>

                <div className="p-6 lg:p-8">
                    {/* ═══ OVERVIEW ═══════════════════════════════════════ */}
                    {activeView === 'overview' && (
                        <div className="space-y-8">
                            {/* Revenue Hero Card (Vibrant Accent Gradient) */}
                            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#E83A30] to-[#f46830] p-8 text-white shadow-md border border-transparent">
                                <div className="absolute top-0 right-0 opacity-10 pointer-events-none">
                                    <IndianRupee className="w-64 h-64 -mt-10 -mr-10" />
                                </div>
                                <p className="text-white/80 text-xs font-bold uppercase tracking-widest mb-2">Total Lifetime Revenue</p>
                                <div className="flex items-end gap-3">
                                    <h2 className="text-white text-6xl font-black tracking-tighter">
                                        ₹{stats.totalRevenue.toLocaleString()}
                                    </h2>
                                    <span className="text-white/90 text-sm font-bold mb-2 flex items-center gap-1">
                                        <TrendingUp className="w-4 h-4" /> Live
                                    </span>
                                </div>
                                <div className="flex gap-4 mt-6">
                                    <div className="bg-white/10 border border-white/20 px-4 py-2 rounded-xl">
                                        <p className="text-white/70 text-[10px] uppercase tracking-wider font-bold">Transactions</p>
                                        <p className="text-white font-black text-lg">{stats.transactionCount}</p>
                                    </div>
                                    <div className="bg-white/10 border border-white/20 px-4 py-2 rounded-xl">
                                        <p className="text-white/70 text-[10px] uppercase tracking-wider font-bold">Unlocks ₹</p>
                                        <p className="text-white font-black text-lg">₹{stats.unlockRevenue}</p>
                                    </div>
                                    <div className="bg-white/10 border border-white/20 px-4 py-2 rounded-xl">
                                        <p className="text-white/70 text-[10px] uppercase tracking-wider font-bold">Payments ₹</p>
                                        <p className="text-white font-black text-lg">₹{stats.paymentRevenue}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Stat Tiles */}
                            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
                                <StatTile label="Students" value={stats.studentCount} icon={Users} color="hover:border-blue-200" iconColor="bg-blue-50 text-blue-600" />
                                <StatTile label="Owners" value={stats.ownerCount} icon={Home} color="hover:border-orange-200" iconColor="bg-orange-50 text-orange-600" />
                                <StatTile label="Rooms Listed" value={stats.roomCount} icon={Package} color="hover:border-green-200" iconColor="bg-green-50 text-green-600" />
                                <StatTile label="Unlocks" value={stats.unlockCount} sub="₹9 each" icon={Activity} color="hover:border-pink-200" iconColor="bg-pink-50 text-pink-600" />
                                <StatTile label="Shops+Libs" value={stats.libraryCount + stats.shopCount} icon={ShoppingBag} color="hover:border-purple-200" iconColor="bg-purple-50 text-purple-600" />
                            </div>

                            {/* Quick Actions Grid */}
                            <div>
                                <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-4">Quick Actions</p>
                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                                    <QuickAction icon={ShieldAlert} label="Review Pending Listings" color="bg-orange-50/70 border-orange-100 hover:border-orange-300 text-orange-700 hover:bg-orange-100/30" onClick={() => setActiveView('pending')} />
                                    <QuickAction icon={Users} label="Manage Users" color="bg-blue-50/70 border-blue-100 hover:border-blue-300 text-blue-700 hover:bg-blue-100/30" onClick={() => setActiveView('users')} />
                                    <QuickAction icon={Home} label="All Listings" color="bg-green-50/70 border-green-100 hover:border-green-300 text-green-700 hover:bg-green-100/30" onClick={() => setActiveView('listings')} />
                                    <QuickAction icon={CreditCard} label="Transactions" color="bg-purple-50/70 border-purple-100 hover:border-purple-300 text-purple-700 hover:bg-purple-100/30" onClick={() => setActiveView('transactions')} />
                                    <QuickAction icon={BarChart3} label="Analytics" color="bg-white border-gray-250 border-gray-200 text-gray-700 hover:bg-gray-50" onClick={() => window.open('https://vercel.com/kanelijo/kanelijo-v1-neww/analytics', '_blank')} />
                                </div>
                            </div>

                            {/* LIVE REFERRAL ROOM REVIEW REQUESTS QUEUE */}
                            <div className="bg-white border-2 border-orange-200/90 rounded-2xl p-6 shadow-sm">
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                                    <div className="flex items-center gap-2.5">
                                        <span className="relative flex h-3 w-3">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-3 w-3 bg-[#E83A30]"></span>
                                        </span>
                                        <h3 className="font-black text-gray-950 text-base">
                                            Live Referral Room Review Requests
                                        </h3>
                                        <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-orange-100 text-[#E83A30]">
                                            {pendingCount} Awaiting Review
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => setActiveView('pending')}
                                        className="text-xs font-bold text-[#E83A30] hover:underline flex items-center gap-1"
                                    >
                                        Open Full Review Deck ({pendingCount}) →
                                    </button>
                                </div>

                                {pendingList.length > 0 ? (
                                    <div className="space-y-4">
                                        {pendingList.slice(0, 3).map((room) => (
                                            <AdminRoomApproval
                                                key={room.id}
                                                room={room as any}
                                                onStatusChange={handleRoomStatusUpdate}
                                            />
                                        ))}
                                        {pendingList.length > 3 && (
                                            <button
                                                onClick={() => setActiveView('pending')}
                                                className="w-full py-3 text-center text-xs font-bold text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors border border-gray-200"
                                            >
                                                View all {pendingList.length} pending referral rooms in Review Deck →
                                            </button>
                                        )}
                                    </div>
                                ) : (
                                    <div className="py-8 text-center text-gray-400 text-xs font-bold flex items-center justify-center gap-2">
                                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                                        All caught up! Live sync is active and listening for new referral room submissions.
                                    </div>
                                )}
                            </div>

                            {/* Recent Transactions Preview */}
                            <div className="bg-white border border-gray-200/60 rounded-2xl overflow-hidden shadow-sm">
                                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                                    <span className="text-gray-900 font-black text-sm">Recent Transactions</span>
                                    <button onClick={() => setActiveView('transactions')} className="text-[#E83A30] text-xs font-bold hover:underline">View All →</button>
                                </div>
                                <div className="divide-y divide-gray-50">
                                    {allTransactions.slice(0, 5).map((tx, i) => (
                                        <div key={i} className="flex items-center justify-between px-6 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center">
                                                    <IndianRupee className="w-4 h-4 text-green-600" />
                                                </div>
                                                <div>
                                                    <p className="text-gray-900 text-sm font-bold">₹{tx.amount}</p>
                                                    <p className="text-gray-400 text-[10px]">{tx.type}</p>
                                                </div>
                                            </div>
                                            <span className="text-gray-500 text-xs font-semibold">
                                                {new Date(tx.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                                            </span>
                                        </div>
                                    ))}
                                    {allTransactions.length === 0 && (
                                        <div className="px-6 py-8 text-center text-gray-400 text-sm font-medium">No transactions yet</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ═══ PENDING REVIEWS ════════════════════════════════ */}
                    {activeView === 'pending' && (
                        <div className="space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
                                <SectionHeader icon={ShieldAlert} title="Pending Referrer Listings & Payouts" count={pendingCount} />
                                <div className="flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 bg-green-50 border border-green-200 text-green-700 rounded-xl text-xs font-bold">
                                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                    <span>Live Sync Active</span>
                                </div>
                            </div>

                            {pendingList && pendingList.length > 0 ? (
                                <div className="space-y-4">
                                    {pendingList.map((room) => (
                                        <AdminRoomApproval
                                            key={room.id}
                                            room={room as any}
                                            onStatusChange={handleRoomStatusUpdate}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-white border border-gray-200/60 rounded-2xl p-16 text-center shadow-sm">
                                    <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
                                    <h4 className="text-gray-900 font-black text-base mb-1">All Clear! No Pending Referral Listings</h4>
                                    <p className="text-gray-500 font-medium text-xs">New rooms submitted by students/referrers will appear here live in real-time.</p>
                                </div>
                            )}
                        </div>
                    )}
                    {/* ═══ ALL LISTINGS ════════════════════════════════════ */}
                    {activeView === 'listings' && (
                        <div>
                            <SectionHeader icon={Home} title="All Listings" count={allListings.length} />
                            <div className="bg-white border border-gray-200/60 rounded-2xl overflow-hidden shadow-sm">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-gray-150 border-gray-100 bg-gray-50/50">
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Property</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Type</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Owner</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Location</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Published</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest text-center">Featured</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {allListings.map((entity, i) => (
                                                <tr key={i} className="hover:bg-gray-55/50 hover:bg-gray-50/30 transition-colors">
                                                    <td className="px-6 py-4 text-gray-900 font-bold text-sm max-w-[180px] truncate">{entity.title}</td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                                                            entity.type === 'Room' ? 'bg-green-50 text-green-700 border border-green-100' :
                                                            entity.type === 'Library' ? 'bg-purple-50 text-purple-700 border border-purple-100' :
                                                            'bg-orange-50 text-orange-700 border border-orange-100'
                                                        }`}>
                                                            {entity.type}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-600 text-sm font-bold">{(entity.profiles as any)?.full_name || 'Anon'}</td>
                                                    <td className="px-6 py-4 text-gray-400 text-xs font-semibold">{entity.landmark || '—'}</td>
                                                    <td className="px-6 py-4 text-gray-400 text-xs font-semibold whitespace-nowrap">
                                                        {new Date(entity.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        {entity.type === 'Room' && (
                                                            <ToggleFeaturedButton roomId={entity.id} initialFeatured={!!(entity as any).is_featured} />
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <div className="flex items-center justify-end gap-1">
                                                            {entity.type === 'Room' && <GenerateCodeButton roomId={entity.id} />}
                                                            <DeleteEntityButton
                                                                entityId={entity.id}
                                                                entityName={entity.title}
                                                                table={entity.type === 'Room' ? 'rooms' : entity.type === 'Library' ? 'libraries' : 'shops'}
                                                            />
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {allListings.length === 0 && (
                                        <div className="py-16 text-center text-gray-400 font-medium">No listings yet</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ═══ USER DIRECTORY ══════════════════════════════════ */}
                    {activeView === 'users' && (
                        <div>
                            <SectionHeader icon={Users} title="User Directory" count={recentUsers?.length} />
                            <div className="bg-white border border-gray-200/60 rounded-2xl overflow-hidden shadow-sm">
                                <div className="overflow-x-auto max-h-[70vh] overflow-y-auto">
                                    <table className="w-full text-left">
                                        <thead className="sticky top-0 bg-white z-10 border-b border-gray-150 bg-gray-50/50">
                                            <tr>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">User</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Role</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Phone</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Joined</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {(recentUsers || []).map((u, i) => (
                                                <tr key={i} className="hover:bg-gray-50/30 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <p className="text-gray-900 text-sm font-bold">{u.full_name || 'Anonymous'}</p>
                                                        <p className="text-gray-400 text-xs font-semibold mt-0.5">{u.email || '—'}</p>
                                                    </td>
                                                    <td className="px-6 py-4"><RoleBadge role={u.role} /></td>
                                                    <td className="px-6 py-4 text-gray-500 text-xs font-semibold">{u.phone || '—'}</td>
                                                    <td className="px-6 py-4 text-gray-400 text-xs font-semibold whitespace-nowrap">
                                                        {new Date(u.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: '2-digit' })}
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        {u.role !== 'admin' && (
                                                            <DeleteUserButton userId={u.id} userName={u.full_name || 'User'} />
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {(!recentUsers || recentUsers.length === 0) && (
                                        <div className="py-16 text-center text-gray-400 font-medium">No users found</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ═══ TRANSACTIONS ════════════════════════════════════ */}
                    {activeView === 'transactions' && (
                        <div>
                            <SectionHeader icon={CreditCard} title="Financial Transactions" count={allTransactions.length} />
                            <div className="bg-white border border-gray-200/60 rounded-2xl overflow-hidden shadow-sm">
                                <div className="overflow-x-auto max-h-[70vh] overflow-y-auto">
                                    <table className="w-full text-left">
                                        <thead className="sticky top-0 bg-white z-10 border-b border-gray-150 bg-gray-50/50">
                                            <tr>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Amount</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Type</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">User</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Date</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest text-right">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {allTransactions.map((tx, i) => (
                                                <tr key={i} className="hover:bg-gray-50/30 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <p className="text-gray-900 font-black text-sm">₹{tx.amount}</p>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${tx.color || 'bg-gray-100 text-gray-700'}`}>
                                                            {tx.type}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <p className="text-gray-800 font-bold text-sm">{tx.user_name}</p>
                                                        <p className="text-gray-400 text-[10px] font-semibold">{tx.user_id?.substring(0, 12)}...</p>
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-400 text-xs font-semibold whitespace-nowrap">
                                                        {new Date(tx.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-50 text-green-700 text-[10px] font-black uppercase">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-green-600 animate-pulse" />
                                                            {tx.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {allTransactions.length === 0 && (
                                        <div className="py-16 text-center text-gray-400 font-medium">No transactions yet</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ═══ BOT & PASSCODES ════════════════════════════════ */}
                    {activeView === 'bot-docs' && (
                        <div className="space-y-6 max-w-4xl">
                            <SectionHeader icon={Flame} title="WhatsApp Bot & Passcode Operations" />
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Passcode creation */}
                                <div className="bg-white border border-gray-200/60 rounded-2xl p-6 space-y-4 shadow-sm">
                                    <h3 className="text-gray-900 text-lg font-black tracking-tight">🔑 Secret Passcodes (Claim Codes)</h3>
                                    <p className="text-gray-600 text-sm leading-relaxed">
                                        Claim codes are unique keys generated for rooms that were listed on behalf of landlords or parsed automatically by the bot. They allow property owners to securely link a room to their account.
                                    </p>
                                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-3">
                                        <p className="text-xs text-gray-900 font-bold">How it works:</p>
                                        <ol className="list-decimal pl-4 text-xs text-gray-500 space-y-2">
                                            <li>Admin generates a code using the key button in <strong className="text-gray-800">All Listings</strong> table.</li>
                                            <li>The generated code (e.g. <strong className="text-yellow-600 font-mono">ROOM-A1B2</strong>) is stored in the database.</li>
                                            <li>Give this code to the real property owner via WhatsApp or Call.</li>
                                            <li>When the owner completes their profile, they input this code, and ownership is instantly transferred to them.</li>
                                        </ol>
                                    </div>
                                </div>

                                {/* WhatsApp Bot */}
                                <div className="bg-white border border-gray-200/60 rounded-2xl p-6 space-y-4 shadow-sm">
                                    <h3 className="text-gray-900 text-lg font-black tracking-tight">💬 WhatsApp Bot Listing Schedule</h3>
                                    <p className="text-gray-600 text-sm leading-relaxed">
                                        Our WhatsApp chatbot handles student/owner queries, room requirements, and automatic room listings directly from the phone.
                                    </p>
                                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-3">
                                        <p className="text-xs text-gray-900 font-bold">Timelines & Listing Process:</p>
                                        <ul className="list-disc pl-4 text-xs text-gray-500 space-y-2">
                                            <li>
                                                <strong className="text-gray-800">Instant Sync:</strong> As soon as an owner finishes listing a room via the WhatsApp chatbot, the details are immediately inserted into the database in real-time.
                                            </li>
                                            <li>
                                                <strong className="text-gray-800">Verification Tag:</strong> Listings submitted via the WhatsApp bot appear as <strong className="text-[#E83A30]">Pending</strong> in the admin panel and require manual review.
                                            </li>
                                            <li>
                                                <strong className="text-gray-800">Automated Notifications:</strong> The bot alerts the student group instantly when a new area gets verified.
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    )
}
