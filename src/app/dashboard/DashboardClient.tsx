'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import {
    User,
    Home,
    MessageSquare,
    Shield,
    Upload,
    Camera,
    Building2,
    Trash2,
    Edit3,
    CheckCircle2,
    Calendar,
    LogOut,
    Plus,
    Search,
    BarChart3,
    Eye,
    TrendingUp,
    ArrowUpRight,
    MapPin,
    Gift,
    Bookmark,
    Heart,
    X,
} from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { updateProfile, deleteRoom, updateRoomStatus, transferOwnership, deleteProperty, updatePropertyStatus } from './actions'
import { toggleSaveRoom } from '@/app/actions/saveRoom'
import { registerReferrer } from '@/app/referral/actions'
import EditRoomModal from './EditRoomModal'
import EditPropertyModal from './EditPropertyModal'
import BookingsTab from '@/components/dashboard/BookingsTab'
import Link from 'next/link'

interface DashboardClientProps {
    userEmail: string;
    profile: any;
    rooms: any[];
    properties?: any[];
    inquiries: any[];
    isOwner: boolean;
    message?: string;
    analytics?: any;
    initialReferrerProfile?: any;
}

type DashboardTab = 'profile' | 'properties' | 'real-estate' | 'inquiries' | 'bookings' | 'referral' | 'analytics'

