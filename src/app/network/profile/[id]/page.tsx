import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, Briefcase, Instagram, Youtube, Globe, Phone, ExternalLink, Pencil, MessageSquare } from 'lucide-react'
import DeleteProfileButton from '@/components/network/DeleteProfileButton'

export const dynamic = 'force-dynamic'

export default async function PublicProfilePage({ params }: { params: { id: string } }) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: profile } = await supabase.from('network_profiles').select('*').eq('user_id', params.id).single()

    if (!profile) return (
        <div className="min-h-screen bg-[#FAFAFA] pt-32 pb-20 text-center">
            <h1 className="text-2xl font-black text-gray-900">Profile Not Found</h1>
            <Link href="/network/discover" className="text-orange-500 font-bold mt-4 inline-block">Go back to Directory</Link>
        </div>
    )

    const isOwner = user.id === profile.user_id

    return (
        <div className="min-h-screen bg-[#FAFAFA] pt-20 pb-20">
            <div className="max-w-3xl mx-auto px-4 py-8">
                
                {/* Top Nav: Back button on the left, Action buttons on the right */}
                <div className="flex items-center justify-between mb-6">
                    <Link href="/network/discover" className="inline-flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-gray-900 transition-colors">
                        <ChevronLeft className="w-4 h-4" /> Back to Directory
                    </Link>

                    {isOwner ? (
                        <div className="flex items-center gap-2">
                            <DeleteProfileButton />
                            <Link href="/network/join" className="inline-flex items-center gap-2 bg-gray-900 hover:bg-black text-white px-4 py-2 rounded-xl text-sm font-bold transition-colors">
                                <Pencil className="w-4 h-4" /> Edit Profile
                            </Link>
                        </div>
                    ) : (
                        <Link href={`/network/messages/${profile.user_id}`} className="inline-flex items-center gap-2 bg-[#E83A30] hover:bg-[#d03326] text-white px-5 py-2 rounded-xl text-sm font-bold transition-colors shadow-sm">
                            <MessageSquare className="w-4 h-4" /> Message
                        </Link>
                    )}
                </div>

                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    {/* Header */}
                    <div className="bg-gray-900 p-8 pb-20 relative">
                        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-orange-500 via-transparent to-transparent"></div>
                        <h1 className="text-2xl font-black text-white relative z-10">{isOwner ? "Your Profile" : "Founder Profile"}</h1>
                    </div>
                    
                    {/* Avatar overlapping */}
                    <div className="px-8 -mt-12 relative z-10 flex items-end justify-between">
                        <div className="w-24 h-24 rounded-3xl bg-white border-4 border-white shadow-lg overflow-hidden">
                            {profile.avatar_url ? (
                                <img src={profile.avatar_url} className="w-full h-full object-cover" alt={profile.full_name} />
                            ) : (
                                <div className="w-full h-full bg-orange-100 flex items-center justify-center text-orange-600 font-black text-3xl">
                                    {profile.full_name?.charAt(0).toUpperCase()}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="p-8 pt-4">
                        <h2 className="text-2xl font-black text-gray-900">{profile.full_name}</h2>
                        <span className="inline-block mt-1 px-3 py-1 bg-gray-900 text-white text-xs uppercase font-black tracking-widest rounded-lg">
                            {profile.role_category}
                        </span>

                        {/* Bio */}
                        <div className="mt-6">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Bio</h3>
                            <p className="text-gray-700 leading-relaxed">{profile.bio}</p>
                        </div>

                        {/* Looking For */}
                        {profile.looking_for && (
                            <div className="mt-6 p-4 bg-orange-50 rounded-2xl border border-orange-100">
                                <div className="flex items-center gap-2 mb-1">
                                    <Briefcase className="w-4 h-4 text-orange-500" />
                                    <span className="text-xs font-bold text-orange-800 uppercase tracking-wider">Looking For</span>
                                </div>
                                <p className="text-orange-700 font-medium">{profile.looking_for}</p>
                            </div>
                        )}

                        {/* Skills */}
                        {profile.skills && profile.skills.length > 0 && (
                            <div className="mt-6">
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Skills</h3>
                                <div className="flex flex-wrap gap-2">
                                    {profile.skills.map((skill: string, i: number) => (
                                        <span key={i} className="px-3 py-1.5 bg-gray-100 text-gray-700 text-sm font-bold rounded-lg">{skill}</span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Social Links */}
                        <div className="mt-8 pt-6 border-t border-gray-100">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Contact & Social</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {profile.whatsapp_number && (
                                    <a href={`https://wa.me/${profile.whatsapp_number.replace(/[^0-9]/g,'')}`} target="_blank" rel="noopener noreferrer"
                                        className="flex items-center gap-3 p-3 bg-green-50 rounded-xl border border-green-100 hover:bg-green-100 transition-colors group">
                                        <Phone className="w-5 h-5 text-green-600" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-bold text-green-800 uppercase tracking-wider">WhatsApp</p>
                                            <p className="text-sm font-medium text-green-700 truncate">{profile.whatsapp_number}</p>
                                        </div>
                                        <ExternalLink className="w-4 h-4 text-green-400 group-hover:text-green-600" />
                                    </a>
                                )}
                                {profile.instagram_handle && (
                                    <a href={`https://instagram.com/${profile.instagram_handle.replace('@','')}`} target="_blank" rel="noopener noreferrer"
                                        className="flex items-center gap-3 p-3 bg-pink-50 rounded-xl border border-pink-100 hover:bg-pink-100 transition-colors group">
                                        <Instagram className="w-5 h-5 text-pink-600" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-bold text-pink-800 uppercase tracking-wider">Instagram</p>
                                            <p className="text-sm font-medium text-pink-700 truncate">{profile.instagram_handle}</p>
                                        </div>
                                        <ExternalLink className="w-4 h-4 text-pink-400 group-hover:text-pink-600" />
                                    </a>
                                )}
                                {profile.linkedin_url && (
                                    <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer"
                                        className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl border border-blue-100 hover:bg-blue-100 transition-colors group">
                                        <span className="font-serif font-black text-lg text-[#0A66C2]">in</span>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-bold text-blue-800 uppercase tracking-wider">LinkedIn</p>
                                            <p className="text-sm font-medium text-blue-700 truncate">{profile.linkedin_url}</p>
                                        </div>
                                        <ExternalLink className="w-4 h-4 text-blue-400 group-hover:text-blue-600" />
                                    </a>
                                )}
                                {profile.youtube_url && (
                                    <a href={profile.youtube_url} target="_blank" rel="noopener noreferrer"
                                        className="flex items-center gap-3 p-3 bg-red-50 rounded-xl border border-red-100 hover:bg-red-100 transition-colors group">
                                        <Youtube className="w-5 h-5 text-red-600" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-bold text-red-800 uppercase tracking-wider">YouTube</p>
                                            <p className="text-sm font-medium text-red-700 truncate">{profile.youtube_url}</p>
                                        </div>
                                        <ExternalLink className="w-4 h-4 text-red-400 group-hover:text-red-600" />
                                    </a>
                                )}
                                {profile.portfolio_url && (
                                    <a href={profile.portfolio_url} target="_blank" rel="noopener noreferrer"
                                        className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-200 hover:bg-gray-100 transition-colors group sm:col-span-2">
                                        <Globe className="w-5 h-5 text-gray-600" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Website / Portfolio</p>
                                            <p className="text-sm font-medium text-gray-700 truncate">{profile.portfolio_url}</p>
                                        </div>
                                        <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
