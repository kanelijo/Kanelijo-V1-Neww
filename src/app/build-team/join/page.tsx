'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createNetworkProfile } from '@/app/build-team/actions'
import imageCompression from 'browser-image-compression'

export default function JoinPage() {
    const router = useRouter()
    const [step, setStep] = useState(1)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState('')
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [avatarFile, setAvatarFile] = useState<File | null>(null)
    const [avatarPreview, setAvatarPreview] = useState('')

    const [form, setForm] = useState({
        fullName: '', roleCategory: 'Founder', bio: '', lookingFor: '',
        skills: [] as string[], linkedin: '', portfolio: '', instagram: '', youtube: '', whatsapp: '', avatarUrl: ''
    })
    const [currentSkill, setCurrentSkill] = useState('')

    const ROLES = ['Founder', 'Developer', 'Designer', 'Marketer', 'Investor', 'Sales', 'Product Manager']

    const addSkill = (text: string) => {
        const t = text.trim()
        if (!t || form.skills.length >= 6 || form.skills.includes(t)) return
        setForm(p => ({ ...p, skills: [...p.skills, t] }))
        setCurrentSkill('')
    }

    const handleSkillInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value
        if (val.includes(',')) { const parts = val.split(','); if (parts[0].trim()) addSkill(parts[0]); setCurrentSkill('') }
        else setCurrentSkill(val)
    }

    const handleSubmit = async () => {
        if (!form.fullName || !form.bio || form.skills.length === 0) { setError('Fill all required fields.'); return }
        setIsSubmitting(true); setError('')
        try {
            let url = ''
            if (avatarFile) {
                const c = await imageCompression(avatarFile, { maxSizeMB: 0.3, maxWidthOrHeight: 800, useWebWorker: true, fileType: 'image/jpeg' })
                const s = await fetch('/api/cloudinary-sign'); const d = await s.json()
                const fd = new FormData(); fd.append('file', c); fd.append('api_key', d.apiKey); fd.append('timestamp', d.timestamp); fd.append('signature', d.signature); fd.append('folder', d.folder)
                const r = await fetch(`https://api.cloudinary.com/v1_1/${d.cloudName}/image/upload`, { method: 'POST', body: fd })
                if (r.ok) { const j = await r.json(); url = j.secure_url.replace('/upload/', '/upload/f_auto,q_auto,w_800/') }
            }
            const result = await createNetworkProfile({ ...form, avatarUrl: url })
            if (result.success) { router.push('/build-team'); router.refresh() }
        } catch (err: any) { setError(err.message); setIsSubmitting(false) }
    }

    const InputField = ({ label, value, onChange, placeholder, icon, type = 'text' }: any) => (
        <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#747780', fontFamily: 'Inter, sans-serif' }}>{label}</label>
            <input type={type} value={value} onChange={onChange} placeholder={placeholder}
                className="w-full px-4 py-3 rounded-xl text-sm font-medium focus:outline-none transition-all"
                style={{ background: '#eeeef0', color: '#1a1c1e', fontFamily: 'Inter, sans-serif', border: 'none' }} />
        </div>
    )

    return (
        <div className="min-h-screen pt-24 pb-20 flex items-center justify-center p-4" style={{ background: '#f9f9fc' }}>
            <div className="w-full max-w-2xl rounded-3xl overflow-hidden" style={{ background: '#ffffff', boxShadow: '0 20px 40px rgba(26,28,30,0.06)' }}>
                <div className="p-8 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #00153d, #002867)' }}>
                    <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, #632ce5, transparent 50%)' }}></div>
                    <div className="relative z-10">
                        <h2 style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, fontSize: '1.75rem', color: '#ffffff' }}>Join Build Team</h2>
                        <p className="mt-2 text-sm" style={{ color: 'rgba(255,255,255,0.6)', fontFamily: 'Inter, sans-serif' }}>Step {step}/3 · {step === 1 ? 'Identity' : step === 2 ? 'Skills & Vision' : 'Social Links'}</p>
                    </div>
                </div>

                <div className="p-8">
                    {error && <div className="mb-6 p-3 rounded-xl text-sm font-bold" style={{ background: '#ffdad6', color: '#93000a' }}>{error}</div>}

                    {step === 1 && (
                        <div className="space-y-5">
                            <div className="flex justify-center">
                                <div onClick={() => fileInputRef.current?.click()} className="w-20 h-20 rounded-2xl overflow-hidden cursor-pointer transition-all hover:opacity-80 flex items-center justify-center" style={{ background: '#eeeef0' }}>
                                    {avatarPreview ? <img src={avatarPreview} className="w-full h-full object-cover" alt="" /> : <span className="text-xl" style={{ color: '#747780' }}>📷</span>}
                                </div>
                                <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={e => { if (e.target.files?.[0]) { setAvatarFile(e.target.files[0]); setAvatarPreview(URL.createObjectURL(e.target.files[0])) } }} />
                            </div>
                            <InputField label="Display Name *" value={form.fullName} onChange={(e: any) => setForm({...form, fullName: e.target.value})} placeholder="Your full name" />
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#747780' }}>Primary Role *</label>
                                <div className="flex flex-wrap gap-2">
                                    {ROLES.map(r => (
                                        <button key={r} onClick={() => setForm({...form, roleCategory: r})} className="px-4 py-2 rounded-full text-sm font-bold transition-all"
                                            style={form.roleCategory === r ? { background: '#00153d', color: '#ffffff' } : { background: '#eeeef0', color: '#43474f' }}>{r}</button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#747780' }}>Bio *</label>
                                <textarea value={form.bio} onChange={e => setForm({...form, bio: e.target.value})} rows={3} placeholder="What are you building?"
                                    className="w-full px-4 py-3 rounded-xl text-sm font-medium focus:outline-none resize-none" style={{ background: '#eeeef0', color: '#1a1c1e', border: 'none' }} />
                            </div>
                            <button onClick={() => form.fullName && form.bio ? (setStep(2), setError('')) : setError('Name and Bio required.')}
                                className="w-full py-3.5 rounded-xl text-sm font-bold" style={{ background: 'linear-gradient(135deg, #632ce5, #7c4dff)', color: '#fff' }}>Next →</button>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-5">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#747780' }}>Skills (comma to add) *</label>
                                <div className="p-3 rounded-xl" style={{ background: '#eeeef0' }}>
                                    <div className="flex flex-wrap gap-2 mb-2">
                                        {form.skills.map(s => (
                                            <span key={s} className="px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1" style={{ background: '#68fadd', color: '#00201a' }}>
                                                {s} <button onClick={() => setForm(p => ({...p, skills: p.skills.filter(x => x !== s)}))} className="ml-1 opacity-50 hover:opacity-100">×</button>
                                            </span>
                                        ))}
                                    </div>
                                    <input type="text" value={currentSkill} onChange={handleSkillInput} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(currentSkill) } }}
                                        className="w-full bg-transparent text-sm font-medium focus:outline-none" style={{ color: '#1a1c1e' }} placeholder="Type skill, then comma" />
                                </div>
                            </div>
                            <InputField label="Looking For" value={form.lookingFor} onChange={(e: any) => setForm({...form, lookingFor: e.target.value})} placeholder="e.g. Tech Co-Founder, Investment" />
                            <div className="flex gap-3">
                                <button onClick={() => setStep(1)} className="px-6 py-3.5 rounded-xl text-sm font-bold" style={{ background: '#eeeef0', color: '#43474f' }}>←</button>
                                <button onClick={() => form.skills.length > 0 ? (setStep(3), setError('')) : setError('Add 1 skill.')}
                                    className="flex-1 py-3.5 rounded-xl text-sm font-bold" style={{ background: 'linear-gradient(135deg, #632ce5, #7c4dff)', color: '#fff' }}>Next →</button>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-4">
                            <p className="text-sm mb-2" style={{ color: '#747780' }}>Add your social profiles so founders can connect.</p>
                            <InputField label="WhatsApp" value={form.whatsapp} onChange={(e: any) => setForm({...form, whatsapp: e.target.value})} placeholder="91XXXXXXXXXX" type="tel" />
                            <InputField label="Instagram" value={form.instagram} onChange={(e: any) => setForm({...form, instagram: e.target.value})} placeholder="@username" />
                            <InputField label="LinkedIn" value={form.linkedin} onChange={(e: any) => setForm({...form, linkedin: e.target.value})} placeholder="linkedin.com/in/you" type="url" />
                            <InputField label="YouTube" value={form.youtube} onChange={(e: any) => setForm({...form, youtube: e.target.value})} placeholder="youtube.com/@channel" type="url" />
                            <InputField label="Website" value={form.portfolio} onChange={(e: any) => setForm({...form, portfolio: e.target.value})} placeholder="yoursite.com" type="url" />
                            <div className="flex gap-3 mt-4">
                                <button onClick={() => setStep(2)} className="px-6 py-3.5 rounded-xl text-sm font-bold" style={{ background: '#eeeef0', color: '#43474f' }}>←</button>
                                <button onClick={handleSubmit} disabled={isSubmitting}
                                    className="flex-1 py-3.5 rounded-xl text-sm font-bold disabled:opacity-50" style={{ background: 'linear-gradient(135deg, #632ce5, #7c4dff)', color: '#fff' }}>
                                    {isSubmitting ? 'Launching...' : 'Launch Profile'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
