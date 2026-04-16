'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createNetworkProfile } from '@/app/network/actions'
import { Hexagon, Upload, Briefcase, ChevronRight, Loader2, Link as LinkIcon, Code2 } from 'lucide-react'
import imageCompression from 'browser-image-compression'

export default function JoinHubPage() {
    const router = useRouter()
    
    const [step, setStep] = useState(1)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState('')

    const [form, setForm] = useState({
        fullName: '',
        roleCategory: 'Founder',
        bio: '',
        lookingFor: '',
        skills: [] as string[],
        linkedin: '',
        portfolio: '',
        avatarUrl: ''
    })

    const [currentSkill, setCurrentSkill] = useState('')
    const [avatarFile, setAvatarFile] = useState<File | null>(null)
    const [avatarPreview, setAvatarPreview] = useState('')
    const fileInputRef = useRef<HTMLInputElement>(null)

    const ROLE_CATEGORIES = ['Founder', 'Developer', 'Designer', 'Marketer', 'Investor', 'Sales', 'Product Manager']

    const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0]
            setAvatarFile(file)
            setAvatarPreview(URL.createObjectURL(file))
        }
    }

    const addSkill = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && currentSkill.trim()) {
            e.preventDefault()
            if (form.skills.length >= 6) {
                setError('Maximum 6 primary skills allowed.')
                return
            }
            if (!form.skills.includes(currentSkill.trim())) {
                setForm(prev => ({ ...prev, skills: [...prev.skills, currentSkill.trim()] }))
            }
            setCurrentSkill('')
            setError('')
        }
    }

    const removeSkill = (skillToRemove: string) => {
        setForm(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skillToRemove) }))
    }

    const handleFinalSubmit = async () => {
        if (!form.fullName || !form.bio || form.skills.length === 0) {
            setError('Please complete all required fields.')
            return
        }

        setIsSubmitting(true)
        setError('')

        try {
            let optimizedUrl = ''

            // Upload Avatar directly to Cloudinary if provided
            if (avatarFile) {
                const compressedFile = await imageCompression(avatarFile, {
                    maxSizeMB: 0.3,
                    maxWidthOrHeight: 800,
                    useWebWorker: true,
                    fileType: 'image/jpeg'
                });

                const signRes = await fetch('/api/cloudinary-sign');
                if (!signRes.ok) throw new Error('Could not connect to image server.');
                
                const { timestamp, signature, folder, apiKey, cloudName } = await signRes.json();

                const uploadData = new FormData();
                uploadData.append('file', compressedFile);
                uploadData.append('api_key', apiKey);
                uploadData.append('timestamp', timestamp);
                uploadData.append('signature', signature);
                uploadData.append('folder', folder);

                const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                    method: 'POST',
                    body: uploadData,
                });

                if (uploadRes.ok) {
                    const uploadResult = await uploadRes.json();
                    optimizedUrl = uploadResult.secure_url.replace('/upload/', '/upload/f_auto,q_auto,w_800/');
                }
            }

            const finalPayload = {
                ...form,
                avatarUrl: optimizedUrl
            }

            const result = await createNetworkProfile(finalPayload)
            
            if (result.success) {
                router.push('/network')
                router.refresh()
            }
        } catch (err: any) {
            setError(err.message || 'Transmission failed. Try again.')
            setIsSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-[#FDFDFD] pt-24 pb-20 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-500">
                <div className="bg-gray-900 p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500 rounded-full blur-3xl opacity-20 -mr-20 -mt-20"></div>
                    <div className="relative z-10">
                        <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-6 backdrop-blur-sm border border-white/20">
                            <Hexagon className="w-6 h-6 text-orange-400" />
                        </div>
                        <h2 className="text-3xl font-black text-white leading-tight">Join The Builders.</h2>
                        <p className="text-gray-400 mt-2 font-medium">Step {step} of 2 • Identity & Expertise</p>
                    </div>
                </div>

                <div className="p-8 md:p-10">
                    {error && (
                        <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-600 text-sm font-bold border border-red-100">
                            {error}
                        </div>
                    )}

                    {step === 1 ? (
                        <div className="space-y-6">
                            {/* Avatar */}
                            <div className="flex flex-col items-center">
                                <div 
                                    onClick={() => fileInputRef.current?.click()}
                                    className="w-24 h-24 rounded-full bg-gray-50 border-2 border-dashed border-gray-300 flex flex-col items-center justify-center overflow-hidden cursor-pointer hover:bg-orange-50 hover:border-orange-300 transition-colors group relative"
                                >
                                    {avatarPreview ? (
                                        <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        <>
                                            <Upload className="w-6 h-6 text-gray-400 group-hover:text-orange-500 mb-1 transition-colors" />
                                            <span className="text-[10px] uppercase font-bold text-gray-400 group-hover:text-orange-500">Photo</span>
                                        </>
                                    )}
                                </div>
                                <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleAvatarSelect} />
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Display Name *</label>
                                    <input 
                                        type="text" 
                                        value={form.fullName}
                                        onChange={e => setForm({...form, fullName: e.target.value})}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-gray-900 focus:bg-white transition-all"
                                        placeholder="e.g. Alex Chen"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Primary Identity *</label>
                                    <div className="flex flex-wrap gap-2">
                                        {ROLE_CATEGORIES.map(role => (
                                            <button
                                                key={role}
                                                onClick={() => setForm({...form, roleCategory: role})}
                                                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${
                                                    form.roleCategory === role 
                                                    ? 'bg-gray-900 border-gray-900 text-white' 
                                                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                                                }`}
                                            >
                                                {role}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Elevator Pitch (Bio) *</label>
                                    <textarea 
                                        value={form.bio}
                                        onChange={e => setForm({...form, bio: e.target.value})}
                                        rows={3}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-gray-900 focus:bg-white transition-all resize-none"
                                        placeholder="What are you building? What's your story?"
                                    />
                                </div>
                            </div>

                            <button
                                onClick={() => { if(form.fullName && form.bio) { setStep(2); setError(''); } else { setError('Name and BIO are required.') } }}
                                className="w-full bg-gray-900 hover:bg-black text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 mt-8"
                            >
                                Next Step <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Top Skills (Press Enter) *</label>
                                <div className="p-2 bg-gray-50 border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-gray-900 focus-within:bg-white transition-all">
                                    <div className="flex flex-wrap gap-2 mb-2">
                                        {form.skills.map(skill => (
                                            <span key={skill} className="px-3 py-1 bg-gray-900 text-white text-xs font-bold rounded-lg flex items-center gap-1">
                                                {skill}
                                                <button onClick={() => removeSkill(skill)} className="hover:text-red-400 ml-1"><X size={12}/></button>
                                            </span>
                                        ))}
                                    </div>
                                    <input 
                                        type="text" 
                                        value={currentSkill}
                                        onChange={e => setCurrentSkill(e.target.value)}
                                        onKeyDown={addSkill}
                                        className="w-full bg-transparent px-2 py-1 font-medium focus:outline-none text-sm"
                                        placeholder={form.skills.length === 0 ? "Type a skill e.g. React.js and press Enter" : "Add another skill..."}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="flex items-center gap-2 text-xs font-bold text-orange-500 uppercase tracking-wider mb-2">
                                    <Briefcase className="w-4 h-4" /> Looking For
                                </label>
                                <input 
                                    type="text" 
                                    value={form.lookingFor}
                                    onChange={e => setForm({...form, lookingFor: e.target.value})}
                                    className="w-full px-4 py-3 bg-orange-50/50 border border-orange-100 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all text-orange-900"
                                    placeholder="e.g. A Tech Co-Founder, or Investment"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">LinkedIn URL</label>
                                    <div className="relative">
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 border-r border-gray-200 pr-2">
                                            <span className="font-serif font-black text-sm text-[#0A66C2]">in</span>
                                        </div>
                                        <input 
                                            type="url" 
                                            value={form.linkedin}
                                            onChange={e => setForm({...form, linkedin: e.target.value})}
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#0A66C2] transition-all"
                                            placeholder="linkedin.com/in/username"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Portfolio / GitHub</label>
                                    <div className="relative">
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 border-r border-gray-200 pr-2">
                                            <LinkIcon className="w-4 h-4" />
                                        </div>
                                        <input 
                                            type="url" 
                                            value={form.portfolio}
                                            onChange={e => setForm({...form, portfolio: e.target.value})}
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all"
                                            placeholder="github.com/ or site.com"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-4 mt-8">
                                <button
                                    onClick={() => setStep(1)}
                                    className="px-6 py-4 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 transition-colors"
                                    type="button"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={handleFinalSubmit}
                                    disabled={isSubmitting}
                                    className="flex-1 bg-[#E83A30] hover:bg-[#d03326] text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Lock in Profile & Join Hub'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

function X({ size }: { size: number }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
    )
}
