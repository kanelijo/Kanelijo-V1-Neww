'use client'

import { useState, useRef, useEffect } from 'react'
import { User, Home, MessageSquare, Shield, Upload, Camera, Building2, Trash2, Edit3, ChevronDown, CheckCircle2, Calendar } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { updateProfile, deleteRoom, updateRoomStatus } from './actions'
import EditRoomModal from './EditRoomModal'
import BookingsTab from '@/components/dashboard/BookingsTab'
import MessagesTab from '@/components/dashboard/MessagesTab'
import Image from 'next/image'

interface DashboardClientProps {
    userEmail: string;
    profile: any;
    rooms: any[];
    inquiries: any[];
    isOwner: boolean;
    message?: string;
}

export default function DashboardClient({ userEmail, profile, rooms, inquiries, isOwner, message }: DashboardClientProps) {
    const supabase = createClient()
    const [activeTab, setActiveTab] = useState<'profile' | 'properties' | 'inquiries' | 'bookings' | 'messages'>('profile')
    
    // Profile State
    const [fullName, setFullName] = useState(profile?.full_name || '')
    const [phone, setPhone] = useState(profile?.phone || '')
    const [avatarUrl, setAvatarUrl] = useState(profile?.profile_image || '')
    const [isSaving, setIsSaving] = useState(false)
    const [saveMessage, setSaveMessage] = useState(message || '')
    const [editingRoom, setEditingRoom] = useState<any>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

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

    return (
        <div className="flex flex-col md:flex-row gap-8">
            
            {/* Sidebar Tabs */}
            <div className="w-full md:w-64 flex-shrink-0 space-y-2">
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
                        <Home className="w-5 h-5" /> {isOwner ? 'Properties' : 'Saved Rooms'}
                    </span>
                    {rooms.length > 0 && (
                        <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === 'properties' ? 'bg-gray-700 text-white' : 'bg-gray-100'}`}>
                            {rooms.length}
                        </span>
                    )}
                </button>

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

                <button 
                    onClick={() => setActiveTab('messages')}
                    className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl font-bold transition-all ${activeTab === 'messages' ? 'bg-gray-900 text-white shadow-lg' : 'bg-white text-gray-500 hover:bg-gray-100 hover:text-gray-900 shadow-sm border border-gray-100'}`}
                >
                    <span className="flex items-center gap-3">
                        <MessageSquare className="w-5 h-5" /> Inbox
                    </span>
                </button>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 w-full max-w-4xl">
                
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
                                        onChange={(e) => setPhone(e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#E83A30] font-medium"
                                        placeholder="10 digit number"
                                        required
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
                        {rooms.length === 0 ? (
                            <div className="bg-white p-12 rounded-3xl shadow-sm border border-gray-100 text-center">
                                <Building2 className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                                <h3 className="text-xl font-bold text-gray-900">{isOwner ? 'No Listings Yet' : 'No Saved Rooms'}</h3>
                                <p className="text-gray-500 font-medium mt-2 mb-6">
                                    {isOwner 
                                    ? "Start earning by listing your first room on Kanelijo today." 
                                    : "Explore rooms and tap the heart icon to save them here."}
                                </p>
                                <a href={isOwner ? "/list-room" : "/rooms"} className="inline-block px-8 py-3.5 bg-gradient-to-r from-[#E83A30] to-[#F0994E] shadow-lg shadow-[#E83A30]/20 text-white font-bold rounded-2xl hover:opacity-90 transition-all hover:scale-105 active:scale-95">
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


                {/* --- INQUIRIES TAB --- */}
                {activeTab === 'inquiries' && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {inquiries.length === 0 ? (
                            <div className="bg-white p-12 rounded-3xl shadow-sm border border-gray-100 text-center">
                                <MessageSquare className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                                <h3 className="text-xl font-bold text-gray-900">{isOwner ? 'No Inquiries Yet' : 'No Inquiries Sent'}</h3>
                                <p className="text-gray-500 font-medium mt-2">
                                    {isOwner 
                                        ? 'When students click "Contact Owner" on your listings, they will appear here.' 
                                        : 'Start exploring rooms and contact owners to see your inquiries here.'
                                    }
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4">
                                {inquiries.map(inq => (
                                    <div key={inq.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-start sm:items-center gap-4 hover:shadow-md transition-all hover:scale-[1.01] cursor-default">
                                        {isOwner ? (
                                            <>
                                                <div className="w-14 h-14 rounded-full bg-gray-100 border border-gray-200 overflow-hidden bg-cover bg-center flex-shrink-0" style={{backgroundImage: `url(${inq.student?.profile_image || 'https://via.placeholder.com/150'})`}} />
                                                <div className="flex-1">
                                                    <p className="text-xs font-bold text-gray-500 mb-1">
                                                        Inquired about: <span className="text-blue-600">{inq.room?.title}</span>
                                                    </p>
                                                    <h4 className="text-lg font-bold text-gray-900">{inq.student?.full_name || 'A Student'}</h4>
                                                    <div className="flex items-center gap-4 mt-2">
                                                        <a href={`tel:${inq.student?.phone}`} className="text-sm font-bold text-[#E83A30] flex items-center gap-1 hover:underline">
                                                            📞 {inq.student?.phone || 'No phone provided'}
                                                        </a>
                                                        <a 
                                                            href={`https://wa.me/91${inq.student?.phone}`}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="text-sm font-bold text-green-600 flex items-center gap-1 hover:underline"
                                                        >
                                                            WhatsApp
                                                        </a>
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <div className="w-16 h-16 rounded-2xl bg-gray-100 overflow-hidden bg-cover bg-center flex-shrink-0" style={{backgroundImage: `url(${inq.room?.images?.[0] || 'https://via.placeholder.com/150'})`}} />
                                                <div className="flex-1">
                                                    <p className="text-xs font-black text-blue-600 uppercase tracking-wider mb-1">Inquiry Sent</p>
                                                    <h4 className="text-lg font-bold text-gray-900">{inq.room?.title}</h4>
                                                    <p className="text-sm text-gray-500 font-medium">{inq.room?.address}</p>
                                                </div>
                                                <div className="hidden sm:block">
                                                    <a href={`/rooms/${inq.room_id}`} className="px-5 py-2.5 bg-gradient-to-r from-[#E83A30] to-[#F0994E] shadow-md shadow-[#E83A30]/20 text-white font-bold rounded-xl hover:opacity-90 transition-all inline-block hover:scale-105 active:scale-95">
                                                        View Room
                                                    </a>
                                                </div>
                                            </>
                                        )}
                                        <div className="text-xs font-bold text-gray-400 self-start sm:self-center bg-gray-50 px-3 py-1 rounded-full">
                                            {new Date(inq.created_at).toLocaleDateString()}
                                        </div>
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

                {/* --- MESSAGES TAB --- */}
                {activeTab === 'messages' && (
                    <MessagesTab userId={profile.id} />
                )}
            </div>

            {/* Modals */}
            {editingRoom && (
                <EditRoomModal
                    room={editingRoom}
                    onClose={() => setEditingRoom(null)}
                    onSuccess={(updatedRoom) => {
                        setEditingRoom(null)
                        setSaveMessage('Room updated successfully!')
                        setTimeout(() => setSaveMessage(''), 3000)
                    }}
                />
            )}
        </div>
    )
}
