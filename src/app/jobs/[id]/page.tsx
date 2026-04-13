import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import { Briefcase, DollarSign, Mail, Phone, Info, ShieldCheck, Clock, MapPin } from 'lucide-react'
import BackButton from '@/components/ui/BackButton'
import ContactOwnerButton from '@/components/rooms/ContactOwnerButton'

export const dynamic = 'force-dynamic'

export default async function JobDetailPage({ params }: { params: { id: string } }) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { data: job, error } = await supabase
        .from('jobs')
        .select(`
            *,
            profiles!employer_id(full_name, phone)
        `)
        .eq('id', params.id)
        .single()

    if (error || !job) {
        notFound()
    }

    const employer = job.profiles as any

    return (
        <div className="min-h-screen bg-gray-50 pb-24">
            {/* CSS Gradient Hero */}
            <div className="relative w-full h-64 md:h-80 bg-gradient-to-br from-[#E83A30] via-[#d04535] to-[#F0994E] overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
                <div className="absolute bottom-0 left-1/3 w-40 h-40 bg-white/5 rounded-full translate-y-1/2" />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent" />
                
                <div className="absolute top-24 left-4 sm:left-8 z-20">
                    <BackButton label="Back to Jobs" className="!bg-white/10 !backdrop-blur-md !border-white/20 !text-white hover:!bg-white/20 shadow-none" />
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left Content Column */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Title Card */}
                        <div className="bg-white rounded-[2rem] p-8 shadow-xl shadow-gray-200/50 border border-gray-100">
                            <div className="flex flex-wrap gap-2 mb-4">
                                <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-1.5 border border-blue-100">
                                    <Briefcase className="w-3.5 h-3.5" /> {job.job_type}
                                </span>
                            </div>
                            
                            <h1 className="text-3xl sm:text-5xl font-black text-gray-900 tracking-tight leading-tight mb-6">
                                {job.title}
                            </h1>
                            
                            <div className="flex flex-wrap gap-4 pt-6 border-t border-gray-100">
                                <div className="flex items-center gap-3 bg-emerald-50 px-5 py-4 rounded-2xl border border-emerald-100 flex-1">
                                    <DollarSign className="w-6 h-6 text-emerald-600" />
                                    <div>
                                        <p className="text-xs text-emerald-600/70 font-bold uppercase tracking-wider">Compensation</p>
                                        <p className="text-emerald-700 text-lg font-black">{job.salary_info || "Negotiable"}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 bg-gray-50 px-5 py-4 rounded-2xl border border-gray-100 flex-1">
                                    <Clock className="w-6 h-6 text-gray-500" />
                                    <div>
                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Posted</p>
                                        <p className="text-gray-900 font-bold">{new Date(job.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
                            <h2 className="text-xl font-black text-gray-900 mb-4 flex items-center gap-2">
                                <Info className="w-5 h-5 text-gray-400" /> Job Description & Requirements
                            </h2>
                            <p className="text-gray-700 font-medium leading-relaxed max-w-3xl whitespace-pre-line text-lg">
                                {job.description}
                            </p>
                        </div>
                    </div>

                    {/* Right Sticky Sidebar (Employer & Action) */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24 space-y-6">
                            <div className="bg-white rounded-[2.5rem] p-8 shadow-2xl shadow-gray-200/50 border border-gray-100">
                                <div className="mb-6">
                                    <p className="text-gray-400 font-bold uppercase tracking-widest text-xs mb-2">Local Opportunity</p>
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-8 h-8 text-[#E83A30]" />
                                        <span className="text-xl font-black text-gray-900 tracking-tight">
                                            Sehore, MP
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-6 border-t border-gray-100">
                                    <h3 className="font-bold text-gray-900">Employer Details</h3>
                                    
                                    <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl">
                                        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-inner uppercase">
                                            {employer?.full_name?.charAt(0) || employer?.phone?.charAt(0) || 'E'}
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">{employer?.full_name || 'Verified Employer'}</p>
                                            <p className="text-sm text-gray-500 font-medium">Kanelijo Partner</p>
                                        </div>
                                    </div>

                                    {/* Direct Contact Mechanism */}
                                    <div className="pt-4 flex flex-col gap-3">
                                        {job.contact_phone && (
                                            <ContactOwnerButton 
                                                roomId={job.id} 
                                                ownerId={job.employer_id} 
                                                isLoggedIn={!!user} 
                                                ownerName={employer?.full_name || 'Employer'} 
                                                ownerPhone={job.contact_phone} 
                                            />
                                        )}
                                        
                                        {job.contact_email && (
                                            <a 
                                                href={`mailto:${job.contact_email}?subject=Applying for ${job.title} via Kanelijo`}
                                                className="flex items-center justify-center gap-2 w-full bg-gray-900 text-white font-bold py-3.5 rounded-xl hover:bg-gray-800 transition-colors"
                                            >
                                                <Mail className="w-5 h-5" /> Email Application
                                            </a>
                                        )}
                                        
                                        <p className="text-center text-xs text-gray-400 mt-2 font-medium">
                                            Tips: Mention Kanelijo when you reach out!
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}
