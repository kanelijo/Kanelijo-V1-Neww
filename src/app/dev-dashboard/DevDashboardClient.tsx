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
    Check
} from 'lucide-react'
import DevEditRoomModal from './DevEditRoomModal'
import { 
    deleteDevRoomAction, 
    quickToggleFeaturedAction, 
    quickSetStatusAction, 
    logoutDevAction 
} from './actions'

interface DevDashboardClientProps {
    initialRooms: any[]
    userEmail?: string
}

export default function DevDashboardClient({ initialRooms, userEmail }: DevDashboardClientProps) {
    const [rooms, setRooms] = useState<any[]>(initialRooms)
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedStatus, setSelectedStatus] = useState<string>('ALL')
    const [selectedType, setSelectedType] = useState<string>('ALL')
    const [sortBy, setSortBy] = useState<'newest' | 'rent_asc' | 'rent_desc'>('newest')

    // Modals
    const [editingRoom, setEditingRoom] = useState<any | null>(null)
    const [deletingRoom, setDeletingRoom] = useState<any | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)
    const [copiedId, setCopiedId] = useState<string | null>(null)
    const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null)

    // Copy ID helper
    const handleCopyId = (id: string) => {
        navigator.clipboard.writeText(id)
        setCopiedId(id)
        setTimeout(() => setCopiedId(null), 1500)
    }

    // Toggle Featured
    const handleToggleFeatured = async (room: any) => {
        const nextState = !room.is_featured
        // Optimistic update
        setRooms(prev => prev.map(r => r.id === room.id ? { ...r, is_featured: nextState } : r))
        await quickToggleFeaturedAction(room.id, nextState)
    }

    // Quick Status Update
    const handleQuickStatus = async (room: any, newStatus: string) => {
        setStatusUpdatingId(room.id)
        setRooms(prev => prev.map(r => r.id === room.id ? { ...r, status: newStatus } : r))
        await quickSetStatusAction(room.id, newStatus)
        setStatusUpdatingId(null)
    }

    // Confirm Delete
    const handleConfirmDelete = async () => {
        if (!deletingRoom) return
        setIsDeleting(true)

        const result = await deleteDevRoomAction(deletingRoom.id)
        if (result.success) {
            setRooms(prev => prev.filter(r => r.id !== deletingRoom.id))
            setDeletingRoom(null)
        } else {
            alert(result.error || 'Failed to delete room.')
        }
        setIsDeleting(false)
    }

    // Handle logout from dev mode
    const handleLogout = async () => {
        await logoutDevAction()
        window.location.reload()
    }

    // Stats
    const stats = useMemo(() => {
        return {
            total: rooms.length,
            available: rooms.filter(r => (r.status || '').toLowerCase() === 'available').length,
            occupied: rooms.filter(r => (r.status || '').toLowerCase() === 'occupied').length,
            pending: rooms.filter(r => (r.status || '').toLowerCase().includes('pending')).length,
            featured: rooms.filter(r => r.is_featured).length,
        }
    }, [rooms])

    // Filtered and Sorted Rooms
    const filteredRooms = useMemo(() => {
        return rooms
            .filter(room => {
                // Status Filter
                if (selectedStatus !== 'ALL') {
                    if (selectedStatus === 'PENDING') {
                        if (!(room.status || '').toLowerCase().includes('pending')) return false
                    } else if ((room.status || '').toUpperCase() !== selectedStatus) {
                        return false
                    }
                }

                // Type Filter
                if (selectedType !== 'ALL' && room.room_type !== selectedType) {
                    return false
                }

                // Search Query
                if (searchQuery.trim()) {
                    const q = searchQuery.toLowerCase().trim()
                    const titleMatch = (room.title || '').toLowerCase().includes(q)
                    const landmarkMatch = (room.landmark || '').toLowerCase().includes(q)
                    const addressMatch = (room.address || '').toLowerCase().includes(q)
                    const ownerNameMatch = (room.owner_name || room.profiles?.full_name || '').toLowerCase().includes(q)
                    const ownerPhoneMatch = (room.owner_phone || room.profiles?.phone || '').includes(q)
                    const idMatch = (room.id || '').toLowerCase().includes(q)
                    return titleMatch || landmarkMatch || addressMatch || ownerNameMatch || ownerPhoneMatch || idMatch
                }

                return true
            })
            .sort((a, b) => {
                if (sortBy === 'newest') {
                    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                }
                if (sortBy === 'rent_asc') {
                    return (a.rent_monthly || 0) - (b.rent_monthly || 0)
                }
                if (sortBy === 'rent_desc') {
                    return (b.rent_monthly || 0) - (a.rent_monthly || 0)
                }
                return 0
            })
    }, [rooms, searchQuery, selectedStatus, selectedType, sortBy])

    // Available room types for filter
    const roomTypes = useMemo(() => {
        const types = new Set<string>()
        rooms.forEach(r => {
            if (r.room_type) types.add(r.room_type)
        })
        return Array.from(types)
    }, [rooms])

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-stone-900 font-sans pb-24">
            
            {/* Top Navigation Bar */}
            <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-stone-200/90 shadow-2xs px-4 sm:px-8 py-3.5">
                <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
                    
                    {/* Brand & Dev Badge */}
                    <div className="flex items-center gap-3">
                        <Link href="/" className="flex items-center gap-2 group">
                            <div className="relative w-8 h-8 rounded-xl overflow-hidden shadow-2xs border border-stone-200">
                                <Image src="/main-logo.jpeg" alt="Kanelijo Logo" fill className="object-cover" />
                            </div>
                            <span className="font-extrabold text-stone-900 tracking-tight text-sm sm:text-base">
                                Kaneli<span className="text-[#E05A38]">jo</span>
                            </span>
                        </Link>

                        <span className="px-2.5 py-0.5 rounded-full bg-[#111111] text-white text-[10px] font-black uppercase tracking-wider">
                            Dev Dashboard
                        </span>
                        
                        <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Live Rooms Master Control
                        </span>
                    </div>

                    {/* Quick Links & Actions */}
                    <div className="flex items-center gap-2">
                        <Link
                            href="/rooms"
                            target="_blank"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-stone-200 text-stone-700 hover:text-black hover:border-stone-400 text-xs font-bold transition-all shadow-2xs"
                        >
                            <Eye className="w-3.5 h-3.5 text-stone-400" />
                            <span>Public Rooms</span>
                        </Link>

                        <Link
                            href="/admin"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-all"
                        >
                            <ShieldCheck className="w-3.5 h-3.5 text-stone-500" />
                            <span>System Admin</span>
                        </Link>

                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500 hover:text-stone-900 transition-colors"
                            title="Reload live database"
                        >
                            <RefreshCw className="w-4 h-4" />
                        </button>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition-colors"
                            title="Log out of dev mode"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Exit Dev</span>
                        </button>
                    </div>

                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
                
                {/* Metrics Stats Banner */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-2xs">
                        <p className="text-[10px] font-black uppercase tracking-wider text-stone-400">Total Rooms</p>
                        <p className="text-2xl font-serif font-bold text-stone-900 mt-1">{stats.total}</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-2xs">
                        <p className="text-[10px] font-black uppercase tracking-wider text-emerald-600">Available</p>
                        <p className="text-2xl font-serif font-bold text-emerald-700 mt-1">{stats.available}</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-2xs">
                        <p className="text-[10px] font-black uppercase tracking-wider text-amber-600">Occupied</p>
                        <p className="text-2xl font-serif font-bold text-amber-700 mt-1">{stats.occupied}</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-2xs">
                        <p className="text-[10px] font-black uppercase tracking-wider text-orange-600">Pending Review</p>
                        <p className="text-2xl font-serif font-bold text-orange-700 mt-1">{stats.pending}</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-2xs col-span-2 sm:col-span-1">
                        <p className="text-[10px] font-black uppercase tracking-wider text-yellow-600 flex items-center gap-1">
                            <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" /> Featured
                        </p>
                        <p className="text-2xl font-serif font-bold text-yellow-700 mt-1">{stats.featured}</p>
                    </div>
                </div>

                {/* Filter and Search Bar */}
                <div className="bg-white p-4 sm:p-5 rounded-3xl border border-stone-200/90 shadow-2xs space-y-4">
                    
                    {/* Search Input */}
                    <div className="relative">
                        <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Instant search by title, landmark, address, owner name, phone, or Room ID..."
                            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E83A30]/30 focus:border-[#E83A30] text-xs font-semibold transition-all text-stone-900"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 text-xs font-bold"
                            >
                                Clear
                            </button>
                        )}
                    </div>

                    {/* Filter Pills & Selectors */}
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                        
                        {/* Status Pills */}
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-stone-400 font-bold uppercase text-[10px] mr-1">Status:</span>
                            {[
                                { key: 'ALL', label: 'All' },
                                { key: 'AVAILABLE', label: 'Available' },
                                { key: 'OCCUPIED', label: 'Occupied' },
                                { key: 'PENDING', label: 'Pending' },
                                { key: 'REJECTED', label: 'Rejected' },
                                { key: 'MAINTENANCE', label: 'Maintenance' },
                            ].map(item => (
                                <button
                                    key={item.key}
                                    type="button"
                                    onClick={() => setSelectedStatus(item.key)}
                                    className={`px-3 py-1.5 rounded-full font-bold text-[11px] transition-all ${
                                        selectedStatus === item.key
                                            ? 'bg-[#111111] text-white shadow-2xs'
                                            : 'bg-stone-50 hover:bg-stone-100 text-stone-600 border border-stone-200'
                                    }`}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>

                        {/* Room Type & Sort Dropdowns */}
                        <div className="flex items-center gap-2 ml-auto">
                            <select
                                value={selectedType}
                                onChange={(e) => setSelectedType(e.target.value)}
                                className="px-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-xs text-stone-800 focus:bg-white"
                            >
                                <option value="ALL">All Property Types</option>
                                {roomTypes.map(t => (
                                    <option key={t} value={t}>{t}</option>
                                ))}
                            </select>

                            <select
                                value={sortBy}
                                onChange={(e: any) => setSortBy(e.target.value)}
                                className="px-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-xs text-stone-800 focus:bg-white"
                            >
                                <option value="newest">Newest Listed</option>
                                <option value="rent_asc">Rent: Low to High</option>
                                <option value="rent_desc">Rent: High to Low</option>
                            </select>
                        </div>

                    </div>

                </div>

                {/* Counter & Action Heading */}
                <div className="flex items-center justify-between px-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                        Showing <span className="text-stone-900 font-black">{filteredRooms.length}</span> of {rooms.length} listings
                    </p>

                    <Link
                        href="/list-room"
                        target="_blank"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111111] hover:bg-black text-white text-xs font-bold uppercase tracking-wider transition-transform active:scale-95 shadow-sm"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add New Room</span>
                    </Link>
                </div>

                {/* Rooms Grid / Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredRooms.map((room) => {
                        const ownerDisplay = room.owner_name || room.profiles?.full_name || 'Anonymous Host'
                        const phoneDisplay = room.owner_phone || room.profiles?.phone || ''
                        const imagesList: string[] = Array.isArray(room.images) ? room.images : []
                        const primaryImage = imagesList[0] || '/hero-banner.webp'
                        const isPending = (room.status || '').toLowerCase().includes('pending')
                        const isAvailable = (room.status || '').toLowerCase() === 'available'
                        const isOccupied = (room.status || '').toLowerCase() === 'occupied'

                        return (
                            <div 
                                key={room.id}
                                className="bg-white rounded-3xl border border-stone-200/90 shadow-2xs overflow-hidden flex flex-col justify-between hover:border-stone-300 transition-all hover:shadow-sm"
                            >
                                <div>
                                    {/* Thumbnail + Overlays */}
                                    <div className="relative aspect-video w-full bg-stone-100 overflow-hidden">
                                        <Image
                                            src={primaryImage}
                                            alt={room.title || 'Room thumbnail'}
                                            fill
                                            className="object-cover"
                                            sizes="(max-width: 768px) 100vw, 360px"
                                        />

                                        {/* Status Tag */}
                                        <div className="absolute top-3 left-3 flex items-center gap-1 z-10">
                                            <select
                                                value={room.status || 'Available'}
                                                onChange={(e) => handleQuickStatus(room, e.target.value)}
                                                disabled={statusUpdatingId === room.id}
                                                className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-2xs cursor-pointer border ${
                                                    isAvailable 
                                                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                                        : isOccupied 
                                                            ? 'bg-amber-50 text-amber-800 border-amber-300'
                                                            : isPending 
                                                                ? 'bg-orange-50 text-orange-800 border-orange-300'
                                                                : 'bg-stone-50 text-stone-800 border-stone-300'
                                                }`}
                                            >
                                                <option value="Available">Available</option>
                                                <option value="Occupied">Occupied</option>
                                                <option value="Pending">Pending</option>
                                                <option value="Maintenance">Maintenance</option>
                                                <option value="Rejected">Rejected</option>
                                            </select>
                                        </div>

                                        {/* Featured Star Button */}
                                        <button
                                            type="button"
                                            onClick={() => handleToggleFeatured(room)}
                                            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 backdrop-blur-md shadow-2xs border border-stone-200 flex items-center justify-center transition-transform active:scale-90 z-10"
                                            title={room.is_featured ? 'Featured on Homepage (Click to unfeature)' : 'Click to feature on homepage'}
                                        >
                                            <Star 
                                                className={`w-4 h-4 ${
                                                    room.is_featured 
                                                        ? 'fill-amber-400 text-amber-500' 
                                                        : 'text-stone-400 hover:text-amber-500'
                                                }`} 
                                            />
                                        </button>

                                        {/* Photos Count Badge */}
                                        <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-white text-[10px] font-mono font-bold">
                                            📷 {imagesList.length} photos
                                        </div>
                                    </div>

                                    {/* Card Content */}
                                    <div className="p-4 sm:p-5 space-y-3">
                                        
                                        {/* Pricing & Type Pills */}
                                        <div className="flex items-center justify-between gap-2">
                                            <div>
                                                <span className="text-xl font-serif font-black text-stone-900">
                                                    ₹{room.rent_monthly?.toLocaleString('en-IN') || 0}
                                                </span>
                                                <span className="text-[11px] text-stone-500 font-medium ml-1">/month</span>
                                            </div>

                                            <div className="flex items-center gap-1.5">
                                                <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 font-bold text-[10px]">
                                                    {room.room_type || 'Room'}
                                                </span>
                                                {room.tenant_type && (
                                                    <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 font-bold text-[10px]">
                                                        {room.tenant_type}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Title */}
                                        <h3 className="font-bold text-stone-900 text-sm line-clamp-1" title={room.title}>
                                            {room.title || 'Untitled Room'}
                                        </h3>

                                        {/* Location */}
                                        <div className="flex items-start gap-1.5 text-stone-600 text-xs">
                                            <MapPin className="w-3.5 h-3.5 shrink-0 text-[#E05A38] mt-0.5" />
                                            <span className="line-clamp-1" title={`${room.landmark || ''} ${room.address || ''}`}>
                                                {room.landmark || room.address || 'Address not specified'}
                                            </span>
                                        </div>

                                        {/* Owner Info & Direct Contact */}
                                        <div className="p-2.5 rounded-2xl bg-stone-50 border border-stone-100 flex items-center justify-between text-xs">
                                            <div className="min-w-0">
                                                <p className="font-bold text-stone-800 text-[11px] truncate">
                                                    Host: {ownerDisplay}
                                                </p>
                                                <p className="text-[10px] text-stone-500 font-mono truncate">
                                                    {phoneDisplay || 'No phone set'}
                                                </p>
                                            </div>

                                            {phoneDisplay && (
                                                <div className="flex items-center gap-1 shrink-0">
                                                    <a 
                                                        href={`https://wa.me/91${phoneDisplay.replace(/\D/g, '')}`} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer"
                                                        className="w-7 h-7 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center transition-colors shadow-2xs"
                                                        title="WhatsApp Host"
                                                    >
                                                        <MessageSquare className="w-3.5 h-3.5" />
                                                    </a>
                                                    <a 
                                                        href={`tel:${phoneDisplay}`} 
                                                        className="w-7 h-7 rounded-lg bg-stone-800 hover:bg-black text-white flex items-center justify-center transition-colors shadow-2xs"
                                                        title="Call Host"
                                                    >
                                                        <Phone className="w-3.5 h-3.5" />
                                                    </a>
                                                </div>
                                            )}
                                        </div>

                                        {/* Room ID with Click-to-copy */}
                                        <div className="flex items-center justify-between text-[10px] text-stone-400 font-mono pt-1">
                                            <button
                                                type="button"
                                                onClick={() => handleCopyId(room.id)}
                                                className="inline-flex items-center gap-1 text-stone-500 hover:text-stone-900 transition-colors"
                                                title="Click to copy Room ID"
                                            >
                                                {copiedId === room.id ? (
                                                    <span className="text-emerald-600 font-bold flex items-center gap-1">
                                                        <Check className="w-3 h-3" /> Copied ID
                                                    </span>
                                                ) : (
                                                    <>
                                                        <Copy className="w-3 h-3" />
                                                        <span>{room.id.slice(0, 14)}...</span>
                                                    </>
                                                )}
                                            </button>

                                            <span>
                                                {new Date(room.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                                            </span>
                                        </div>

                                    </div>
                                </div>

                                {/* Action Buttons Footer */}
                                <div className="p-3 bg-stone-50/70 border-t border-stone-100 flex items-center justify-between gap-2">
                                    <a
                                        href={`/rooms/${room.id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-stone-200 text-stone-700 hover:text-black hover:border-stone-400 font-bold text-xs transition-all shadow-2xs"
                                    >
                                        <span>View</span>
                                        <ExternalLink className="w-3 h-3 text-stone-400" />
                                    </a>

                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => setEditingRoom(room)}
                                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#111111] hover:bg-black text-white font-bold text-xs uppercase tracking-wider transition-transform active:scale-95 shadow-2xs"
                                        >
                                            <Edit3 className="w-3.5 h-3.5" />
                                            <span>Edit</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setDeletingRoom(room)}
                                            className="w-7 h-7 rounded-full bg-red-50 hover:bg-red-600 hover:text-white text-red-600 flex items-center justify-center transition-colors"
                                            title="Delete Room Permanently"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>

                            </div>
                        )
                    })}
                </div>

                {filteredRooms.length === 0 && (
                    <div className="py-16 text-center bg-white rounded-3xl border border-stone-200 p-8 space-y-3">
                        <AlertTriangle className="w-10 h-10 text-stone-300 mx-auto" />
                        <h3 className="text-base font-bold text-stone-800">No rooms match your filter</h3>
                        <p className="text-xs text-stone-500 max-w-sm mx-auto">
                            Try adjusting your search query, or clear your filters to view all listings.
                        </p>
                        <button
                            type="button"
                            onClick={() => { setSearchQuery(''); setSelectedStatus('ALL'); setSelectedType('ALL') }}
                            className="px-4 py-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold"
                        >
                            Reset All Filters
                        </button>
                    </div>
                )}

            </main>

            {/* Edit Room Modal */}
            {editingRoom && (
                <DevEditRoomModal
                    room={editingRoom}
                    onClose={() => setEditingRoom(null)}
                    onUpdated={(updated) => {
                        setRooms(prev => prev.map(r => r.id === updated.id ? { ...r, ...updated } : r))
                    }}
                />
            )}

            {/* Delete Confirmation Modal */}
            {deletingRoom && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-stone-200 animate-in fade-in zoom-in-95 duration-200">
                        <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
                            <Trash2 className="w-6 h-6" />
                        </div>

                        <div className="text-center space-y-1">
                            <h3 className="text-lg font-bold text-stone-900">
                                Permanently Delete Room?
                            </h3>
                            <p className="text-xs text-stone-500 leading-relaxed">
                                This will remove the listing, clean up any associated bookmarks and views, and completely erase it from the platform. This action cannot be undone.
                            </p>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-xs space-y-1 text-left">
                            <p className="font-bold text-stone-900 truncate">
                                &ldquo;{deletingRoom.title || 'Untitled'}&rdquo;
                            </p>
                            <p className="text-[11px] text-stone-500 font-mono">
                                ID: {deletingRoom.id}
                            </p>
                            <p className="text-[11px] text-stone-600">
                                Rent: ₹{deletingRoom.rent_monthly} • {deletingRoom.landmark || 'No landmark'}
                            </p>
                        </div>

                        <div className="flex items-center gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setDeletingRoom(null)}
                                disabled={isDeleting}
                                className="w-1/2 py-2.5 rounded-full border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-bold uppercase tracking-wider transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmDelete}
                                disabled={isDeleting}
                                className="w-1/2 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-sm disabled:bg-stone-400"
                            >
                                {isDeleting ? 'Deleting...' : 'Yes, Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    )
}
