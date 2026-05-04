'use client'

import { useState, useRef, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { User, Home, MessageSquare, Shield, Upload, Camera, Building2, Trash2, Edit3, ChevronDown, CheckCircle2, Calendar, LogOut, Heart, Plus, Search, BarChart3, Eye, TrendingUp, ArrowUpRight, MapPin } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { updateProfile, deleteRoom, updateRoomStatus, transferOwnership, deleteProperty, updatePropertyStatus } from './actions'
import EditRoomModal from './EditRoomModal'
import EditPropertyModal from './EditPropertyModal'
import ZenZaModerationTab from './ZenZaModerationTab'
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
}

export default function DashboardClient({ userEmail, profile, rooms, properties = [], inquiries, isOwner, message, analytics }: DashboardClientProps) {
    const supabase = createClient()
    const searchParams = useSearchParams()
    
    // Support deep-linking via ?tab=bookings from the notification bell
    const urlTab = searchParams.get('tab')
    const validTabs = ['profile', 'properties', 'real-estate', 'inquiries', 'bookings', ...(isOwner ? ['analytics', 'zenza'] : [])]
    const initialTab = (validTabs.includes(urlTab || '') ? urlTab : 'profile') as 'profile' | 'properties' | 'real-estate' | 'inquiries' | 'bookings' | 'analytics' | 'zenza'
    
    const [activeTab, setActiveTab] = useState<'profile' | 'properties' | 'real-estate' | 'inquiries' | 'bookings' | 'analytics' | 'zenza'>(initialTab)
    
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
            await transferOwnership(transferringRoomId, transferOwnerId.trim())
            alert('Ownership transferred successfully!')
            setTransferringRoomId(null)
            setTransferOwnerId('')
            // UI will reload via revalidatePath
        } catch (err: any) {
            alert('Failed to transfer ownership: ' + err.message)
        } finally {
            setIsTransferring(false)
        }
    }

    return (
        <div className="flex flex-col md:flex-row gap-8">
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
            <div className="md:hidden bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-6 flex items-center justify-between gap-2">
                <div className="flex-1 min-w-0">
                    <h1 className="text-xl font-black text-gray-900 leading-tight">
                        Welcome, <br/><span className="text-[#E83A30] truncate block">{fullName || userEmail.split('@')[0]}</span>
                    </h1>
                </div>
                <div className="flex-shrink-0">
                    {isOwner ? (
                        <div className="flex gap-2">
                            <Link href="/list-room" className="px-4 py-2 bg-[#E83A30] hover:bg-[#d03326] transition-colors text-white font-bold rounded-xl shadow-sm flex items-center gap-1 text-sm bg-cover">
                                <Plus className="w-4 h-4" /> Room
                            </Link>
                            <Link href="/list-property" className="px-4 py-2 bg-gray-900 hover:bg-black transition-colors text-white font-bold rounded-xl shadow-sm flex items-center gap-1 text-sm bg-cover">
                                <Building2 className="w-4 h-4" /> Property
                            </Link>
                        </div>
                    ) : (
                        <Link href="/rooms" className="px-4 py-2 bg-gray-900 text-white font-bold rounded-xl shadow-sm flex items-center gap-1 text-sm bg-cover">
                            <Search className="w-4 h-4" /> Explore
                        </Link>
                    )}
                </div>
            </div>
            {/* Sidebar Tabs */}
            <div className="w-full md:w-72 flex-shrink-0 space-y-2">
                {/* Main Action Button (List Room / Find Rooms) - Hidden on mobile, shown in top header instead */}
                <div className="hidden md:block mb-6">
                    {isOwner ? (
                        <div className="w-full flex flex-col gap-2">
                            <Link href="/list-room" className="w-full flex items-center justify-center gap-2 px-5 py-4 bg-[#E83A30] hover:bg-[#d03326] text-white font-black rounded-2xl shadow-lg shadow-red-600/20 active:scale-95 transition-all text-lg">
                                <Plus className="w-6 h-6" /> List New Room
                            </Link>
                            <Link href="/list-property" className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-gray-900 hover:bg-black text-white font-black rounded-2xl shadow-lg shadow-gray-900/20 active:scale-95 transition-all text-sm">
                                <Building2 className="w-5 h-5" /> List Real Estate
                            </Link>
                        </div>
                    ) : (
                        <Link href="/rooms" className="w-full flex items-center justify-center gap-2 px-5 py-4 bg-blue-600 text-white font-black rounded-2xl shadow-lg shadow-blue-600/20 hover:scale-[1.02] active:scale-95 transition-all text-lg">
                            <Heart className="w-6 h-6 fill-current" /> Find Rooms
                        </Link>
                    )}
                </div>

                <div className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-5 mb-2">Main Menu</div>

                <button 
                    onClick={() => setActiveTab('profile')}
                    className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl font-bold transition-all ${activeTab === 'profile' ? 'bg-gray-900 text-white shadow-lg' : 'bg-white text-gray-500 hover:bg-gray-100 hover:text-gray-900 shadow-sm border border-gray-100'}`}
                >
                    <span className="flex items-center gap-3"><User className="w-5 h-5" /> Profile Info</span>
                </button>

                <button 
                    onClick={() => setActiveTab('properties')}
                    className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl font-bold transition-all ${activeTab === 'properties' ? 'bg-gray-900 text-white shadow-lg' : 'bg-white text-gray-500 hover:bg-gray-100 hover:text-gray-900 shadow-sm border border-gray-100'}`}
                >
                    <span className="flex items-center gap-3">
                        <Home className="w-5 h-5" /> {isOwner ? 'Rooms' : 'Saved Rooms'}
                    </span>
                    {rooms.length > 0 && (
                        <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === 'properties' ? 'bg-gray-700 text-white' : 'bg-gray-100'}`}>
                            {rooms.length}
                        </span>
                    )}
                </button>

                {isOwner && (
                    <button 
                        onClick={() => setActiveTab('real-estate')}
                        className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl font-bold transition-all ${activeTab === 'real-estate' ? 'bg-gray-900 text-white shadow-lg' : 'bg-white text-gray-500 hover:bg-gray-100 hover:text-gray-900 shadow-sm border border-gray-100'}`}
                    >
                        <span className="flex items-center gap-3">
                            <Building2 className="w-5 h-5" /> Real Estate
                        </span>
                        {(properties?.length ?? 0) > 0 && (
                            <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === 'real-estate' ? 'bg-gray-700 text-white' : 'bg-gray-100'}`}>
                                {properties?.length}
                            </span>
                        )}
                    </button>
                )}

                <button 
                    onClick={() => setActiveTab('inquiries')}
                    className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl font-bold transition-all ${activeTab === 'inquiries' ? 'bg-gray-900 text-white shadow-lg scale-[1.02]' : 'bg-white text-gray-500 hover:bg-gray-100 hover:text-gray-900 shadow-sm border border-gray-100'}`}
                >
                    <span className="flex items-center gap-3"><MessageSquare className="w-5 h-5" /> {isOwner ? 'Inquiries' : 'Inquiries Sent'}</span>
                    {inquiries.length > 0 && (
                        <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === 'inquiries' ? 'bg-[#E83A30] text-white' : 'bg-orange-100 text-[#E83A30]'}`}>
                            {inquiries.length}
                        </span>
                    )}
                </button>

                <button 
                    onClick={() => setActiveTab('bookings')}
                    className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl font-bold transition-all ${activeTab === 'bookings' ? 'bg-gray-900 text-white shadow-lg' : 'bg-white text-gray-500 hover:bg-gray-100 hover:text-gray-900 shadow-sm border border-gray-100'}`}
                >
                    <span className="flex items-center gap-3">
                        <Calendar className="w-5 h-5" /> {isOwner ? 'Booking Requests' : 'My Bookings'}
                    </span>
                </button>

                {isOwner && (
                    <button 
                        onClick={() => setActiveTab('analytics')}
                        className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl font-bold transition-all ${activeTab === 'analytics' ? 'bg-[#E83A30] text-white shadow-lg shadow-red-600/20' : 'bg-white text-gray-500 hover:bg-gray-100 hover:text-gray-900 shadow-sm border border-gray-100'}`}
                    >
                        <span className="flex items-center gap-3">
                            <BarChart3 className="w-5 h-5" /> Analytics
                        </span>
                        {analytics && (
                            <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === 'analytics' ? 'bg-white/20 text-white' : 'bg-orange-100 text-[#E83A30]'}`}>
                                Live
                            </span>
                        )}
                    </button>
                )}

                {isOwner && (
                    <button 
                        onClick={() => setActiveTab('zenza')}
                        className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl font-bold transition-all ${activeTab === 'zenza' ? 'bg-gradient-to-r from-[#E83A30] to-[#F0994E] text-white shadow-lg shadow-orange-500/20' : 'bg-white text-gray-500 hover:bg-gray-100 hover:text-gray-900 shadow-sm border border-gray-100'}`}
                    >
                        <span className="flex items-center gap-3">
                            <Shield className="w-5 h-5" /> ZenZa Moderation
                        </span>
                    </button>
                )}

                {/* Logout Button (Desktop only, mobile version is at the absolute bottom) */}
                <div className="hidden md:block pt-6 mt-4 border-t border-gray-100">
                    <form action="/auth/signout" method="post">
                        <button 
                            type="submit"
                            className="w-full flex items-center gap-3 px-5 py-3.5 text-gray-500 font-bold hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all"
                        >
                            <LogOut className="w-5 h-5" /> Logout
                        </button>
                    </form>
                </div>
            </div>

            {/* Dashboard Workspace */}
            <div className="flex-grow p-4 md:p-8">
                {/* Functional Header (Hidden on Mobile) */}
                <div className="hidden md:flex bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mb-8 flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-black text-gray-900">
                            Welcome back, <span className="text-[#E83A30]">{fullName || userEmail.split('@')[0]}</span>!
                        </h1>
                        <p className="text-gray-500 text-sm">Manage your account and activities here.</p>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={() => supabase.auth.signOut().then(() => window.location.href = '/')}
                            className="p-3 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all"
                            title="Sign Out"
                        >
                            <LogOut className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                <div className="max-w-6xl mx-auto">
                
                {saveMessage && (
                    <div className="mb-6 p-4 bg-green-50 text-green-800 border border-green-200 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 font-medium">
                        <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" /> {saveMessage}
                    </div>
                )}

                {/* --- PROFILE TAB --- */}
                {activeTab === 'profile' && (
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 animate-in fade-in duration-300">
                        <h2 className="text-2xl font-black text-gray-900 mb-6">Personal Information</h2>
                        
                        <form onSubmit={handleSaveProfile} className="space-y-8">
                            
                            {/* Avatar Section */}
                            <div className="flex items-center gap-6 pb-8 border-b border-gray-100">
                                <div className="relative group hover:cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                    <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-100 border-4 border-white shadow-md flex items-center justify-center relative bg-cover bg-center" style={{ backgroundImage: `url(${avatarUrl || 'https://via.placeholder.com/150'})`}}>
                                        {!avatarUrl && <User className="w-10 h-10 text-gray-300" />}
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Camera className="w-6 h-6 text-white" />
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
                                    <h3 className="font-bold text-gray-900">Profile Photo</h3>
                                    <p className="text-sm text-gray-500 font-medium mt-1">
                                        Click image to upload. Max size 2MB. {isOwner && "This shows on your room listings."}
                                    </p>
                                </div>
                            </div>

                            {/* Info Fields */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div>
                                    <label className="text-sm font-bold text-gray-700 mb-2 block">Full Name</label>
                                    <input 
                                        type="text" 
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] font-medium"
                                        placeholder="E.g. Rajesh Kumar"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-bold text-gray-700 mb-2 block">Mobile Number</label>
                                    <input 
                                        type="tel" 
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] font-medium"
                                        placeholder="10 digit number"
                                        required
                                        maxLength={10}
                                        pattern="[0-9]{10}"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-bold text-gray-500 mb-2 block">Account Email (Read Only)</label>
                                    <input 
                                        type="email" 
                                        value={userEmail}
                                        disabled
                                        className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-3 text-gray-500 cursor-not-allowed font-medium"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-bold text-gray-500 mb-2 block">Account Role</label>
                                    <div className="w-full bg-orange-50/50 border border-orange-100 rounded-xl px-4 py-3 text-[#E83A30] font-bold uppercase tracking-wider text-sm flex items-center">
                                        <Shield className="w-4 h-4 mr-2" /> {isOwner ? 'Room Owner' : 'Student / Seeker'}
                                    </div>
                                </div>
                            </div>

                            <button 
                                type="submit" 
                                disabled={isSaving}
                                className="w-full sm:w-auto px-8 py-3.5 bg-gray-900 text-white font-bold rounded-xl shadow-lg hover:bg-black transition-colors disabled:opacity-50"
                            >
                                {isSaving ? 'Saving...' : 'Save Profile Changes'}
                            </button>
                        </form>
                    </div>
                )}


                {/* --- PROPERTIES / SAVED TAB --- */}
                {activeTab === 'properties' && (
                    <div className="animate-in fade-in duration-300">
                        {/* Claim WhatsApp Room Box */}
                        <div className="mb-6 bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 p-5 rounded-3xl shadow-sm">
                            <h3 className="text-lg font-black text-gray-900 mb-1 flex items-center gap-2">
                                <MapPin className="text-[#E83A30] w-5 h-5" /> Got a WhatsApp Secret Code?
                            </h3>
                            <p className="text-sm text-gray-600 font-medium mb-3">If you listed your room using our WhatsApp Bot, paste your secret ownership code below to instantly link the room to your account.</p>
                            
                            <form onSubmit={handleClaimRoom} className="flex flex-col sm:flex-row gap-3">
                                <input 
                                    className="flex-1 bg-white border border-gray-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#E83A30] font-bold text-gray-900 tracking-wider uppercase placeholder:tracking-normal placeholder-gray-400"
                                    placeholder="e.g. KAN-XYZ1"
                                    value={claimCodeVal}
                                    onChange={(e) => setClaimCodeVal(e.target.value.toUpperCase())}
                                    maxLength={10}
                                    required
                                />
                                <button
                                    type="submit"
                                    disabled={isClaiming || !claimCodeVal.trim()}
                                    className="px-6 py-2.5 bg-[#E83A30] hover:bg-[#d03326] disabled:opacity-50 text-white font-bold rounded-xl whitespace-nowrap transition-all shadow-sm"
                                >
                                    {isClaiming ? 'Claiming...' : 'Claim Room'}
                                </button>
                            </form>
                            {claimMessage && (
                                <p className={`mt-3 text-sm font-bold ${claimMessage.startsWith('✅') ? 'text-green-600' : 'text-red-600'}`}>
                                    {claimMessage}
                                </p>
                            )}
                        </div>

                        {rooms.length === 0 ? (
                            <div className="bg-white p-12 rounded-3xl shadow-sm border border-gray-100 text-center">
                                <Building2 className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                                <h3 className="text-xl font-bold text-gray-900">{isOwner ? 'No Listings Yet' : 'No Saved Rooms'}</h3>
                                <p className="text-gray-500 font-medium mt-2 mb-6">
                                    {isOwner 
                                    ? "Start earning by listing your first room on Kanelijo today." 
                                    : "Explore rooms and tap the heart icon to save them here."}
                                </p>
                                <a href={isOwner ? "/list-room" : "/rooms"} className="inline-block px-8 py-3.5 bg-[#E83A30] hover:bg-[#d03326] shadow-lg shadow-[#E83A30]/20 text-white font-bold rounded-2xl transition-all hover:scale-105 active:scale-95">
                                    {isOwner ? "+ List a Room" : "Find Rooms"}
                                </a>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4">
                                {rooms.map(room => (
                                    <div key={room.id} className="bg-white p-4 sm:p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-5 items-start sm:items-center">
                                        <div 
                                            className="w-full sm:w-36 aspect-video sm:aspect-square rounded-2xl bg-gray-200 bg-cover bg-center flex-shrink-0" 
                                            style={{ backgroundImage: `url(${room.images && room.images.length > 0 ? room.images[0] : "https://via.placeholder.com/300"})` }}
                                        />
                                        <div className="flex-1 min-w-0 w-full">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-xs font-black text-[#E83A30] uppercase tracking-wider">{room.room_type}</span>
                                                {isOwner && (
                                                    <span className={`text-xs font-bold px-2 py-1 rounded border ${room.status === 'Available' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                                                        {room.status || 'Available'}
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="text-lg font-bold text-gray-900 mb-1 truncate">{room.title}</h3>
                                            <p className="text-sm font-medium text-gray-500 truncate mb-3">{room.address}</p>
                                            
                                            <div className="flex items-center justify-between mt-auto">
                                                <div className="text-lg font-black text-gray-900">
                                                    ₹{room.rent_monthly} <span className="text-xs text-gray-500 font-medium line-through align-top">/mo</span>
                                                </div>
                                                
                                                <div className="flex items-center gap-2">
                                                    <a href={`/rooms/${room.id}`} className="px-3 py-1.5 text-sm font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">View</a>
                                                    {isOwner ? (
                                                        <>
                                                            <button 
                                                                onClick={() => setEditingRoom(room)}
                                                                className="px-3 py-1.5 text-sm font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors flex items-center gap-1"
                                                            >
                                                                <Edit3 className="w-4 h-4" /> Edit
                                                            </button>
                                                            <button 
                                                                onClick={() => confirmDeleteRoom(room.id)}
                                                                className="px-3 py-1.5 text-sm font-bold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors flex items-center gap-1"
                                                            >
                                                                <Trash2 className="w-4 h-4" /> Delete
                                                            </button>
                                                            {room.description?.includes('[🚨 GUEST LISTING') && (
                                                                <button 
                                                                    onClick={() => setTransferringRoomId(room.id)}
                                                                    className="px-3 py-1.5 text-sm font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors flex items-center gap-1"
                                                                >
                                                                    <Upload className="w-4 h-4" /> Transfer
                                                                </button>
                                                            )}
                                                        </>
                                                    ) : (
                                                        <button 
                                                            className="px-3 py-1.5 text-sm font-bold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors flex items-center gap-1"
                                                            disabled
                                                        >
                                                            <Shield className="w-4 h-4" /> Saved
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
                {activeTab === 'real-estate' && isOwner && (
                    <div className="animate-in fade-in duration-300">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-black text-gray-900">Manage Real Estate</h2>
                            <Link href="/list-property" className="px-5 py-2.5 bg-gray-900 hover:bg-black text-white font-bold rounded-xl shadow-lg shadow-gray-900/20 active:scale-95 transition-all text-sm flex items-center gap-2">
                                <Plus className="w-4 h-4" /> Add Property
                            </Link>
                        </div>

                        {(!properties || properties.length === 0) ? (
                            <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-100 text-center">
                                <Building2 className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                                <h3 className="text-base font-bold text-gray-900">No Properties Listed</h3>
                                <p className="text-sm text-gray-400 font-medium mt-1 mb-6">
                                    You haven't listed any real estate properties yet.
                                </p>
                                <Link href="/list-property" className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#E83A30] hover:bg-[#d03326] text-white font-black rounded-xl shadow-lg transition-all text-sm">
                                    <Plus className="w-4 h-4" /> List Your First Property
                                </Link>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4">
                                {properties.map((prop: any) => (
                                    <div key={prop.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col sm:flex-row group transition-all hover:shadow-md">
                                        <div className="sm:w-64 h-48 sm:h-auto relative bg-gray-100 flex-shrink-0">
                                            {prop.images && prop.images.length > 0 ? (
                                                <Image src={prop.images[0]} alt={prop.title} layout="fill" objectFit="cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <Building2 className="w-10 h-10 text-gray-300" />
                                                </div>
                                            )}
                                            <div className="absolute top-3 left-3 flex gap-2 flex-col">
                                                <span className={`px-2.5 py-1 text-xs font-black rounded-lg uppercase tracking-wider backdrop-blur-md shadow-sm border ${
                                                    prop.status === 'Available' ? 'bg-green-500/90 text-white border-green-400/50' :
                                                    prop.status === 'Sold' ? 'bg-red-500/90 text-white border-red-400/50' :
                                                    'bg-gray-900/90 text-white border-gray-700/50'
                                                }`}>
                                                    {prop.status}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="p-5 flex-1 flex flex-col justify-between min-w-0">
                                            <div>
                                                <div className="flex justify-between items-start mb-1">
                                                    <h3 className="font-black text-xl text-gray-900 leading-tight truncate pr-4">{prop.title}</h3>
                                                    <div className="text-right">
                                                        <div className="font-black text-[#E83A30] text-lg">₹{prop.price.toLocaleString('en-IN')}</div>
                                                    </div>
                                                </div>
                                                <p className="text-sm text-gray-500 font-medium mb-4 flex items-center gap-1.5 truncate">
                                                    <MapPin className="w-4 h-4" /> {prop.city}, {prop.state}
                                                </p>

                                                {/* Stats */}
                                                <div className="flex gap-4 mb-4">
                                                    <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                                                        <Eye className="w-4 h-4 text-gray-400" />
                                                        <span className="text-sm font-bold text-gray-700">{prop.views || 0}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-gray-100">
                                                <div className="flex items-center gap-2">
                                                    <button 
                                                        onClick={() => setEditingProperty(prop)}
                                                        className="p-2 text-blue-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors group-hover:opacity-100 sm:opacity-0 focus:opacity-100"
                                                        title="Edit Property"
                                                    >
                                                        <Edit3 className="w-5 h-5" />
                                                    </button>
                                                    <button 
                                                        onClick={() => confirmDeleteProperty(prop.id)}
                                                        className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors group-hover:opacity-100 sm:opacity-0 focus:opacity-100"
                                                        title="Delete Property"
                                                    >
                                                        <Trash2 className="w-5 h-5" />
                                                    </button>
                                                </div>
                                                
                                                <div className="flex items-center gap-2">
                                                    <Link 
                                                        href={`/properties/${prop.id}`} 
                                                        className="px-4 py-2 text-sm font-bold text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl transition-colors flex items-center gap-1"
                                                    >
                                                        <Eye className="w-4 h-4" /> View Page
                                                    </Link>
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
                            <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-100 text-center">
                                <MessageSquare className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                                <h3 className="text-base font-bold text-gray-900">{isOwner ? 'No Inquiries Yet' : 'No Inquiries Sent'}</h3>
                                <p className="text-sm text-gray-400 font-medium mt-1">
                                    {isOwner 
                                        ? 'Inquiries from students will appear here.' 
                                        : 'Contact owners from room pages to see them here.'
                                    }
                                </p>
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-50 overflow-hidden">
                                {inquiries.map(inq => (
                                    <div key={inq.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors">
                                        {isOwner ? (
                                            <>
                                                <div className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 overflow-hidden bg-cover bg-center flex-shrink-0" style={{backgroundImage: `url(${inq.student?.profile_image || ''})`}} />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-bold text-gray-900 leading-tight truncate">{inq.student?.full_name || 'A Student'}</p>
                                                    <p className="text-xs text-gray-400 truncate">{inq.room?.title}</p>
                                                </div>
                                                <div className="flex items-center gap-2 flex-shrink-0">
                                                    {inq.student?.phone && (
                                                        <>
                                                            <a href={`tel:${inq.student.phone}`} className="text-xs font-bold text-[#E83A30] hover:underline">Call</a>
                                                            <a href={`https://wa.me/91${inq.student.phone}`} target="_blank" rel="noreferrer" className="text-xs font-bold text-green-600 hover:underline">WhatsApp</a>
                                                        </>
                                                    )}
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <div className="w-9 h-9 rounded-lg bg-gray-100 overflow-hidden bg-cover bg-center flex-shrink-0" style={{backgroundImage: `url(${inq.room?.images?.[0] || ''})`}} />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-bold text-gray-900 truncate">{inq.room?.title}</p>
                                                    <p className="text-xs text-gray-400 truncate">{inq.room?.address}</p>
                                                </div>
                                                <a href={`/rooms/${inq.room_id}`} className="text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg transition-colors flex-shrink-0">View</a>
                                            </>
                                        )}
                                        <span className="text-[10px] text-gray-300 font-medium flex-shrink-0 ml-1">{new Date(inq.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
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
                    <div className="animate-in fade-in duration-300 space-y-6">
                        {/* Analytics Header */}
                        <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-6 md:p-8 rounded-3xl shadow-xl text-white">
                            <div className="flex items-center gap-3 mb-1">
                                <BarChart3 className="w-6 h-6 text-[#F0994E]" />
                                <h2 className="text-2xl font-black">Your Performance</h2>
                            </div>
                            <p className="text-gray-400 text-sm font-medium">Real-time analytics for all your listings</p>
                        </div>

                        {analytics ? (
                            <>
                                {/* KPI Cards */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    {/* Views Card */}
                                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="bg-blue-50 p-3 rounded-xl">
                                                <Eye className="w-6 h-6 text-blue-600" />
                                            </div>
                                            {analytics.weeklyViews > 0 && (
                                                <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                                                    <ArrowUpRight className="w-3 h-3" />
                                                    +{analytics.weeklyViews}
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-3xl font-black text-gray-900">{analytics.totalViews.toLocaleString()}</div>
                                        <div className="text-sm font-bold text-gray-400 mt-1">Total Views</div>
                                        <div className="text-xs text-gray-500 font-medium mt-2 flex items-center gap-1">
                                            <TrendingUp className="w-3 h-3" />
                                            {analytics.weeklyViews} this week
                                        </div>
                                    </div>

                                    {/* Saves Card */}
                                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="bg-red-50 p-3 rounded-xl">
                                                <Heart className="w-6 h-6 text-[#E83A30]" />
                                            </div>
                                            {analytics.weeklySaves > 0 && (
                                                <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                                                    <ArrowUpRight className="w-3 h-3" />
                                                    +{analytics.weeklySaves}
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-3xl font-black text-gray-900">{analytics.totalSaves.toLocaleString()}</div>
                                        <div className="text-sm font-bold text-gray-400 mt-1">Total Saves</div>
                                        <div className="text-xs text-gray-500 font-medium mt-2 flex items-center gap-1">
                                            <TrendingUp className="w-3 h-3" />
                                            {analytics.weeklySaves} this week
                                        </div>
                                    </div>

                                    {/* Inquiries Card */}
                                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="bg-orange-50 p-3 rounded-xl">
                                                <MessageSquare className="w-6 h-6 text-[#F0994E]" />
                                            </div>
                                            {analytics.weeklyInquiries > 0 && (
                                                <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                                                    <ArrowUpRight className="w-3 h-3" />
                                                    +{analytics.weeklyInquiries}
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-3xl font-black text-gray-900">{analytics.totalInquiries.toLocaleString()}</div>
                                        <div className="text-sm font-bold text-gray-400 mt-1">Total Inquiries</div>
                                        <div className="text-xs text-gray-500 font-medium mt-2 flex items-center gap-1">
                                            <TrendingUp className="w-3 h-3" />
                                            {analytics.weeklyInquiries} this week
                                        </div>
                                    </div>
                                </div>

                                {/* Per-Room Breakdown */}
                                {analytics.perRoomStats && analytics.perRoomStats.length > 0 && (
                                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                                        <div className="p-6 border-b border-gray-100">
                                            <h3 className="text-lg font-black text-gray-900 flex items-center gap-2">
                                                <Building2 className="w-5 h-5 text-[#E83A30]" />
                                                Per Room Breakdown
                                            </h3>
                                            <p className="text-sm text-gray-400 font-medium mt-1">How each listing is performing</p>
                                        </div>
                                        <div className="divide-y divide-gray-50">
                                            {analytics.perRoomStats.map((stat: any) => (
                                                <div key={stat.id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors">
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-bold text-gray-900 truncate">{stat.title}</p>
                                                    </div>
                                                    <div className="flex items-center gap-6 flex-shrink-0">
                                                        <div className="text-center">
                                                            <div className="text-base font-black text-gray-900">{stat.views}</div>
                                                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Views</div>
                                                        </div>
                                                        <div className="text-center">
                                                            <div className="text-base font-black text-[#E83A30]">{stat.saves}</div>
                                                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Saves</div>
                                                        </div>
                                                        <div className="text-center">
                                                            <div className="text-base font-black text-[#F0994E]">{stat.inquiries}</div>
                                                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Inquiries</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Pro Insight Banner */}
                                <div className="bg-gradient-to-r from-[#E83A30]/10 to-[#F0994E]/10 border border-[#E83A30]/20 p-6 rounded-2xl">
                                    <div className="flex items-start gap-3">
                                        <div className="bg-gradient-to-r from-[#E83A30] to-[#F0994E] p-2 rounded-lg text-white flex-shrink-0">
                                            <TrendingUp className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900 text-sm">Pro Insight</h4>
                                            <p className="text-xs text-gray-600 font-medium mt-1">
                                                People are actively searching for rooms on Kanelijo. Add high-quality photos and detailed descriptions to increase your views and get more inquiries.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="bg-white p-12 rounded-3xl shadow-sm border border-gray-100 text-center">
                                <BarChart3 className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                                <h3 className="text-xl font-bold text-gray-900">No Analytics Yet</h3>
                                <p className="text-gray-500 font-medium mt-2 mb-6">
                                    List your first room to start seeing real-time performance data.
                                </p>
                                <a href="/list-room" className="inline-block px-8 py-3.5 bg-[#E83A30] hover:bg-[#d03326] shadow-lg shadow-[#E83A30]/20 text-white font-bold rounded-2xl transition-all hover:scale-105 active:scale-95">
                                    + List a Room
                                </a>
                            </div>
                        )}
                    </div>
                )}

                {/* ZenZa Moderation Tab */}
                {activeTab === 'zenza' && (
                    <ZenZaModerationTab />
                )}

                {/* Mobile Logout Button (At the very bottom of the workspace) */}
                <div className="md:hidden mt-12 bg-white rounded-3xl p-4 shadow-sm border border-gray-100 text-center">
                    <form action="/auth/signout" method="post">
                        <button 
                            type="submit"
                            className="w-full flex justify-center items-center gap-3 px-5 py-3.5 text-red-500 font-bold hover:bg-red-50 rounded-xl transition-all"
                        >
                            <LogOut className="w-5 h-5" /> Sign Out
                        </button>
                    </form>
                </div>
            </div>

            {/* Modals */}
            {editingRoom && (
                <EditRoomModal 
                    room={editingRoom} 
                    onClose={() => setEditingRoom(null)}
                    onUpdate={(updatedRoom: any) => {
                        setEditingRoom(null)
                        window.location.reload()
                    }}
                />
            )}

            {/* Transfer Ownership Modal */}
            {transferringRoomId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl relative">
                        <button 
                            onClick={() => { setTransferringRoomId(null); setTransferOwnerId(''); }} 
                            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors"
                        >
                            <Trash2 className="w-5 h-5 hidden" />
                            <span className="text-xl leading-none">&times;</span>
                        </button>
                        
                        <h2 className="text-xl font-black text-gray-900 mb-2 flex items-center gap-2">
                            <Upload className="w-6 h-6 text-purple-600" /> Transfer Ownership
                        </h2>
                        <p className="text-sm text-gray-500 font-medium mb-6">Assign this guest listing to a real user by entering their exact User ID (UUID) from Supabase.</p>
                        
                        <form onSubmit={handleTransferOwnership}>
                            <div className="mb-4">
                                <label className="block text-sm font-bold text-gray-700 mb-2">New Owner's User ID (UUID)</label>
                                <input 
                                    type="text" 
                                    value={transferOwnerId}
                                    onChange={(e) => setTransferOwnerId(e.target.value)}
                                    placeholder="e.g. 123e4567-e89b-12d3-a456-426614174000"
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    required
                                />
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button 
                                    type="button" 
                                    onClick={() => { setTransferringRoomId(null); setTransferOwnerId(''); }}
                                    className="px-5 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit"
                                    disabled={isTransferring || !transferOwnerId.trim()}
                                    className="px-5 py-2.5 text-sm font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl transition-colors disabled:opacity-50"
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
