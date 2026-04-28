'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, Pencil, Grid3X3, Folder, Info, Instagram, Youtube, Globe, Phone, ExternalLink, Settings } from 'lucide-react'
import ConnectButton from '@/components/network/ConnectButton'
import ShareModal from '@/components/network/ShareModal'
import ZenZaBottomNav from '@/components/network/ZenZaBottomNav'

interface ProfileClientProps {
    profile: any
    isOwner: boolean
    currentUserId?: string
    followers: number
    following: number
    postCount: number
    posts: any[]
    followersList: any[]
    followingList: any[]
}

export default function ProfileClient({ profile, isOwner, currentUserId, followers, following, postCount, posts, followersList, followingList }: ProfileClientProps) {
    const [activeTab, setActiveTab] = useState<'grid' | 'projects' | 'about'>('grid')
    const [showShare, setShowShare] = useState(false)
    const [showImageModal, setShowImageModal] = useState(false)
    const [showContactMenu, setShowContactMenu] = useState(false)
    const [showConnectionsModal, setShowConnectionsModal] = useState<'followers' | 'following' | null>(null)

    const roleParts = profile.role_category?.split(' — ') || []

    return (
        <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0A0A0A] pb-20">
            {/* Top Bar */}
            <div className="sticky top-0 z-40 bg-white/80 dark:bg-[#1A1A1A]/80 backdrop-blur-xl border-b border-gray-100 dark:border-[#363636]">
                <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
                    <Link href="/network/feed" className="p-1 text-gray-500 hover:text-gray-900 dark:text-gray-400">
                        <ChevronLeft className="w-6 h-6" />
                    </Link>
                    <h1 className="text-sm font-bold text-gray-900 dark:text-white">
                        {profile.username ? `@${profile.username}` : profile.full_name}
                    </h1>
                    {isOwner ? (
                        <div className="relative">
                            <button onClick={() => setShowContactMenu(!showContactMenu)} className="p-1 text-gray-500 hover:text-gray-900 dark:text-gray-400">
                                <Settings className="w-5 h-5" />
                            </button>
                            {showContactMenu && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setShowContactMenu(false)} />
                                    <div className="absolute top-full mt-2 right-0 z-50 bg-white dark:bg-[#1A1A1A] border border-gray-100 dark:border-[#363636] rounded-2xl shadow-xl overflow-hidden min-w-[200px] py-2">
                                        <Link href="/network/join" className="flex items-center gap-3 w-full px-4 py-3 text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#262626] transition-colors" onClick={() => setShowContactMenu(false)}>
                                            <Pencil className="w-4 h-4" /> Edit Profile
                                        </Link>
                                        <a href="mailto:support@kanelijo.com" className="flex items-center gap-3 w-full px-4 py-3 text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#262626] transition-colors" onClick={() => setShowContactMenu(false)}>
                                            <Phone className="w-4 h-4" /> Contact Kanelijo
                                        </a>
                                        <Link href="/feedback" className="flex items-center gap-3 w-full px-4 py-3 text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#262626] transition-colors" onClick={() => setShowContactMenu(false)}>
                                            <Info className="w-4 h-4" /> Feedback
                                        </Link>
                                    </div>
                                </>
                            )}
                        </div>
                    ) : (
                        <div className="relative">
                            <button onClick={() => setShowContactMenu(!showContactMenu)} className="p-1 text-gray-500 hover:text-gray-900 dark:text-gray-400">
                                <Info className="w-5 h-5" />
                            </button>
                            {showContactMenu && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setShowContactMenu(false)} />
                                    <div className="absolute top-full mt-2 right-0 z-50 bg-white dark:bg-[#1A1A1A] border border-gray-100 dark:border-[#363636] rounded-2xl shadow-xl overflow-hidden min-w-[200px] py-2">
                                        <a href="mailto:support@kanelijo.com" className="flex items-center gap-3 w-full px-4 py-3 text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#262626] transition-colors" onClick={() => setShowContactMenu(false)}>
                                            <Phone className="w-4 h-4" /> Contact Kanelijo
                                        </a>
                                        <Link href="/feedback" className="flex items-center gap-3 w-full px-4 py-3 text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#262626] transition-colors" onClick={() => setShowContactMenu(false)}>
                                            <Info className="w-4 h-4" /> Feedback
                                        </Link>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="max-w-lg mx-auto px-4">
                {/* Profile Header */}
                <div className="pt-6 pb-4">
                    <div className="flex items-start gap-6">
                        {/* Avatar */}
                        <div onClick={() => profile.avatar_url && setShowImageModal(true)} className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gray-100 dark:bg-[#262626] overflow-hidden flex-shrink-0 ring-2 ring-gray-200 dark:ring-[#363636] ${profile.avatar_url ? 'cursor-pointer' : ''}`}>
                            {profile.avatar_url ? (
                                <img src={profile.avatar_url} className="w-full h-full object-cover" alt={profile.full_name} />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-3xl font-black text-gray-300 dark:text-gray-600">
                                    {profile.full_name?.charAt(0)?.toUpperCase()}
                                </div>
                            )}
                        </div>

                        {/* Stats */}
                        <div className="flex-1 flex justify-around pt-2">
                            <div className="text-center">
                                <p className="text-lg font-black text-gray-900 dark:text-white">{postCount}</p>
                                <p className="text-xs text-gray-500 font-medium">Posts</p>
                            </div>
                            <div className="text-center cursor-pointer" onClick={() => setShowConnectionsModal('followers')}>
                                <p className="text-lg font-black text-gray-900 dark:text-white">{followers}</p>
                                <p className="text-xs text-gray-500 font-medium">Followers</p>
                            </div>
                            <div className="text-center cursor-pointer" onClick={() => setShowConnectionsModal('following')}>
                                <p className="text-lg font-black text-gray-900 dark:text-white">{following}</p>
                                <p className="text-xs text-gray-500 font-medium">Following</p>
                            </div>
                        </div>
                    </div>

                    {/* Name & Bio */}
                    <div className="mt-4">
                        <h2 className="text-base font-black text-gray-900 dark:text-white">{profile.full_name}</h2>
                        {roleParts.length > 0 && (
                            <p className="text-sm text-[#E8623A] font-bold mt-0.5">
                                {roleParts[0]}{roleParts[1] ? ` · ${roleParts[1]}` : ''}
                            </p>
                        )}
                        {profile.bio && <p className="text-sm text-gray-700 dark:text-gray-300 mt-2 whitespace-pre-wrap font-medium">{profile.bio}</p>}
                        {profile.looking_for && (
                            <p className="text-sm mt-1"><span className="text-gray-400 font-bold">Looking for:</span> <span className="text-gray-600 dark:text-gray-300 font-medium">{profile.looking_for}</span></p>
                        )}

                        {/* Social Links inline */}
                        <div className="flex flex-wrap items-center gap-3 mt-2">
                            {profile.portfolio_url && (
                                <a href={profile.portfolio_url} target="_blank" rel="noopener" className="flex items-center gap-1 text-xs text-blue-500 font-bold hover:underline">
                                    <Globe className="w-3 h-3" /> Website
                                </a>
                            )}
                            {profile.instagram_handle && (
                                <a href={`https://instagram.com/${profile.instagram_handle.replace('@', '')}`} target="_blank" rel="noopener" className="flex items-center gap-1 text-xs text-pink-500 font-bold hover:underline">
                                    <Instagram className="w-3 h-3" /> {profile.instagram_handle}
                                </a>
                            )}
                            {profile.youtube_url && (
                                <a href={profile.youtube_url} target="_blank" rel="noopener" className="flex items-center gap-1 text-xs text-red-500 font-bold hover:underline">
                                    <Youtube className="w-3 h-3" /> YouTube
                                </a>
                            )}
                        </div>
                    </div>

                    {/* Skills */}
                    {profile.skills?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                            {profile.skills.map((skill: string) => (
                                <span key={skill} className="px-2.5 py-1 bg-gray-100 dark:bg-[#262626] text-gray-600 dark:text-gray-400 text-xs font-bold rounded-lg">{skill}</span>
                            ))}
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-2 mt-4">
                        {isOwner ? (
                            <>
                                <Link href="/network/join" className="flex-1 flex items-center justify-center py-1.5 bg-gray-100 dark:bg-[#363636] text-gray-900 dark:text-white rounded-lg text-[13px] font-bold hover:bg-gray-200 dark:hover:bg-[#404040] transition-colors">
                                    Edit profile
                                </Link>
                                <button onClick={() => setShowShare(true)} className="flex-1 flex items-center justify-center py-1.5 bg-gray-100 dark:bg-[#363636] text-gray-900 dark:text-white rounded-lg text-[13px] font-bold hover:bg-gray-200 dark:hover:bg-[#404040] transition-colors">
                                    Share profile
                                </button>
                            </>
                        ) : (
                            <>
                                <div className="flex-1">
                                    <ConnectButton targetUserId={profile.user_id} currentUserId={currentUserId} className="w-full justify-center !py-1.5 !text-[13px] !rounded-lg" />
                                </div>
                                <Link href={`/network/messages/${profile.user_id}`} className="flex-1 flex items-center justify-center py-1.5 bg-gray-100 dark:bg-[#363636] text-gray-900 dark:text-white rounded-lg text-[13px] font-bold hover:bg-gray-200 dark:hover:bg-[#404040] transition-colors">
                                    Message
                                </Link>
                                <button onClick={() => setShowShare(true)} className="px-3 py-1.5 bg-gray-100 dark:bg-[#363636] text-gray-900 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-[#404040] transition-colors flex items-center justify-center">
                                    <ExternalLink className="w-4 h-4" />
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-200 dark:border-[#363636] mt-2">
                    {[
                        { key: 'grid', icon: <Grid3X3 className="w-5 h-5" /> },
                        { key: 'projects', icon: <Folder className="w-5 h-5" /> },
                        { key: 'about', icon: <Info className="w-5 h-5" /> },
                    ].map(tab => (
                        <button key={tab.key} onClick={() => setActiveTab(tab.key as any)} className={`flex-1 flex items-center justify-center py-3 transition-colors ${activeTab === tab.key ? 'text-gray-900 dark:text-white border-b-2 border-gray-900 dark:border-white' : 'text-gray-400'}`}>
                            {tab.icon}
                        </button>
                    ))}
                </div>

                {/* Grid Tab */}
                {activeTab === 'grid' && (
                    <div className="mt-1">
                        {posts.length > 0 ? (
                            <div className="grid grid-cols-3 gap-0.5">
                                {posts.map(post => (
                                    <div key={post.id} className="aspect-square bg-gray-100 dark:bg-[#262626] relative overflow-hidden">
                                        {post.images?.[0] ? (
                                            <img src={post.images[0]} className="w-full h-full object-cover" alt="" loading="lazy" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center p-2">
                                                <p className="text-[10px] text-gray-400 text-center line-clamp-4 font-medium">{post.content}</p>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-16 text-center">
                                <p className="text-gray-400 font-bold text-sm">No posts yet</p>
                                {isOwner && <Link href="/network/feed" className="text-[#E8623A] text-sm font-bold mt-2 inline-block">Create your first post</Link>}
                            </div>
                        )}
                    </div>
                )}

                {/* Projects Tab */}
                {activeTab === 'projects' && (
                    <div className="py-16 text-center">
                        <Folder className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-400 font-bold text-sm">Projects coming soon</p>
                    </div>
                )}

                {/* About Tab */}
                {activeTab === 'about' && (
                    <div className="py-6 space-y-6">
                        {profile.bio && (
                            <div>
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">About</h3>
                                <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-medium">{profile.bio}</p>
                            </div>
                        )}
                        {profile.looking_for && (
                            <div>
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Looking For</h3>
                                <p className="text-sm text-gray-700 dark:text-gray-300 font-medium">{profile.looking_for}</p>
                            </div>
                        )}
                        {profile.skills?.length > 0 && (
                            <div>
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Skills</h3>
                                <div className="flex flex-wrap gap-2">
                                    {profile.skills.map((s: string) => <span key={s} className="px-3 py-1.5 bg-gray-100 dark:bg-[#262626] text-gray-600 dark:text-gray-400 text-xs font-bold rounded-xl">{s}</span>)}
                                </div>
                            </div>
                        )}
                        <div>
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Socials</h3>
                            <div className="space-y-2">
                                {profile.whatsapp_number && (
                                    <a href={`https://wa.me/${profile.whatsapp_number}`} target="_blank" rel="noopener" className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-[#262626] rounded-xl hover:bg-gray-100 transition-colors">
                                        <Phone className="w-5 h-5 text-green-500" />
                                        <span className="text-sm font-bold text-gray-700 dark:text-gray-300">WhatsApp</span>
                                        <ExternalLink className="w-4 h-4 text-gray-400 ml-auto" />
                                    </a>
                                )}
                                {profile.instagram_handle && (
                                    <a href={`https://instagram.com/${profile.instagram_handle.replace('@', '')}`} target="_blank" rel="noopener" className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-[#262626] rounded-xl hover:bg-gray-100 transition-colors">
                                        <Instagram className="w-5 h-5 text-pink-500" />
                                        <span className="text-sm font-bold text-gray-700 dark:text-gray-300">{profile.instagram_handle}</span>
                                        <ExternalLink className="w-4 h-4 text-gray-400 ml-auto" />
                                    </a>
                                )}
                                {profile.youtube_url && (
                                    <a href={profile.youtube_url} target="_blank" rel="noopener" className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-[#262626] rounded-xl hover:bg-gray-100 transition-colors">
                                        <Youtube className="w-5 h-5 text-red-500" />
                                        <span className="text-sm font-bold text-gray-700 dark:text-gray-300">YouTube</span>
                                        <ExternalLink className="w-4 h-4 text-gray-400 ml-auto" />
                                    </a>
                                )}
                                {profile.portfolio_url && (
                                    <a href={profile.portfolio_url} target="_blank" rel="noopener" className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-[#262626] rounded-xl hover:bg-gray-100 transition-colors">
                                        <Globe className="w-5 h-5 text-blue-500" />
                                        <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Portfolio</span>
                                        <ExternalLink className="w-4 h-4 text-gray-400 ml-auto" />
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <ShareModal isOpen={showShare} onClose={() => setShowShare(false)} shareType="profile" shareId={profile.user_id} currentUserId={currentUserId} />
            <ZenZaBottomNav />

            {/* Image Fullscreen Modal */}
            {showImageModal && profile.avatar_url && (
                <div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setShowImageModal(false)}>
                    <img src={profile.avatar_url} className="max-w-full max-h-full rounded-2xl object-contain shadow-2xl" alt={profile.full_name} />
                </div>
            )}

            {/* Connections Modal */}
            {showConnectionsModal && (
                <div className="fixed inset-0 z-[100] bg-black/60 flex items-end sm:items-center justify-center sm:p-4 backdrop-blur-sm transition-opacity" onClick={() => setShowConnectionsModal(null)}>
                    <div className="bg-white dark:bg-[#1A1A1A] w-full sm:max-w-md h-[80vh] sm:h-[70vh] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom-8 sm:slide-in-from-bottom-4" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-[#363636] sticky top-0 bg-white/80 dark:bg-[#1A1A1A]/80 backdrop-blur-xl z-10">
                            <h3 className="text-lg font-black text-gray-900 dark:text-white capitalize">{showConnectionsModal}</h3>
                            <button onClick={() => setShowConnectionsModal(null)} className="p-2 bg-gray-100 dark:bg-[#262626] rounded-full text-gray-500 hover:text-gray-900 transition-colors">
                                <ChevronLeft className="w-5 h-5 -rotate-90" />
                            </button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-4">
                            {showConnectionsModal === 'followers' && (
                                followersList.length > 0 ? (
                                    <div className="space-y-4">
                                        {followersList.map(p => (
                                            <Link key={p.user_id} href={`/network/profile/${p.user_id}`} className="flex items-center gap-3 p-2 hover:bg-gray-50 dark:hover:bg-[#262626] rounded-xl transition-colors" onClick={() => setShowConnectionsModal(null)}>
                                                <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-[#363636] overflow-hidden flex-shrink-0">
                                                    {p.avatar_url ? <img src={p.avatar_url} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold">{p.full_name?.charAt(0)}</div>}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{p.full_name}</p>
                                                    <p className="text-xs text-gray-500 truncate">{p.role_category?.split(' — ')[0]}</p>
                                                </div>
                                                {currentUserId && p.user_id !== currentUserId && (
                                                    <div onClick={e => e.preventDefault()}><ConnectButton targetUserId={p.user_id} currentUserId={currentUserId} size="sm" /></div>
                                                )}
                                            </Link>
                                        ))}
                                    </div>
                                ) : <div className="text-center py-20 text-gray-500 font-medium">No followers yet.</div>
                            )}

                            {showConnectionsModal === 'following' && (
                                followingList.length > 0 ? (
                                    <div className="space-y-4">
                                        {followingList.map(p => (
                                            <Link key={p.user_id} href={`/network/profile/${p.user_id}`} className="flex items-center gap-3 p-2 hover:bg-gray-50 dark:hover:bg-[#262626] rounded-xl transition-colors" onClick={() => setShowConnectionsModal(null)}>
                                                <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-[#363636] overflow-hidden flex-shrink-0">
                                                    {p.avatar_url ? <img src={p.avatar_url} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold">{p.full_name?.charAt(0)}</div>}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{p.full_name}</p>
                                                    <p className="text-xs text-gray-500 truncate">{p.role_category?.split(' — ')[0]}</p>
                                                </div>
                                                {currentUserId && p.user_id !== currentUserId && (
                                                    <div onClick={e => e.preventDefault()}><ConnectButton targetUserId={p.user_id} currentUserId={currentUserId} size="sm" /></div>
                                                )}
                                            </Link>
                                        ))}
                                    </div>
                                ) : <div className="text-center py-20 text-gray-500 font-medium">Not following anyone.</div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
