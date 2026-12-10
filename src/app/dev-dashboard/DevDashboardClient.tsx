'use client'

import { useState, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { 
    Search, 
    Filter, 
    Edit3, 
    Trash2, 
    ExternalLink, 
    Star, 
    Phone, 
    MessageSquare, 
    MapPin, 
    Building2, 
    ShieldCheck, 
    RefreshCw, 
    LogOut, 
    CheckCircle2, 
    AlertTriangle,
    Eye,
    Plus,
    Tag,
    Copy,
    Check,
    Home,
    Layers,
    BookOpen,
    ShoppingBag,
    TrendingUp
} from 'lucide-react'
import WebsiteInsightsPanel from '@/components/analytics/WebsiteInsightsPanel'
import DevEditRoomModal from './DevEditRoomModal'
import DevEditPropertyModal from './DevEditPropertyModal'
import DevEditEntityModal from './DevEditEntityModal'
import ThemeToggle from '@/components/layout/ThemeToggle'
import { KanelijoLogo } from '@/components/ui/KanelijoLogo'
import { 
    deleteDevListingAction, 
    quickToggleFeaturedAction, 
    quickSetListingStatusAction, 
    logoutDevAction 
} from './actions'

type ListingCategory = 'room' | 'property' | 'library' | 'shop'

interface UnifiedListing {
    id: string
    category: ListingCategory
    title: string
    typeLabel: string
    price: number
    priceLabel: string
    status: string
    location: string
    hostName: string
    hostPhone: string
    images: string[]
    primaryImage: string
    isFeatured: boolean
    liveUrl: string
    createdAt?: string
    raw: any
}

interface DevDashboardClientProps {
    initialRooms: any[]
    initialProperties: any[]
    initialLibraries: any[]
    initialShops: any[]
    userEmail?: string
}

export default function DevDashboardClient({ 
    initialRooms, 
    initialProperties, 
    initialLibraries, 
    initialShops, 
    userEmail 
}: DevDashboardClientProps) {
    const [rooms, setRooms] = useState<any[]>(initialRooms || [])
    const [properties, setProperties] = useState<any[]>(initialProperties || [])
    const [libraries, setLibraries] = useState<any[]>(initialLibraries || [])
    const [shops, setShops] = useState<any[]>(initialShops || [])

    // Filters & Tabs
    const [devSection, setDevSection] = useState<'listings' | 'insights'>('listings')
    const [activeCategory, setActiveCategory] = useState<'ALL' | ListingCategory>('ALL')
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedStatus, setSelectedStatus] = useState<string>('ALL')
    const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest')

    // Modals
    const [editingRoom, setEditingRoom] = useState<any | null>(null)
    const [editingProperty, setEditingProperty] = useState<any | null>(null)
    const [editingEntity, setEditingEntity] = useState<{ entity: any; category: 'library' | 'shop' } | null>(null)
    const [deletingListing, setDeletingListing] = useState<UnifiedListing | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)
    const [copiedId, setCopiedId] = useState<string | null>(null)
    const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null)

    // Copy ID helper
    const handleCopyId = (id: string) => {
        navigator.clipboard.writeText(id)
        setCopiedId(id)
        setTimeout(() => setCopiedId(null), 1500)
    }

    // Normalization helper
    const unifiedListings: UnifiedListing[] = useMemo(() => {
        const list: UnifiedListing[] = []

        // 1. Rooms
        rooms.forEach(r => {
            const rawImgs = Array.isArray(r.images) ? r.images : []
            const primaryImg = rawImgs[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&auto=format&fit=crop&q=80'
            list.push({
                id: r.id,
                category: 'room',
                title: r.title || 'Untitled Room',
                typeLabel: r.room_type || 'Room / PG',
                price: Number(r.rent_monthly) || 0,
                priceLabel: `₹${(Number(r.rent_monthly) || 0).toLocaleString('en-IN')}/mo`,
                status: r.status || 'AVAILABLE',
                location: [r.landmark, r.address].filter(Boolean).join(', ') || 'No location set',
                hostName: r.owner_name || r.profiles?.full_name || 'Room Host',
                hostPhone: r.owner_phone || r.profiles?.phone || '',
                images: rawImgs,
                primaryImage: primaryImg,
                isFeatured: !!r.is_featured,
                liveUrl: `/rooms/${r.id}`,
                createdAt: r.created_at,
                raw: r
            })
        })

        // 2. Properties & Plots
        properties.forEach(p => {
            const rawImgs = Array.isArray(p.images) ? p.images : []
            const primaryImg = rawImgs[0] || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&auto=format&fit=crop&q=80'
            const typeLabel = p.property_type === 'plot' 
                ? 'Plot / Land' 
                : p.property_type === 'hall' 
                    ? 'Commercial Hall' 
                    : 'Home / Flat'
            const priceLabel = p.listing_type === 'rent'
                ? `₹${(Number(p.price) || 0).toLocaleString('en-IN')}/mo`
                : `₹${(Number(p.price) || 0).toLocaleString('en-IN')}`
            list.push({
                id: p.id,
                category: 'property',
                title: p.title || 'Untitled Property',
                typeLabel: `${typeLabel} (${p.listing_type === 'rent' ? 'For Rent' : 'For Sale'})`,
                price: Number(p.price) || 0,
                priceLabel,
                status: p.status || 'active',
                location: [p.city, p.address].filter(Boolean).join(', ') || 'No location set',
                hostName: p.contact_name || 'Property Owner',
                hostPhone: p.contact_phone || '',
                images: rawImgs,
                primaryImage: primaryImg,
                isFeatured: false,
                liveUrl: `/properties/${p.id}`,
                createdAt: p.created_at,
                raw: p
            })
        })

        // 3. Libraries
        libraries.forEach(lib => {
            const rawImgs = Array.isArray(lib.images) ? lib.images : []
            const primaryImg = rawImgs[0] || 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=600&auto=format&fit=crop&q=80'
            list.push({
                id: lib.id,
                category: 'library',
                title: lib.title || 'Untitled Library',
                typeLabel: `Study Library (${lib.seating_capacity || 0} seats)`,
                price: Number(lib.monthly_fee) || 0,
                priceLabel: lib.monthly_fee ? `₹${Number(lib.monthly_fee).toLocaleString('en-IN')}/mo` : 'Price on request',
                status: 'active',
                location: [lib.landmark, lib.address].filter(Boolean).join(', ') || 'No location set',
                hostName: 'Library Desk',
                hostPhone: '',
                images: rawImgs,
                primaryImage: primaryImg,
                isFeatured: !!lib.is_featured,
                liveUrl: `/libraries`,
                createdAt: lib.created_at,
                raw: lib
            })
        })

        // 4. Shops
        shops.forEach(s => {
            const primaryImg = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80'
            list.push({
                id: s.id,
                category: 'shop',
                title: s.title || 'Untitled Shop',
                typeLabel: `${s.shop_type || 'Student'} Shop`,
                price: 0,
                priceLabel: s.price_range || 'Affordable',
                status: 'active',
                location: [s.landmark, s.address].filter(Boolean).join(', ') || 'No location set',
                hostName: 'Store Owner',
                hostPhone: '',
                images: [],
                primaryImage: primaryImg,
                isFeatured: false,
                liveUrl: `/shops`,
                createdAt: s.created_at,
                raw: s
            })
        })

        return list
    }, [rooms, properties, libraries, shops])

    // Toggle Featured (for rooms)
    const handleToggleFeatured = async (listing: UnifiedListing) => {
        if (listing.category !== 'room') return
        const nextState = !listing.isFeatured
        // Optimistic update
        setRooms(prev => prev.map(r => r.id === listing.id ? { ...r, is_featured: nextState } : r))
        await quickToggleFeaturedAction(listing.id, nextState)
    }

    // Quick Status Update
    const handleQuickStatus = async (listing: UnifiedListing, newStatus: string) => {
        setStatusUpdatingId(listing.id)
        if (listing.category === 'room') {
            setRooms(prev => prev.map(r => r.id === listing.id ? { ...r, status: newStatus } : r))
        } else if (listing.category === 'property') {
            setProperties(prev => prev.map(p => p.id === listing.id ? { ...p, status: newStatus } : p))
        }
        await quickSetListingStatusAction(listing.id, listing.category, newStatus)
        setStatusUpdatingId(null)
    }

    // Confirm Delete
    const handleConfirmDelete = async () => {
        if (!deletingListing) return
        setIsDeleting(true)

        const result = await deleteDevListingAction(deletingListing.id, deletingListing.category)
        if (result.success) {
            if (deletingListing.category === 'room') {
                setRooms(prev => prev.filter(r => r.id !== deletingListing.id))
            } else if (deletingListing.category === 'property') {
                setProperties(prev => prev.filter(p => p.id !== deletingListing.id))
            } else if (deletingListing.category === 'library') {
                setLibraries(prev => prev.filter(l => l.id !== deletingListing.id))
            } else if (deletingListing.category === 'shop') {
                setShops(prev => prev.filter(s => s.id !== deletingListing.id))
            }
            setDeletingListing(null)
        } else {
            alert(result.error || 'Failed to delete listing.')
        }
        setIsDeleting(false)
    }

    // Open Edit Modal depending on category
    const handleOpenEdit = (listing: UnifiedListing) => {
        if (listing.category === 'room') {
            setEditingRoom(listing.raw)
        } else if (listing.category === 'property') {
            setEditingProperty(listing.raw)
        } else if (listing.category === 'library') {
            setEditingEntity({ entity: listing.raw, category: 'library' })
        } else if (listing.category === 'shop') {
            setEditingEntity({ entity: listing.raw, category: 'shop' })
        }
    }

    // Handle logout from dev mode
    const handleLogout = async () => {
        await logoutDevAction()
        window.location.reload()
    }

    // Counts for Category Tabs
    const categoryCounts = useMemo(() => {
        return {
            ALL: unifiedListings.length,
            room: rooms.length,
            property: properties.length,
            library: libraries.length,
            shop: shops.length
        }
    }, [unifiedListings, rooms, properties, libraries, shops])

    // Filtered and Sorted Listings
    const filteredListings = useMemo(() => {
        return unifiedListings
            .filter(item => {
                // Category Filter
                if (activeCategory !== 'ALL' && item.category !== activeCategory) {
                    return false
                }

                // Status Filter
                if (selectedStatus !== 'ALL') {
                    const st = (item.status || '').toLowerCase()
                    if (selectedStatus === 'available' && !st.includes('avail') && !st.includes('active')) return false
                    if (selectedStatus === 'occupied' && !st.includes('occup') && !st.includes('sold')) return false
                }

                // Search Query
                if (searchQuery.trim()) {
                    const q = searchQuery.toLowerCase().trim()
                    const titleMatch = (item.title || '').toLowerCase().includes(q)
                    const locMatch = (item.location || '').toLowerCase().includes(q)
                    const hostMatch = (item.hostName || '').toLowerCase().includes(q)
                    const phoneMatch = (item.hostPhone || '').includes(q)
                    const idMatch = (item.id || '').toLowerCase().includes(q)
                    const typeMatch = (item.typeLabel || '').toLowerCase().includes(q)
                    return titleMatch || locMatch || hostMatch || phoneMatch || idMatch || typeMatch
                }

                return true
            })
            .sort((a, b) => {
                if (sortBy === 'price_asc') return a.price - b.price
                if (sortBy === 'price_desc') return b.price - a.price
                // Newest first
                const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0
                const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0
                return timeB - timeA
            })
    }, [unifiedListings, activeCategory, selectedStatus, searchQuery, sortBy])

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-28">
            {/* Top Developer Bar */}
            <header className="sticky top-0 z-30 bg-[var(--bg-surface-elevated)] backdrop-blur-2xl border-b border-[var(--border-subtle)]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <KanelijoLogo size="sm" showWordmark={false} />
                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-sm sm:text-base tracking-[-0.02em] text-[var(--text-primary)] truncate">Kanelijo Dev Control</span>
                                <span className="text-[10px] uppercase font-semibold tracking-wider bg-[#FF9F0A]/12 text-[#FF9F0A] border border-[#FF9F0A]/25 px-2 py-0.5 rounded-full flex-shrink-0">
                                    Master Bypass
                                </span>
                            </div>
                            <p className="text-[11px] text-[var(--text-secondary)] truncate max-w-xs sm:max-w-md">
                                Full CRUD across Rooms, Properties, Plots, Libraries &amp; Shops
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                        <ThemeToggle variant="compact" />
                        <Link
                            href="/list-room"
                            className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)] transition-colors"
                        >
                            <Plus className="w-3.5 h-3.5 text-[#FF9F0A]" />
                            <span className="hidden sm:inline">Add Room</span>
                        </Link>
                        <Link
                            href="/list-property"
                            className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)] transition-colors"
                        >
                            <Plus className="w-3.5 h-3.5 text-[#FF9F0A]" />
                            <span className="hidden sm:inline">Add Property/Plot</span>
                        </Link>
                        <Link
                            href="/"
                            target="_blank"
                            className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)] transition-colors"
                        >
                            <Eye className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                            <span className="hidden sm:inline">Live Site</span>
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold rounded-lg bg-[#FF375F]/12 hover:bg-[#FF375F]/20 text-[#FF375F] border border-[#FF375F]/25 transition-colors"
                            title="Exit Dev Mode"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Lock</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Container */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
                {/* Section Mode Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <div className="inline-flex items-center p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                        <button
                            type="button"
                            onClick={() => setDevSection('listings')}
                            className={`h-8 px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-all ${
                                devSection === 'listings'
                                    ? 'bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] shadow-2xs'
                                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                            }`}
                        >
                            <Layers className="w-3.5 h-3.5" />
                            <span>Listings Control</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setDevSection('insights')}
                            className={`h-8 px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-all ${
                                devSection === 'insights'
                                    ? 'bg-[#FF9F0A] text-white shadow-2xs'
                                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                            }`}
                        >
                            <TrendingUp className="w-3.5 h-3.5" />
                            <span>Website Insights</span>
                        </button>
                    </div>
                </div>

                {devSection === 'insights' ? (
                    <WebsiteInsightsPanel />
                ) : (
                    <>
                {/* Metric Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-5">
                    <button 
                        onClick={() => setActiveCategory('ALL')}
                        className={`p-3.5 rounded-xl border text-left transition-all ${
                            activeCategory === 'ALL'
                                ? 'bg-[#FF9F0A]/8 border-[#FF9F0A] ring-1 ring-[#FF9F0A]/30'
                                : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                        }`}
                    >
                        <span className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block">Total Listings</span>
                        <div className="flex items-baseline justify-between mt-1">
                            <span className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums">{categoryCounts.ALL}</span>
                            <Layers className="w-4 h-4 text-[var(--text-secondary)]" />
                        </div>
                    </button>

                    <button 
                        onClick={() => setActiveCategory('room')}
                        className={`p-3.5 rounded-xl border text-left transition-all ${
                            activeCategory === 'room'
                                ? 'bg-[#FF9F0A]/10 border-[#FF9F0A] ring-1 ring-[#FF9F0A]/30'
                                : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[rgba(255,159,10,0.34)]'
                        }`}
                    >
                        <span className="text-[11px] font-semibold text-[#FF9F0A] uppercase tracking-wider block">Rooms &amp; PGs</span>
                        <div className="flex items-baseline justify-between mt-1">
                            <span className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums">{categoryCounts.room}</span>
                            <Home className="w-4 h-4 text-[#FF9F0A]" />
                        </div>
                    </button>

                    <button 
                        onClick={() => setActiveCategory('property')}
                        className={`p-3.5 rounded-xl border text-left transition-all ${
                            activeCategory === 'property'
                                ? 'bg-[#FF6B4A]/10 border-[#FF6B4A] ring-1 ring-[#FF6B4A]/30'
                                : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[rgba(255,107,74,0.34)]'
                        }`}
                    >
                        <span className="text-[11px] font-semibold text-[#FF6B4A] uppercase tracking-wider block">Properties &amp; Plots</span>
                        <div className="flex items-baseline justify-between mt-1">
                            <span className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums">{categoryCounts.property}</span>
                            <Building2 className="w-4 h-4 text-[#FF6B4A]" />
                        </div>
                    </button>

                    <button 
                        onClick={() => setActiveCategory('library')}
                        className={`p-3.5 rounded-xl border text-left transition-all ${
                            activeCategory === 'library'
                                ? 'bg-[#30D158]/10 border-[#30D158] ring-1 ring-[#30D158]/30'
                                : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[rgba(48,209,88,0.34)]'
                        }`}
                    >
                        <span className="text-[11px] font-semibold text-[#30D158] uppercase tracking-wider block">Libraries</span>
                        <div className="flex items-baseline justify-between mt-1">
                            <span className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums">{categoryCounts.library}</span>
                            <BookOpen className="w-4 h-4 text-[#30D158]" />
                        </div>
                    </button>

                    <button 
                        onClick={() => setActiveCategory('shop')}
                        className={`p-3.5 rounded-xl border text-left transition-all ${
                            activeCategory === 'shop'
                                ? 'bg-[#AF52DE]/10 border-[#AF52DE] ring-1 ring-[#AF52DE]/30'
                                : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[rgba(175,82,222,0.34)]'
                        }`}
                    >
                        <span className="text-[11px] font-semibold text-[#AF52DE] uppercase tracking-wider block">Student Shops</span>
                        <div className="flex items-baseline justify-between mt-1">
                            <span className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums">{categoryCounts.shop}</span>
                            <ShoppingBag className="w-4 h-4 text-[#AF52DE]" />
                        </div>
                    </button>
                </div>

                {/* Search & Filter Toolbar */}
                <div className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)] p-4 mb-6">
                    <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
                        {/* Search Input */}
                        <div className="relative flex-1">
                            <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search by title, location, owner phone, landmark, ID..."
                                className="w-full h-9 pl-9 pr-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[#FF9F0A] outline-none transition-all"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] w-5 h-5 rounded-full flex items-center justify-center"
                                >
                                    ✕
                                </button>
                            )}
                        </div>

                        {/* Status Filter & Sort Dropdowns */}
                        <div className="flex flex-wrap items-center gap-2">
                            <div className="flex items-center gap-1.5 h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus-within:border-[#FF9F0A] rounded-lg px-3">
                                <span className="text-xs font-medium text-[var(--text-secondary)]">Status:</span>
                                <select
                                    value={selectedStatus}
                                    onChange={(e) => setSelectedStatus(e.target.value)}
                                    className="bg-transparent text-xs font-semibold text-[var(--text-primary)] outline-none cursor-pointer"
                                >
                                    <option value="ALL">All Status</option>
                                    <option value="available">Available / Active</option>
                                    <option value="occupied">Occupied / Sold</option>
                                </select>
                            </div>

                            <div className="flex items-center gap-1.5 h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus-within:border-[#FF9F0A] rounded-lg px-3">
                                <span className="text-xs font-medium text-[var(--text-secondary)]">Sort:</span>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value as any)}
                                    className="bg-transparent text-xs font-semibold text-[var(--text-primary)] outline-none cursor-pointer"
                                >
                                    <option value="newest">Newest First</option>
                                    <option value="price_asc">Price: Low to High</option>
                                    <option value="price_desc">Price: High to Low</option>
                                </select>
                            </div>

                            {(searchQuery || selectedStatus !== 'ALL' || activeCategory !== 'ALL') && (
                                <button
                                    onClick={() => {
                                        setSearchQuery('')
                                        setSelectedStatus('ALL')
                                        setActiveCategory('ALL')
                                    }}
                                    className="h-9 px-3 text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-lg transition-colors"
                                >
                                    Reset Filters
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Results count label */}
                    <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)] tabular-nums">
                        <span>
                            Showing <strong className="text-[var(--text-primary)]">{filteredListings.length}</strong> of {unifiedListings.length} total listings
                        </span>
                        {searchQuery && (
                            <span className="truncate max-w-xs italic">Filtered by: &ldquo;{searchQuery}&rdquo;</span>
                        )}
                    </div>
                </div>

                {/* Listings Grid */}
                {filteredListings.length === 0 ? (
                    <div className="bg-[var(--bg-surface)] rounded-xl border border-dashed border-[var(--border-strong)] p-12 text-center">
                        <div className="w-12 h-12 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-full flex items-center justify-center mx-auto mb-3 text-xl">
                            🔍
                        </div>
                        <h3 className="text-base font-semibold text-[var(--text-primary)]">No listings found</h3>
                        <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-sm mx-auto">
                            No listings match your search criteria. Try clearing search or resetting filters.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredListings.map(listing => {
                            const isAvailable = ['available', 'active'].includes((listing.status || '').toLowerCase())
                            const categoryBadgeColor = 
                                listing.category === 'room' ? 'bg-[#FF9F0A]/90 text-white border-[#FF9F0A]' :
                                listing.category === 'property' ? 'bg-[#FF6B4A]/90 text-white border-[#FF6B4A]' :
                                listing.category === 'library' ? 'bg-[#30D158]/90 text-white border-[#30D158]' :
                                'bg-[#AF52DE]/90 text-white border-[#AF52DE]'

                            return (
                                <div
                                    key={`${listing.category}-${listing.id}`}
                                    className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)] hover:border-[rgba(255,159,10,0.34)] transition-all overflow-hidden flex flex-col group relative"
                                >
                                    {/* Card Header / Image */}
                                    <div className="relative aspect-[16/10] bg-[var(--bg-canvas)] overflow-hidden">
                                        <Image
                                            src={listing.primaryImage}
                                            alt={listing.title}
                                            fill
                                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none" />

                                        {/* Category Badge & Live Link */}
                                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                                            <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border backdrop-blur-md ${categoryBadgeColor}`}>
                                                {listing.category === 'room' ? 'Room / PG' :
                                                 listing.category === 'property' ? 'Property / Plot' :
                                                 listing.category === 'library' ? 'Library' : 'Student Shop'}
                                            </span>

                                            <div className="flex items-center gap-1.5">
                                                {listing.category === 'room' && (
                                                    <button
                                                        onClick={() => handleToggleFeatured(listing)}
                                                        className={`p-1.5 rounded-full backdrop-blur-md transition-colors ${
                                                            listing.isFeatured
                                                                ? 'bg-[#FF9F0A] text-white'
                                                                : 'bg-black/45 text-white/85 hover:bg-black/65'
                                                        }`}
                                                        title={listing.isFeatured ? 'Featured on Kanelijo' : 'Mark as Featured'}
                                                    >
                                                        <Star className={`w-3.5 h-3.5 ${listing.isFeatured ? 'fill-white' : ''}`} />
                                                    </button>
                                                )}
                                                <Link
                                                    href={listing.liveUrl}
                                                    target="_blank"
                                                    className="p-1.5 rounded-full bg-black/45 text-white hover:bg-black/70 backdrop-blur-md transition-colors"
                                                    title="View Live Listing"
                                                >
                                                    <ExternalLink className="w-3.5 h-3.5" />
                                                </Link>
                                            </div>
                                        </div>

                                        {/* Bottom Overlay Info (Price & Type) */}
                                        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                                            <div>
                                                <span className="text-lg font-semibold tabular-nums block">
                                                    {listing.priceLabel}
                                                </span>
                                                <span className="text-[11px] font-medium text-white/85 line-clamp-1">
                                                    {listing.typeLabel}
                                                </span>
                                            </div>

                                            {/* Quick Status Dropdown (for rooms and properties) */}
                                            {['room', 'property'].includes(listing.category) && (
                                                <select
                                                    value={listing.status}
                                                    onChange={(e) => handleQuickStatus(listing, e.target.value)}
                                                    disabled={statusUpdatingId === listing.id}
                                                    className={`text-[10px] font-semibold px-2 py-1 rounded-lg backdrop-blur-md border cursor-pointer outline-none ${
                                                        isAvailable
                                                            ? 'bg-[#30D158]/90 text-white border-[#30D158]'
                                                            : 'bg-[#FF375F]/90 text-white border-[#FF375F]'
                                                    }`}
                                                >
                                                    {listing.category === 'room' ? (
                                                        <>
                                                            <option value="AVAILABLE" className="text-[var(--text-primary)] bg-[var(--bg-surface)]">AVAILABLE</option>
                                                            <option value="OCCUPIED" className="text-[var(--text-primary)] bg-[var(--bg-surface)]">OCCUPIED</option>
                                                            <option value="UNDER_MAINTENANCE" className="text-[var(--text-primary)] bg-[var(--bg-surface)]">MAINTENANCE</option>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <option value="active" className="text-[var(--text-primary)] bg-[var(--bg-surface)]">ACTIVE</option>
                                                            <option value="sold" className="text-[var(--text-primary)] bg-[var(--bg-surface)]">SOLD / RENTED</option>
                                                            <option value="inactive" className="text-[var(--text-primary)] bg-[var(--bg-surface)]">INACTIVE</option>
                                                        </>
                                                    )}
                                                </select>
                                            )}
                                        </div>
                                    </div>

                                    {/* Card Content */}
                                    <div className="p-4 flex-1 flex flex-col justify-between">
                                        <div>
                                            <h4 className="font-semibold text-[var(--text-primary)] text-sm tracking-[-0.01em] leading-snug line-clamp-2">
                                                {listing.title}
                                            </h4>

                                            <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] mt-2 line-clamp-1">
                                                <MapPin className="w-3.5 h-3.5 text-[#FF9F0A] flex-shrink-0" />
                                                <span>{listing.location}</span>
                                            </div>

                                            {/* Host / Owner Info */}
                                            <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                                                <div className="truncate mr-2">
                                                    <span className="text-[10px] uppercase font-semibold tracking-wider text-[var(--text-secondary)] block">Host / Owner</span>
                                                    <span className="font-semibold text-[var(--text-primary)] truncate">{listing.hostName}</span>
                                                </div>

                                                {listing.hostPhone ? (
                                                    <a
                                                        href={`tel:${listing.hostPhone}`}
                                                        className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] hover:text-[#FF9F0A] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[#FF9F0A]/40 px-2 py-1 rounded-lg transition-colors flex-shrink-0 tabular-nums"
                                                    >
                                                        <Phone className="w-3 h-3 text-[#FF9F0A]" />
                                                        <span>{listing.hostPhone}</span>
                                                    </a>
                                                ) : (
                                                    <span className="text-[11px] text-[var(--text-secondary)] italic">No phone set</span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Card Actions (ID Copy, Edit, Delete) */}
                                        <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                                            {/* ID Copy Chip */}
                                            <button
                                                onClick={() => handleCopyId(listing.id)}
                                                className="text-[11px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] px-2 py-1 rounded-md transition-colors"
                                                title="Click to copy ID"
                                            >
                                                {copiedId === listing.id ? (
                                                    <>
                                                        <Check className="w-3 h-3 text-[#30D158]" />
                                                        <span className="text-[#30D158] font-semibold">Copied</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy className="w-3 h-3" />
                                                        <span>{listing.id.substring(0, 8)}...</span>
                                                    </>
                                                )}
                                            </button>

                                            {/* Action Buttons */}
                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    onClick={() => handleOpenEdit(listing)}
                                                    className="inline-flex items-center gap-1 h-8 px-3 text-xs font-semibold rounded-lg bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] hover:opacity-90 transition-opacity"
                                                >
                                                    <Edit3 className="w-3 h-3" />
                                                    <span>Edit</span>
                                                </button>

                                                <button
                                                    onClick={() => setDeletingListing(listing)}
                                                    className="h-8 w-8 inline-flex items-center justify-center rounded-lg bg-[#FF375F]/12 text-[#FF375F] hover:bg-[#FF375F]/20 border border-[#FF375F]/25 transition-colors"
                                                    title="Delete Listing Permanently"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
                    </>
                )}
            </main>

            {/* MODAL 1: Edit Room */}
            {editingRoom && (
                <DevEditRoomModal
                    room={editingRoom}
                    onClose={() => setEditingRoom(null)}
                    onUpdated={(updated) => {
                        setRooms(prev => prev.map(r => r.id === updated.id ? updated : r))
                        setEditingRoom(null)
                    }}
                />
            )}

            {/* MODAL 2: Edit Property / Plot */}
            {editingProperty && (
                <DevEditPropertyModal
                    property={editingProperty}
                    onClose={() => setEditingProperty(null)}
                    onUpdated={(updated) => {
                        setProperties(prev => prev.map(p => p.id === updated.id ? updated : p))
                        setEditingProperty(null)
                    }}
                />
            )}

            {/* MODAL 3: Edit Library or Shop */}
            {editingEntity && (
                <DevEditEntityModal
                    entity={editingEntity.entity}
                    category={editingEntity.category}
                    onClose={() => setEditingEntity(null)}
                    onUpdated={(updated) => {
                        if (editingEntity.category === 'library') {
                            setLibraries(prev => prev.map(l => l.id === updated.id ? updated : l))
                        } else {
                            setShops(prev => prev.map(s => s.id === updated.id ? updated : s))
                        }
                        setEditingEntity(null)
                    }}
                />
            )}

            {/* MODAL 4: Confirm Delete Dialog */}
            {deletingListing && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in">
                    <div className="bg-[var(--bg-surface)] rounded-2xl max-w-md w-full p-6 shadow-[var(--shadow-glass)] border border-[var(--border-subtle)]">
                        <div className="w-11 h-11 rounded-xl bg-[#FF375F]/12 border border-[#FF375F]/25 text-[#FF375F] flex items-center justify-center mb-4">
                            <AlertTriangle className="w-5 h-5" />
                        </div>
                        <h3 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                            Delete {deletingListing.category === 'room' ? 'Room' : deletingListing.category === 'property' ? 'Property / Plot' : deletingListing.category === 'library' ? 'Library' : 'Shop'}?
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)] mt-2">
                            Are you sure you want to permanently delete <strong className="text-[var(--text-primary)]">&ldquo;{deletingListing.title}&rdquo;</strong>?
                        </p>
                        <p className="text-xs text-[#FF375F] font-semibold mt-3 bg-[#FF375F]/10 p-3 rounded-xl border border-[#FF375F]/25">
                            ⚠️ This action bypasses RLS as admin, cascades to child views/ratings, and cannot be undone.
                        </p>

                        <div className="mt-5 flex items-center justify-end gap-2.5">
                            <button
                                onClick={() => setDeletingListing(null)}
                                disabled={isDeleting}
                                className="h-9 px-4 text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmDelete}
                                disabled={isDeleting}
                                className="h-9 px-4 text-xs font-semibold text-white bg-[#FF375F] hover:brightness-110 rounded-lg transition-all inline-flex items-center gap-1.5"
                            >
                                {isDeleting ? (
                                    <>
                                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                        <span>Deleting...</span>
                                    </>
                                ) : (
                                    <>
                                        <Trash2 className="w-3.5 h-3.5" />
                                        <span>Permanently Delete</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
