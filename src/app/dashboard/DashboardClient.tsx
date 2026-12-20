'use client'

import { useState, useRef, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { User, Home, MessageSquare, Shield, Upload, Camera, Building2, Trash2, Edit3, ChevronDown, CheckCircle2, Calendar, LogOut, Heart, Plus, Search, BarChart3, Eye, TrendingUp, ArrowUpRight, MapPin, Gift, Wallet, X, Lock } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { updateProfile, deleteRoom, updateRoomStatus, transferOwnership, deleteProperty, updatePropertyStatus, getOwnerAnalytics } from './actions'
import { registerReferrer } from '@/app/referral/actions'
import PayoutDetailsCard from '@/components/referral/PayoutDetailsCard'
import { REFERRAL_MILESTONES, normalizePhone10, validateUpiId } from '@/lib/referral-constants'
import EditRoomModal from './EditRoomModal'
import EditPropertyModal from './EditPropertyModal'
import BookingsTab from '@/components/dashboard/BookingsTab'
import Image from 'next/image'
import Link from 'next/link' // Added Link import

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

export default function DashboardClient({ userEmail, profile, rooms, properties = [], inquiries, isOwner, message, analytics, initialReferrerProfile }: DashboardClientProps) {
    const supabase = createClient()
    const searchParams = useSearchParams()
    
    // Support deep-linking via ?tab=bookings or ?tab=referral
    const urlTab = searchParams.get('tab')
    const validTabs = ['profile', 'properties', 'real-estate', 'inquiries', 'bookings', 'referral', ...(isOwner ? ['analytics'] : [])]
    const initialTab = (validTabs.includes(urlTab || '') ? urlTab : searchParams.get('activate_referral') === 'true' ? 'referral' : 'profile') as 'profile' | 'properties' | 'real-estate' | 'inquiries' | 'bookings' | 'referral' | 'analytics'
    
    const [activeTab, setActiveTab] = useState<'profile' | 'properties' | 'real-estate' | 'inquiries' | 'bookings' | 'referral' | 'analytics'>(initialTab)
    const [analyticsData, setAnalyticsData] = useState<any>(analytics || null)
    const [analyticsLoading, setAnalyticsLoading] = useState(false)

    useEffect(() => {
        if (activeTab !== 'analytics' || !isOwner || analyticsData || analyticsLoading) return
        let cancelled = false
        setAnalyticsLoading(true)
        getOwnerAnalytics()
            .then((data) => {
                if (!cancelled) setAnalyticsData(data || { totalViews: 0, weeklyViews: 0, totalSaves: 0, weeklySaves: 0, totalInquiries: 0, weeklyInquiries: 0, perRoomStats: [] })
            })
            .catch(() => {
                if (!cancelled) setAnalyticsData({ totalViews: 0, weeklyViews: 0, totalSaves: 0, weeklySaves: 0, totalInquiries: 0, weeklyInquiries: 0, perRoomStats: [] })
            })
            .finally(() => {
                if (!cancelled) setAnalyticsLoading(false)
            })
        return () => {
            cancelled = true
        }
    }, [activeTab, isOwner, analyticsData, analyticsLoading])
    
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
    const [refAccountName, setRefAccountName] = useState(profile?.full_name || '')
    const [refUpi, setRefUpi] = useState('')
    const [refPhonepe, setRefPhonepe] = useState(profile?.phone || '')
    const [refWhatsapp, setRefWhatsapp] = useState(profile?.phone || '')
    const [refProfession] = useState(isOwner ? 'Property Owner' : 'Student')
    const [isActivatingReferral, setIsActivatingReferral] = useState(false)
    const [referralSuccessMsg, setReferralSuccessMsg] = useState('')
    const [referralErrorMsg, setReferralErrorMsg] = useState('')

    const handleActivateReferral = async (e: React.FormEvent) => {
        e.preventDefault()
        const trimmedUpi = refUpi.trim()
        const cleanWhatsapp = normalizePhone10(refWhatsapp)
        const cleanPhonepe = normalizePhone10(refPhonepe)
        const trimmedAccountName = (refAccountName || fullName || profile?.full_name || '').trim()

        if (!validateUpiId(trimmedUpi)) {
            setReferralErrorMsg('Please enter a valid UPI ID (for example: name@okhdfcbank).')
            return
        }
        if (cleanWhatsapp.length !== 10) {
            setReferralErrorMsg('Please enter a valid 10-digit WhatsApp number.')
            return
        }
        if (refPhonepe.trim() && cleanPhonepe.length !== 10) {
            setReferralErrorMsg('PhonePe number must be a valid 10-digit mobile number.')
            return
        }

        setIsActivatingReferral(true)
        setReferralErrorMsg('')
        setReferralSuccessMsg('')
        try {
            const res = await registerReferrer({
                fullName: fullName || profile?.full_name || '',
                address: profile?.address || '',
                profession: refProfession,
                whatsappNumber: cleanWhatsapp,
                contactNumber: phone || profile?.phone || '',
                bankAccountName: trimmedAccountName,
                phonepeNumber: cleanPhonepe,
                upiId: trimmedUpi,
                profileImage: avatarUrl
            })

            if (res.error) {
                setReferralErrorMsg(res.error)
            } else {
                setReferralSuccessMsg('Referral program activated. You can update your payout details anytime below.')
                setReferrerProfile(res.data || {
                    user_id: profile.id,
                    upi_id: trimmedUpi,
                    bank_account_name: trimmedAccountName,
                    phonepe_number: cleanPhonepe,
                    whatsapp_number: cleanWhatsapp,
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
            
            // Upload to Supabase Storage
            const fileExt = file.name.split('.').pop()
            const fileName = `${profile.id}-${Math.random()}.${fileExt}`
            const filePath = `${fileName}`

            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(filePath, file)

            if (uploadError) throw uploadError

            // Get Public URL
            const { data: { publicUrl } } = supabase.storage
                .from('avatars')
                .getPublicUrl(filePath)
                
            setAvatarUrl(publicUrl)
            
            // Immediately update DB Profile
            const formData = new FormData()
            formData.append('full_name', fullName)
            formData.append('phone', phone)
            formData.append('profile_image', publicUrl)
            
            await updateProfile(formData)
            setSaveMessage('Profile picture updated successfully!')
            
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
            setSaveMessage('Profile information saved successfully!')
            
            // Clear message after 3 seconds
            setTimeout(() => setSaveMessage(''), 3000)
        } catch (error: any) {
            alert('Could not save profile.')
        } finally {
            setIsSaving(false)
        }
    }

    const confirmDeleteRoom = async (roomId: string) => {
        if (!confirm('Are you absolutely sure you want to delete this specific room listing? This action cannot be undone.')) return;
        
        try {
            await deleteRoom(roomId)
            alert('Room deleted successfully.')
            // page will refresh from server action revalidatePath
        } catch (error: any) {
            alert('Failed to delete room.')
        }
    }

    const confirmDeleteProperty = async (propertyId: string) => {
        if (!confirm('Are you absolutely sure you want to delete this property listing? This action cannot be undone.')) return;
        
        try {
            await deleteProperty(propertyId)
            alert('Property deleted successfully.')
            // page will refresh from server action revalidatePath
        } catch (error: any) {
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
                setClaimMessage(`❌ ${data.error}`)
            } else {
                setClaimMessage(`✅ ${data.message || 'Room successfully claimed!'}`)
                setClaimCodeVal('')
                setTimeout(() => window.location.reload(), 2000)
            }
        } catch (err: any) {
            setClaimMessage('❌ Network error while claiming room.')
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
                alert('Ownership transferred successfully!')
                setTransferringRoomId(null)
                setTransferOwnerId('')
            }
        } catch (err: any) {
            alert('Failed to transfer ownership: ' + (err.message || 'Unknown error'))
        } finally {
            setIsTransferring(false)
        }
    }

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
            
            {/* Mobile Header (Hidden on Desktop) */}
            <div className="md:hidden bg-[var(--bg-surface)] rounded-xl p-4 border border-[var(--border-subtle)] mb-2 flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                    <h1 className="text-base font-semibold tracking-[-0.02em] text-[var(--text-primary)] truncate">
                        Welcome, <span className="text-[#FF9F0A]">{fullName || userEmail.split('@')[0]}</span>
                    </h1>
                </div>
                <div className="flex-shrink-0">
                    {isOwner ? (
                        <Link href="/list-room" className="h-9 px-3.5 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] text-white font-semibold rounded-lg flex items-center gap-1 text-xs">
                            <Plus className="w-3.5 h-3.5" /> Room
                        </Link>
                    ) : (
                        <Link href="/rooms" className="h-9 px-3.5 bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] font-semibold rounded-lg flex items-center gap-1 text-xs">
                            <Search className="w-3.5 h-3.5" /> Explore
                        </Link>
                    )}
                </div>
            </div>

            {/* Sidebar Tabs */}
            <div className="w-full md:w-64 flex-shrink-0 space-y-1.5">
                {/* Main Action Button (List Room / Find Rooms) - Hidden on mobile, shown in top header instead */}
                <div className="hidden md:block mb-4">
                    {isOwner ? (
                        <div className="w-full flex flex-col gap-2">
                            <Link href="/list-room" className="w-full h-11 flex items-center justify-center gap-2 px-4 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-semibold rounded-xl shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] active:scale-[0.98] transition-all text-sm">
                                <Plus className="w-4 h-4" /> List New Room
                            </Link>
                        </div>
                    ) : (
                        <Link href="/rooms" className="w-full h-11 flex items-center justify-center gap-2 px-4 bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] hover:opacity-90 font-semibold rounded-xl active:scale-[0.98] transition-all text-sm">
                            <Heart className="w-4 h-4 fill-current text-[#FF375F]" /> Find Rooms
                        </Link>
                    )}
                </div>

                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] px-3 pt-1 pb-1.5">Main Menu</div>

                <button 
                    onClick={() => setActiveTab('profile')}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all border ${activeTab === 'profile' ? 'bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] border-transparent font-semibold' : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'}`}
                >
                    <span className="flex items-center gap-2.5"><User className="w-4 h-4" /> Profile Info</span>
                </button>

                <button 
                    onClick={() => setActiveTab('properties')}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all border ${activeTab === 'properties' ? 'bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] border-transparent font-semibold' : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'}`}
                >
                    <span className="flex items-center gap-2.5">
                        <Home className="w-4 h-4" /> {isOwner ? 'Rooms' : 'Saved Rooms'}
                    </span>
                    {rooms.length > 0 && (
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${activeTab === 'properties' ? 'bg-white/20 dark:bg-black/15 text-current' : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)]'}`}>
                            {rooms.length}
                        </span>
                    )}
                </button>

                {/* Real Estate Properties Tab (Unified for all Users) */}
                <button 
                    onClick={() => setActiveTab('real-estate')}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all border ${activeTab === 'real-estate' ? 'bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] border-transparent font-semibold' : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'}`}
                >
                    <span className="flex items-center gap-2.5">
                        <Building2 className="w-4 h-4" /> My Properties
                    </span>
                    {properties.length > 0 && (
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${activeTab === 'real-estate' ? 'bg-white/20 dark:bg-black/15 text-current' : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)]'}`}>
                            {properties.length}
                        </span>
                    )}
                </button>

                <button 
                    onClick={() => setActiveTab('inquiries')}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all border ${activeTab === 'inquiries' ? 'bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] border-transparent font-semibold' : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'}`}
                >
                    <span className="flex items-center gap-2.5"><MessageSquare className="w-4 h-4" /> {isOwner ? 'Inquiries' : 'Inquiries Sent'}</span>
                    {inquiries.length > 0 && (
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${activeTab === 'inquiries' ? 'bg-[#FF9F0A] text-white' : 'bg-[#FF9F0A]/12 text-[#FF9F0A]'}`}>
                            {inquiries.length}
                        </span>
                    )}
                </button>

                <button 
                    onClick={() => setActiveTab('bookings')}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all border ${activeTab === 'bookings' ? 'bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] border-transparent font-semibold' : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'}`}
                >
                    <span className="flex items-center gap-2.5">
                        <Calendar className="w-4 h-4" /> {isOwner ? 'Booking Requests' : 'My Bookings'}
                    </span>
                </button>

                {isOwner && (
                    <button 
                        onClick={() => setActiveTab('analytics')}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all border ${activeTab === 'analytics' ? 'bg-[#FF9F0A] text-white border-[#FF9F0A] font-semibold' : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'}`}
                    >
                        <span className="flex items-center gap-2.5">
                            <BarChart3 className="w-4 h-4" /> Analytics
                        </span>
                        {(analyticsData || isOwner) && (
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${activeTab === 'analytics' ? 'bg-white/20 text-white' : 'bg-[#30D158]/12 text-[#30D158]'}`}>
                                Live
                            </span>
                        )}
                    </button>
                )}

                {/* Refer & Earn Tab - Locked until user joins Referral Program */}
                <button 
                    onClick={() => setActiveTab('referral')}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all border ${activeTab === 'referral' ? 'bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] border-transparent font-semibold' : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'}`}
                >
                    <span className="flex items-center gap-2.5">
                        {hasReferrerProfile ? (
                            <Gift className={`w-4 h-4 ${activeTab === 'referral' ? 'text-[#FF9F0A]' : 'text-[#FF9F0A]'}`} />
                        ) : (
                            <Lock className="w-4 h-4" />
                        )}
                        <span>Refer &amp; Earn</span>
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider tabular-nums ${activeTab === 'referral' ? 'bg-white/20 dark:bg-black/15 text-current' : hasReferrerProfile ? 'bg-[#30D158]/12 text-[#30D158]' : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'}`}>
                        {hasReferrerProfile ? 'Active' : 'Locked'}
                    </span>
                </button>

                {/* Logout Button (Desktop only, mobile version is at the absolute bottom) */}
                <div className="hidden md:block pt-4 mt-3 border-t border-[var(--border-subtle)]">
                    <form action="/auth/signout" method="post">
                        <button 
                            type="submit"
                            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-[var(--text-secondary)] font-medium hover:text-[#FF375F] hover:bg-[#FF375F]/10 rounded-xl transition-all"
                        >
                            <LogOut className="w-4 h-4" /> Logout
                        </button>
                    </form>
                </div>
            </div>

            {/* Dashboard Workspace */}
            <div className="flex-grow min-w-0">
                {/* Functional Header (Hidden on Mobile) */}
                <div className="hidden md:flex bg-[var(--bg-surface)] rounded-xl p-5 border border-[var(--border-subtle)] mb-6 flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
                            Welcome back, <span className="text-[#FF9F0A]">{fullName || userEmail.split('@')[0]}</span>
                        </h1>
                        <p className="text-[var(--text-secondary)] text-xs mt-0.5">Manage your listings, inquiries, and ambassador account.</p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                        <button 
                            onClick={() => supabase.auth.signOut().then(() => window.location.href = '/')}
                            className="h-9 px-3 text-xs font-semibold text-[var(--text-secondary)] hover:text-[#FF375F] hover:bg-[#FF375F]/10 border border-[var(--border-subtle)] rounded-lg transition-all inline-flex items-center gap-1.5"
                            title="Sign Out"
                        >
                            <LogOut className="w-4 h-4" />
                            <span>Sign Out</span>
                        </button>
                    </div>
                </div>

                <div className="max-w-6xl mx-auto">
                
                {saveMessage && (
                    <div className="mb-5 p-3.5 bg-[#30D158]/12 text-[#30D158] border border-[#30D158]/25 rounded-xl flex items-center gap-2.5 animate-in fade-in slide-in-from-top-4 text-xs font-semibold">
                        <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> {saveMessage}
                    </div>
                )}

                {/* --- PROFILE TAB --- */}
                {activeTab === 'profile' && (
                    <div className="bg-[var(--bg-surface)] p-6 sm:p-7 rounded-xl border border-[var(--border-subtle)] animate-in fade-in duration-300">
                        <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-5">Personal Information</h2>
                        
                        <form onSubmit={handleSaveProfile} className="space-y-6">
                            
                            {/* Avatar Section */}
                            <div className="flex items-center gap-5 pb-6 border-b border-[var(--border-subtle)]">
                                <div className="relative group hover:cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                    <div className="w-20 h-20 rounded-full overflow-hidden bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] flex items-center justify-center relative bg-cover bg-center" style={{ backgroundImage: `url(${avatarUrl || 'https://via.placeholder.com/150'})`}}>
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
                                        Click image to upload. Max size 2MB. {isOwner && "This shows on your room listings."}
                                    </p>
                                </div>
                            </div>

                            {/* Info Fields */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">Full Name</label>
                                    <input 
                                        type="text" 
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-3 text-sm focus:outline-none focus:border-[#FF9F0A] font-medium transition-colors"
                                        placeholder="E.g. Rajesh Kumar"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">Mobile Number</label>
                                    <input 
                                        type="tel" 
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                        className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-3 text-sm focus:outline-none focus:border-[#FF9F0A] font-medium tabular-nums transition-colors"
                                        placeholder="10 digit number"
                                        required
                                        maxLength={10}
                                        pattern="[0-9]{10}"
                                    />
                                </div>
                                <div>
                                    <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">Account Email (Read Only)</label>
                                    <input 
                                        type="email" 
                                        value={userEmail}
                                        disabled
                                        className="w-full h-9 bg-[var(--bg-canvas)] opacity-70 border border-[var(--border-subtle)] rounded-lg px-3 text-sm text-[var(--text-secondary)] cursor-not-allowed font-medium"
                                    />
                                </div>
                                <div>
                                    <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">Account Role</label>
                                    <div className="w-full h-9 bg-[#FF9F0A]/10 border border-[#FF9F0A]/25 rounded-lg px-3 text-[#FF9F0A] font-semibold uppercase tracking-wider text-xs flex items-center">
                                        <Shield className="w-3.5 h-3.5 mr-2" /> {isOwner ? 'Room Owner' : 'Student / Seeker'}
                                    </div>
                                </div>
                            </div>

                            <button 
                                type="submit" 
                                disabled={isSaving}
                                className="w-full sm:w-auto h-9 px-5 bg-[#FF9F0A] hover:bg-[#FF9F0A]/90 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
                            >
                                {isSaving ? 'Saving...' : 'Save Profile Changes'}
                            </button>
                        </form>
                    </div>
                )}

                {/* --- PROPERTIES / SAVED TAB --- */}
                {activeTab === 'properties' && (
                    <div className="animate-in fade-in duration-300 space-y-4">
                        {/* Claim WhatsApp Room Box */}
                        <div className="bg-[var(--bg-surface)] border border-[rgba(255,159,10,0.3)] p-5 rounded-xl">
                            <h3 className="text-sm font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-1 flex items-center gap-2">
                                <MapPin className="text-[#FF9F0A] w-4 h-4" /> Got a WhatsApp Secret Code?
                            </h3>
                            <p className="text-xs text-[var(--text-secondary)] mb-3">If you listed your room using our WhatsApp Bot, paste your secret ownership code below to instantly link the room to your account.</p>
                            
                            <form onSubmit={handleClaimRoom} className="flex flex-col sm:flex-row gap-2.5">
                                <input 
                                    className="flex-1 h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 focus:outline-none focus:border-[#FF9F0A] text-sm font-semibold text-[var(--text-primary)] tracking-wider uppercase placeholder:tracking-normal placeholder:text-[var(--text-secondary)]"
                                    placeholder="e.g. KAN-XYZ1"
                                    value={claimCodeVal}
                                    onChange={(e) => setClaimCodeVal(e.target.value.toUpperCase())}
                                    maxLength={10}
                                    required
                                />
                                <button
                                    type="submit"
                                    disabled={isClaiming || !claimCodeVal.trim()}
                                    className="h-9 px-5 bg-[#FF9F0A] hover:bg-[#FF9F0A]/90 disabled:opacity-50 text-white text-xs font-semibold rounded-lg whitespace-nowrap transition-colors"
                                >
                                    {isClaiming ? 'Claiming...' : 'Claim Room'}
                                </button>
                            </form>
                            {claimMessage && (
                                <p className={`mt-2.5 text-xs font-semibold ${claimMessage.startsWith('✅') ? 'text-[#30D158]' : 'text-[#FF375F]'}`}>
                                    {claimMessage}
                                </p>
                            )}
                        </div>

                        {rooms.length === 0 ? (
                            <div className="bg-[var(--bg-surface)] p-10 rounded-xl border border-[var(--border-subtle)] text-center">
                                <Building2 className="w-12 h-12 text-[var(--text-secondary)] opacity-40 mx-auto mb-3" />
                                <h3 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)]">{isOwner ? 'No Listings Yet' : 'No Saved Rooms'}</h3>
                                <p className="text-xs text-[var(--text-secondary)] mt-1.5 mb-5">
                                    {isOwner 
                                    ? "Start earning by listing your first room on Kanelijo today." 
                                    : "Explore rooms and tap the heart icon to save them here."}
                                </p>
                                <a href={isOwner ? "/list-room" : "/rooms"} className="inline-flex items-center justify-center h-9 px-5 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white text-xs font-semibold rounded-lg transition-all">
                                    {isOwner ? "+ List a Room" : "Find Rooms"}
                                </a>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-3">
                                {rooms.map(room => (
                                    <div key={room.id} className="bg-[var(--bg-surface)] p-4 rounded-xl border border-[var(--border-subtle)] hover:border-[rgba(255,159,10,0.34)] transition-all flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                                        <div 
                                            className="w-full sm:w-32 aspect-video sm:aspect-square rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] bg-cover bg-center flex-shrink-0" 
                                            style={{ backgroundImage: `url(${room.images && room.images.length > 0 ? room.images[0] : "https://via.placeholder.com/300"})` }}
                                        />
                                        <div className="flex-1 min-w-0 w-full">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-[11px] font-semibold text-[#FF9F0A] uppercase tracking-wider">{room.room_type}</span>
                                                {isOwner && (
                                                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${room.status === 'Available' ? 'bg-[#30D158]/12 text-[#30D158] border-[#30D158]/25' : room.status === 'Rejected' ? 'bg-[#FF375F]/12 text-[#FF375F] border-[#FF375F]/25' : 'bg-[#FFB340]/12 text-[#FFB340] border-[#FFB340]/25'}`}>
                                                        {room.status || 'Available'}
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-0.5 truncate">{room.title}</h3>
                                            <p className="text-xs text-[var(--text-secondary)] truncate mb-3">{room.address}</p>
                                            
                                            <div className="flex items-center justify-between flex-wrap gap-2 mt-auto">
                                                <div className="text-base font-semibold text-[var(--text-primary)] tabular-nums">
                                                    ₹{room.rent_monthly} <span className="text-xs text-[var(--text-secondary)] font-normal">/mo</span>
                                                </div>
                                                
                                                <div className="flex items-center gap-1.5">
                                                    <a href={`/rooms/${room.id}`} className="h-8 px-3 inline-flex items-center text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-lg transition-colors">View</a>
                                                    {isOwner ? (
                                                        <>
                                                            <button 
                                                                onClick={() => setEditingRoom(room)}
                                                                className="h-8 px-3 text-xs font-semibold text-[#FF9F0A] bg-[#FF9F0A]/12 hover:bg-[#FF9F0A]/20 border border-[#FF9F0A]/25 rounded-lg transition-colors flex items-center gap-1"
                                                            >
                                                                <Edit3 className="w-3.5 h-3.5" /> Edit
                                                            </button>
                                                            <button 
                                                                onClick={() => confirmDeleteRoom(room.id)}
                                                                className="h-8 px-3 text-xs font-semibold text-[#FF375F] bg-[#FF375F]/12 hover:bg-[#FF375F]/20 border border-[#FF375F]/25 rounded-lg transition-colors flex items-center gap-1"
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5" /> Delete
                                                            </button>
                                                            {room.description?.includes('[🚨 GUEST LISTING') && (
                                                                <button 
                                                                    onClick={() => setTransferringRoomId(room.id)}
                                                                    className="h-8 px-3 text-xs font-semibold text-[#AF52DE] bg-[#AF52DE]/12 hover:bg-[#AF52DE]/20 border border-[#AF52DE]/25 rounded-lg transition-colors flex items-center gap-1"
                                                                >
                                                                    <Upload className="w-3.5 h-3.5" /> Transfer
                                                                </button>
                                                            )}
                                                        </>
                                                    ) : (
                                                        <button 
                                                            className="h-8 px-3 text-xs font-semibold text-[#FF375F] bg-[#FF375F]/12 border border-[#FF375F]/25 rounded-lg flex items-center gap-1"
                                                            disabled
                                                        >
                                                            <Shield className="w-3.5 h-3.5" /> Saved
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* --- REAL ESTATE TAB --- */}
                {activeTab === 'real-estate' && (
                    <div className="animate-in fade-in duration-300">
                        <div className="flex items-center justify-between mb-5">
                            <div>
                                <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">Real Estate Properties</h2>
                                <p className="text-xs text-[var(--text-secondary)]">Homes, Plots &amp; Commercial Halls you listed on Kanelijo</p>
                            </div>
                            <a
                                href="/list-property"
                                className="h-9 px-4 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-semibold text-xs rounded-lg transition-all flex items-center gap-1.5"
                            >
                                + List Property Free
                            </a>
                        </div>

                        {properties.length === 0 ? (
                            <div className="bg-[var(--bg-surface)] p-10 rounded-xl border border-[var(--border-subtle)] text-center">
                                <div className="text-4xl mb-3">🏠</div>
                                <h3 className="text-base font-semibold text-[var(--text-primary)] mb-1.5">No Properties Listed Yet</h3>
                                <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto mb-5">
                                    Sell or rent your Home, Residential Plot, or Commercial Hall with direct buyers and zero brokerage.
                                </p>
                                <a
                                    href="/list-property"
                                    className="inline-flex items-center justify-center h-9 px-5 bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] font-semibold rounded-lg text-xs"
                                >
                                    + List Your First Property
                                </a>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-3">
                                {properties.map((property) => (
                                    <div
                                        key={property.id}
                                        className="bg-[var(--bg-surface)] p-4 rounded-xl border border-[var(--border-subtle)] hover:border-[rgba(255,159,10,0.34)] flex flex-col sm:flex-row gap-4 items-start sm:items-center transition-all"
                                    >
                                        <div
                                            className="w-full sm:w-36 aspect-video sm:aspect-square rounded-lg bg-[var(--bg-canvas)] bg-cover bg-center flex-shrink-0 border border-[var(--border-subtle)]"
                                            style={{
                                                backgroundImage: `url(${property.images && property.images.length > 0 ? property.images[0] : '/images/default_room.png'})`
                                            }}
                                        />
                                        <div className="flex-1 min-w-0 w-full">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-[11px] font-semibold text-[#FF9F0A] uppercase tracking-wider">
                                                    {property.property_type === 'home' ? 'Home' : property.property_type === 'plot' ? 'Plot' : 'Shop'} · For {property.listing_type}
                                                </span>
                                                <span
                                                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                                                        property.status === 'active'
                                                            ? 'bg-[#30D158]/12 text-[#30D158] border-[#30D158]/25'
                                                            : property.status === 'rejected'
                                                            ? 'bg-[#FF375F]/12 text-[#FF375F] border-[#FF375F]/25'
                                                            : property.status === 'sold' || property.status === 'rented'
                                                            ? 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                                                            : 'bg-[#FFB340]/12 text-[#FFB340] border-[#FFB340]/25'
                                                    }`}
                                                >
                                                    {property.status === 'active'
                                                        ? 'Active'
                                                        : property.status === 'pending'
                                                        ? 'Pending Review'
                                                        : property.status === 'rejected'
                                                        ? 'Rejected'
                                                        : property.status}
                                                </span>
                                            </div>

                                            <h3 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-0.5 truncate">{property.title}</h3>
                                            <p className="text-xs text-[var(--text-secondary)] truncate mb-2.5">{property.address}, {property.city}</p>

                                            <div className="flex items-center gap-2 mb-3 flex-wrap">
                                                {property.property_type === 'home' && property.metadata?.total_area && (
                                                    <span className="bg-[#FF9F0A]/12 border border-[#FF9F0A]/25 text-[#FF9F0A] font-semibold text-[11px] px-2.5 py-0.5 rounded-full tabular-nums">
                                                        {property.metadata.total_area} {property.metadata.area_unit || 'Sq Ft'}
                                                    </span>
                                                )}
                                                {property.property_type === 'plot' && property.metadata?.area && (
                                                    <span className="bg-[#FF9F0A]/12 border border-[#FF9F0A]/25 text-[#FF9F0A] font-semibold text-[11px] px-2.5 py-0.5 rounded-full tabular-nums">
                                                        {property.metadata.area} {property.metadata.area_unit || 'Gaj'}
                                                    </span>
                                                )}
                                                {property.property_type === 'hall' && property.metadata?.carpet_area && (
                                                    <span className="bg-[#FF9F0A]/12 border border-[#FF9F0A]/25 text-[#FF9F0A] font-semibold text-[11px] px-2.5 py-0.5 rounded-full tabular-nums">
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
                                                    {property.listing_type === 'rent' && <span className="text-xs text-[var(--text-secondary)] font-normal">/mo</span>}
                                                </div>

                                                <div className="flex items-center gap-1.5">
                                                    <a
                                                        href={`/properties/${property.id}`}
                                                        className="h-8 px-3 inline-flex items-center text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-lg transition-colors"
                                                    >
                                                        View
                                                    </a>
                                                    <button
                                                        onClick={() => setEditingProperty(property)}
                                                        className="h-8 px-3 text-xs font-semibold text-[#FF9F0A] bg-[#FF9F0A]/12 hover:bg-[#FF9F0A]/20 border border-[#FF9F0A]/25 rounded-lg transition-colors flex items-center gap-1"
                                                    >
                                                        <Edit3 className="w-3.5 h-3.5" /> Edit
                                                    </button>
                                                    <button
                                                        onClick={() => confirmDeleteProperty(property.id)}
                                                        className="h-8 px-3 text-xs font-semibold text-[#FF375F] bg-[#FF375F]/12 hover:bg-[#FF375F]/20 border border-[#FF375F]/25 rounded-lg transition-colors flex items-center gap-1"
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
                    <div className="animate-in fade-in duration-300">
                        {inquiries.length === 0 ? (
                            <div className="bg-[var(--bg-surface)] p-10 rounded-xl border border-[var(--border-subtle)] text-center">
                                <MessageSquare className="w-10 h-10 text-[var(--text-secondary)] opacity-40 mx-auto mb-3" />
                                <h3 className="text-base font-semibold text-[var(--text-primary)]">{isOwner ? 'No Inquiries Yet' : 'No Inquiries Sent'}</h3>
                                <p className="text-xs text-[var(--text-secondary)] mt-1">
                                    {isOwner 
                                        ? 'Inquiries from students will appear here.' 
                                        : 'Contact owners from room pages to see them here.'
                                    }
                                </p>
                            </div>
                        ) : (
                            <div className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)] overflow-hidden">
                                {inquiries.map(inq => (
                                    <div key={inq.id} className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--bg-canvas)]/60 transition-colors">
                                        {isOwner ? (
                                            <>
                                                <div className="w-9 h-9 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] overflow-hidden bg-cover bg-center flex-shrink-0" style={{backgroundImage: `url(${inq.student?.profile_image || ''})`}} />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-semibold text-[var(--text-primary)] leading-tight truncate">{inq.student?.full_name || 'A Student'}</p>
                                                    <p className="text-xs text-[var(--text-secondary)] truncate">{inq.room?.title}</p>
                                                </div>
                                                <div className="flex items-center gap-2 flex-shrink-0">
                                                    {inq.student?.phone && (
                                                        <>
                                                            <a href={`tel:${inq.student.phone}`} className="h-7 px-2.5 inline-flex items-center rounded-lg bg-[#FF9F0A]/12 text-[#FF9F0A] text-xs font-semibold hover:bg-[#FF9F0A]/20">Call</a>
                                                            <a href={`https://wa.me/91${inq.student.phone}`} target="_blank" rel="noreferrer" className="h-7 px-2.5 inline-flex items-center rounded-lg bg-[#30D158]/12 text-[#30D158] text-xs font-semibold hover:bg-[#30D158]/20">WhatsApp</a>
                                                        </>
                                                    )}
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <div className="w-9 h-9 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] overflow-hidden bg-cover bg-center flex-shrink-0" style={{backgroundImage: `url(${inq.room?.images?.[0] || ''})`}} />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{inq.room?.title}</p>
                                                    <p className="text-xs text-[var(--text-secondary)] truncate">{inq.room?.address}</p>
                                                </div>
                                                <a href={`/rooms/${inq.room_id}`} className="h-8 px-3 inline-flex items-center text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-lg transition-colors flex-shrink-0">View</a>
                                            </>
                                        )}
                                        <span className="text-[11px] text-[var(--text-secondary)] font-medium tabular-nums flex-shrink-0 ml-1">{new Date(inq.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* --- BOOKINGS TAB --- */}
                {activeTab === 'bookings' && (
                    <BookingsTab isOwner={isOwner} userId={profile.id} />
                )}

                {/* --- ANALYTICS TAB (Owner Only) --- */}
                {activeTab === 'analytics' && isOwner && (
                    <div className="animate-in fade-in duration-300 space-y-5">
                        {/* Analytics Header */}
                        <div className="bg-[#15151A] border border-white/10 p-6 rounded-xl text-[#F5F5F7] relative overflow-hidden">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -top-12 right-0 h-44 w-64 rounded-full opacity-20 blur-[60px]"
                                style={{ background: "radial-gradient(circle, #FF9F0A 0%, #FF6B4A 50%, #AF52DE 100%)" }}
                            />
                            <div className="relative z-10 flex items-center gap-2.5 mb-1">
                                <BarChart3 className="w-5 h-5 text-[#FF9F0A]" />
                                <h2 className="text-lg font-semibold tracking-[-0.02em] text-white">Your Performance</h2>
                            </div>
                            <p className="relative z-10 text-[#98989F] text-xs">Real-time analytics for all your listings</p>
                        </div>

                        {analyticsLoading ? (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 animate-pulse">
                                {[0, 1, 2].map((i) => (
                                    <div key={i} className="bg-[var(--bg-surface)] p-5 rounded-xl border border-[var(--border-subtle)] space-y-3">
                                        <div className="h-9 w-9 bg-[var(--border-subtle)] rounded-lg" />
                                        <div className="h-7 w-16 bg-[var(--border-subtle)] rounded-lg" />
                                        <div className="h-3 w-24 bg-[var(--border-subtle)] rounded-lg" />
                                    </div>
                                ))}
                            </div>
                        ) : analyticsData ? (
                            <>
                                {/* KPI Cards */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                                    {/* Views Card */}
                                    <div className="bg-[var(--bg-surface)] p-5 rounded-xl border border-[var(--border-subtle)]">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="bg-[#FF9F0A]/12 p-2.5 rounded-lg">
                                                <Eye className="w-4 h-4 text-[#FF9F0A]" />
                                            </div>
                                            {analyticsData.weeklyViews > 0 && (
                                                <span className="flex items-center gap-1 text-[11px] font-semibold text-[#30D158] bg-[#30D158]/12 px-2 py-0.5 rounded-full tabular-nums">
                                                    <ArrowUpRight className="w-3 h-3" />
                                                    +{analyticsData.weeklyViews}
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums">{(analyticsData.totalViews || 0).toLocaleString()}</div>
                                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mt-1">Total Views</div>
                                        <div className="text-xs text-[var(--text-secondary)] mt-1.5 flex items-center gap-1 tabular-nums">
                                            <TrendingUp className="w-3 h-3 text-[#FF9F0A]" />
                                            {analyticsData.weeklyViews || 0} this week
                                        </div>
                                    </div>

                                    {/* Saves Card */}
                                    <div className="bg-[var(--bg-surface)] p-5 rounded-xl border border-[var(--border-subtle)]">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="bg-[#FF375F]/12 p-2.5 rounded-lg">
                                                <Heart className="w-4 h-4 text-[#FF375F]" />
                                            </div>
                                            {analyticsData.weeklySaves > 0 && (
                                                <span className="flex items-center gap-1 text-[11px] font-semibold text-[#30D158] bg-[#30D158]/12 px-2 py-0.5 rounded-full tabular-nums">
                                                    <ArrowUpRight className="w-3 h-3" />
                                                    +{analyticsData.weeklySaves}
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums">{(analyticsData.totalSaves || 0).toLocaleString()}</div>
                                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mt-1">Total Saves</div>
                                        <div className="text-xs text-[var(--text-secondary)] mt-1.5 flex items-center gap-1 tabular-nums">
                                            <TrendingUp className="w-3 h-3 text-[#FF375F]" />
                                            {analyticsData.weeklySaves || 0} this week
                                        </div>
                                    </div>

                                    {/* Inquiries Card */}
                                    <div className="bg-[var(--bg-surface)] p-5 rounded-xl border border-[var(--border-subtle)]">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="bg-[#FF6B4A]/12 p-2.5 rounded-lg">
                                                <MessageSquare className="w-4 h-4 text-[#FF6B4A]" />
                                            </div>
                                            {analyticsData.weeklyInquiries > 0 && (
                                                <span className="flex items-center gap-1 text-[11px] font-semibold text-[#30D158] bg-[#30D158]/12 px-2 py-0.5 rounded-full tabular-nums">
                                                    <ArrowUpRight className="w-3 h-3" />
                                                    +{analyticsData.weeklyInquiries}
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums">{(analyticsData.totalInquiries || 0).toLocaleString()}</div>
                                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mt-1">Total Inquiries</div>
                                        <div className="text-xs text-[var(--text-secondary)] mt-1.5 flex items-center gap-1 tabular-nums">
                                            <TrendingUp className="w-3 h-3 text-[#FF6B4A]" />
                                            {analyticsData.weeklyInquiries || 0} this week
                                        </div>
                                    </div>
                                </div>

                                {/* Per-Room Breakdown */}
                                {analyticsData.perRoomStats && analyticsData.perRoomStats.length > 0 && (
                                    <div className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)] overflow-hidden">
                                        <div className="px-5 py-4 border-b border-[var(--border-subtle)]">
                                            <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                                                <Building2 className="w-4 h-4 text-[#FF9F0A]" />
                                                Per Room Breakdown
                                            </h3>
                                            <p className="text-xs text-[var(--text-secondary)] mt-0.5">How each listing is performing</p>
                                        </div>
                                        <div className="divide-y divide-[var(--border-subtle)]">
                                            {analyticsData.perRoomStats.map((stat: any) => (
                                                <div key={stat.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-[var(--bg-canvas)]/60 transition-colors">
                                                    <div className="flex-1 min-w-0 pr-3">
                                                        <p className="text-sm font-medium text-[var(--text-primary)] truncate">{stat.title}</p>
                                                    </div>
                                                    <div className="flex items-center gap-6 flex-shrink-0 tabular-nums">
                                                        <div className="text-center">
                                                            <div className="text-sm font-semibold text-[var(--text-primary)]">{stat.views}</div>
                                                            <div className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Views</div>
                                                        </div>
                                                        <div className="text-center">
                                                            <div className="text-sm font-semibold text-[#FF375F]">{stat.saves}</div>
                                                            <div className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Saves</div>
                                                        </div>
                                                        <div className="text-center">
                                                            <div className="text-sm font-semibold text-[#FF9F0A]">{stat.inquiries}</div>
                                                            <div className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Inquiries</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Pro Insight Banner */}
                                <div className="bg-[var(--bg-surface)] border border-[rgba(255,159,10,0.3)] p-4 rounded-xl">
                                    <div className="flex items-start gap-3">
                                        <div className="bg-gradient-to-r from-[#FF9F0A] to-[#FF6B4A] p-2 rounded-lg text-white flex-shrink-0">
                                            <TrendingUp className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-[var(--text-primary)] text-sm">Pro Insight</h4>
                                            <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                                                People are actively searching for rooms on Kanelijo. Add high-quality photos and detailed descriptions to increase your views and get more inquiries.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="bg-[var(--bg-surface)] p-10 rounded-xl border border-[var(--border-subtle)] text-center">
                                <BarChart3 className="w-12 h-12 text-[var(--text-secondary)] opacity-40 mx-auto mb-3" />
                                <h3 className="text-base font-semibold text-[var(--text-primary)]">No Analytics Yet</h3>
                                <p className="text-xs text-[var(--text-secondary)] mt-1.5 mb-5">
                                    List your first room to start seeing real-time performance data.
                                </p>
                                <a href="/list-room" className="inline-flex items-center justify-center h-9 px-5 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] text-white text-xs font-semibold rounded-lg transition-all">
                                    + List a Room
                                </a>
                            </div>
                        )}
                    </div>
                )}

                {/* --- REFERRAL TAB --- */}
                {activeTab === 'referral' && (
                    <div className="space-y-4 animate-in fade-in duration-300">
                        {!hasReferrerProfile ? (
                            /* Consistent Activation Card */
                            <div className="bg-[var(--bg-surface)] rounded-xl p-5 sm:p-6 border border-[var(--border-subtle)] space-y-5">
                                <div className="space-y-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FF9F0A]/12 text-[#FF9F0A] border border-[#FF9F0A]/25 text-[11px] font-semibold uppercase tracking-wider">
                                            <Gift className="w-3 h-3" />
                                            <span>Referral Program</span>
                                        </span>
                                        <span className="text-[11px] font-semibold text-[#30D158] bg-[#30D158]/12 border border-[#30D158]/25 px-2.5 py-0.5 rounded-full">
                                            Zero Investment
                                        </span>
                                    </div>

                                    <h2 className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)] tracking-[-0.025em]">
                                        Refer rooms and earn direct UPI payouts
                                    </h2>
                                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                                        Keep your account role unchanged and unlock the referral program in one step. Submit verified rooms in your city and receive payouts straight to your UPI ID.
                                    </p>
                                </div>

                                {/* Consistent 5-Tier Milestones Ladder */}
                                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                                    {REFERRAL_MILESTONES.map((tier) => (
                                        <div
                                            key={tier.rooms}
                                            className={`rounded-xl p-3 text-center border ${
                                                tier.highlight
                                                    ? 'bg-[#FF9F0A]/10 border-[#FF9F0A]/30'
                                                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)]'
                                            }`}
                                        >
                                            <span className={`text-[10px] font-semibold uppercase tracking-wider block ${tier.highlight ? 'text-[#FF9F0A]' : 'text-[var(--text-secondary)]'}`}>
                                                {tier.rooms}{tier.rooms === 1 ? 'st' : tier.rooms === 2 ? 'nd' : tier.rooms === 3 ? 'rd' : 'th'} Room
                                            </span>
                                            <span className={`text-base font-semibold tabular-nums block mt-0.5 ${tier.highlight ? 'text-[#FF6B4A]' : 'text-[#30D158]'}`}>
                                                ₹{tier.totalEarned}
                                            </span>
                                            <span className="text-[10px] text-[var(--text-secondary)] block mt-0.5">
                                                {tier.note}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                {/* 1-Step Activation Form */}
                                <form onSubmit={handleActivateReferral} className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl p-4 sm:p-5 space-y-4">
                                    <div className="flex items-center gap-2">
                                        <Wallet className="w-4 h-4 text-[#FF9F0A]" />
                                        <h3 className="text-xs font-semibold text-[var(--text-primary)] uppercase tracking-wider">
                                            Payout Details
                                        </h3>
                                    </div>

                                    {referralErrorMsg && (
                                        <p className="p-3 bg-[#FF375F]/12 text-[#FF375F] rounded-lg text-xs font-medium border border-[#FF375F]/25">
                                            {referralErrorMsg}
                                        </p>
                                    )}

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                        <div>
                                            <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">
                                                Account Holder Name
                                            </label>
                                            <input
                                                type="text"
                                                value={refAccountName}
                                                onChange={(e) => setRefAccountName(e.target.value)}
                                                placeholder="Name registered with bank"
                                                className="w-full h-9 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-3 text-sm focus:border-[#FF9F0A] focus:outline-none"
                                            />
                                        </div>

                                        <div>
                                            <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">
                                                Your UPI ID <span className="text-[#FF375F]">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={refUpi}
                                                onChange={(e) => setRefUpi(e.target.value)}
                                                placeholder="name@okhdfcbank"
                                                required
                                                className="w-full h-9 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-3 text-sm font-mono focus:border-[#FF9F0A] focus:outline-none"
                                            />
                                        </div>

                                        <div>
                                            <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">
                                                WhatsApp Number <span className="text-[#FF375F]">*</span>
                                            </label>
                                            <input
                                                type="tel"
                                                inputMode="numeric"
                                                value={refWhatsapp}
                                                onChange={(e) => setRefWhatsapp(normalizePhone10(e.target.value))}
                                                placeholder="10-digit WhatsApp number"
                                                required
                                                maxLength={10}
                                                className="w-full h-9 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-3 text-sm tabular-nums focus:border-[#FF9F0A] focus:outline-none"
                                            />
                                        </div>

                                        <div>
                                            <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">
                                                PhonePe Number (Optional)
                                            </label>
                                            <input
                                                type="tel"
                                                inputMode="numeric"
                                                value={refPhonepe}
                                                onChange={(e) => setRefPhonepe(normalizePhone10(e.target.value))}
                                                placeholder="10-digit PhonePe number"
                                                maxLength={10}
                                                className="w-full h-9 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-3 text-sm tabular-nums focus:border-[#FF9F0A] focus:outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                                        <p className="text-[11px] text-[var(--text-secondary)]">
                                            You can edit your UPI and payout details anytime after joining.
                                        </p>
                                        <button
                                            type="submit"
                                            disabled={isActivatingReferral}
                                            className="w-full sm:w-auto h-9 px-5 bg-[#FF9F0A] hover:brightness-105 text-white font-semibold rounded-lg text-xs transition-all active:scale-[0.98] disabled:opacity-50"
                                        >
                                            {isActivatingReferral ? 'Activating...' : 'Join Referral Program'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        ) : (
                            /* Active Referral Hub (consistent flat CRM style) */
                            <div className="space-y-4">
                                {referralSuccessMsg && (
                                    <div className="p-3 bg-[#30D158]/12 border border-[#30D158]/25 rounded-xl text-xs text-[#30D158] font-medium flex items-center gap-2">
                                        <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                                        <span>{referralSuccessMsg}</span>
                                    </div>
                                )}

                                <div className="bg-[var(--bg-surface)] rounded-xl p-5 sm:p-6 border border-[var(--border-subtle)]">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div>
                                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#30D158]/12 text-[#30D158] text-[11px] font-semibold uppercase tracking-wider mb-2 border border-[#30D158]/25">
                                                <span className="w-1.5 h-1.5 rounded-full bg-[#30D158]" />
                                                <span>Active Partner</span>
                                            </div>
                                            <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                                                Referral Hub
                                            </h2>
                                            <p className="text-[var(--text-secondary)] text-xs mt-1 max-w-xl">
                                                List verified rooms to earn rewards. Payouts are sent directly to <strong className="text-[var(--text-primary)] font-mono">{referrerProfile.upi_id}</strong>.
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            <Link
                                                href="/list-room"
                                                className="inline-flex items-center justify-center gap-1.5 h-9 px-4 bg-[#FF9F0A] hover:brightness-105 text-white font-semibold rounded-lg transition-all text-xs"
                                            >
                                                <Plus className="w-3.5 h-3.5" /> List Room
                                            </Link>
                                            <Link
                                                href="/referral"
                                                className="inline-flex items-center justify-center gap-1.5 h-9 px-4 bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-[var(--text-primary)] font-semibold rounded-lg transition-all text-xs border border-[var(--border-subtle)]"
                                            >
                                                <span>Full Wallet &amp; Leaderboard</span>
                                                <ArrowUpRight className="w-3.5 h-3.5" />
                                            </Link>
                                        </div>
                                    </div>
                                </div>

                                {/* Editable Payout Details */}
                                <PayoutDetailsCard
                                    profile={referrerProfile}
                                    onUpdated={(updated) => setReferrerProfile((prev: any) => ({ ...prev, ...updated }))}
                                    title="Registered Payout Details"
                                />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                                    <div className="bg-[var(--bg-surface)] p-5 rounded-xl border border-[var(--border-subtle)]">
                                        <div className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1">Status</div>
                                        <div className="text-sm font-semibold text-[#30D158] flex items-center gap-1.5">
                                            <CheckCircle2 className="w-4 h-4" /> Ready to Earn
                                        </div>
                                        <div className="text-xs text-[var(--text-secondary)] mt-1">Zero listing fees for referral partners</div>
                                    </div>

                                    <div className="bg-[var(--bg-surface)] p-5 rounded-xl border border-[var(--border-subtle)]">
                                        <div className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1">How It Works</div>
                                        <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
                                            1. List room via <Link href="/list-room" className="text-[#FF9F0A] font-semibold underline">List Room</Link><br/>
                                            2. Team verifies the listing with the owner<br/>
                                            3. Withdraw earnings straight to your UPI ID
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Mobile Logout Button (At the very bottom of the workspace) */}
                <div className="md:hidden mt-8 bg-[var(--bg-surface)] rounded-xl p-3 border border-[var(--border-subtle)] text-center">
                    <form action="/auth/signout" method="post">
                        <button 
                            type="submit"
                            className="w-full h-9 flex justify-center items-center gap-2 text-xs text-[#FF375F] font-semibold hover:bg-[#FF375F]/10 rounded-lg transition-all"
                        >
                            <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                    </form>
                </div>
            </div>

            {/* Transfer Ownership Modal */}
            {transferringRoomId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
                    <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-6 w-full max-w-md shadow-[var(--shadow-glass)] relative">
                        <button 
                            onClick={() => { setTransferringRoomId(null); setTransferOwnerId(''); }} 
                            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                        
                        <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-1.5 flex items-center gap-2">
                            <Upload className="w-5 h-5 text-[#AF52DE]" /> Transfer Ownership
                        </h2>
                        <p className="text-xs text-[var(--text-secondary)] mb-5">Assign this guest listing to a real user by entering their exact User ID (UUID) from Supabase.</p>
                        
                        <form onSubmit={handleTransferOwnership}>
                            <div className="mb-4">
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">New Owner&apos;s User ID (UUID)</label>
                                <input 
                                    type="text" 
                                    value={transferOwnerId}
                                    onChange={(e) => setTransferOwnerId(e.target.value)}
                                    placeholder="e.g. 123e4567-e89b-12d3-a456-426614174000"
                                    className="w-full h-9 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 text-sm text-[var(--text-primary)] font-mono focus:outline-none focus:border-[#FF9F0A]"
                                    required
                                />
                            </div>
                            <div className="flex justify-end gap-2 mt-5">
                                <button 
                                    type="button" 
                                    onClick={() => { setTransferringRoomId(null); setTransferOwnerId(''); }}
                                    className="h-9 px-4 text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit"
                                    disabled={isTransferring || !transferOwnerId.trim()}
                                    className="h-9 px-4 text-xs font-semibold text-white bg-[#AF52DE] hover:brightness-110 rounded-lg transition-all disabled:opacity-50"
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