export default function DashboardClient({
    userEmail,
    profile,
    rooms,
    properties = [],
    inquiries,
    isOwner,
    message,
    analytics,
    initialReferrerProfile,
}: DashboardClientProps) {
    const supabase = createClient()
    const searchParams = useSearchParams()

    const urlTab = searchParams.get('tab')
    const validTabs: DashboardTab[] = isOwner
        ? ['profile', 'properties', 'real-estate', 'inquiries', 'bookings', 'referral', 'analytics']
        : ['profile', 'properties', 'real-estate', 'inquiries', 'bookings', 'referral']

    const initialTab: DashboardTab = validTabs.includes(urlTab as DashboardTab)
        ? (urlTab as DashboardTab)
        : searchParams.get('activate_referral') === 'true'
        ? 'referral'
        : 'profile'

    const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab)

    useEffect(() => {
        if (urlTab && validTabs.includes(urlTab as DashboardTab)) {
            setActiveTab(urlTab as DashboardTab)
        } else if (searchParams.get('activate_referral') === 'true') {
            setActiveTab('referral')
        }
    }, [urlTab, searchParams, isOwner])

    // Local lists & filters
    const [roomList, setRoomList] = useState<any[]>(rooms)
    useEffect(() => {
        setRoomList(rooms)
    }, [rooms])

    const [roomFilter, setRoomFilter] = useState<'all' | 'available' | 'other'>('all')
    const [savedTypeFilter, setSavedTypeFilter] = useState<string>('all')
    const [propertyFilter, setPropertyFilter] = useState<'all' | 'active' | 'other'>('all')
    const [removingSaveId, setRemovingSaveId] = useState<string | null>(null)

    const savedRoomTypes = useMemo(() => {
        const types = Array.from(new Set(roomList.map((r) => r.room_type).filter(Boolean)))
        return types as string[]
    }, [roomList])

    const filteredRooms = useMemo(() => {
        if (isOwner) {
            if (roomFilter === 'available') return roomList.filter((r) => (r.status || 'Available') === 'Available')
            if (roomFilter === 'other') return roomList.filter((r) => (r.status || 'Available') !== 'Available')
            return roomList
        }
        if (savedTypeFilter !== 'all') {
            return roomList.filter((r) => r.room_type === savedTypeFilter)
        }
        return roomList
    }, [roomList, isOwner, roomFilter, savedTypeFilter])

    const filteredProperties = useMemo(() => {
        if (propertyFilter === 'active') return properties.filter((p) => p.status === 'active')
        if (propertyFilter === 'other') return properties.filter((p) => p.status !== 'active')
        return properties
    }, [properties, propertyFilter])

    // Profile State
    const [fullName, setFullName] = useState(profile?.full_name || '')
    const [phone, setPhone] = useState(profile?.phone || '')
    const [avatarUrl, setAvatarUrl] = useState(profile?.profile_image || '')
    const [isSaving, setIsSaving] = useState(false)
    const [saveMessage, setSaveMessage] = useState(message || '')
    const [editingRoom, setEditingRoom] = useState<any>(null)
    const [editingProperty, setEditingProperty] = useState<any>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Claim Room State
    const [claimCodeVal, setClaimCodeVal] = useState('')
    const [isClaiming, setIsClaiming] = useState(false)
    const [claimMessage, setClaimMessage] = useState('')

    // Transfer Ownership State
    const [transferringRoomId, setTransferringRoomId] = useState<string | null>(null)
    const [transferOwnerId, setTransferOwnerId] = useState('')
    const [isTransferring, setIsTransferring] = useState(false)

    // Referral State
    const [referrerProfile, setReferrerProfile] = useState<any>(initialReferrerProfile || null)
    const hasReferrerProfile = !!referrerProfile
    const [refUpi, setRefUpi] = useState('')
    const [refPhonepe] = useState(profile?.phone || '')
    const [refWhatsapp, setRefWhatsapp] = useState(profile?.phone || '')
    const [refProfession] = useState(isOwner ? 'Property Owner' : 'Student')
    const [isActivatingReferral, setIsActivatingReferral] = useState(false)
    const [referralSuccessMsg, setReferralSuccessMsg] = useState('')
    const [referralErrorMsg, setReferralErrorMsg] = useState('')

    // Preserve exported mutation reference cleanly
    void updateRoomStatus
    void updatePropertyStatus

    const handleActivateReferral = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!refUpi.trim()) {
            setReferralErrorMsg('Please enter your UPI ID to receive payouts.')
            return
        }

        setIsActivatingReferral(true)
        setReferralErrorMsg('')
        try {
            const res = await registerReferrer({
                fullName: fullName || profile?.full_name || '',
                address: profile?.address || 'Sehore',
                profession: refProfession,
                whatsappNumber: refWhatsapp,
                contactNumber: phone || profile?.phone || '',
                bankAccountName: fullName || profile?.full_name || '',
                phonepeNumber: refPhonepe,
                upiId: refUpi.trim(),
                profileImage: avatarUrl,
            })

            if (res.error) {
                setReferralErrorMsg(res.error)
            } else {
                setReferralSuccessMsg('Kanelijo referral account activated.')
                setReferrerProfile({
                    user_id: profile.id,
                    upi_id: refUpi.trim(),
                    phonepe_number: refPhonepe,
                    whatsapp_number: refWhatsapp,
                    profession: refProfession,
                })
            }
        } catch (err: any) {
            setReferralErrorMsg(err.message || 'Failed to activate referral program.')
        } finally {
            setIsActivatingReferral(false)
        }
    }

    // Handlers
    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        try {
            if (!e.target.files || e.target.files.length === 0) return
            const file = e.target.files[0]

            setIsSaving(true)

            const fileExt = file.name.split('.').pop()
            const fileName = `${profile.id}-${Math.random()}.${fileExt}`
            const filePath = `${fileName}`

            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(filePath, file)

            if (uploadError) throw uploadError

            const {
                data: { publicUrl },
            } = supabase.storage.from('avatars').getPublicUrl(filePath)

            setAvatarUrl(publicUrl)

            const formData = new FormData()
            formData.append('full_name', fullName)
            formData.append('phone', phone)
            formData.append('profile_image', publicUrl)

            await updateProfile(formData)
            setSaveMessage('Profile photo updated.')
            setTimeout(() => setSaveMessage(''), 3000)
        } catch (error: any) {
            console.error('Error uploading avatar:', error)
            alert('Error uploading avatar: ' + error.message)
        } finally {
            setIsSaving(false)
        }
    }

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSaving(true)
        try {
            const formData = new FormData()
            formData.append('full_name', fullName)
            formData.append('phone', phone)
            formData.append('profile_image', avatarUrl)

            await updateProfile(formData)
            setSaveMessage('Profile saved.')
            setTimeout(() => setSaveMessage(''), 3000)
        } catch {
            alert('Could not save profile.')
        } finally {
            setIsSaving(false)
        }
    }

    const confirmDeleteRoom = async (roomId: string) => {
        if (!confirm('Delete this room listing? This cannot be undone.')) return

        try {
            await deleteRoom(roomId)
            setRoomList((prev) => prev.filter((r) => r.id !== roomId))
        } catch {
            alert('Failed to delete room.')
        }
    }

    const handleUnsaveRoom = async (roomId: string) => {
        setRemovingSaveId(roomId)
        try {
            const res = await toggleSaveRoom(roomId)
            if (res?.error) {
                alert(res.error)
            } else {
                setRoomList((prev) => prev.filter((r) => r.id !== roomId))
            }
        } catch {
            alert('Could not remove saved room.')
        } finally {
            setRemovingSaveId(null)
        }
    }

    const confirmDeleteProperty = async (propertyId: string) => {
        if (!confirm('Delete this property listing? This cannot be undone.')) return

        try {
            await deleteProperty(propertyId)
            window.location.reload()
        } catch {
            alert('Failed to delete property.')
        }
    }

    const handleClaimRoom = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!claimCodeVal.trim()) return

        setIsClaiming(true)
        setClaimMessage('')
        try {
            const res = await fetch('/api/claim-room', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ claim_code: claimCodeVal }),
            })
            const data = await res.json()
            if (data.error) {
                setClaimMessage(`Error: ${data.error}`)
            } else {
                setClaimMessage(data.message || 'Room claimed successfully.')
                setClaimCodeVal('')
                setTimeout(() => window.location.reload(), 1500)
            }
        } catch {
            setClaimMessage('Error: Network error while claiming room.')
        } finally {
            setIsClaiming(false)
        }
    }

    const handleTransferOwnership = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!transferringRoomId || !transferOwnerId.trim()) return

        setIsTransferring(true)
        try {
            const result = await transferOwnership(transferringRoomId, transferOwnerId.trim())

            if (result?.error) {
                alert('Failed to transfer ownership: ' + result.error)
            } else {
                alert('Ownership transferred.')
                setTransferringRoomId(null)
                setTransferOwnerId('')
            }
        } catch (err: any) {
            alert('Failed to transfer ownership: ' + (err.message || 'Unknown error'))
        } finally {
            setIsTransferring(false)
        }
    }

    const displayName = fullName || userEmail.split('@')[0]

    const navButtonClass = (tab: DashboardTab) =>
        `shrink-0 md:w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm transition-colors border ${
            activeTab === tab
                ? 'bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] border-transparent font-semibold'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] font-medium'
        }`

    return (
        <div className="flex flex-col md:flex-row gap-6">
            {editingRoom && (
                <EditRoomModal
                    room={editingRoom}
                    onClose={() => setEditingRoom(null)}
                    onUpdate={() => window.location.reload()}
                />
            )}

            {editingProperty && (
                <EditPropertyModal
                    property={editingProperty}
                    onClose={() => setEditingProperty(null)}
                    onUpdate={() => window.location.reload()}
                />
            )}

            {/* Mobile Header */}
            <div className="md:hidden bg-[var(--bg-surface)] rounded-2xl p-4 border border-[var(--border-subtle)] flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-medium text-[var(--text-secondary)]">Account</p>
                    <h1 className="text-base font-semibold tracking-[-0.02em] text-[var(--text-primary)] truncate">
                        Hi, <span className="text-[#B24B2B] dark:text-[#E07A5B]">{displayName}</span>
                    </h1>
                </div>
                <div className="flex-shrink-0">
                    {isOwner ? (
                        <Link
                            href="/list-room"
                            className="h-9 px-4 bg-[#B24B2B] hover:bg-[#9C3F23] text-white font-semibold rounded-full flex items-center gap-1.5 text-xs transition-colors"
                        >
                            <Plus className="w-3.5 h-3.5" /> List Room
                        </Link>
                    ) : (
                        <Link
                            href="/rooms"
                            className="h-9 px-4 bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] font-semibold rounded-full flex items-center gap-1.5 text-xs transition-colors"
                        >
                            <Search className="w-3.5 h-3.5" /> Browse
                        </Link>
                    )}
                </div>
            </div>

            {/* Sidebar Tabs */}
            <aside className="w-full md:w-60 flex-shrink-0">
                <div className="hidden md:block mb-4">
                    {isOwner ? (
                        <Link
                            href="/list-room"
                            className="w-full h-11 flex items-center justify-center gap-2 px-4 bg-[#B24B2B] hover:bg-[#9C3F23] text-white font-semibold rounded-full transition-colors text-sm"
                        >
                            <Plus className="w-4 h-4" /> List New Room
                        </Link>
                    ) : (
                        <Link
                            href="/rooms"
                            className="w-full h-11 flex items-center justify-center gap-2 px-4 bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] font-semibold rounded-full transition-colors text-sm"
                        >
                            <Search className="w-4 h-4" /> Browse Rooms
                        </Link>
                    )}
                </div>

                <div className="hidden md:block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] px-3 pt-1 pb-2">
                    Menu
                </div>

                <div className="flex md:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-1 md:pb-0">
                    <button type="button" onClick={() => setActiveTab('profile')} className={navButtonClass('profile')}>
                        <span className="flex items-center gap-2.5">
                            <User className="w-4 h-4 shrink-0" />
                            <span>Profile</span>
                        </span>
                    </button>

                    <button type="button" onClick={() => setActiveTab('properties')} className={navButtonClass('properties')}>
                        <span className="flex items-center gap-2.5">
                            {isOwner ? <Home className="w-4 h-4 shrink-0" /> : <Bookmark className="w-4 h-4 shrink-0" />}
                            <span>{isOwner ? 'My Rooms' : 'Saved Rooms'}</span>
                        </span>
                        {roomList.length > 0 && (
                            <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${
                                    activeTab === 'properties'
                                        ? 'bg-white/20 dark:bg-black/15 text-current'
                                        : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                                }`}
                            >
                                {roomList.length}
                            </span>
                        )}
                    </button>

                    {(isOwner || properties.length > 0) && (
                        <button type="button" onClick={() => setActiveTab('real-estate')} className={navButtonClass('real-estate')}>
                            <span className="flex items-center gap-2.5">
                                <Building2 className="w-4 h-4 shrink-0" />
                                <span>Properties</span>
                            </span>
                            {properties.length > 0 && (
                                <span
                                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${
                                        activeTab === 'real-estate'
                                            ? 'bg-white/20 dark:bg-black/15 text-current'
                                            : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                                    }`}
                                >
                                    {properties.length}
                                </span>
                            )}
                        </button>
                    )}

                    <button type="button" onClick={() => setActiveTab('inquiries')} className={navButtonClass('inquiries')}>
                        <span className="flex items-center gap-2.5">
                            <MessageSquare className="w-4 h-4 shrink-0" />
                            <span>{isOwner ? 'Inquiries' : 'Inquiries Sent'}</span>
                        </span>
                        {inquiries.length > 0 && (
                            <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${
                                    activeTab === 'inquiries'
                                        ? 'bg-[#B24B2B] text-white'
                                        : 'bg-[var(--tint-peach)] text-[#B24B2B] dark:text-[#E07A5B]'
                                }`}
                            >
                                {inquiries.length}
                            </span>
                        )}
                    </button>

                    <button type="button" onClick={() => setActiveTab('bookings')} className={navButtonClass('bookings')}>
                        <span className="flex items-center gap-2.5">
                            <Calendar className="w-4 h-4 shrink-0" />
                            <span>{isOwner ? 'Bookings' : 'My Bookings'}</span>
                        </span>
                    </button>

                    {isOwner && (
                        <button type="button" onClick={() => setActiveTab('analytics')} className={navButtonClass('analytics')}>
                            <span className="flex items-center gap-2.5">
                                <BarChart3 className="w-4 h-4 shrink-0" />
                                <span>Analytics</span>
                            </span>
                            {analytics && (
                                <span
                                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                        activeTab === 'analytics'
                                            ? 'bg-white/20 dark:bg-black/15 text-current'
                                            : 'bg-[var(--tint-sage)] text-[#4B6B46] dark:text-[#81A97B]'
                                    }`}
                                >
                                    Live
                                </span>
                            )}
                        </button>
                    )}

                    <button type="button" onClick={() => setActiveTab('referral')} className={navButtonClass('referral')}>
                        <span className="flex items-center gap-2.5">
                            <Gift className={`w-4 h-4 shrink-0 ${activeTab === 'referral' ? '' : 'text-[#B24B2B] dark:text-[#E07A5B]'}`} />
                            <span>Refer &amp; Earn</span>
                        </span>
                        <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider tabular-nums ${
                                activeTab === 'referral'
                                    ? 'bg-white/20 dark:bg-black/15 text-current'
                                    : hasReferrerProfile
                                    ? 'bg-[var(--tint-sage)] text-[#4B6B46] dark:text-[#81A97B]'
                                    : 'bg-[var(--tint-peach)] text-[#B24B2B] dark:text-[#E07A5B]'
                            }`}
                        >
                            {hasReferrerProfile ? 'Active' : '₹100+'}
                        </span>
                    </button>
                </div>

                {/* Desktop Logout */}
                <div className="hidden md:block pt-4 mt-4 border-t border-[var(--border-subtle)]">
                    <form action="/auth/signout" method="post">
                        <button
                            type="submit"
                            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-[var(--text-secondary)] font-medium hover:text-[#B42318] dark:hover:text-[#F08C82] hover:bg-[#B42318]/8 rounded-xl transition-colors"
                        >
                            <LogOut className="w-4 h-4" /> Logout
                        </button>
                    </form>
                </div>
            </aside>

            {/* Dashboard Workspace */}
            <div className="flex-grow min-w-0">
                {/* Functional Header (Desktop) */}
                <div className="hidden md:flex bg-[var(--bg-surface)] rounded-2xl p-5 border border-[var(--border-subtle)] mb-6 items-center justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
                            Welcome back, <span className="text-[#B24B2B] dark:text-[#E07A5B]">{displayName}</span>
                        </h1>
                        <p className="text-[var(--text-secondary)] text-xs mt-0.5">
                            Manage your profile, saved rooms, listings, and inquiries.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => supabase.auth.signOut().then(() => (window.location.href = '/'))}
                        className="h-9 px-4 text-xs font-semibold text-[var(--text-secondary)] hover:text-[#B42318] dark:hover:text-[#F08C82] hover:border-[#B42318]/25 border border-[var(--border-subtle)] rounded-full transition-colors inline-flex items-center gap-1.5"
                    >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                    </button>
                </div>

                <div className="max-w-5xl">
                    {saveMessage && (
                        <div className="mb-5 p-3.5 bg-[var(--tint-sage)] text-[#4B6B46] dark:text-[#81A97B] border border-[#4B6B46]/25 rounded-2xl flex items-center gap-2.5 text-xs font-semibold">
                            <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> {saveMessage}
                        </div>
                    )}

                    {/* --- PROFILE TAB --- */}
                    {activeTab === 'profile' && (
                        <div className="bg-[var(--bg-surface)] p-6 sm:p-7 rounded-2xl border border-[var(--border-subtle)]">
                            <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-5">
                                Personal Information
                            </h2>

                            <form onSubmit={handleSaveProfile} className="space-y-6">
                                {/* Avatar Section */}
                                <div className="flex items-center gap-5 pb-6 border-b border-[var(--border-subtle)]">
                                    <div className="relative group hover:cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                        <div
                                            className="w-20 h-20 rounded-full overflow-hidden bg-[var(--bg-canvas)] border border-[var(--border-strong)] flex items-center justify-center relative bg-cover bg-center"
                                            style={avatarUrl ? { backgroundImage: `url(${avatarUrl})` } : undefined}
                                        >
                                            {!avatarUrl && <User className="w-8 h-8 text-[var(--text-secondary)]" />}
                                            <div className="absolute inset-0 bg-black/45 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Camera className="w-5 h-5 text-white" />
                                            </div>
                                        </div>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleAvatarUpload}
                                            className="hidden"
                                            accept="image/*"
                                        />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-sm text-[var(--text-primary)]">Profile Photo</h3>
                                        <p className="text-xs text-[var(--text-secondary)] mt-1">
                                            Click to upload a photo (max 2MB).{isOwner ? ' Shown on your room listings.' : ''}
                                        </p>
                                    </div>
                                </div>

                                {/* Info Fields */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            className="w-full h-10 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-xl px-3.5 text-sm focus:outline-none focus:border-[#B24B2B] dark:focus:border-[#E07A5B] font-medium transition-colors"
                                            placeholder="Your full name"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">
                                            Mobile Number
                                        </label>
                                        <input
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                            className="w-full h-10 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-xl px-3.5 text-sm focus:outline-none focus:border-[#B24B2B] dark:focus:border-[#E07A5B] font-medium tabular-nums transition-colors"
                                            placeholder="10-digit number"
                                            required
                                            maxLength={10}
                                            pattern="[0-9]{10}"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            value={userEmail}
                                            disabled
                                            className="w-full h-10 bg-[var(--bg-canvas)] opacity-70 border border-[var(--border-subtle)] rounded-xl px-3.5 text-sm text-[var(--text-secondary)] cursor-not-allowed font-medium"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">
                                            Account Role
                                        </label>
                                        <div className="w-full h-10 bg-[var(--tint-peach)] border border-[#D99B84]/35 rounded-xl px-3.5 text-[#B24B2B] dark:text-[#E07A5B] font-semibold uppercase tracking-wider text-xs flex items-center">
                                            <Shield className="w-3.5 h-3.5 mr-2" /> {isOwner ? 'Room Owner' : 'Student / Seeker'}
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="w-full sm:w-auto h-10 px-6 bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] text-xs font-semibold rounded-full transition-colors disabled:opacity-50"
                                >
                                    {isSaving ? 'Saving...' : 'Save Changes'}
                                </button>
                            </form>
                        </div>
                    )}

                    {/* --- PROPERTIES / SAVED TAB --- */}
                    {activeTab === 'properties' && (
                        <div className="space-y-5">
                            {/* Section Header + Filter Pills */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                                        {isOwner ? 'Your Rooms' : 'Saved Rooms'}
                                    </h2>
                                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                                        {isOwner
                                            ? 'Update availability, pricing, or photos for your listings.'
                                            : 'Rooms you saved while browsing.'}
                                    </p>
                                </div>

                                <Link
                                    href={isOwner ? '/list-room' : '/rooms'}
                                    className={`inline-flex items-center justify-center gap-1.5 h-9 px-4 text-xs font-semibold rounded-full transition-colors self-start sm:self-auto ${
                                        isOwner
                                            ? 'bg-[#B24B2B] hover:bg-[#9C3F23] text-white'
                                            : 'bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413]'
                                    }`}
                                >
                                    {isOwner ? (
                                        <>
                                            <Plus className="w-3.5 h-3.5" /> List Room
                                        </>
                                    ) : (
                                        <>
                                            <Search className="w-3.5 h-3.5" /> Browse Rooms
                                        </>
                                    )}
                                </Link>
                            </div>

                            {/* Filter Pills */}
                            {isOwner && roomList.length > 0 && (
                                <div className="flex flex-wrap items-center gap-2">
                                    {(
                                        [
                                            { id: 'all', label: `All (${roomList.length})` },
                                            {
                                                id: 'available',
                                                label: `Available (${roomList.filter((r) => (r.status || 'Available') === 'Available').length})`,
                                            },
                                            {
                                                id: 'other',
                                                label: `Unavailable (${roomList.filter((r) => (r.status || 'Available') !== 'Available').length})`,
                                            },
                                        ] as const
                                    ).map((pill) => (
                                        <button
                                            key={pill.id}
                                            type="button"
                                            onClick={() => setRoomFilter(pill.id)}
                                            className={`h-8 px-3.5 rounded-full text-xs font-semibold transition-colors border ${
                                                roomFilter === pill.id
                                                    ? 'bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] border-transparent'
                                                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                                            }`}
                                        >
                                            {pill.label}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {!isOwner && roomList.length > 0 && savedRoomTypes.length > 1 && (
                                <div className="flex flex-wrap items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setSavedTypeFilter('all')}
                                        className={`h-8 px-3.5 rounded-full text-xs font-semibold transition-colors border ${
                                            savedTypeFilter === 'all'
                                                ? 'bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] border-transparent'
                                                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                                        }`}
                                    >
                                        All ({roomList.length})
                                    </button>
                                    {savedRoomTypes.map((type) => (
                                        <button
                                            key={type}
                                            type="button"
                                            onClick={() => setSavedTypeFilter(type)}
                                            className={`h-8 px-3.5 rounded-full text-xs font-semibold transition-colors border ${
                                                savedTypeFilter === type
                                                    ? 'bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] border-transparent'
                                                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                                            }`}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Rooms List / Empty State */}
                            {roomList.length === 0 ? (
                                <div className="bg-[var(--bg-surface)] p-10 rounded-2xl border border-[var(--border-subtle)] text-center">
                                    <div className="w-12 h-12 rounded-2xl bg-[var(--tint-peach)] text-[#B24B2B] dark:text-[#E07A5B] flex items-center justify-center mx-auto mb-3.5">
                                        {isOwner ? <Building2 className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
                                    </div>
                                    <h3 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                                        {isOwner ? 'No rooms listed yet' : 'No saved rooms yet'}
                                    </h3>
                                    <p className="text-xs text-[var(--text-secondary)] mt-1.5 mb-5 max-w-sm mx-auto">
                                        {isOwner
                                            ? 'Publish your first room listing to connect directly with students.'
                                            : 'Save rooms while browsing to compare rent, distance, and photos here.'}
                                    </p>
                                    <Link
                                        href={isOwner ? '/list-room' : '/rooms'}
                                        className="inline-flex items-center justify-center h-9 px-5 bg-[#B24B2B] hover:bg-[#9C3F23] text-white text-xs font-semibold rounded-full transition-colors"
                                    >
                                        {isOwner ? 'List a Room' : 'Explore Rooms'}
                                    </Link>
                                </div>
                            ) : filteredRooms.length === 0 ? (
                                <div className="bg-[var(--bg-surface)] p-8 rounded-2xl border border-[var(--border-subtle)] text-center">
                                    <p className="text-sm font-medium text-[var(--text-primary)]">No rooms match this filter.</p>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setRoomFilter('all')
                                            setSavedTypeFilter('all')
                                        }}
                                        className="mt-3 h-8 px-4 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)]"
                                    >
                                        Show all
                                    </button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-3">
                                    {filteredRooms.map((room) => (
                                        <div
                                            key={room.id}
                                            className="bg-[var(--bg-surface)] p-4 rounded-2xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors flex flex-col sm:flex-row gap-4 items-start sm:items-center"
                                        >
                                            <div
                                                className="w-full sm:w-32 aspect-video sm:aspect-square rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] bg-cover bg-center flex-shrink-0"
                                                style={{
                                                    backgroundImage: `url(${
                                                        room.images && room.images.length > 0 ? room.images[0] : '/images/default_room.png'
                                                    })`,
                                                }}
                                            />
                                            <div className="flex-1 min-w-0 w-full">
                                                <div className="flex items-center justify-between gap-2 mb-1">
                                                    <span className="text-[11px] font-semibold text-[#B24B2B] dark:text-[#E07A5B] uppercase tracking-wider">
                                                        {room.room_type}
                                                    </span>
                                                    {isOwner && (
                                                        <span
                                                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                                                                (room.status || 'Available') === 'Available'
                                                                    ? 'bg-[var(--tint-sage)] text-[#4B6B46] dark:text-[#81A97B] border-[#4B6B46]/25'
                                                                    : room.status === 'Rejected'
                                                                    ? 'bg-[#B42318]/10 text-[#B42318] dark:text-[#F08C82] border-[#B42318]/25'
                                                                    : 'bg-[var(--tint-amber)] text-[#9A6B16] dark:text-[#DEC07D] border-[#DFC68E]/40'
                                                            }`}
                                                        >
                                                            {room.status || 'Available'}
                                                        </span>
                                                    )}
                                                </div>

                                                <h3 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-0.5 truncate">
                                                    {room.title}
                                                </h3>
                                                <p className="text-xs text-[var(--text-secondary)] truncate mb-3">{room.address}</p>

                                                <div className="flex items-center justify-between flex-wrap gap-2 mt-auto">
                                                    <div className="text-base font-semibold text-[var(--text-primary)] tabular-nums">
                                                        ₹{room.rent_monthly}
                                                        <span className="text-xs text-[var(--text-secondary)] font-normal">/mo</span>
                                                    </div>

                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                        <Link
                                                            href={`/rooms/${room.id}`}
                                                            className="h-8 px-3.5 inline-flex items-center text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-full transition-colors"
                                                        >
                                                            View
                                                        </Link>
                                                        {isOwner ? (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setEditingRoom(room)}
                                                                    className="h-8 px-3.5 text-xs font-semibold text-[#B24B2B] dark:text-[#E07A5B] bg-[var(--tint-peach)] hover:bg-[#B24B2B]/15 border border-[#B24B2B]/20 rounded-full transition-colors inline-flex items-center gap-1"
                                                                >
                                                                    <Edit3 className="w-3.5 h-3.5" /> Edit
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => confirmDeleteRoom(room.id)}
                                                                    className="h-8 px-3.5 text-xs font-semibold text-[#B42318] dark:text-[#F08C82] bg-[#B42318]/8 hover:bg-[#B42318]/15 border border-[#B42318]/20 rounded-full transition-colors inline-flex items-center gap-1"
                                                                >
                                                                    <Trash2 className="w-3.5 h-3.5" /> Delete
                                                                </button>
                                                                {room.description?.includes('[🚨 GUEST LISTING') && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setTransferringRoomId(room.id)}
                                                                        className="h-8 px-3.5 text-xs font-semibold text-[#634FA2] dark:text-[#B4A6E3] bg-[var(--tint-lavender)] border border-[#634FA2]/20 rounded-full transition-colors inline-flex items-center gap-1"
                                                                    >
                                                                        <Upload className="w-3.5 h-3.5" /> Transfer
                                                                    </button>
                                                                )}
                                                            </>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleUnsaveRoom(room.id)}
                                                                disabled={removingSaveId === room.id}
                                                                className="h-8 px-3.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[#B42318] dark:hover:text-[#F08C82] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[#B42318]/25 rounded-full transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
                                                            >
                                                                <Bookmark className="w-3.5 h-3.5 fill-current text-[#B24B2B] dark:text-[#E07A5B]" />
                                                                <span>{removingSaveId === room.id ? 'Removing...' : 'Saved'}</span>
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Claim WhatsApp Room Box */}
                            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 rounded-2xl">
                                <h3 className="text-sm font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-1 flex items-center gap-2">
                                    <MapPin className="text-[#B24B2B] dark:text-[#E07A5B] w-4 h-4" />
                                    <span>Claim a WhatsApp listing</span>
                                </h3>
                                <p className="text-xs text-[var(--text-secondary)] mb-3">
                                    Enter your secret ownership code if you submitted a room through WhatsApp.
                                </p>

                                <form onSubmit={handleClaimRoom} className="flex flex-col sm:flex-row gap-2.5">
                                    <input
                                        className="flex-1 h-10 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl px-3.5 focus:outline-none focus:border-[#B24B2B] dark:focus:border-[#E07A5B] text-sm font-semibold text-[var(--text-primary)] tracking-wider uppercase placeholder:tracking-normal placeholder:text-[var(--text-secondary)]"
                                        placeholder="e.g. KAN-XYZ1"
                                        value={claimCodeVal}
                                        onChange={(e) => setClaimCodeVal(e.target.value.toUpperCase())}
                                        maxLength={10}
                                        required
                                    />
                                    <button
                                        type="submit"
                                        disabled={isClaiming || !claimCodeVal.trim()}
                                        className="h-10 px-5 bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] disabled:opacity-50 text-xs font-semibold rounded-full whitespace-nowrap transition-colors"
                                    >
                                        {isClaiming ? 'Claiming...' : 'Claim Room'}
                                    </button>
                                </form>
                                {claimMessage && (
                                    <p
                                        className={`mt-2.5 text-xs font-semibold ${
                                            claimMessage.startsWith('Error:')
                                                ? 'text-[#B42318] dark:text-[#F08C82]'
                                                : 'text-[#4B6B46] dark:text-[#81A97B]'
                                        }`}
                                    >
                                        {claimMessage}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* --- REAL ESTATE TAB --- */}
                    {activeTab === 'real-estate' && (
                        <div className="space-y-5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                                        Properties
                                    </h2>
                                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                                        Homes, plots, and commercial halls listed on Kanelijo.
                                    </p>
                                </div>
                                <Link
                                    href="/list-property"
                                    className="h-9 px-4 bg-[#B24B2B] hover:bg-[#9C3F23] text-white font-semibold text-xs rounded-full transition-colors inline-flex items-center gap-1.5 self-start sm:self-auto"
                                >
                                    <Plus className="w-3.5 h-3.5" /> List Property
                                </Link>
                            </div>

                            {properties.length > 0 && (
                                <div className="flex flex-wrap items-center gap-2">
                                    {(
                                        [
                                            { id: 'all', label: `All (${properties.length})` },
                                            { id: 'active', label: `Active (${properties.filter((p) => p.status === 'active').length})` },
                                            { id: 'other', label: `Closed (${properties.filter((p) => p.status !== 'active').length})` },
                                        ] as const
                                    ).map((pill) => (
                                        <button
                                            key={pill.id}
                                            type="button"
                                            onClick={() => setPropertyFilter(pill.id)}
                                            className={`h-8 px-3.5 rounded-full text-xs font-semibold transition-colors border ${
                                                propertyFilter === pill.id
                                                    ? 'bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] border-transparent'
                                                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                                            }`}
                                        >
                                            {pill.label}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {properties.length === 0 ? (
                                <div className="bg-[var(--bg-surface)] p-10 rounded-2xl border border-[var(--border-subtle)] text-center">
                                    <div className="w-12 h-12 rounded-2xl bg-[var(--tint-sage)] text-[#4B6B46] dark:text-[#81A97B] flex items-center justify-center mx-auto mb-3.5">
                                        <Home className="w-5 h-5" />
                                    </div>
                                    <h3 className="text-base font-semibold text-[var(--text-primary)] mb-1.5">
                                        No properties listed yet
                                    </h3>
                                    <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto mb-5">
                                        List a home, residential plot, or commercial hall directly with zero brokerage.
                                    </p>
                                    <Link
                                        href="/list-property"
                                        className="inline-flex items-center justify-center h-9 px-5 bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] font-semibold rounded-full text-xs transition-colors"
                                    >
                                        List a Property
                                    </Link>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-3">
                                    {filteredProperties.map((property) => (
                                        <div
                                            key={property.id}
                                            className="bg-[var(--bg-surface)] p-4 rounded-2xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] flex flex-col sm:flex-row gap-4 items-start sm:items-center transition-colors"
                                        >
                                            <div
                                                className="w-full sm:w-36 aspect-video sm:aspect-square rounded-xl bg-[var(--bg-canvas)] bg-cover bg-center flex-shrink-0 border border-[var(--border-subtle)]"
                                                style={{
                                                    backgroundImage: `url(${
                                                        property.images && property.images.length > 0 ? property.images[0] : '/images/default_room.png'
                                                    })`,
                                                }}
                                            />
                                            <div className="flex-1 min-w-0 w-full">
                                                <div className="flex items-center justify-between gap-2 mb-1">
                                                    <span className="text-[11px] font-semibold text-[#B24B2B] dark:text-[#E07A5B] uppercase tracking-wider">
                                                        {property.property_type === 'home' ? 'Home' : property.property_type === 'plot' ? 'Plot' : 'Shop'} · For{' '}
                                                        {property.listing_type}
                                                    </span>
                                                    <span
                                                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                                                            property.status === 'active'
                                                                ? 'bg-[var(--tint-sage)] text-[#4B6B46] dark:text-[#81A97B] border-[#4B6B46]/25'
                                                                : property.status === 'sold' || property.status === 'rented'
                                                                ? 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                                                                : 'bg-[var(--tint-amber)] text-[#9A6B16] dark:text-[#DEC07D] border-[#DFC68E]/40'
                                                        }`}
                                                    >
                                                        {property.status === 'active' ? 'Active' : property.status}
                                                    </span>
                                                </div>

                                                <h3 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-0.5 truncate">
                                                    {property.title}
                                                </h3>
                                                <p className="text-xs text-[var(--text-secondary)] truncate mb-2.5">
                                                    {property.address}, {property.city}
                                                </p>

                                                <div className="flex items-center gap-2 mb-3 flex-wrap">
                                                    {property.property_type === 'home' && property.metadata?.total_area && (
                                                        <span className="bg-[var(--tint-peach)] text-[#B24B2B] dark:text-[#E07A5B] font-semibold text-[11px] px-2.5 py-0.5 rounded-full tabular-nums">
                                                            {property.metadata.total_area} {property.metadata.area_unit || 'Sq Ft'}
                                                        </span>
                                                    )}
                                                    {property.property_type === 'plot' && property.metadata?.area && (
                                                        <span className="bg-[var(--tint-peach)] text-[#B24B2B] dark:text-[#E07A5B] font-semibold text-[11px] px-2.5 py-0.5 rounded-full tabular-nums">
                                                            {property.metadata.area} {property.metadata.area_unit || 'Gaj'}
                                                        </span>
                                                    )}
                                                    {property.property_type === 'hall' && property.metadata?.carpet_area && (
                                                        <span className="bg-[var(--tint-peach)] text-[#B24B2B] dark:text-[#E07A5B] font-semibold text-[11px] px-2.5 py-0.5 rounded-full tabular-nums">
                                                            {property.metadata.carpet_area} {property.metadata.area_unit || 'Sq Ft'}
                                                        </span>
                                                    )}
                                                    {property.views > 0 && (
                                                        <span className="text-xs text-[var(--text-secondary)] font-medium tabular-nums">
                                                            {property.views} views
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex items-center justify-between flex-wrap gap-2 mt-auto pt-3 border-t border-[var(--border-subtle)]">
                                                    <div className="text-base font-semibold text-[var(--text-primary)] tabular-nums">
                                                        ₹{property.price?.toLocaleString('en-IN')}
                                                        {property.listing_type === 'rent' && (
                                                            <span className="text-xs text-[var(--text-secondary)] font-normal">/mo</span>
                                                        )}
                                                    </div>

                                                    <div className="flex items-center gap-1.5">
                                                        <Link
                                                            href={`/properties/${property.id}`}
                                                            className="h-8 px-3.5 inline-flex items-center text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-full transition-colors"
                                                        >
                                                            View
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            onClick={() => setEditingProperty(property)}
                                                            className="h-8 px-3.5 text-xs font-semibold text-[#B24B2B] dark:text-[#E07A5B] bg-[var(--tint-peach)] hover:bg-[#B24B2B]/15 border border-[#B24B2B]/20 rounded-full transition-colors inline-flex items-center gap-1"
                                                        >
                                                            <Edit3 className="w-3.5 h-3.5" /> Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => confirmDeleteProperty(property.id)}
                                                            className="h-8 px-3.5 text-xs font-semibold text-[#B42318] dark:text-[#F08C82] bg-[#B42318]/8 hover:bg-[#B42318]/15 border border-[#B42318]/20 rounded-full transition-colors inline-flex items-center gap-1"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" /> Delete
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* --- INQUIRIES TAB --- */}
                    {activeTab === 'inquiries' && (
                        <div className="space-y-4">
                            <div>
                                <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                                    {isOwner ? 'Student Inquiries' : 'Inquiries Sent'}
                                </h2>
                                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                                    {isOwner ? 'Students who reached out about your rooms.' : 'Owners you contacted from room pages.'}
                                </p>
                            </div>

                            {inquiries.length === 0 ? (
                                <div className="bg-[var(--bg-surface)] p-10 rounded-2xl border border-[var(--border-subtle)] text-center">
                                    <div className="w-12 h-12 rounded-2xl bg-[var(--tint-peach)] text-[#B24B2B] dark:text-[#E07A5B] flex items-center justify-center mx-auto mb-3.5">
                                        <MessageSquare className="w-5 h-5" />
                                    </div>
                                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                                        {isOwner ? 'No inquiries yet' : 'No inquiries sent'}
                                    </h3>
                                    <p className="text-xs text-[var(--text-secondary)] mt-1.5">
                                        {isOwner
                                            ? 'Inquiries from students will appear here.'
                                            : 'Contact owners from any room page to see your inquiries here.'}
                                    </p>
                                </div>
                            ) : (
                                <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)] overflow-hidden">
                                    {inquiries.map((inq) => (
                                        <div
                                            key={inq.id}
                                            className="flex items-center gap-3 px-4 py-3.5 hover:bg-[var(--bg-canvas)]/60 transition-colors"
                                        >
                                            {isOwner ? (
                                                <>
                                                    <div
                                                        className="w-9 h-9 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] overflow-hidden bg-cover bg-center flex-shrink-0 flex items-center justify-center"
                                                        style={
                                                            inq.student?.profile_image
                                                                ? { backgroundImage: `url(${inq.student.profile_image})` }
                                                                : undefined
                                                        }
                                                    >
                                                        {!inq.student?.profile_image && (
                                                            <User className="w-4 h-4 text-[var(--text-secondary)]" />
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-semibold text-[var(--text-primary)] leading-tight truncate">
                                                            {inq.student?.full_name || 'Student'}
                                                        </p>
                                                        <p className="text-xs text-[var(--text-secondary)] truncate">{inq.room?.title}</p>
                                                    </div>
                                                    <div className="flex items-center gap-2 flex-shrink-0">
                                                        {inq.student?.phone && (
                                                            <>
                                                                <a
                                                                    href={`tel:${inq.student.phone}`}
                                                                    className="h-8 px-3 inline-flex items-center rounded-full bg-[var(--tint-peach)] text-[#B24B2B] dark:text-[#E07A5B] text-xs font-semibold hover:bg-[#B24B2B]/15 transition-colors"
                                                                >
                                                                    Call
                                                                </a>
                                                                <a
                                                                    href={`https://wa.me/91${inq.student.phone}`}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    className="h-8 px-3 inline-flex items-center rounded-full bg-[var(--tint-sage)] text-[#4B6B46] dark:text-[#81A97B] text-xs font-semibold hover:bg-[#4B6B46]/15 transition-colors"
                                                                >
                                                                    WhatsApp
                                                                </a>
                                                            </>
                                                        )}
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <div
                                                        className="w-10 h-10 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] overflow-hidden bg-cover bg-center flex-shrink-0"
                                                        style={{
                                                            backgroundImage: `url(${inq.room?.images?.[0] || '/images/default_room.png'})`,
                                                        }}
                                                    />
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                                                            {inq.room?.title}
                                                        </p>
                                                        <p className="text-xs text-[var(--text-secondary)] truncate">{inq.room?.address}</p>
                                                    </div>
                                                    <Link
                                                        href={`/rooms/${inq.room_id}`}
                                                        className="h-8 px-3.5 inline-flex items-center text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-full transition-colors flex-shrink-0"
                                                    >
                                                        View
                                                    </Link>
                                                </>
                                            )}
                                            <span className="text-[11px] text-[var(--text-secondary)] font-medium tabular-nums flex-shrink-0 ml-1">
                                                {new Date(inq.created_at).toLocaleDateString('en-IN', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                })}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* --- BOOKINGS TAB --- */}
                    {activeTab === 'bookings' && <BookingsTab isOwner={isOwner} userId={profile.id} />}

                    {/* --- ANALYTICS TAB (Owner Only) --- */}
                    {activeTab === 'analytics' && isOwner && (
                        <div className="space-y-5">
                            {/* Analytics Header */}
                            <div className="bg-[var(--tint-sage)] border border-[#B5C8B2]/35 p-6 rounded-2xl">
                                <div className="flex items-center gap-2.5 mb-1">
                                    <BarChart3 className="w-5 h-5 text-[#4B6B46] dark:text-[#81A97B]" />
                                    <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                                        Listing Performance
                                    </h2>
                                </div>
                                <p className="text-[var(--text-secondary)] text-xs">
                                    Views, saves, and inquiries across your active rooms.
                                </p>
                            </div>

                            {analytics ? (
                                <>
                                    {/* KPI Cards */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                                        <div className="bg-[var(--bg-surface)] p-5 rounded-2xl border border-[var(--border-subtle)]">
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="bg-[var(--tint-peach)] p-2.5 rounded-xl">
                                                    <Eye className="w-4 h-4 text-[#B24B2B] dark:text-[#E07A5B]" />
                                                </div>
                                                {analytics.weeklyViews > 0 && (
                                                    <span className="flex items-center gap-1 text-[11px] font-semibold text-[#4B6B46] dark:text-[#81A97B] bg-[var(--tint-sage)] px-2.5 py-0.5 rounded-full tabular-nums">
                                                        <ArrowUpRight className="w-3 h-3" />+{analytics.weeklyViews}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
                                                {(analytics.totalViews || 0).toLocaleString()}
                                            </div>
                                            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mt-1">
                                                Total Views
                                            </div>
                                            <div className="text-xs text-[var(--text-secondary)] mt-1.5 flex items-center gap-1 tabular-nums">
                                                <TrendingUp className="w-3 h-3 text-[#B24B2B] dark:text-[#E07A5B]" />
                                                {analytics.weeklyViews || 0} this week
                                            </div>
                                        </div>

                                        <div className="bg-[var(--bg-surface)] p-5 rounded-2xl border border-[var(--border-subtle)]">
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="bg-[var(--tint-peach)] p-2.5 rounded-xl">
                                                    <Heart className="w-4 h-4 text-[#B24B2B] dark:text-[#E07A5B]" />
                                                </div>
                                                {analytics.weeklySaves > 0 && (
                                                    <span className="flex items-center gap-1 text-[11px] font-semibold text-[#4B6B46] dark:text-[#81A97B] bg-[var(--tint-sage)] px-2.5 py-0.5 rounded-full tabular-nums">
                                                        <ArrowUpRight className="w-3 h-3" />+{analytics.weeklySaves}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
                                                {(analytics.totalSaves || 0).toLocaleString()}
                                            </div>
                                            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mt-1">
                                                Total Saves
                                            </div>
                                            <div className="text-xs text-[var(--text-secondary)] mt-1.5 flex items-center gap-1 tabular-nums">
                                                <TrendingUp className="w-3 h-3 text-[#B24B2B] dark:text-[#E07A5B]" />
                                                {analytics.weeklySaves || 0} this week
                                            </div>
                                        </div>

                                        <div className="bg-[var(--bg-surface)] p-5 rounded-2xl border border-[var(--border-subtle)]">
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="bg-[var(--tint-sage)] p-2.5 rounded-xl">
                                                    <MessageSquare className="w-4 h-4 text-[#4B6B46] dark:text-[#81A97B]" />
                                                </div>
                                                {analytics.weeklyInquiries > 0 && (
                                                    <span className="flex items-center gap-1 text-[11px] font-semibold text-[#4B6B46] dark:text-[#81A97B] bg-[var(--tint-sage)] px-2.5 py-0.5 rounded-full tabular-nums">
                                                        <ArrowUpRight className="w-3 h-3" />+{analytics.weeklyInquiries}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
                                                {(analytics.totalInquiries || 0).toLocaleString()}
                                            </div>
                                            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mt-1">
                                                Total Inquiries
                                            </div>
                                            <div className="text-xs text-[var(--text-secondary)] mt-1.5 flex items-center gap-1 tabular-nums">
                                                <TrendingUp className="w-3 h-3 text-[#4B6B46] dark:text-[#81A97B]" />
                                                {analytics.weeklyInquiries || 0} this week
                                            </div>
                                        </div>
                                    </div>

                                    {/* Per-Room Breakdown */}
                                    {analytics.perRoomStats && analytics.perRoomStats.length > 0 && (
                                        <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] overflow-hidden">
                                            <div className="px-5 py-4 border-b border-[var(--border-subtle)]">
                                                <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                                                    <Building2 className="w-4 h-4 text-[#B24B2B] dark:text-[#E07A5B]" />
                                                    <span>Per Room Breakdown</span>
                                                </h3>
                                                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                                                    Activity per listing
                                                </p>
                                            </div>
                                            <div className="divide-y divide-[var(--border-subtle)]">
                                                {analytics.perRoomStats.map((stat: any) => (
                                                    <div
                                                        key={stat.id}
                                                        className="flex items-center justify-between px-5 py-3.5 hover:bg-[var(--bg-canvas)]/60 transition-colors"
                                                    >
                                                        <div className="flex-1 min-w-0 pr-3">
                                                            <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                                                                {stat.title}
                                                            </p>
                                                        </div>
                                                        <div className="flex items-center gap-6 flex-shrink-0 tabular-nums">
                                                            <div className="text-center">
                                                                <div className="text-sm font-semibold text-[var(--text-primary)]">{stat.views}</div>
                                                                <div className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                                                                    Views
                                                                </div>
                                                            </div>
                                                            <div className="text-center">
                                                                <div className="text-sm font-semibold text-[#B24B2B] dark:text-[#E07A5B]">
                                                                    {stat.saves}
                                                                </div>
                                                                <div className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                                                                    Saves
                                                                </div>
                                                            </div>
                                                            <div className="text-center">
                                                                <div className="text-sm font-semibold text-[#4B6B46] dark:text-[#81A97B]">
                                                                    {stat.inquiries}
                                                                </div>
                                                                <div className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                                                                    Inquiries
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Tip Banner */}
                                    <div className="bg-[var(--tint-peach)] border border-[#D99B84]/30 p-4 rounded-2xl">
                                        <div className="flex items-start gap-3">
                                            <div className="bg-white/85 dark:bg-white/10 p-2 rounded-xl text-[#B24B2B] dark:text-[#E07A5B] flex-shrink-0">
                                                <TrendingUp className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-[var(--text-primary)] text-sm">Listing Tip</h4>
                                                <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                                                    Clear daylight photos and accurate nearby study locations help students shortlist your room faster.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="bg-[var(--bg-surface)] p-10 rounded-2xl border border-[var(--border-subtle)] text-center">
                                    <BarChart3 className="w-10 h-10 text-[var(--text-secondary)] opacity-45 mx-auto mb-3" />
                                    <h3 className="text-base font-semibold text-[var(--text-primary)]">No analytics yet</h3>
                                    <p className="text-xs text-[var(--text-secondary)] mt-1.5 mb-5">
                                        List your first room to track views, saves, and inquiries.
                                    </p>
                                    <Link
                                        href="/list-room"
                                        className="inline-flex items-center justify-center h-9 px-5 bg-[#B24B2B] hover:bg-[#9C3F23] text-white text-xs font-semibold rounded-full transition-colors"
                                    >
                                        List a Room
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}

                    {/* --- REFERRAL TAB --- */}
                    {activeTab === 'referral' && (
                        <div className="space-y-5">
                            {!hasReferrerProfile ? (
                                <div className="bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-subtle)]">
                                    <div className="max-w-2xl">
                                        <div className="flex flex-wrap items-center gap-2 mb-3">
                                            <span className="px-2.5 py-0.5 rounded-full bg-[var(--tint-peach)] text-[#B24B2B] dark:text-[#E07A5B] text-[11px] font-semibold uppercase tracking-wider">
                                                Kanelijo Referrals
                                            </span>
                                            <span className="text-[11px] font-semibold text-[#4B6B46] dark:text-[#81A97B] bg-[var(--tint-sage)] px-2.5 py-0.5 rounded-full">
                                                Direct UPI Payouts
                                            </span>
                                        </div>

                                        <h2 className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)] tracking-[-0.025em]">
                                            Earn payouts for verified room referrals
                                        </h2>
                                        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
                                            Know an owner with an available room? Submit their room details and receive payouts directly to your UPI ID once verified by our team.
                                        </p>

                                        {/* Milestones */}
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-5">
                                            <div className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl p-3 text-center">
                                                <span className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block">
                                                    1st Listing
                                                </span>
                                                <span className="text-base font-semibold text-[#4B6B46] dark:text-[#81A97B] tabular-nums">₹5</span>
                                                <span className="text-[10px] text-[var(--text-secondary)] block mt-0.5">First referral</span>
                                            </div>
                                            <div className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl p-3 text-center">
                                                <span className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block">
                                                    2nd Listing
                                                </span>
                                                <span className="text-base font-semibold text-[#4B6B46] dark:text-[#81A97B] tabular-nums">₹10 total</span>
                                                <span className="text-[10px] text-[var(--text-secondary)] block mt-0.5">Milestone</span>
                                            </div>
                                            <div className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl p-3 text-center">
                                                <span className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider block">
                                                    5th Listing
                                                </span>
                                                <span className="text-base font-semibold text-[#4B6B46] dark:text-[#81A97B] tabular-nums">₹25 total</span>
                                                <span className="text-[10px] text-[var(--text-secondary)] block mt-0.5">Milestone</span>
                                            </div>
                                            <div className="bg-[var(--tint-peach)] border border-[#D99B84]/35 rounded-xl p-3 text-center">
                                                <span className="text-[10px] font-semibold text-[#B24B2B] dark:text-[#E07A5B] uppercase tracking-wider block">
                                                    10th Listing
                                                </span>
                                                <span className="text-base font-semibold text-[#B24B2B] dark:text-[#E07A5B] tabular-nums">₹100 total</span>
                                                <span className="text-[10px] text-[var(--text-secondary)] font-medium block mt-0.5">Bonus</span>
                                            </div>
                                        </div>

                                        {/* Activation Form */}
                                        <form onSubmit={handleActivateReferral} className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-2xl p-5 space-y-4">
                                            <h3 className="text-xs font-semibold text-[var(--text-primary)] uppercase tracking-wider">
                                                Payout Details
                                            </h3>

                                            {referralErrorMsg && (
                                                <p className="p-3 bg-[#B42318]/10 text-[#B42318] dark:text-[#F08C82] rounded-xl text-xs font-semibold border border-[#B42318]/25">
                                                    {referralErrorMsg}
                                                </p>
                                            )}
                                            {referralSuccessMsg && (
                                                <p className="p-3 bg-[var(--tint-sage)] text-[#4B6B46] dark:text-[#81A97B] rounded-xl text-xs font-semibold border border-[#4B6B46]/25">
                                                    {referralSuccessMsg}
                                                </p>
                                            )}

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">
                                                        UPI ID <span className="text-[#B24B2B] dark:text-[#E07A5B]">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={refUpi}
                                                        onChange={(e) => setRefUpi(e.target.value)}
                                                        placeholder="e.g. name@okhdfcbank"
                                                        required
                                                        className="w-full h-10 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-xl px-3.5 text-sm font-medium focus:border-[#B24B2B] dark:focus:border-[#E07A5B] focus:outline-none"
                                                    />
                                                    <span className="text-[11px] text-[var(--text-secondary)] mt-1 block">
                                                        Payouts are sent directly here.
                                                    </span>
                                                </div>

                                                <div>
                                                    <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">
                                                        WhatsApp Number <span className="text-[#B24B2B] dark:text-[#E07A5B]">*</span>
                                                    </label>
                                                    <input
                                                        type="tel"
                                                        value={refWhatsapp}
                                                        onChange={(e) => setRefWhatsapp(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                                        placeholder="10-digit WhatsApp number"
                                                        required
                                                        maxLength={10}
                                                        className="w-full h-10 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-xl px-3.5 text-sm font-medium tabular-nums focus:border-[#B24B2B] dark:focus:border-[#E07A5B] focus:outline-none"
                                                    />
                                                    <span className="text-[11px] text-[var(--text-secondary)] mt-1 block">
                                                        Used for payout and verification updates.
                                                    </span>
                                                </div>
                                            </div>

                                            <button
                                                type="submit"
                                                disabled={isActivatingReferral}
                                                className="w-full sm:w-auto h-10 px-6 bg-[#B24B2B] hover:bg-[#9C3F23] text-white font-semibold rounded-full text-xs transition-colors disabled:opacity-50"
                                            >
                                                {isActivatingReferral ? 'Activating...' : 'Activate Referral Account'}
                                            </button>
                                        </form>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="bg-[var(--tint-peach)] border border-[#D99B84]/35 rounded-2xl p-6">
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                                            <div>
                                                <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[var(--tint-sage)] text-[#4B6B46] dark:text-[#81A97B] text-[11px] font-semibold uppercase tracking-wider mb-2.5 border border-[#4B6B46]/25">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#4B6B46] dark:bg-[#81A97B]" />
                                                    Active Referral Account
                                                </div>
                                                <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
                                                    Referral Hub
                                                </h2>
                                                <p className="text-[var(--text-secondary)] text-xs mt-1 max-w-xl">
                                                    Your account is active. Verified payouts are sent to{' '}
                                                    <strong className="text-[var(--text-primary)]">{referrerProfile.upi_id}</strong>.
                                                </p>
                                            </div>

                                            <div className="flex flex-col sm:flex-row gap-2.5">
                                                <Link
                                                    href="/list-room"
                                                    className="inline-flex items-center justify-center gap-1.5 h-9 px-4 bg-[#B24B2B] hover:bg-[#9C3F23] text-white font-semibold rounded-full transition-colors text-xs"
                                                >
                                                    <Plus className="w-3.5 h-3.5" /> Submit a Room
                                                </Link>
                                                <Link
                                                    href="/referral"
                                                    className="inline-flex items-center justify-center gap-1.5 h-9 px-4 bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[var(--text-primary)] font-semibold rounded-full transition-colors text-xs border border-[var(--border-subtle)]"
                                                >
                                                    Wallet &amp; Status ↗
                                                </Link>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                                        <div className="bg-[var(--bg-surface)] p-5 rounded-2xl border border-[var(--border-subtle)]">
                                            <div className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1">
                                                Payout UPI
                                            </div>
                                            <div className="text-sm font-semibold text-[var(--text-primary)] truncate font-mono">
                                                {referrerProfile.upi_id}
                                            </div>
                                            <div className="text-xs text-[var(--text-secondary)] mt-1">Direct UPI transfer</div>
                                        </div>

                                        <div className="bg-[var(--bg-surface)] p-5 rounded-2xl border border-[var(--border-subtle)]">
                                            <div className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1">
                                                Status
                                            </div>
                                            <div className="text-sm font-semibold text-[#4B6B46] dark:text-[#81A97B] flex items-center gap-1.5">
                                                <CheckCircle2 className="w-4 h-4" /> Ready to submit rooms
                                            </div>
                                            <div className="text-xs text-[var(--text-secondary)] mt-1">Free to submit listings</div>
                                        </div>

                                        <div className="bg-[var(--bg-surface)] p-5 rounded-2xl border border-[var(--border-subtle)]">
                                            <div className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1">
                                                Steps
                                            </div>
                                            <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
                                                1. Submit room via{' '}
                                                <Link href="/list-room" className="text-[#B24B2B] dark:text-[#E07A5B] font-semibold underline">
                                                    List Room
                                                </Link>
                                                <br />
                                                2. Team verifies with owner
                                                <br />
                                                3. Payout sent to your UPI
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Mobile Logout Button */}
                    <div className="md:hidden mt-8 bg-[var(--bg-surface)] rounded-2xl p-3 border border-[var(--border-subtle)] text-center">
                        <form action="/auth/signout" method="post">
                            <button
                                type="submit"
                                className="w-full h-9 flex justify-center items-center gap-2 text-xs text-[#B42318] dark:text-[#F08C82] font-semibold hover:bg-[#B42318]/8 rounded-xl transition-colors"
                            >
                                <LogOut className="w-4 h-4" /> Sign Out
                            </button>
                        </form>
                    </div>
                </div>

                {/* Transfer Ownership Modal */}
                {transferringRoomId && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-6 w-full max-w-md shadow-[var(--shadow-glass)] relative">
                            <button
                                type="button"
                                onClick={() => {
                                    setTransferringRoomId(null)
                                    setTransferOwnerId('')
                                }}
                                aria-label="Close modal"
                                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-1.5 flex items-center gap-2">
                                <Upload className="w-5 h-5 text-[#B24B2B] dark:text-[#E07A5B]" /> Transfer Ownership
                            </h2>
                            <p className="text-xs text-[var(--text-secondary)] mb-5">
                                Assign this guest listing to a registered user using their User ID (UUID).
                            </p>

                            <form onSubmit={handleTransferOwnership}>
                                <div className="mb-4">
                                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                                        New Owner User ID (UUID)
                                    </label>
                                    <input
                                        type="text"
                                        value={transferOwnerId}
                                        onChange={(e) => setTransferOwnerId(e.target.value)}
                                        placeholder="e.g. 123e4567-e89b-12d3-a456-426614174000"
                                        className="w-full h-10 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl px-3.5 text-sm text-[var(--text-primary)] font-mono focus:outline-none focus:border-[#B24B2B] dark:focus:border-[#E07A5B]"
                                        required
                                    />
                                </div>
                                <div className="flex justify-end gap-2 mt-5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setTransferringRoomId(null)
                                            setTransferOwnerId('')
                                        }}
                                        className="h-9 px-4 text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-full transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isTransferring || !transferOwnerId.trim()}
                                        className="h-9 px-5 text-xs font-semibold bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] rounded-full transition-colors disabled:opacity-50"
                                    >
                                        {isTransferring ? 'Transferring...' : 'Transfer Room'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
