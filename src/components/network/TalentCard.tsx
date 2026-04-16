'use client'

import { Briefcase, Link as LinkIcon, MessageSquare } from 'lucide-react'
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
    }
}

export default function TalentCard({ profile }: TalentCardProps) {
    return (
        <div className="bg-white rounded-3xl p-6 border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col h-full relative overflow-hidden">
            {/* Header / Avatar */}
            <div className="flex items-start gap-4 mb-5">
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0 border-2 border-white shadow-sm relative">
                    {profile.avatar_url ? (
                        <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 font-black text-2xl font-serif">
                            {profile.full_name.charAt(0).toUpperCase()}
                        </div>
                    )}
                    {/* Tiny Role Indicator */}
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-orange-500 rounded-full border-2 border-white"></div>
                </div>

                <div className="flex-1">
                    <h3 className="font-black text-gray-900 text-lg leading-tight flex items-center gap-1.5">
                        {profile.full_name}
                    </h3>
                    <span className="inline-block mt-1 px-2.5 py-0.5 bg-gray-900 text-white text-[10px] uppercase font-black tracking-widest rounded-md">
                        {profile.role_category || 'Founder'}
                    </span>
                </div>
            </div>

            {/* Bio */}
            <div className="mb-5 flex-1">
                <p className="text-gray-500 text-sm leading-relaxed line-clamp-3">
                    {profile.bio || "Building something new."}
                </p>
                {profile.looking_for && (
                    <div className="mt-3 flex items-start gap-2 bg-orange-50/50 p-3 rounded-xl border border-orange-100/50">
                        <Briefcase className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                        <div>
                            <span className="text-xs font-bold text-orange-800 uppercase tracking-wider block mb-0.5">Looking For</span>
                            <span className="text-xs font-medium text-orange-700">{profile.looking_for}</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Skills */}
            {profile.skills && profile.skills.length > 0 && (
                <div className="mb-6 flex flex-wrap gap-1.5">
                    {profile.skills.slice(0, 4).map((skill, idx) => (
                        <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-600 text-[10px] font-bold uppercase rounded-md">
                            {skill}
                        </span>
                    ))}
                    {profile.skills.length > 4 && (
                        <span className="px-2 py-1 bg-gray-50 text-gray-400 text-[10px] font-bold uppercase rounded-md text-center">
                            +{profile.skills.length - 4}
                        </span>
                    )}
                </div>
            )}

            {/* Actions */}
            <div className="pt-4 border-t border-gray-100 flex items-center gap-2 mt-auto">
                <Link
                    href={`/network/messages/${profile.user_id}`}
                    className="flex-1 bg-[#E83A30] hover:bg-[#d03326] text-white py-2.5 rounded-xl text-sm font-bold text-center transition-all flex items-center justify-center gap-2 shadow-sm shadow-[#E83A30]/20"
                >
                    <MessageSquare className="w-4 h-4" /> Message
                </Link>

                {profile.linkedin_url && (
                    <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 text-gray-500 hover:bg-blue-50 hover:text-blue-600 transition-colors border border-gray-100">
                        <span className="font-serif font-black text-xs">in</span>
                    </a>
                )}
                
                {profile.portfolio_url && (
                    <a href={profile.portfolio_url} target="_blank" rel="noopener noreferrer" className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 text-gray-500 hover:bg-gray-100 transition-colors border border-gray-100">
                        <LinkIcon className="w-4 h-4" />
                    </a>
                )}
            </div>
        </div>
    )
}
