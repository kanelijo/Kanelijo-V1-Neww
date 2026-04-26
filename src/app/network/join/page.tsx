'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createNetworkProfile } from '@/app/network/actions'
import { createClient } from '@/utils/supabase/client'
import { Hexagon, Upload, Briefcase, ChevronRight, ChevronLeft, Loader2, Globe, Instagram, Youtube, Phone } from 'lucide-react'
import imageCompression from 'browser-image-compression'
import Link from 'next/link'

export default function JoinHubPage() {
    const router = useRouter()

    const [step, setStep] = useState(1)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isLoadingProfile, setIsLoadingProfile] = useState(true)
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [error, setError] = useState('')
    const supabase = createClient()

    const [form, setForm] = useState({
        fullName: '',
        roleCategory: 'Founder',
        bio: '',
        lookingFor: '',
        skills: [] as string[],
        linkedin: '',
        portfolio: '',
        instagram: '',
        youtube: '',
        whatsapp: '',
        avatarUrl: ''
    })

    const [currentSkill, setCurrentSkill] = useState('')
    const [avatarFile, setAvatarFile] = useState<File | null>(null)
    const [avatarPreview, setAvatarPreview] = useState('')
    const fileInputRef = useRef<HTMLInputElement>(null)

    const ROLE_CATEGORIES = ['Founder', 'Developer', 'Designer', 'Marketer', 'Investor', 'Sales', 'Product Manager', 'AI/ML Engineer', 'Data Scientist', 'Content Creator', 'Community Manager', 'Backend/Gen-AI', 'Frontend']
    const SUGGESTED_SKILLS = ['React', 'Next.js', 'Python', 'Node.js', 'Figma', 'UI/UX', 'SEO', 'Leadership', 'Public Speaking', 'System Design', 'Growth Hacking', 'Copywriting', 'Negotiation', 'Video Editing']

    const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setAvatarFile(e.target.files[0])
            setAvatarPreview(URL.createObjectURL(e.target.files[0]))
        }
    }

    useEffect(() => {
        const fetchProfile = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                setIsAuthenticated(true)
                const { data } = await supabase.from('network_profiles').select('*').eq('user_id', user.id).single()
                if (data) {
                    setForm({
                        fullName: data.full_name || '',
                        roleCategory: data.role_category || 'Founder',
                        bio: data.bio || '',
                        lookingFor: data.looking_for || '',
                        skills: data.skills || [],
                        linkedin: data.linkedin_url || '',
                        portfolio: data.portfolio_url || '',
                        instagram: data.instagram_handle || '',
                        youtube: data.youtube_url || '',
                        whatsapp: data.whatsapp_number || '',
                        avatarUrl: data.avatar_url || ''
                    })
                    if (data.avatar_url) setAvatarPreview(data.avatar_url)
                }
            } else {
                setIsAuthenticated(false)
            }
            setIsLoadingProfile(false)
        }
        fetchProfile()
    }, [supabase])

    const addSkillFromText = (text: string) => {
        const trimmed = text.trim()
        if (!trimmed) return
        if (form.skills.length >= 6) { setError('Maximum 6 skills.'); return }
        if (!form.skills.includes(trimmed)) {
            setForm(prev => ({ ...prev, skills: [...prev.skills, trimmed] }))
        }
        setCurrentSkill('')
        setError('')
    }

    const addSkill = (e: React.KeyboardEvent) => {
        if ((e.key === 'Enter' || e.key === ',') && currentSkill.trim()) {
            e.preventDefault()
            addSkillFromText(currentSkill.replace(',', ''))
        }
    }

    const handleSkillChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value
        if (val.includes(',')) {
            // Auto-add skill when comma typed (for mobile)
            const parts = val.split(',')
            if (parts[0].trim()) addSkillFromText(parts[0])
            setCurrentSkill(parts.slice(1).join(''))
        } else {
            setCurrentSkill(val)
        }
    }

    const removeSkill = (s: string) => setForm(prev => ({ ...prev, skills: prev.skills.filter(sk => sk !== s) }))

    const handleFinalSubmit = async () => {
        if (!form.fullName || !form.bio || form.skills.length === 0) {
            setError('Name, Bio, and at least 1 skill are required.')
            return
        }

        setIsSubmitting(true)
        setError('')

        try {
            let optimizedUrl = form.avatarUrl

            if (avatarFile) {
                const compressedFile = await imageCompression(avatarFile, {
                    maxSizeMB: 0.3, maxWidthOrHeight: 800, useWebWorker: true, fileType: 'image/jpeg'
                })
                const signRes = await fetch('/api/cloudinary-sign')
                if (!signRes.ok) throw new Error('Image server error.')
                const { timestamp, signature, folder, apiKey, cloudName } = await signRes.json()
                const uploadData = new FormData()
                uploadData.append('file', compressedFile)
                uploadData.append('api_key', apiKey)
                uploadData.append('timestamp', timestamp)
                uploadData.append('signature', signature)
                uploadData.append('folder', folder)
                const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: 'POST', body: uploadData })
                if (uploadRes.ok) {
                    const result = await uploadRes.json()
                    optimizedUrl = result.secure_url.replace('/upload/', '/upload/f_auto,q_auto,w_800/')
                }
            }

            const result = await createNetworkProfile({ ...form, avatarUrl: optimizedUrl })
            if (result.success) {
                router.push('/network');
                router.refresh()
                setIsSubmitting(false)
            } else {
                setError(result.error || 'Something went wrong.')
                setIsSubmitting(false)
            }
        } catch (err: any) {
            setError(err.message || 'Something went wrong.')
            setIsSubmitting(false)
        }
    }

    if (isLoadingProfile) {
        return (
            <div className="min-h-screen bg-[#FAFAFA] pt-8 pb-20 flex items-center justify-center p-4">
                <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
            </div>
        )
    }

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen bg-[#FAFAFA] pt-8 pb-20 flex items-center justify-center p-4">
                <div className="w-full max-w-md bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden p-8 text-center">
                    <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Hexagon className="w-8 h-8" />
                    </div>
                    <h2 className="text-2xl font-black text-gray-900 mb-3">Join Founders Hub</h2>
                    <p className="text-gray-500 mb-8 font-medium">You need an account to create your builder profile and connect with others.</p>
                    <div className="flex flex-col gap-3">
                        <Link href={`/login?redirect=/network/join`} className="w-full bg-gray-900 hover:bg-black text-white font-bold py-4 rounded-xl transition-all">
                            Log In
                        </Link>
                        <Link href={`/signup?redirect=/network/join`} className="w-full bg-orange-50 hover:bg-orange-100 text-orange-600 font-bold py-4 rounded-xl transition-all">
                            Create Account
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#FAFAFA] pt-8 pb-20 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
                {/* Header */}
                <div className="bg-gray-900 p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500 rounded-full blur-3xl opacity-20 -mr-20 -mt-20"></div>
                    <div className="relative z-10">
                        <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-6 backdrop-blur-sm border border-white/20">
                            <Hexagon className="w-6 h-6 text-orange-400" />
                        </div>
                        <h2 className="text-3xl font-black text-white">{form.fullName ? "Edit Your Profile." : "Join The Builders."}</h2>
                        <p className="text-gray-400 mt-2 font-medium">Step {step} of 3 • {step === 1 ? 'Identity' : step === 2 ? 'Skills & Vision' : 'Social Handles'}</p>
                    </div>
                </div>

                <div className="p-8 md:p-10">
                    {error && (
                        <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-600 text-sm font-bold border border-red-100">{error}</div>
                    )}

                    {/* STEP 1: Identity */}
                    {step === 1 && (
                        <div className="space-y-6">
                            <div className="flex flex-col items-center">
                                <div
                                    onClick={() => fileInputRef.current?.click()}
                                    className="w-24 h-24 rounded-full bg-gray-50 border-2 border-dashed border-gray-300 flex flex-col items-center justify-center overflow-hidden cursor-pointer hover:border-orange-300 hover:bg-orange-50 transition-colors group"
                                >
                                    {avatarPreview ? (
                                        <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        <>
                                            <Upload className="w-6 h-6 text-gray-400 group-hover:text-orange-500 mb-1" />
                                            <span className="text-[10px] uppercase font-bold text-gray-400">Photo</span>
                                        </>
                                    )}
                                </div>
                                <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleAvatarSelect} />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Display Name *</label>
                                <input type="text" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-gray-900 focus:bg-white transition-all" placeholder="Your full name" />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Primary Role *</label>
                                <div className="flex flex-wrap gap-2">
                                    {ROLE_CATEGORIES.map(role => (
                                        <button key={role} onClick={() => setForm({ ...form, roleCategory: role })}
                                            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${form.roleCategory === role ? 'bg-gray-900 border-gray-900 text-white' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                                            {role}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Describe Your Niche (Optional)</label>
                                <input type="text"
                                    value={form.roleCategory.includes(' — ') ? form.roleCategory.split(' — ')[1] : ''}
                                    onChange={e => setForm({ ...form, roleCategory: form.roleCategory.split(' — ')[0] + (e.target.value ? ' — ' + e.target.value : '') })}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-gray-900 focus:bg-white transition-all text-sm"
                                    placeholder={`e.g. Full-Stack Developer, UI/UX Designer, Growth Marketer...`} />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Elevator Pitch *</label>
                                <textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} rows={3}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-gray-900 focus:bg-white transition-all resize-none"
                                    placeholder="What are you building? What's your story?" />
                            </div>

                            <button onClick={() => { if (form.fullName && form.bio) { setStep(2); setError('') } else setError('Name and Bio are required.') }}
                                className="w-full bg-gray-900 hover:bg-black text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2">
                                Next <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    )}

                    {/* STEP 2: Skills & Vision */}
                    {step === 2 && (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Top Skills (Type & add comma) *</label>
                                <div className="p-2 bg-gray-50 border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-gray-900 focus-within:bg-white transition-all">
                                    <div className="flex flex-wrap gap-2 mb-2">
                                        {form.skills.map(skill => (
                                            <span key={skill} className="px-3 py-1 bg-gray-900 text-white text-xs font-bold rounded-lg flex items-center gap-1">
                                                {skill}
                                                <button onClick={() => removeSkill(skill)} className="hover:text-red-400 ml-1">&times;</button>
                                            </span>
                                        ))}
                                    </div>
                                    <input type="text" value={currentSkill} onChange={handleSkillChange} onKeyDown={addSkill}
                                        className="w-full bg-transparent px-2 py-1 font-medium focus:outline-none text-sm"
                                        placeholder={form.skills.length === 0 ? "Type a skill, then comma or Enter" : "Add another..."} />
                                </div>
                                <div className="mt-3 flex flex-wrap gap-2 items-center">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase mr-1">Suggested:</span>
                                    {SUGGESTED_SKILLS.map(skill => (
                                        <button key={skill} onClick={() => addSkillFromText(skill)} disabled={form.skills.includes(skill)}
                                            className={`px-2 py-1 text-xs font-bold rounded-lg border transition-all ${form.skills.includes(skill) ? 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-900 hover:text-gray-900'}`}>
                                            + {skill}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="flex items-center gap-2 text-xs font-bold text-orange-500 uppercase tracking-wider mb-2">
                                    <Briefcase className="w-4 h-4" /> Looking For
                                </label>
                                <input type="text" value={form.lookingFor} onChange={e => setForm({ ...form, lookingFor: e.target.value })}
                                    className="w-full px-4 py-3 bg-orange-50/50 border border-orange-100 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all text-orange-900"
                                    placeholder="e.g. A Tech Co-Founder, or Investment" />
                            </div>

                            <div className="flex gap-3 mt-8">
                                <button onClick={() => setStep(1)} className="px-6 py-4 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 transition-colors">
                                    <ChevronLeft className="w-5 h-5" />
                                </button>
                                <button onClick={() => { if (form.skills.length > 0) { setStep(3); setError('') } else setError('Add at least 1 skill.') }}
                                    className="flex-1 bg-gray-900 hover:bg-black text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2">
                                    Next <ChevronRight className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STEP 3: Social Handles */}
                    {step === 3 && (
                        <div className="space-y-5">
                            <p className="text-sm text-gray-500 font-medium">Add your social profiles so founders can connect with you everywhere.</p>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">WhatsApp Number</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
                                    <input type="tel" value={form.whatsapp} onChange={e => setForm({ ...form, whatsapp: e.target.value })}
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
                                        placeholder="91XXXXXXXXXX (with country code)" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Instagram Handle</label>
                                <div className="relative">
                                    <Instagram className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-pink-500" />
                                    <input type="text" value={form.instagram} onChange={e => setForm({ ...form, instagram: e.target.value })}
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-pink-400 transition-all"
                                        placeholder="@yourusername" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">LinkedIn URL</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 font-serif font-black text-sm text-[#0A66C2]">in</span>
                                    <input type="url" value={form.linkedin} onChange={e => setForm({ ...form, linkedin: e.target.value })}
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#0A66C2] transition-all"
                                        placeholder="linkedin.com/in/username" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">YouTube Channel</label>
                                <div className="relative">
                                    <Youtube className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-red-500" />
                                    <input type="url" value={form.youtube} onChange={e => setForm({ ...form, youtube: e.target.value })}
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-400 transition-all"
                                        placeholder="youtube.com/@channel" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Website / Portfolio</label>
                                <div className="relative">
                                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input type="url" value={form.portfolio} onChange={e => setForm({ ...form, portfolio: e.target.value })}
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all"
                                        placeholder="yoursite.com" />
                                </div>
                            </div>

                            <div className="flex gap-3 mt-8">
                                <button onClick={() => setStep(2)} className="px-6 py-4 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 transition-colors">
                                    <ChevronLeft className="w-5 h-5" />
                                </button>
                                <button onClick={handleFinalSubmit} disabled={isSubmitting}
                                    className="flex-1 bg-gray-900 hover:bg-black text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : form.fullName && form.skills.length > 0 && form.bio ? 'Save Changes' : 'Launch Profile & Join Hub'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
