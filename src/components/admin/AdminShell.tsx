'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'
import {
    LayoutDashboard, Users, Home, ShoppingBag, BookOpen, 
    CreditCard, ShieldAlert, Activity, Database, Flame,
    IndianRupee, Globe, LogOut, ChevronRight, Star,
    CheckCircle2, XCircle, Trash2, Zap, BarChart3,
    Clock, TrendingUp, Package, Menu, X, Edit3
} from 'lucide-react'
import DeleteUserButton from './DeleteUserButton'
import DeleteEntityButton from './DeleteEntityButton'
import GenerateCodeButton from './GenerateCodeButton'
import ToggleFeaturedButton from './ToggleFeaturedButton'
import AdminRoomApproval from './AdminRoomApproval'
import AdminPropertyApproval from './AdminPropertyApproval'
import ThemeToggle from '@/components/layout/ThemeToggle'
import { KanelijoLogo } from '@/components/ui/KanelijoLogo'
import WebsiteInsightsPanel from '@/components/analytics/WebsiteInsightsPanel'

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
    pendingProperties?: any[]
    adminUser: { email?: string; id: string }
}

// ─── Sidebar Nav Items ────────────────────────────────────────────────────────
const NAV_ITEMS = [
    { id: 'overview',     label: 'Overview',         icon: LayoutDashboard,  badge: null },
    { id: 'insights',     label: 'Website Insights', icon: TrendingUp,       badge: null },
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
            className={`flex flex-col items-center justify-center gap-2 sm:gap-2.5 p-4 sm:p-5 rounded-xl border transition-all hover:border-[rgba(255,159,10,0.34)] active:scale-[0.98] cursor-pointer group ${color}`}
        >
            <Icon className="w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:scale-105" />
            <span className="text-[11px] sm:text-xs font-semibold text-center leading-tight">{label}</span>
        </button>
    )
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatTile({ label, value, sub, icon: Icon, color, iconColor }: {
    label: string; value: string | number; sub?: string; icon: any; color: string; iconColor: string
}) {
    return (
        <div className={`rounded-xl p-3.5 sm:p-4 flex items-center gap-3 sm:gap-3.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] transition-colors ${color}`}>
            <div className={`p-2.5 rounded-lg flex-shrink-0 ${iconColor}`}>
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
                <p className="text-[var(--text-secondary)] text-[10px] font-semibold uppercase tracking-wider truncate">{label}</p>
                <p className="text-[var(--text-primary)] text-xl sm:text-2xl font-semibold tabular-nums tracking-[-0.02em]">{value}</p>
                {sub && <p className="text-[var(--text-secondary)] text-[10px] font-medium mt-0.5 tabular-nums">{sub}</p>}
            </div>
        </div>
    )
}

