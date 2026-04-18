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
        <div className="bg-white rounded-[2rem] p-6 sm:p-8 border-2 border-gray-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] hover:border-gray-300 hover:-translate-y-1 transition-all duration-300 group flex flex-col h-full">
            {/* Header */}
            <div className="flex items-start gap-4 mb-5">
                <div className="w-14 h-14 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0 border-2 border-white shadow-sm relative">
                    {profile.avatar_url ? (
                        <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 font-black text-xl">
                            {profile.full_name?.charAt(0).toUpperCase()}
                        </div>
                    )}
                </div>
                <div className="flex-1 min-w-0">
                    <h3 className="font-black text-gray-900 text-lg leading-tight truncate">{profile.full_name}</h3>
                    <span className="inline-block mt-1 px-2.5 py-0.5 bg-gray-900 text-white text-[10px] uppercase font-black tracking-widest rounded-md">
                        {profile.role_category || 'Founder'}
                    </span>
                </div>
            </div>

            {/* Bio */}
            <p className="text-gray-500 text-sm leading-relaxed line-clamp-3 mb-4 flex-1">
                {profile.bio || "Building something new."}
            </p>

            {/* Looking For */}
            {profile.looking_for && (
                <div className="mb-4 flex items-start gap-2 bg-orange-50/50 p-3 rounded-xl border border-orange-100/50">
                    <Briefcase className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                    <div>
                        <span className="text-[10px] font-bold text-orange-800 uppercase tracking-wider block mb-0.5">Looking For</span>
                        <span className="text-xs font-medium text-orange-700">{profile.looking_for}</span>
                    </div>
                </div>
            )}

            {/* Skills */}
            {profile.skills && profile.skills.length > 0 && (
                <div className="mb-5 flex flex-wrap gap-1.5">
                    {profile.skills.slice(0, 4).map((skill, idx) => (
                        <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-600 text-[10px] font-bold uppercase rounded-md">
                            {skill}
                        </span>
                    ))}
                    {profile.skills.length > 4 && (
                        <span className="px-2 py-1 bg-gray-50 text-gray-400 text-[10px] font-bold rounded-md">
                            +{profile.skills.length - 4}
                        </span>
                    )}
                </div>
            )}

            {/* Social Links */}
            <div className="flex items-center gap-1.5 mb-4 flex-wrap">
                {profile.linkedin_url && (
                    <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-50 text-gray-500 hover:bg-[#0A66C2]/10 hover:text-[#0A66C2] transition-colors border border-gray-100" title="LinkedIn">
                        <span className="font-serif font-black text-[10px]">in</span>
                    </a>
                )}
                {profile.instagram_handle && (
                    <a href={`https://instagram.com/${profile.instagram_handle.replace('@','')}`} target="_blank" rel="noopener noreferrer" className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-50 text-gray-500 hover:bg-pink-50 hover:text-pink-600 transition-colors border border-gray-100" title="Instagram">
                        <Instagram className="w-3.5 h-3.5" />
                    </a>
                )}
                {profile.youtube_url && (
                    <a href={profile.youtube_url} target="_blank" rel="noopener noreferrer" className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-50 text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors border border-gray-100" title="YouTube">
                        <Youtube className="w-3.5 h-3.5" />
                    </a>
                )}
                {profile.portfolio_url && (
                    <a href={profile.portfolio_url} target="_blank" rel="noopener noreferrer" className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-50 text-gray-500 hover:bg-gray-100 transition-colors border border-gray-100" title="Website">
                        <Globe className="w-3.5 h-3.5" />
                    </a>
                )}
                {profile.whatsapp_number && (
                    <a href={`https://wa.me/${profile.whatsapp_number.replace(/[^0-9]/g,'')}`} target="_blank" rel="noopener noreferrer" className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-50 text-gray-500 hover:bg-green-50 hover:text-green-600 transition-colors border border-gray-100" title="WhatsApp">
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492a.5.5 0 00.612.637l4.685-1.228A11.934 11.934 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-2.24 0-4.326-.722-6.022-1.949l-.422-.314-2.785.73.744-2.716-.345-.449A9.946 9.946 0 012 12C2 6.486 6.486 2 12 2s10 4.486 10 10-4.486 10-10 10z"/></svg>
                    </a>
                )}
            </div>

            {/* Action Buttons */}
            <div className="pt-4 border-t border-gray-100 mt-auto flex gap-2">
                <Link
                    href={`/network/profile/${profile.user_id}`}
                    className="flex-1 bg-gray-50 hover:bg-gray-100 text-gray-700 py-2.5 rounded-xl text-sm font-bold text-center transition-all"
                >
                    View Profile
                </Link>
                <Link
                    href={`/network/messages/${profile.user_id}`}
                    className="flex-1 bg-[#E83A30] hover:bg-[#d03326] text-white py-2.5 rounded-xl text-sm font-bold text-center transition-all flex items-center justify-center gap-2"
                >
                    <MessageSquare className="w-4 h-4" /> Message
                </Link>
            </div>
        </div>
    )
}
