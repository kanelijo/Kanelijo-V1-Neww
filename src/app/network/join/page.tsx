'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createNetworkProfile, checkUsernameAvailability } from '@/app/network/actions'
import { createClient } from '@/utils/supabase/client'
import { Upload, ChevronRight, ChevronLeft, Loader2, Globe, Instagram, Youtube, Phone, Check, X, Hexagon, AtSign } from 'lucide-react'
import imageCompression from 'browser-image-compression'
import Link from 'next/link'

const ROLE_HIERARCHY: Record<string, string[]> = {
    'Tech / Developer': ['Frontend', 'Backend', 'Full-Stack', 'DevOps', 'Mobile', 'AI/ML', 'Data Science', 'Blockchain', 'Cloud', 'Cybersecurity'],
    'Design': ['UI/UX', 'Graphic Design', 'Sketch', 'Art', 'Painting', 'Motion Graphics', '3D/Blender', 'Logo/Branding'],
    'Content Creation': ['Video Editing', 'YouTube', 'Blogging', 'Podcasting', 'Social Media', 'Reels/Shorts', 'Photography'],
    'Marketing': ['SEO', 'Growth Hacking', 'Paid Ads', 'Email Marketing', 'Influencer Marketing', 'Brand Strategy'],
    'Business / Founder': ['Startup Founder', 'Product Manager', 'Operations', 'Strategy', 'Finance', 'Sales', 'HR'],
    'Investor': ['Angel Investor', 'VC', 'Mentor', 'Advisor'],
    'Community': ['Community Manager', 'Event Organizer', 'Educator', 'Speaker'],
}

const SKILLS_BY_ROLE: Record<string, string[]> = {
    'Tech / Developer': ['React', 'Next.js', 'Python', 'Node.js', 'TypeScript', 'System Design', 'Docker', 'AWS', 'REST APIs', 'MongoDB'],
    'Design': ['Figma', 'Adobe XD', 'Canva', 'Photoshop', 'Illustrator', 'Procreate', 'Color Theory', 'Wireframing'],
    'Content Creation': ['Video Editing', 'Premiere Pro', 'Thumbnails', 'Scripting', 'SEO', 'Analytics', 'Storytelling', 'After Effects'],
    'Marketing': ['Google Ads', 'Meta Ads', 'Copywriting', 'A/B Testing', 'Funnel Design', 'Growth Hacking', 'Email Campaigns'],
    'Business / Founder': ['Pitch Deck', 'Fundraising', 'Team Building', 'Lean Startup', 'Business Model Canvas', 'Leadership', 'Negotiation'],
    'Investor': ['Due Diligence', 'Portfolio Mgmt', 'Market Analysis', 'Valuation', 'Mentorship'],
    'Community': ['Event Planning', 'Public Speaking', 'Moderation', 'Partnerships', 'Outreach'],
}

const FALLBACK_SKILLS = ['React', 'Next.js', 'Python', 'Figma', 'UI/UX', 'SEO', 'Leadership', 'Public Speaking', 'System Design', 'Growth Hacking']