// ─── Role Badge ───────────────────────────────────────────────────────────────
function RoleBadge({ role }: { role: string }) {
    const map: Record<string, string> = {
        admin:    'bg-[#FF375F]/12 text-[#FF375F] border border-[#FF375F]/25',
        owner:    'bg-[#FF9F0A]/12 text-[#FF9F0A] border border-[#FF9F0A]/25',
        referrer: 'bg-[#AF52DE]/12 text-[#AF52DE] border border-[#AF52DE]/25',
        student:  'bg-[#30D158]/12 text-[#30D158] border border-[#30D158]/25',
    }
    return (
        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${map[role] || map.student}`}>
            {role || 'student'}
        </span>
    )
}

// ─── Section Header ───────────────────────────────────────────────────────────
function SectionHeader({ icon: Icon, title, count }: { icon: any; title: string; count?: number }) {
    return (
        <div className="flex items-center gap-3 mb-4 sm:mb-5">
            <div className="p-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex-shrink-0">
                <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF9F0A]" />
            </div>
            <div>
                <h2 className="text-[var(--text-primary)] font-semibold text-lg sm:text-xl tracking-[-0.02em] leading-snug">{title}</h2>
                {count !== undefined && (
                    <p className="text-[var(--text-secondary)] text-[11px] sm:text-xs font-medium mt-0.5 tabular-nums">{count} records</p>
                )}
            </div>
        </div>
    )
}

// ─── Main Shell ───────────────────────────────────────────────────────────────
export default function AdminShell({ stats, allTransactions, allListings, recentUsers, pendingRooms, pendingProperties = [], adminUser }: AdminShellProps) {
    const [activeView, setActiveView] = useState('overview')
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [isLoggingOut, setIsLoggingOut] = useState(false)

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
    const [pendingPropertyList, setPendingPropertyList] = useState<any[]>(pendingProperties || [])
    const [liveAlert, setLiveAlert] = useState<{ title: string; id: string } | null>(null)
    const [isLiveActive, setIsLiveActive] = useState(true)

    const pendingCount = pendingList.length + pendingPropertyList.length

    const handleRoomStatusUpdate = (roomId: string, newStatus: 'Available' | 'Rejected') => {
        setPendingList(prev => prev.filter(r => r.id !== roomId))
    }

    const handlePropertyStatusUpdate = (propertyId: string, newStatus: 'active' | 'rejected') => {
        setPendingPropertyList(prev => prev.filter(p => p.id !== propertyId))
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
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'properties'
                },
                async (payload) => {
                    if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
                        const row = payload.new as any
                        const isPending = ['pending', 'pending review'].includes((row.status || '').toLowerCase())

                        if (isPending) {
                            const { data: fullProperty } = await supabase
                                .from('properties')
                                .select('id, title, description, property_type, listing_type, price, address, city, images, contact_name, contact_phone, contact_whatsapp, created_at, user_id, profiles:profiles!user_id(full_name, phone, email)')
                                .eq('id', row.id)
                                .single()

                            if (fullProperty) {
                                setPendingPropertyList(prev => {
                                    const exists = prev.some(p => p.id === fullProperty.id)
                                    if (exists) {
                                        return prev.map(p => p.id === fullProperty.id ? fullProperty : p)
                                    }
                                    return [fullProperty, ...prev]
                                })
                                setLiveAlert({ title: fullProperty.title, id: fullProperty.id })
                            }
                        } else {
                            setPendingPropertyList(prev => prev.filter(p => p.id !== row.id))
                        }
                    } else if (payload.eventType === 'DELETE') {
                        setPendingPropertyList(prev => prev.filter(p => p.id !== (payload.old as any).id))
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
        <div className="flex h-full overflow-hidden font-sans relative transition-colors duration-200 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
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
                className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] flex flex-col md:hidden transform transition-transform duration-300 ease-in-out shadow-[var(--shadow-glass)] ${
                    mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                {/* Drawer Header */}
                <div className="flex items-center justify-between px-4 py-4 border-b border-[var(--border-subtle)]">
                    <div className="flex items-center gap-2.5">
                        <KanelijoLogo size="sm" showWordmark={true} />
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FF9F0A]/12 text-[#FF9F0A]">Admin</span>
                    </div>
                    <button
                        onClick={() => setMobileMenuOpen(false)}
                        className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-canvas)] transition-colors"
                        aria-label="Close menu"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Nav Links */}
                <nav className="flex-1 px-2.5 py-3 space-y-1 overflow-y-auto">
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
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left ${
                                    isActive
                                        ? 'bg-[#FF9F0A]/12 text-[#FF9F0A] border border-[#FF9F0A]/25 font-semibold'
                                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-canvas)] border border-transparent'
                                }`}
                            >
                                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-[#FF9F0A]' : 'text-[var(--text-secondary)]'}`} />
                                <span className="text-sm font-medium flex-1">{item.label}</span>
                                {badgeCount !== null && badgeCount > 0 && (
                                    <span className="ml-auto bg-[#FF9F0A] text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-full min-w-[18px] text-center tabular-nums">
                                        {badgeCount}
                                    </span>
                                )}
                            </button>
                        )
                    })}

                    <div className="border-t border-[var(--border-subtle)] my-2" />

                    <Link href="/dev-dashboard"
                       className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#FF9F0A] bg-[#FF9F0A]/10 hover:bg-[#FF9F0A]/15 border border-[#FF9F0A]/20 transition-all text-left">
                        <Edit3 className="w-4 h-4 flex-shrink-0 text-[#FF9F0A]" />
                        <span className="text-sm font-semibold">Dev Room Control</span>
                        <ChevronRight className="w-3 h-3 ml-auto opacity-60" />
                    </Link>

                    <a href="https://vercel.com/kanelijo" target="_blank" rel="noopener noreferrer"
                       className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-canvas)] transition-all text-left">
                        <Globe className="w-4 h-4 flex-shrink-0" />
                        <span className="text-sm font-medium">Vercel</span>
                        <ChevronRight className="w-3 h-3 ml-auto opacity-40" />
                    </a>
                    <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer"
                       className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-canvas)] transition-all text-left">
                        <Database className="w-4 h-4 flex-shrink-0" />
                        <span className="text-sm font-medium">Supabase</span>
                        <ChevronRight className="w-3 h-3 ml-auto opacity-40" />
                    </a>
                </nav>

                {/* Bottom User Info with Theme Toggle & Logout */}
                <div className="border-t border-[var(--border-subtle)] p-3.5 bg-[var(--bg-canvas)]/50">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-[#FF9F0A]/12 border border-[#FF9F0A]/25 flex items-center justify-center flex-shrink-0">
                            <span className="text-[#FF9F0A] text-xs font-semibold">A</span>
                        </div>
                        <div className="overflow-hidden flex-1 min-w-0">
                            <p className="text-[var(--text-primary)] text-xs font-semibold truncate">Admin</p>
                            <p className="text-[var(--text-secondary)] text-[10px] truncate" title={adminUser?.email}>{adminUser?.email || 'founder@kanelijo.com'}</p>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                            <ThemeToggle variant="compact" />
                            <button
                                onClick={handleLogout}
                                disabled={isLoggingOut}
                                title="Log Out"
                                className="h-9 w-9 inline-flex items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[#FF375F] hover:bg-[#FF375F]/10 transition-colors disabled:opacity-50"
                                aria-label="Log Out"
                            >
                                <LogOut className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </aside>

            {/* ── Left Sidebar (Desktop Only) ───────────── */}
            <aside className={`hidden md:flex flex-col bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] transition-all duration-300 flex-shrink-0 ${sidebarCollapsed ? 'w-16' : 'w-60'}`}>
                {/* Logo / Brand */}
                <div className="flex items-center gap-2.5 px-4 py-4 border-b border-[var(--border-subtle)]">
                    <KanelijoLogo size="sm" showWordmark={!sidebarCollapsed} />
                    <button
                        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                        className="ml-auto text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex-shrink-0 p-1 rounded-lg hover:bg-[var(--bg-canvas)]"
                        aria-label="Toggle sidebar"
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
                                className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group text-left ${
                                    isActive
                                        ? 'bg-[#FF9F0A]/12 text-[#FF9F0A] border border-[#FF9F0A]/25 font-semibold'
                                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-canvas)] border border-transparent'
                                }`}
                            >
                                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-[#FF9F0A]' : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'}`} />
                                {!sidebarCollapsed && (
                                    <>
                                        <span className="text-sm font-medium flex-1">{item.label}</span>
                                        {badgeCount !== null && badgeCount > 0 && (
                                            <span className="ml-auto bg-[#FF9F0A] text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-full min-w-[18px] text-center tabular-nums">
                                                {badgeCount}
                                            </span>
                                        )}
                                    </>
                                )}
                                {sidebarCollapsed && badgeCount !== null && badgeCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-[#FF9F0A] text-white text-[8px] font-semibold w-4 h-4 flex items-center justify-center rounded-full tabular-nums">
                                        {badgeCount}
                                    </span>
                                )}
                            </button>
                        )
                    })}

                    {/* Divider */}
                    <div className="border-t border-[var(--border-subtle)] my-2" />

                    <Link href="/dev-dashboard"
                       title={sidebarCollapsed ? 'Dev Room Control' : undefined}
                       className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#FF9F0A] bg-[#FF9F0A]/10 hover:bg-[#FF9F0A]/15 border border-[#FF9F0A]/20 transition-all text-left">
                        <Edit3 className="w-4 h-4 flex-shrink-0 text-[#FF9F0A]" />
                        {!sidebarCollapsed && (
                            <>
                                <span className="text-sm font-semibold">Dev Room Control</span>
                                <ChevronRight className="w-3 h-3 ml-auto opacity-60" />
                            </>
                        )}
                    </Link>

                    {/* External Links */}
                    {!sidebarCollapsed && (
                        <>
                            <a href="https://vercel.com/kanelijo" target="_blank" rel="noopener noreferrer"
                               className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-canvas)] transition-all text-left">
                                <Globe className="w-4 h-4 flex-shrink-0" />
                                <span className="text-sm font-medium">Vercel</span>
                                <ChevronRight className="w-3 h-3 ml-auto opacity-40" />
                            </a>
                            <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer"
                               className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-canvas)] transition-all text-left">
                                <Database className="w-4 h-4 flex-shrink-0" />
                                <span className="text-sm font-medium">Supabase</span>
                                <ChevronRight className="w-3 h-3 ml-auto opacity-40" />
                            </a>
                        </>
                    )}
                </nav>

                {/* Bottom User Info with ThemeToggle & Logout */}
                <div className={`border-t border-[var(--border-subtle)] p-3 bg-[var(--bg-canvas)]/50 ${sidebarCollapsed ? 'flex flex-col items-center gap-2' : ''}`}>
                    <div className="flex items-center gap-2.5 w-full">
                        <div className="w-8 h-8 rounded-lg bg-[#FF9F0A]/12 border border-[#FF9F0A]/25 flex items-center justify-center flex-shrink-0">
                            <span className="text-[#FF9F0A] text-xs font-semibold">A</span>
                        </div>
                        {!sidebarCollapsed && (
                            <>
                                <div className="overflow-hidden flex-1 min-w-0">
                                    <p className="text-[var(--text-primary)] text-xs font-semibold truncate">Admin</p>
                                    <p className="text-[var(--text-secondary)] text-[10px] truncate" title={adminUser?.email}>{adminUser?.email || 'founder@kanelijo.com'}</p>
                                </div>
                                <div className="flex items-center gap-1 flex-shrink-0">
                                    <ThemeToggle variant="compact" />
                                    <button
                                        onClick={handleLogout}
                                        disabled={isLoggingOut}
                                        title="Log Out"
                                        className="h-9 w-9 inline-flex items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[#FF375F] hover:bg-[#FF375F]/10 transition-colors disabled:opacity-50"
                                        aria-label="Log Out"
                                    >
                                        <LogOut className="w-4 h-4" />
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                    {sidebarCollapsed && (
                        <div className="flex flex-col items-center gap-1.5 pt-1">
                            <ThemeToggle variant="compact" />
                            <button
                                onClick={handleLogout}
                                disabled={isLoggingOut}
                                title="Log Out"
                                className="h-9 w-9 inline-flex items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[#FF375F] hover:bg-[#FF375F]/10 transition-colors disabled:opacity-50"
                                aria-label="Log Out"
                            >
                                <LogOut className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </div>
            </aside>

            {/* ── Main Content ────────────────────────── */}
            <main className="flex-1 w-full min-w-0 overflow-y-auto">
                {/* Top Bar */}
                <header className="sticky top-0 z-20 bg-[var(--bg-surface-elevated)] backdrop-blur-2xl border-b border-[var(--border-subtle)] px-4 sm:px-6 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {/* Mobile Hamburger Toggle Button */}
                        <button
                            onClick={() => setMobileMenuOpen(true)}
                            className="md:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-canvas)] active:scale-95 transition-all focus:outline-none border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                            aria-label="Open navigation menu"
                            title="Open Menu"
                        >
                            <Menu className="w-5 h-5" />
                        </button>

                        <div>
                            <div className="flex items-center gap-2">
                                <p className="text-[var(--text-secondary)] text-[10px] font-semibold uppercase tracking-wider leading-none">
                                    Kanelijo Admin
                                </p>
                                {isLiveActive && (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#30D158]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#30D158] animate-pulse" /> Live
                                    </span>
                                )}
                                {pendingCount > 0 && (
                                    <span className="md:hidden bg-[#FF9F0A] text-white text-[9px] font-semibold px-1.5 py-0.2 rounded-full tabular-nums">
                                        {pendingCount}
                                    </span>
                                )}
                            </div>
                            <h1 className="text-[var(--text-primary)] font-semibold text-base sm:text-lg tracking-[-0.02em] leading-tight mt-0.5">
                                {NAV_ITEMS.find(n => n.id === activeView)?.label || 'Overview'}
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <ThemeToggle variant="compact" className="hidden sm:inline-flex" />
                    </div>
                </header>

                <div className="p-4 sm:p-6 lg:p-8">
                    {/* ═══ OVERVIEW ═══════════════════════════════════════ */}
                    {activeView === 'overview' && (
                        <div className="space-y-6">
                            {/* Revenue Hero Card */}
                            <div className="relative overflow-hidden rounded-xl bg-[#15151A] p-5 sm:p-7 text-[#F5F5F7] border border-white/10">
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute -top-16 right-0 h-56 w-72 rounded-full opacity-20 blur-[80px]"
                                    style={{ background: "radial-gradient(circle, #FF9F0A 0%, #FF6B4A 50%, #AF52DE 100%)" }}
                                />
                                <div className="absolute top-0 right-0 opacity-[0.06] pointer-events-none">
                                    <IndianRupee className="w-48 h-48 sm:w-60 sm:h-60 -mt-10 -mr-10 text-[#FF9F0A]" />
                                </div>
                                <p className="relative z-10 text-[#A1A1A6] text-[11px] font-semibold uppercase tracking-wider mb-1 sm:mb-2">Total Lifetime Revenue</p>
                                <div className="relative z-10 flex items-end gap-2.5">
                                    <h2 className="text-white text-3xl sm:text-5xl font-semibold tracking-[-0.03em] tabular-nums">
                                        ₹{stats.totalRevenue.toLocaleString()}
                                    </h2>
                                </div>
                                <div className="relative z-10 grid grid-cols-3 gap-2.5 sm:gap-3.5 mt-5">
                                    <div className="bg-white/5 border border-white/10 px-3 py-2.5 rounded-lg text-center sm:text-left">
                                        <p className="text-[#98989F] text-[10px] uppercase tracking-wider font-semibold">Transactions</p>
                                        <p className="text-white font-semibold text-sm sm:text-lg mt-0.5 tabular-nums">{stats.transactionCount}</p>
                                    </div>
                                    <div className="bg-white/5 border border-white/10 px-3 py-2.5 rounded-lg text-center sm:text-left">
                                        <p className="text-[#98989F] text-[10px] uppercase tracking-wider font-semibold">Unlocks ₹</p>
                                        <p className="text-[#30D158] font-semibold text-sm sm:text-lg mt-0.5 tabular-nums">₹{stats.unlockRevenue}</p>
                                    </div>
                                    <div className="bg-white/5 border border-white/10 px-3 py-2.5 rounded-lg text-center sm:text-left">
                                        <p className="text-[#98989F] text-[10px] uppercase tracking-wider font-semibold">Payments ₹</p>
                                        <p className="text-[#FF9F0A] font-semibold text-sm sm:text-lg mt-0.5 tabular-nums">₹{stats.paymentRevenue}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Stat Tiles */}
                            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3.5">
                                <StatTile label="Students" value={stats.studentCount} icon={Users} color="hover:border-[rgba(255,159,10,0.34)]" iconColor="bg-[#FF9F0A]/12 text-[#FF9F0A]" />
                                <StatTile label="Owners" value={stats.ownerCount} icon={Home} color="hover:border-[rgba(255,159,10,0.34)]" iconColor="bg-[#FF6B4A]/12 text-[#FF6B4A]" />
                                <StatTile label="Rooms Listed" value={stats.roomCount} icon={Package} color="hover:border-[rgba(255,159,10,0.34)]" iconColor="bg-[#30D158]/12 text-[#30D158]" />
                                <StatTile label="Unlocks" value={stats.unlockCount} sub="₹9 each" icon={Activity} color="hover:border-[rgba(255,159,10,0.34)]" iconColor="bg-[#FF375F]/12 text-[#FF375F]" />
                                <StatTile label="Shops+Libs" value={stats.libraryCount + stats.shopCount} icon={ShoppingBag} color="hover:border-[rgba(255,159,10,0.34)]" iconColor="bg-[#AF52DE]/12 text-[#AF52DE]" />
                            </div>

                            {/* Quick Actions Grid */}
                            <div>
                                <p className="text-[var(--text-secondary)] text-[11px] font-semibold uppercase tracking-wider mb-3">Quick Actions</p>
                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                                    <QuickAction icon={ShieldAlert} label="Review Pending Listings" color="bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[#FF9F0A]" onClick={() => setActiveView('pending')} />
                                    <QuickAction icon={Users} label="Manage Users" color="bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)]" onClick={() => setActiveView('users')} />
                                    <QuickAction icon={Home} label="All Listings" color="bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[#30D158]" onClick={() => setActiveView('listings')} />
                                    <QuickAction icon={CreditCard} label="Transactions" color="bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[#AF52DE]" onClick={() => setActiveView('transactions')} />
                                    <QuickAction icon={BarChart3} label="Website Insights" color="bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[#FF9F0A] hover:text-[var(--text-primary)]" onClick={() => setActiveView('insights')} />
                                </div>
                            </div>

                            {/* LIVE REFERRAL ROOM REVIEW REQUESTS QUEUE */}
                            <div className="bg-[var(--bg-surface)] border border-[rgba(255,159,10,0.34)] rounded-xl p-5">
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-[var(--border-subtle)]">
                                    <div className="flex items-center gap-2.5">
                                        <h3 className="font-semibold text-[var(--text-primary)] text-sm">
                                            Pending Listing Review Requests
                                        </h3>
                                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFB340]/14 text-[#FFB340] border border-[#FFB340]/25 tabular-nums">
                                            {pendingCount} Awaiting Review
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => setActiveView('pending')}
                                        className="text-xs font-semibold text-[#FF9F0A] hover:underline flex items-center gap-1 tabular-nums"
                                    >
                                        Open Full Review Deck ({pendingCount}) →
                                    </button>
                                </div>

                                {pendingCount > 0 ? (
                                    <div className="space-y-3">
                                        {pendingPropertyList.slice(0, 2).map((property) => (
                                            <AdminPropertyApproval
                                                key={property.id}
                                                property={property as any}
                                                onStatusChange={handlePropertyStatusUpdate}
                                            />
                                        ))}
                                        {pendingList.slice(0, 3).map((room) => (
                                            <AdminRoomApproval
                                                key={room.id}
                                                room={room as any}
                                                onStatusChange={handleRoomStatusUpdate}
                                            />
                                        ))}
                                        {(pendingList.length > 3 || pendingPropertyList.length > 2) && (
                                            <button
                                                onClick={() => setActiveView('pending')}
                                                className="w-full h-9 text-center text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] rounded-lg transition-colors border border-[var(--border-subtle)] tabular-nums"
                                            >
                                                View all {pendingCount} pending listings in Review Deck →
                                            </button>
                                        )}
                                    </div>
                                ) : (
                                    <div className="py-8 text-center text-[var(--text-secondary)] text-xs font-medium flex items-center justify-center gap-2">
                                        <CheckCircle2 className="w-4 h-4 text-[#30D158]" />
                                        All caught up! Live sync is active and listening for new room &amp; property submissions.
                                    </div>
                                )}
                            </div>

                            {/* Recent Transactions Preview */}
                            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
                                <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-subtle)]">
                                    <span className="text-[var(--text-primary)] font-semibold text-sm">Recent Transactions</span>
                                    <button onClick={() => setActiveView('transactions')} className="text-[#FF9F0A] text-xs font-semibold hover:underline">View All →</button>
                                </div>
                                <div className="divide-y divide-[var(--border-subtle)]">
                                    {allTransactions.slice(0, 5).map((tx, i) => (
                                        <div key={i} className="flex items-center justify-between px-5 py-3 hover:bg-[var(--bg-canvas)]/50 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-[#30D158]/12 flex items-center justify-center">
                                                    <IndianRupee className="w-4 h-4 text-[#30D158]" />
                                                </div>
                                                <div>
                                                    <p className="text-[var(--text-primary)] text-sm font-semibold tabular-nums">₹{tx.amount}</p>
                                                    <p className="text-[var(--text-secondary)] text-[11px]">{tx.type}</p>
                                                </div>
                                            </div>
                                            <span className="text-[var(--text-secondary)] text-xs font-medium tabular-nums">
                                                {new Date(tx.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                                            </span>
                                        </div>
                                    ))}
                                    {allTransactions.length === 0 && (
                                        <div className="px-6 py-8 text-center text-[var(--text-secondary)] text-xs font-medium">No transactions yet</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ═══ WEBSITE INSIGHTS ═══════════════════════════════ */}
                    {activeView === 'insights' && (
                        <WebsiteInsightsPanel />
                    )}

                    {/* ═══ PENDING REVIEWS ════════════════════════════════ */}
                    {activeView === 'pending' && (
                        <div className="space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <SectionHeader icon={ShieldAlert} title="Pending Listings & Approvals" count={pendingCount} />
                            </div>

                            {pendingPropertyList.length > 0 && (
                                <div className="space-y-3">
                                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] tabular-nums">
                                        Pending Properties ({pendingPropertyList.length})
                                    </h4>
                                    {pendingPropertyList.map((property) => (
                                        <AdminPropertyApproval
                                            key={property.id}
                                            property={property as any}
                                            onStatusChange={handlePropertyStatusUpdate}
                                        />
                                    ))}
                                </div>
                            )}

                            {pendingList.length > 0 && (
                                <div className="space-y-3">
                                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] tabular-nums">
                                        Pending Rooms ({pendingList.length})
                                    </h4>
                                    {pendingList.map((room) => (
                                        <AdminRoomApproval
                                            key={room.id}
                                            room={room as any}
                                            onStatusChange={handleRoomStatusUpdate}
                                        />
                                    ))}
                                </div>
                            )}

                            {pendingCount === 0 && (
                                <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-14 text-center">
                                    <CheckCircle2 className="w-10 h-10 text-[#30D158] mx-auto mb-3" />
                                    <h4 className="text-[var(--text-primary)] font-semibold text-base mb-1">All Clear! No Pending Listings</h4>
                                    <p className="text-[var(--text-secondary)] text-xs">New rooms and properties submitted by users will appear here for approval.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* ═══ ALL LISTINGS ════════════════════════════════════ */}
                    {activeView === 'listings' && (
                        <div>
                            <SectionHeader icon={Home} title="All Listings" count={allListings.length} />
                            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                                                <th className="px-5 py-3 text-[var(--text-secondary)] text-[11px] font-semibold uppercase tracking-wider">Property</th>
                                                <th className="px-5 py-3 text-[var(--text-secondary)] text-[11px] font-semibold uppercase tracking-wider">Type</th>
                                                <th className="px-5 py-3 text-[var(--text-secondary)] text-[11px] font-semibold uppercase tracking-wider">Owner</th>
                                                <th className="px-5 py-3 text-[var(--text-secondary)] text-[11px] font-semibold uppercase tracking-wider">Location</th>
                                                <th className="px-5 py-3 text-[var(--text-secondary)] text-[11px] font-semibold uppercase tracking-wider">Published</th>
                                                <th className="px-5 py-3 text-[var(--text-secondary)] text-[11px] font-semibold uppercase tracking-wider text-center">Featured</th>
                                                <th className="px-5 py-3 text-[var(--text-secondary)] text-[11px] font-semibold uppercase tracking-wider text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[var(--border-subtle)]">
                                            {allListings.map((entity, i) => (
                                                <tr key={i} className="hover:bg-[var(--bg-canvas)]/60 transition-colors">
                                                    <td className="px-5 py-3.5 text-[var(--text-primary)] font-semibold text-sm max-w-[200px] truncate">{entity.title}</td>
                                                    <td className="px-5 py-3.5">
                                                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${
                                                            entity.type === 'Room' ? 'bg-[#30D158]/12 text-[#30D158] border-[#30D158]/25' :
                                                            entity.type === 'Library' ? 'bg-[#AF52DE]/12 text-[#AF52DE] border-[#AF52DE]/25' :
                                                            'bg-[#FF9F0A]/12 text-[#FF9F0A] border-[#FF9F0A]/25'
                                                        }`}>
                                                            {entity.type}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-3.5 text-[var(--text-primary)] text-xs font-medium">{(entity.profiles as any)?.full_name || 'Anon'}</td>
                                                    <td className="px-5 py-3.5 text-[var(--text-secondary)] text-xs">{entity.landmark || '—'}</td>
                                                    <td className="px-5 py-3.5 text-[var(--text-secondary)] text-xs tabular-nums whitespace-nowrap">
                                                        {new Date(entity.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-center">
                                                        {entity.type === 'Room' && (
                                                            <ToggleFeaturedButton roomId={entity.id} initialFeatured={!!(entity as any).is_featured} />
                                                        )}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-right">
                                                        <div className="flex items-center justify-end gap-1">
                                                            {entity.type === 'Room' && <GenerateCodeButton roomId={entity.id} />}
                                                            <DeleteEntityButton
                                                                entityId={entity.id}
                                                                entityName={entity.title}
                                                                table={entity.type === 'Room' ? 'rooms' : entity.type === 'Property' ? 'properties' : entity.type === 'Library' ? 'libraries' : 'shops'}
                                                            />
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {allListings.length === 0 && (
                                        <div className="py-14 text-center text-[var(--text-secondary)] text-xs font-medium">No listings yet</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ═══ USER DIRECTORY ══════════════════════════════════ */}
                    {activeView === 'users' && (
                        <div>
                            <SectionHeader icon={Users} title="User Directory" count={recentUsers?.length} />
                            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
                                <div className="overflow-x-auto max-h-[70vh] overflow-y-auto">
                                    <table className="w-full text-left">
                                        <thead className="sticky top-0 bg-[var(--bg-canvas)] z-10 border-b border-[var(--border-subtle)]">
                                            <tr>
                                                <th className="px-5 py-3 text-[var(--text-secondary)] text-[11px] font-semibold uppercase tracking-wider">User</th>
                                                <th className="px-5 py-3 text-[var(--text-secondary)] text-[11px] font-semibold uppercase tracking-wider">Role</th>
                                                <th className="px-5 py-3 text-[var(--text-secondary)] text-[11px] font-semibold uppercase tracking-wider">Phone</th>
                                                <th className="px-5 py-3 text-[var(--text-secondary)] text-[11px] font-semibold uppercase tracking-wider">Joined</th>
                                                <th className="px-5 py-3 text-[var(--text-secondary)] text-[11px] font-semibold uppercase tracking-wider text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[var(--border-subtle)]">
                                            {(recentUsers || []).map((u, i) => (
                                                <tr key={i} className="hover:bg-[var(--bg-canvas)]/60 transition-colors">
                                                    <td className="px-5 py-3.5">
                                                        <p className="text-[var(--text-primary)] text-sm font-semibold">{u.full_name || 'Anonymous'}</p>
                                                        <p className="text-[var(--text-secondary)] text-xs mt-0.5">{u.email || '—'}</p>
                                                    </td>
                                                    <td className="px-5 py-3.5"><RoleBadge role={u.role} /></td>
                                                    <td className="px-5 py-3.5 text-[var(--text-secondary)] text-xs tabular-nums">{u.phone || '—'}</td>
                                                    <td className="px-5 py-3.5 text-[var(--text-secondary)] text-xs tabular-nums whitespace-nowrap">
                                                        {new Date(u.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: '2-digit' })}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-right">
                                                        {u.role !== 'admin' && (
                                                            <DeleteUserButton userId={u.id} userName={u.full_name || 'User'} />
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {(!recentUsers || recentUsers.length === 0) && (
                                        <div className="py-14 text-center text-[var(--text-secondary)] text-xs font-medium">No users found</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ═══ TRANSACTIONS ════════════════════════════════════ */}
                    {activeView === 'transactions' && (
                        <div>
                            <SectionHeader icon={CreditCard} title="Financial Transactions" count={allTransactions.length} />
                            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
                                <div className="overflow-x-auto max-h-[70vh] overflow-y-auto">
                                    <table className="w-full text-left">
                                        <thead className="sticky top-0 bg-[var(--bg-canvas)] z-10 border-b border-[var(--border-subtle)]">
                                            <tr>
                                                <th className="px-5 py-3 text-[var(--text-secondary)] text-[11px] font-semibold uppercase tracking-wider">Amount</th>
                                                <th className="px-5 py-3 text-[var(--text-secondary)] text-[11px] font-semibold uppercase tracking-wider">Type</th>
                                                <th className="px-5 py-3 text-[var(--text-secondary)] text-[11px] font-semibold uppercase tracking-wider">User</th>
                                                <th className="px-5 py-3 text-[var(--text-secondary)] text-[11px] font-semibold uppercase tracking-wider">Date</th>
                                                <th className="px-5 py-3 text-[var(--text-secondary)] text-[11px] font-semibold uppercase tracking-wider text-right">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[var(--border-subtle)]">
                                            {allTransactions.map((tx, i) => (
                                                <tr key={i} className="hover:bg-[var(--bg-canvas)]/60 transition-colors">
                                                    <td className="px-5 py-3.5">
                                                        <p className="text-[var(--text-primary)] font-semibold text-sm tabular-nums">₹{tx.amount}</p>
                                                    </td>
                                                    <td className="px-5 py-3.5">
                                                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${tx.color || 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)]'}`}>
                                                            {tx.type}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-3.5">
                                                        <p className="text-[var(--text-primary)] font-semibold text-sm">{tx.user_name}</p>
                                                        <p className="text-[var(--text-secondary)] text-[11px] font-mono">{tx.user_id?.substring(0, 12)}...</p>
                                                    </td>
                                                    <td className="px-5 py-3.5 text-[var(--text-secondary)] text-xs tabular-nums whitespace-nowrap">
                                                        {new Date(tx.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-right">
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#30D158]/12 text-[#30D158] border border-[#30D158]/25 text-[10px] font-semibold uppercase">
                                                            {tx.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {allTransactions.length === 0 && (
                                        <div className="py-14 text-center text-[var(--text-secondary)] text-xs font-medium">No transactions yet</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ═══ BOT & PASSCODES ════════════════════════════════ */}
                    {activeView === 'bot-docs' && (
                        <div className="space-y-5 max-w-4xl">
                            <SectionHeader icon={Flame} title="WhatsApp Bot & Passcode Operations" />
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {/* Passcode creation */}
                                <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-3">
                                    <h3 className="text-[var(--text-primary)] text-base font-semibold tracking-[-0.01em]">🔑 Secret Passcodes (Claim Codes)</h3>
                                    <p className="text-[var(--text-secondary)] text-xs leading-relaxed">
                                        Claim codes are unique keys generated for rooms that were listed on behalf of landlords or parsed automatically by the bot. They allow property owners to securely link a room to their account.
                                    </p>
                                    <div className="bg-[var(--bg-canvas)] p-4 rounded-lg border border-[var(--border-subtle)] space-y-2.5">
                                        <p className="text-xs text-[var(--text-primary)] font-semibold">How it works:</p>
                                        <ol className="list-decimal pl-4 text-xs text-[var(--text-secondary)] space-y-1.5">
                                            <li>Admin generates a code using the key button in <strong className="text-[var(--text-primary)]">All Listings</strong> table.</li>
                                            <li>The generated code (e.g. <strong className="text-[#FF9F0A] font-mono">ROOM-A1B2</strong>) is stored in the database.</li>
                                            <li>Give this code to the real property owner via WhatsApp or Call.</li>
                                            <li>When the owner completes their profile, they input this code, and ownership is instantly transferred to them.</li>
                                        </ol>
                                    </div>
                                </div>

                                {/* WhatsApp Bot */}
                                <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-3">
                                    <h3 className="text-[var(--text-primary)] text-base font-semibold tracking-[-0.01em]">💬 WhatsApp Bot Listing Schedule</h3>
                                    <p className="text-[var(--text-secondary)] text-xs leading-relaxed">
                                        Our WhatsApp chatbot handles student/owner queries, room requirements, and automatic room listings directly from the phone.
                                    </p>
                                    <div className="bg-[var(--bg-canvas)] p-4 rounded-lg border border-[var(--border-subtle)] space-y-2.5">
                                        <p className="text-xs text-[var(--text-primary)] font-semibold">Timelines &amp; Listing Process:</p>
                                        <ul className="list-disc pl-4 text-xs text-[var(--text-secondary)] space-y-1.5">
                                            <li>
                                                <strong className="text-[var(--text-primary)]">Instant Sync:</strong> As soon as an owner finishes listing a room via the WhatsApp chatbot, the details are immediately inserted into the database in real-time.
                                            </li>
                                            <li>
                                                <strong className="text-[var(--text-primary)]">Verification Tag:</strong> Listings submitted via the WhatsApp bot appear as <strong className="text-[#FFB340]">Pending</strong> in the admin panel and require manual review.
                                            </li>
                                            <li>
                                                <strong className="text-[var(--text-primary)]">Automated Notifications:</strong> The bot alerts the student group instantly when a new area gets verified.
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
                <div className="fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100vw-2.5rem)] bg-[var(--bg-surface)] border border-[#FF9F0A] rounded-xl p-4 shadow-[var(--shadow-glass)] animate-in slide-in-from-bottom duration-300">
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#FF9F0A]/15 flex items-center justify-center flex-shrink-0 text-[#FF9F0A]">
                            <Zap className="w-4 h-4 animate-bounce" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-semibold uppercase text-[#FF9F0A] tracking-wider">New Referral Room Submitted!</p>
                            <p className="text-xs font-semibold text-[var(--text-primary)] truncate mt-0.5">{liveAlert.title}</p>
                            <button
                                onClick={() => {
                                    setActiveView('pending')
                                    setLiveAlert(null)
                                }}
                                className="mt-2 h-7 px-3 text-xs font-semibold text-white bg-[#FF9F0A] hover:bg-[#FF9F0A]/90 rounded-lg inline-flex items-center transition-colors"
                            >
                                Review Now →
                            </button>
                        </div>
                        <button
                            onClick={() => setLiveAlert(null)}
                            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-1 -mr-1 -mt-1"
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
