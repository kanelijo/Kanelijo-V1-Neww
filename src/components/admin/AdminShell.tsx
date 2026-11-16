'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'
import {
    LayoutDashboard, Users, Home, ShoppingBag, BookOpen, 
    CreditCard, ShieldAlert, Activity, Database, Flame,
    IndianRupee, Globe, LogOut, ChevronRight, Star,
    CheckCircle2, XCircle, Trash2, Zap, BarChart3,
    Clock, TrendingUp, Package, Menu, X, Sun, Moon, Edit3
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
            className={`flex flex-col items-center justify-center gap-2 sm:gap-3 p-4 sm:p-6 rounded-2xl border transition-all hover:scale-105 active:scale-95 cursor-pointer group ${color}`}
        >
            <Icon className="w-6 h-6 sm:w-7 sm:h-7 transition-transform group-hover:scale-110" />
            <span className="text-[11px] sm:text-xs font-bold text-center leading-tight">{label}</span>
        </button>
    )
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatTile({ label, value, sub, icon: Icon, color, iconColor }: {
    label: string; value: string | number; sub?: string; icon: any; color: string; iconColor: string
}) {
    return (
        <div className={`rounded-2xl p-3.5 sm:p-5 flex items-center gap-3 sm:gap-4 bg-white dark:bg-[#151822] border border-gray-100 dark:border-gray-800 shadow-sm ${color}`}>
            <div className={`p-2.5 sm:p-3 rounded-xl ${iconColor}`}>
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
                <p className="text-gray-400 dark:text-gray-500 text-[10px] font-bold uppercase tracking-widest">{label}</p>
                <p className="text-gray-900 dark:text-gray-100 text-xl sm:text-2xl font-black">{value}</p>
                {sub && <p className="text-gray-400 dark:text-gray-500 text-[10px] font-medium mt-0.5">{sub}</p>}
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
        <div className="flex items-center gap-3 mb-4 sm:mb-6">
            <div className="p-2 sm:p-2.5 rounded-xl bg-gray-100 border border-gray-200/60 flex-shrink-0">
                <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-[#E83A30]" />
            </div>
            <div>
                <h2 className="text-gray-900 dark:text-white font-black text-lg sm:text-xl tracking-tight leading-snug">{title}</h2>
                {count !== undefined && (
                    <p className="text-gray-400 text-[11px] sm:text-xs font-bold mt-0.5">{count} records</p>
                )}
            </div>
        </div>
    )
}

// ─── Main Shell ───────────────────────────────────────────────────────────────
export default function AdminShell({ stats, allTransactions, allListings, recentUsers, pendingRooms, adminUser }: AdminShellProps) {
    const [activeView, setActiveView] = useState('overview')
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [isDarkMode, setIsDarkMode] = useState(false)
    const [isLoggingOut, setIsLoggingOut] = useState(false)

    useEffect(() => {
        const savedTheme = typeof window !== 'undefined' ? localStorage.getItem('kanelijo_admin_theme') : null
        if (savedTheme === 'dark' || (!savedTheme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            setIsDarkMode(true)
            document.documentElement.classList.add('dark')
        }
    }, [])

    const toggleDarkMode = () => {
        const nextMode = !isDarkMode
        setIsDarkMode(nextMode)
        if (nextMode) {
            document.documentElement.classList.add('dark')
            localStorage.setItem('kanelijo_admin_theme', 'dark')
        } else {
            document.documentElement.classList.remove('dark')
            localStorage.setItem('kanelijo_admin_theme', 'light')
        }
    }

    const handleLogout = async () => {
        setIsLoggingOut(true)
        try {
            const supabase = createClient()
            await supabase.auth.signOut()
        } catch (err) {
            console.error('Logout error:', err)
        } finally {
            window.location.href = '/login'
        }
    }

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
        <div className={`flex h-full overflow-hidden font-sans relative transition-colors duration-200 ${isDarkMode ? 'dark bg-[#0b0d13] text-gray-100' : 'bg-[#f8f9fa] text-gray-900'}`}>
            {/* ── Mobile Backdrop (dim background when drawer is open) ─ */}
            {mobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 md:hidden transition-opacity duration-300"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-hidden="true"
                />
            )}

            {/* ── Mobile Drawer (slides in ABOVE the content, does not contract blocks) ─ */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-white dark:bg-[#12141c] border-r border-gray-200 dark:border-gray-800 flex flex-col md:hidden transform transition-transform duration-300 ease-in-out shadow-2xl ${
                    mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                {/* Drawer Header */}
                <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#E83A30] rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
                            <Zap className="w-4 h-4 text-white" />
                        </div>
                        <div>
                            <p className="text-gray-950 dark:text-white font-black text-sm leading-none">Kane<span className="text-[#E83A30]">lijo</span></p>
                            <p className="text-gray-400 text-[10px] font-bold mt-0.5">Admin Console</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setMobileMenuOpen(false)}
                        className="p-2 rounded-xl text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors"
                        aria-label="Close menu"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>



                {/* Nav Links */}
                <nav className="flex-1 px-2 py-3 space-y-1 overflow-y-auto">
                    {NAV_ITEMS.map(item => {
                        const Icon = item.icon
                        const isActive = activeView === item.id
                        const badgeCount = item.badge === 'pending' ? pendingCount : null

                        return (
                            <button
                                key={item.id}
                                onClick={() => {
                                    setActiveView(item.id)
                                    setMobileMenuOpen(false)
                                }}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left ${
                                    isActive
                                        ? 'bg-[#E83A30]/5 text-[#E83A30] border border-[#E83A30]/10 font-bold'
                                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 border border-transparent'
                                }`}
                            >
                                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-[#E83A30]' : 'text-gray-400'}`} />
                                <span className="text-sm font-bold flex-1">{item.label}</span>
                                {badgeCount !== null && badgeCount > 0 && (
                                    <span className="ml-auto bg-[#E83A30] text-white text-[10px] font-black px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                                        {badgeCount}
                                    </span>
                                )}
                            </button>
                        )
                    })}

                    <div className="border-t border-gray-100 my-2" />

                    <Link href="/dev-dashboard"
                       className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-orange-600 bg-orange-50/70 hover:bg-orange-100 transition-all text-left">
                        <Edit3 className="w-4 h-4 flex-shrink-0 text-[#E05A38]" />
                        <span className="text-sm font-bold">Dev Room Control</span>
                        <ChevronRight className="w-3 h-3 ml-auto opacity-60" />
                    </Link>

                    <a href="https://vercel.com/kanelijo" target="_blank" rel="noopener noreferrer"
                       className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-50 transition-all text-left">
                        <Globe className="w-4 h-4 flex-shrink-0" />
                        <span className="text-sm font-bold">Vercel</span>
                        <ChevronRight className="w-3 h-3 ml-auto opacity-40" />
                    </a>
                    <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer"
                       className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-50 transition-all text-left">
                        <Database className="w-4 h-4 flex-shrink-0" />
                        <span className="text-sm font-bold">Supabase</span>
                        <ChevronRight className="w-3 h-3 ml-auto opacity-40" />
                    </a>
                </nav>

                {/* Bottom User Info with Dark Mode & Logout */}
                <div className="border-t border-gray-150 dark:border-gray-800 p-3.5 bg-gray-50/60 dark:bg-gray-900/40">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#E83A30]/10 border border-[#E83A30]/20 flex items-center justify-center flex-shrink-0">
                            <span className="text-[#E83A30] text-xs font-black">A</span>
                        </div>
                        <div className="overflow-hidden flex-1 min-w-0">
                            <p className="text-gray-900 dark:text-gray-100 text-xs font-bold truncate">Admin</p>
                            <p className="text-gray-400 dark:text-gray-500 text-[10px] truncate" title={adminUser?.email}>{adminUser?.email || 'founder@kanelijo.com'}</p>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                            <button
                                onClick={toggleDarkMode}
                                title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                                className="p-2 rounded-xl text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-amber-400 hover:bg-gray-150 dark:hover:bg-gray-800 transition-colors"
                                aria-label="Toggle dark mode"
                            >
                                {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                            </button>
                            <button
                                onClick={handleLogout}
                                disabled={isLoggingOut}
                                title="Log Out"
                                className="p-2 rounded-xl text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors disabled:opacity-50"
                                aria-label="Log Out"
                            >
                                <LogOut className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </aside>

            {/* ── Left Sidebar (Desktop Only: Milk White) ───────────── */}
            <aside className={`hidden md:flex flex-col bg-white dark:bg-[#12141c] border-r border-gray-200/80 dark:border-gray-800/80 transition-all duration-300 flex-shrink-0 ${sidebarCollapsed ? 'w-16' : 'w-60'}`}>
                {/* Logo / Brand */}
                <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-100">
                    <div className="w-8 h-8 bg-[#E83A30] rounded-lg flex items-center justify-center flex-shrink-0">
                        <Zap className="w-4 h-4 text-white" />
                    </div>
                    {!sidebarCollapsed && (
                        <div className="overflow-hidden">
                            <p className="text-gray-950 dark:text-white font-black text-sm leading-none">Kane<span className="text-[#E83A30]">lijo</span></p>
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

                    <Link href="/dev-dashboard"
                       className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-orange-600 bg-orange-50/70 hover:bg-orange-100 transition-all text-left">
                        <Edit3 className="w-4 h-4 flex-shrink-0 text-[#E05A38]" />
                        <span className="text-sm font-bold">Dev Room Control</span>
                        <ChevronRight className="w-3 h-3 ml-auto opacity-60" />
                    </Link>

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

                {/* Bottom User Info with Dark Mode & Logout */}
                <div className={`border-t border-gray-150 dark:border-gray-800 p-3 bg-gray-50/60 dark:bg-gray-900/40 ${sidebarCollapsed ? 'flex flex-col items-center gap-2' : ''}`}>
                    <div className="flex items-center gap-3 w-full">
                        <div className="w-8 h-8 rounded-lg bg-[#E83A30]/10 border border-[#E83A30]/20 flex items-center justify-center flex-shrink-0">
                            <span className="text-[#E83A30] text-xs font-black">A</span>
                        </div>
                        {!sidebarCollapsed && (
                            <>
                                <div className="overflow-hidden flex-1 min-w-0">
                                    <p className="text-gray-900 dark:text-gray-100 text-xs font-bold truncate">Admin</p>
                                    <p className="text-gray-400 dark:text-gray-500 text-[10px] truncate" title={adminUser?.email}>{adminUser?.email || 'founder@kanelijo.com'}</p>
                                </div>
                                <div className="flex items-center gap-1 flex-shrink-0">
                                    <button
                                        onClick={toggleDarkMode}
                                        title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                                        className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-amber-400 hover:bg-gray-150 dark:hover:bg-gray-800 transition-colors"
                                        aria-label="Toggle dark mode"
                                    >
                                        {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                                    </button>
                                    <button
                                        onClick={handleLogout}
                                        disabled={isLoggingOut}
                                        title="Log Out"
                                        className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors disabled:opacity-50"
                                        aria-label="Log Out"
                                    >
                                        <LogOut className="w-4 h-4" />
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                    {sidebarCollapsed && (
                        <div className="flex flex-col items-center gap-1 pt-1">
                            <button
                                onClick={toggleDarkMode}
                                title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                                className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-amber-400 hover:bg-gray-150 dark:hover:bg-gray-800 transition-colors"
                                aria-label="Toggle dark mode"
                            >
                                {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                            </button>
                            <button
                                onClick={handleLogout}
                                disabled={isLoggingOut}
                                title="Log Out"
                                className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors disabled:opacity-50"
                                aria-label="Log Out"
                            >
                                <LogOut className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </div>
            </aside>

            {/* ── Main Content (Milk White) ────────────────────────── */}
            <main className="flex-1 w-full min-w-0 overflow-y-auto">
                {/* Top Bar */}
                <header className="sticky top-0 z-20 bg-white/95 dark:bg-[#12141c]/95 backdrop-blur-md border-b border-gray-200/80 dark:border-gray-800 px-4 sm:px-6 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {/* Mobile Hamburger Toggle Button */}
                        <button
                            onClick={() => setMobileMenuOpen(true)}
                            className="md:hidden p-2 -ml-1 rounded-xl text-gray-700 dark:text-gray-300 hover:text-gray-950 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 active:scale-95 transition-all focus:outline-none border border-gray-200/80 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-xs"
                            aria-label="Open navigation menu"
                            title="Open Menu"
                        >
                            <Menu className="w-5 h-5 text-gray-800" />
                        </button>

                        <div>
                            <div className="flex items-center gap-2">
                                <p className="text-gray-400 text-[9px] sm:text-[10px] font-black uppercase tracking-widest leading-none">
                                    Kanelijo Admin
                                </p>
                                {pendingCount > 0 && (
                                    <span className="md:hidden bg-[#E83A30] text-white text-[9px] font-black px-1.5 py-0.2 rounded-full">
                                        {pendingCount}
                                    </span>
                                )}
                            </div>
                            <h1 className="text-gray-950 dark:text-white font-black text-base sm:text-lg tracking-tight leading-tight mt-0.5">
                                {NAV_ITEMS.find(n => n.id === activeView)?.label || 'Overview'}
                            </h1>
                        </div>
                    </div>


                </header>

                <div className="p-4 sm:p-6 lg:p-8">
                    {/* ═══ OVERVIEW ═══════════════════════════════════════ */}
                    {activeView === 'overview' && (
                        <div className="space-y-6 sm:space-y-8">
                            {/* Revenue Hero Card (Vibrant Accent Gradient) */}
                            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#E83A30] to-[#f46830] p-5 sm:p-8 text-white shadow-md border border-transparent">
                                <div className="absolute top-0 right-0 opacity-10 pointer-events-none">
                                    <IndianRupee className="w-52 h-52 sm:w-64 sm:h-64 -mt-10 -mr-10" />
                                </div>
                                <p className="text-white/80 text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-1 sm:mb-2">Total Lifetime Revenue</p>
                                <div className="flex items-end gap-2.5 sm:gap-3">
                                    <h2 className="text-white text-3xl sm:text-6xl font-black tracking-tight">
                                        ₹{stats.totalRevenue.toLocaleString()}
                                    </h2>
                                </div>
                                <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-4 sm:mt-6">
                                    <div className="bg-white/10 backdrop-blur-md border border-white/20 px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-center sm:text-left">
                                        <p className="text-white/70 text-[9px] sm:text-[10px] uppercase tracking-wider font-bold">Transactions</p>
                                        <p className="text-white font-black text-sm sm:text-lg mt-0.5">{stats.transactionCount}</p>
                                    </div>
                                    <div className="bg-white/10 backdrop-blur-md border border-white/20 px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-center sm:text-left">
                                        <p className="text-white/70 text-[9px] sm:text-[10px] uppercase tracking-wider font-bold">Unlocks ₹</p>
                                        <p className="text-white font-black text-sm sm:text-lg mt-0.5">₹{stats.unlockRevenue}</p>
                                    </div>
                                    <div className="bg-white/10 backdrop-blur-md border border-white/20 px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-center sm:text-left">
                                        <p className="text-white/70 text-[9px] sm:text-[10px] uppercase tracking-wider font-bold">Payments ₹</p>
                                        <p className="text-white font-black text-sm sm:text-lg mt-0.5">₹{stats.paymentRevenue}</p>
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
                            <div className="bg-white dark:bg-[#151822] border-2 border-orange-200/90 dark:border-orange-500/30 rounded-2xl p-6 shadow-sm">
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
                                    <div className="flex items-center gap-2.5">
                                        <h3 className="font-black text-gray-950 dark:text-white text-base">
                                            Referral Room Review Requests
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
                            <div className="bg-white dark:bg-[#151822] border border-gray-200/60 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm">
                                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                                    <span className="text-gray-900 dark:text-white font-black text-sm">Recent Transactions</span>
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
                            <div className="bg-white dark:bg-[#151822] border border-gray-200/60 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/60">
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Property</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Type</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Owner</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Location</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Published</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest text-center">Featured</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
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
                            <div className="bg-white dark:bg-[#151822] border border-gray-200/60 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm">
                                <div className="overflow-x-auto max-h-[70vh] overflow-y-auto">
                                    <table className="w-full text-left">
                                        <thead className="sticky top-0 bg-white dark:bg-[#151822] z-10 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/60">
                                            <tr>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">User</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Role</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Phone</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Joined</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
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
                            <div className="bg-white dark:bg-[#151822] border border-gray-200/60 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm">
                                <div className="overflow-x-auto max-h-[70vh] overflow-y-auto">
                                    <table className="w-full text-left">
                                        <thead className="sticky top-0 bg-white dark:bg-[#151822] z-10 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/60">
                                            <tr>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Amount</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Type</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">User</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">Date</th>
                                                <th className="px-6 py-4 text-gray-400 text-[10px] font-black uppercase tracking-widest text-right">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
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
                                                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-black uppercase">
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

            {/* Live Notification Pill for Real-time Submissions */}
            {liveAlert && (
                <div className="fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100vw-2.5rem)] bg-white border-2 border-orange-400 rounded-2xl p-4 shadow-2xl animate-in slide-in-from-bottom duration-300">
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-xl bg-orange-100 flex items-center justify-center flex-shrink-0 text-[#E83A30]">
                            <Zap className="w-4 h-4 animate-bounce" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-black uppercase text-[#E83A30] tracking-wider">New Referral Room Submitted!</p>
                            <p className="text-xs font-bold text-gray-900 truncate mt-0.5">{liveAlert.title}</p>
                            <button
                                onClick={() => {
                                    setActiveView('pending')
                                    setLiveAlert(null)
                                }}
                                className="mt-2 text-xs font-bold text-white bg-[#E83A30] hover:bg-[#d03326] px-3 py-1 rounded-lg inline-block shadow-sm transition-colors"
                            >
                                Review Now →
                            </button>
                        </div>
                        <button
                            onClick={() => setLiveAlert(null)}
                            className="text-gray-400 hover:text-gray-600 p-1 -mr-1 -mt-1"
                            aria-label="Dismiss alert"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