export default function JoinHubPage() {
    const router = useRouter()
    const [step, setStep] = useState(1)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isLoadingProfile, setIsLoadingProfile] = useState(true)
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [error, setError] = useState('')
    const supabase = createClient()

    const [form, setForm] = useState({
        fullName: '', roleCategory: '', subRole: '', bio: '', lookingFor: '',
        skills: [] as string[], linkedin: '', portfolio: '', instagram: '',
        youtube: '', whatsapp: '', avatarUrl: '', username: '', gender: ''
    })

    const [currentSkill, setCurrentSkill] = useState('')
    const [avatarFile, setAvatarFile] = useState<File | null>(null)
    const [avatarPreview, setAvatarPreview] = useState('')
    const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle')
    const fileInputRef = useRef<HTMLInputElement>(null)
    const usernameTimeout = useRef<NodeJS.Timeout>()

    const primaryRole = form.roleCategory.split(' — ')[0]
    const suggestedSkills = SKILLS_BY_ROLE[primaryRole] || FALLBACK_SKILLS

    const generateUsername = useCallback((name: string) => {
        return name.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim().replace(/\s+/g, '_')
    }, [])

    const checkUsername = useCallback(async (uname: string) => {
        if (!uname || uname.length < 3) { setUsernameStatus('idle'); return }
        setUsernameStatus('checking')
        const result = await checkUsernameAvailability(uname)
        setUsernameStatus(result.available ? 'available' : 'taken')
    }, [])

    useEffect(() => {
        const fetchProfile = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                setIsAuthenticated(true)
                const { data } = await supabase.from('network_profiles').select('*').eq('user_id', user.id).single()
                if (data) {
                    const role = data.role_category || ''
                    const parts = role.split(' — ')
                    setForm({
                        fullName: data.full_name || '', roleCategory: role,
                        subRole: parts[1] || '', bio: data.bio || '',
                        lookingFor: data.looking_for || '', skills: data.skills || [],
                        linkedin: data.linkedin_url || '', portfolio: data.portfolio_url || '',
                        instagram: data.instagram_handle || '', youtube: data.youtube_url || '',
                        whatsapp: data.whatsapp_number || '', avatarUrl: data.avatar_url || '',
                        username: data.username || '', gender: data.gender || ''
                    })
                    if (data.avatar_url) setAvatarPreview(data.avatar_url)
                    if (data.username) setUsernameStatus('available')
                } else if (user.user_metadata?.full_name) {
                    const name = user.user_metadata.full_name
                    const uname = generateUsername(name)
                    setForm(prev => ({ ...prev, fullName: name, username: uname }))
                    if (uname) checkUsername(uname)
                }
            } else { setIsAuthenticated(false) }
            setIsLoadingProfile(false)
        }
        fetchProfile()
    }, [supabase])

    const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            setAvatarFile(e.target.files[0])
            setAvatarPreview(URL.createObjectURL(e.target.files[0]))
        }
    }

    const handleNameChange = (name: string) => {
        setForm(prev => ({ ...prev, fullName: name }))
        if (!form.username || form.username === generateUsername(form.fullName)) {
            const uname = generateUsername(name)
            setForm(prev => ({ ...prev, username: uname }))
            clearTimeout(usernameTimeout.current)
            usernameTimeout.current = setTimeout(() => checkUsername(uname), 500)
        }
    }

    const handleUsernameChange = (uname: string) => {
        const cleaned = uname.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 30)
        setForm(prev => ({ ...prev, username: cleaned }))
        clearTimeout(usernameTimeout.current)
        usernameTimeout.current = setTimeout(() => checkUsername(cleaned), 500)
    }

    const selectPrimaryRole = (role: string) => {
        setForm(prev => ({ ...prev, roleCategory: role, subRole: '' }))
    }

    const selectSubRole = (sub: string) => {
        setForm(prev => ({ ...prev, subRole: sub, roleCategory: primaryRole + ' — ' + sub }))
    }

    const addSkillFromText = (text: string) => {
        const trimmed = text.trim()
        if (!trimmed || form.skills.length >= 8) return
        if (!form.skills.includes(trimmed)) setForm(prev => ({ ...prev, skills: [...prev.skills, trimmed] }))
        setCurrentSkill('')
    }

    const addSkill = (e: React.KeyboardEvent) => {
        if ((e.key === 'Enter' || e.key === ',') && currentSkill.trim()) {
            e.preventDefault()
            addSkillFromText(currentSkill.replace(',', ''))
        }
    }

    const removeSkill = (s: string) => setForm(prev => ({ ...prev, skills: prev.skills.filter(sk => sk !== s) }))

    const handleFinalSubmit = async () => {
        if (!form.fullName || !form.bio || form.skills.length === 0 || !form.username) {
            setError('Name, Username, Bio, and at least 1 skill are required.')
            return
        }
        if (usernameStatus === 'taken') { setError('Username is already taken.'); return }

        setIsSubmitting(true)
        setError('')
        try {
            let optimizedUrl = form.avatarUrl
            if (avatarFile) {
                const compressedFile = await imageCompression(avatarFile, { maxSizeMB: 0.3, maxWidthOrHeight: 800, useWebWorker: true, fileType: 'image/jpeg' })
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

            // Wrap server action in a timeout to prevent infinite hanging
            const timeoutPromise = new Promise<{ success: boolean; error?: string }>((_, reject) =>
                setTimeout(() => reject(new Error('Request timed out. Your profile may have been saved — please refresh.')), 15000)
            )

            const result = await Promise.race([
                createNetworkProfile({ ...form, avatarUrl: optimizedUrl }),
                timeoutPromise
            ])

            if (result.success) {
                // Navigate immediately
                window.location.replace('/network/profile')

                // Failsafe: if navigation doesn't fire within 3s, force it
                setTimeout(() => {
                    window.location.href = '/network/profile'
                }, 3000)

                return // Don't reset isSubmitting — page will unload
            } else {
                setError(result.error || 'Something went wrong.')
                setIsSubmitting(false)
            }
        } catch (err: any) {
            setError(err.message || 'Something went wrong.')
            setIsSubmitting(false)
        }
    }

    if (isLoadingProfile) return (
        <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center"><Loader2 className="w-8 h-8 text-[#E8623A] animate-spin" /></div>
    )

    if (!isAuthenticated) return (
        <div className="min-h-screen bg-[#FAFAFA] pt-8 pb-20 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden p-8 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-[#E8623A] to-[#F0994E] text-white rounded-2xl flex items-center justify-center mx-auto mb-6"><Hexagon className="w-8 h-8" /></div>
                <h2 className="text-2xl font-black text-gray-900 mb-3">Join ZenZa</h2>
                <p className="text-gray-500 mb-8 font-medium">Create your builder profile and connect with the community.</p>
                <div className="flex flex-col gap-3">
                    <Link href="/login?redirect=/network/join" className="w-full bg-gray-900 hover:bg-black text-white font-bold py-4 rounded-xl transition-all text-center">Log In</Link>
                    <Link href="/signup?redirect=/network/join" className="w-full bg-orange-50 hover:bg-orange-100 text-[#E8623A] font-bold py-4 rounded-xl transition-all text-center">Create Account</Link>
                </div>
            </div>
        </div>
    )

    return (
        <div className="min-h-screen bg-[#FAFAFA] pt-8 pb-20 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
                <div className="bg-gradient-to-br from-gray-900 to-black p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-[#E8623A] rounded-full blur-3xl opacity-20 -mr-20 -mt-20"></div>
                    <div className="relative z-10">
                        <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-6 backdrop-blur-sm border border-white/20">
                            <Hexagon className="w-6 h-6 text-[#F0994E]" />
                        </div>
                        <h2 className="text-3xl font-black text-white">{form.fullName ? "Edit Your Profile." : "Join ZenZa."}</h2>
                        <p className="text-gray-400 mt-2 font-medium">Step {step} of 4 • {['Identity', 'Role', 'Skills & Vision', 'Social Handles'][step - 1]}</p>
                        <div className="flex gap-1 mt-4">
                            {[1,2,3,4].map(s => (<div key={s} className={`h-1 flex-1 rounded-full transition-all ${s <= step ? 'bg-[#E8623A]' : 'bg-white/20'}`} />))}
                        </div>
                    </div>
                </div>

                <div className="p-8 md:p-10">
                    {error && <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-600 text-sm font-bold border border-red-100">{error}</div>}

                    {/* STEP 1: Identity */}
                    {step === 1 && (
                        <div className="space-y-6">
                            <div className="flex flex-col items-center">
                                <div onClick={() => fileInputRef.current?.click()} className="w-24 h-24 rounded-full bg-gray-50 border-2 border-dashed border-gray-300 flex flex-col items-center justify-center overflow-hidden cursor-pointer hover:border-[#E8623A] hover:bg-orange-50 transition-colors group">
                                    {avatarPreview ? <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" /> : <><Upload className="w-6 h-6 text-gray-400 group-hover:text-[#E8623A] mb-1" /><span className="text-[10px] uppercase font-bold text-gray-400">Photo</span></>}
                                </div>
                                <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleAvatarSelect} />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Display Name *</label>
                                <input type="text" value={form.fullName} onChange={e => handleNameChange(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-gray-900 focus:bg-white transition-all" placeholder="Your full name" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Username *</label>
                                <div className="relative">
                                    <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input type="text" value={form.username} onChange={e => handleUsernameChange(e.target.value)} className="w-full pl-10 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-gray-900 focus:bg-white transition-all" placeholder="your_username" />
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                        {usernameStatus === 'checking' && <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />}
                                        {usernameStatus === 'available' && <Check className="w-4 h-4 text-green-500" />}
                                        {usernameStatus === 'taken' && <X className="w-4 h-4 text-red-500" />}
                                    </div>
                                </div>
                                {usernameStatus === 'taken' && <p className="text-red-500 text-xs font-bold mt-1">Username is taken</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Gender</label>
                                <div className="flex gap-3">
                                    {['Male', 'Female'].map(g => (
                                        <button key={g} onClick={() => setForm(prev => ({ ...prev, gender: g }))} className={`flex-1 px-4 py-3 rounded-xl text-sm font-bold transition-all border ${form.gender === g ? 'bg-gray-900 border-gray-900 text-white' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}>{g}</button>
                                    ))}
                                </div>
                            </div>
                            <button onClick={() => { if (form.fullName && form.username && usernameStatus !== 'taken') { setStep(2); setError('') } else setError('Name and a valid username are required.') }}
                                className="w-full bg-gray-900 hover:bg-black text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2">
                                Next <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    )}

                    {/* STEP 2: Role */}
                    {step === 2 && (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Primary Role *</label>
                                <div className="flex flex-wrap gap-2">
                                    {Object.keys(ROLE_HIERARCHY).map(role => (
                                        <button key={role} onClick={() => selectPrimaryRole(role)} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${primaryRole === role ? 'bg-gray-900 border-gray-900 text-white' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}>{role}</button>
                                    ))}
                                </div>
                            </div>
                            {primaryRole && ROLE_HIERARCHY[primaryRole] && (
                                <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Specialization</label>
                                    <div className="flex flex-wrap gap-2">
                                        {ROLE_HIERARCHY[primaryRole].map(sub => (
                                            <button key={sub} onClick={() => selectSubRole(sub)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${form.subRole === sub ? 'bg-[#E8623A] border-[#E8623A] text-white' : 'bg-orange-50 border-orange-100 text-orange-700 hover:border-[#E8623A]'}`}>{sub}</button>
                                        ))}
                                    </div>
                                </div>
                            )}
                            <div className="flex gap-3 mt-8">
                                <button onClick={() => setStep(1)} className="px-6 py-4 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 transition-colors"><ChevronLeft className="w-5 h-5" /></button>
                                <button onClick={() => { if (primaryRole) { setStep(3); setError('') } else setError('Select a primary role.') }} className="flex-1 bg-gray-900 hover:bg-black text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2">Next <ChevronRight className="w-5 h-5" /></button>
                            </div>
                        </div>
                    )}

                    {/* STEP 3: Skills & Vision */}
                    {step === 3 && (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Top Skills (max 8) *</label>
                                <div className="p-2 bg-gray-50 border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-gray-900 focus-within:bg-white transition-all">
                                    <div className="flex flex-wrap gap-2 mb-2">
                                        {form.skills.map(skill => (
                                            <span key={skill} className="px-3 py-1 bg-gray-900 text-white text-xs font-bold rounded-lg flex items-center gap-1">{skill}<button onClick={() => removeSkill(skill)} className="hover:text-red-400 ml-1">&times;</button></span>
                                        ))}
                                    </div>
                                    <input type="text" value={currentSkill} onChange={e => { const v = e.target.value; if (v.includes(',')) { addSkillFromText(v.split(',')[0]); setCurrentSkill('') } else setCurrentSkill(v) }} onKeyDown={addSkill} className="w-full bg-transparent px-2 py-1 font-medium focus:outline-none text-sm" placeholder={form.skills.length === 0 ? "Type a skill, then comma or Enter" : "Add another..."} />
                                </div>
                                <div className="mt-3 flex flex-wrap gap-2 items-center">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase mr-1">Suggested:</span>
                                    {suggestedSkills.map(skill => (
                                        <button key={skill} onClick={() => addSkillFromText(skill)} disabled={form.skills.includes(skill)} className={`px-2 py-1 text-xs font-bold rounded-lg border transition-all ${form.skills.includes(skill) ? 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-900 hover:text-gray-900'}`}>+ {skill}</button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Elevator Pitch / Bio *</label>
                                <textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} rows={3} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-gray-900 focus:bg-white transition-all resize-none" placeholder="What are you building? What's your story?" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-[#E8623A] uppercase tracking-wider mb-2">Looking For</label>
                                <input type="text" value={form.lookingFor} onChange={e => setForm({ ...form, lookingFor: e.target.value })} className="w-full px-4 py-3 bg-orange-50/50 border border-orange-100 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-[#E8623A] transition-all text-orange-900" placeholder="e.g. A Tech Co-Founder, or Investment" />
                            </div>
                            <div className="flex gap-3 mt-8">
                                <button onClick={() => setStep(2)} className="px-6 py-4 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 transition-colors"><ChevronLeft className="w-5 h-5" /></button>
                                <button onClick={() => { if (form.skills.length > 0 && form.bio) { setStep(4); setError('') } else setError('Add at least 1 skill and a bio.') }} className="flex-1 bg-gray-900 hover:bg-black text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2">Next <ChevronRight className="w-5 h-5" /></button>
                            </div>
                        </div>
                    )}

                    {/* STEP 4: Social Handles */}
                    {step === 4 && (
                        <div className="space-y-5">
                            <p className="text-sm text-gray-500 font-medium">Add your social profiles so people can connect everywhere.</p>
                            {[
                                { label: 'WhatsApp Number', icon: <Phone className="w-4 h-4 text-green-500" />, key: 'whatsapp', type: 'tel', placeholder: '91XXXXXXXXXX', ring: 'focus:ring-green-500' },
                                { label: 'Instagram Handle', icon: <Instagram className="w-4 h-4 text-pink-500" />, key: 'instagram', type: 'text', placeholder: '@yourusername', ring: 'focus:ring-pink-400' },
                                { label: 'LinkedIn URL', icon: <span className="font-serif font-black text-sm text-[#0A66C2]">in</span>, key: 'linkedin', type: 'url', placeholder: 'linkedin.com/in/username', ring: 'focus:ring-[#0A66C2]' },
                                { label: 'YouTube Channel', icon: <Youtube className="w-4 h-4 text-red-500" />, key: 'youtube', type: 'url', placeholder: 'youtube.com/@channel', ring: 'focus:ring-red-400' },
                                { label: 'Website / Portfolio', icon: <Globe className="w-4 h-4 text-gray-400" />, key: 'portfolio', type: 'url', placeholder: 'yoursite.com', ring: 'focus:ring-gray-900' },
                            ].map(field => (
                                <div key={field.key}>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">{field.label}</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2">{field.icon}</span>
                                        <input type={field.type} value={(form as any)[field.key]} onChange={e => setForm({ ...form, [field.key]: e.target.value })} className={`w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 ${field.ring} transition-all`} placeholder={field.placeholder} />
                                    </div>
                                </div>
                            ))}
                            <div className="flex gap-3 mt-8">
                                <button onClick={() => setStep(3)} className="px-6 py-4 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 transition-colors"><ChevronLeft className="w-5 h-5" /></button>
                                <button onClick={handleFinalSubmit} disabled={isSubmitting} className="flex-1 bg-gradient-to-r from-[#E8623A] to-[#F0994E] hover:opacity-90 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-orange-600/20">
                                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Launch Profile 🚀'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
