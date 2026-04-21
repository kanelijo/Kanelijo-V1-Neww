'use client'

import { Briefcase, MessageSquare, Globe, Instagram, Youtube } from 'lucide-react'
import Link from 'next/link'

interface TalentCardProps {
    profile: {
        id: string
        user_id: string
        full_name: string
        role_category: string
        bio: string
        skills: string[]
        looking_for: string
        avatar_url: string
        linkedin_url: string
        portfolio_url: string
        instagram_handle: string
        youtube_url: string
        whatsapp_number: string
    }
}

export default function TalentCard({ profile }: TalentCardProps) {
    return (
        <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 transition-all flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 border border-gray-200">
                    {profile.avatar_url ? (
                        <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold text-lg">
                            {profile.full_name?.charAt(0).toUpperCase()}
                        </div>
                    )}
                </div>
                <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 leading-tight truncate text-base">{profile.full_name}</h3>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mt-0.5">
                        {profile.role_category || 'Founder'}
                    </p>
                </div>
            </div>

            {/* Bio (Truncated) */}
            <p className="text-gray-600 text-sm leading-snug line-clamp-2 mb-3">
                {profile.bio || "Building something new."}
            </p>

            {/* Skills */}
            {profile.skills && profile.skills.length > 0 && (
                <div className="mb-4 flex flex-wrap gap-1.5">
                    {profile.skills.slice(0, 3).map((skill, idx) => (
                        <span key={idx} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] font-semibold border border-gray-200 rounded">
                            {skill}
                        </span>
                    ))}
                    {profile.skills.length > 3 && (
                        <span className="px-2 py-0.5 text-gray-400 text-[10px] font-bold">
                            +{profile.skills.length - 3}
                        </span>
                    )}
                </div>
            )}

            {/* Looking For */}
            {profile.looking_for && (
                <div className="mb-4 pt-4 border-t border-gray-100">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">Looking For</span>
                    <span className="text-xs font-medium text-gray-800 line-clamp-1">{profile.looking_for}</span>
                </div>
            )}

            {/* Action Buttons */}
            <div className="mt-auto pt-4 flex gap-2">
                <Link
                    href={`/network/profile/${profile.user_id}`}
                    className="flex-1 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 py-2 rounded-lg text-xs font-bold text-center transition-colors"
                >
                    View Profile
                </Link>
                <Link
                    href={`/network/messages/${profile.user_id}`}
                    className="flex-1 bg-gray-900 hover:bg-black text-white py-2 rounded-lg text-xs font-bold text-center transition-colors flex items-center justify-center gap-1.5"
                >
                    <MessageSquare className="w-3.5 h-3.5" /> Message
                </Link>
            </div>
        </div>
    )
}
