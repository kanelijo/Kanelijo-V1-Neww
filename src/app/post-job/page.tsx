import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import { revalidatePath, revalidateTag } from 'next/cache';
import BackButton from '@/components/ui/BackButton';

export default async function PostJobPage() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Must be logged in
    if (!user) {
        redirect('/login');
    }

    async function submitJob(formData: FormData) {
        'use server';
        const supabaseServer = createClient();
        
        const title = formData.get('title') as string;
        const description = formData.get('description') as string;
        const job_type = formData.get('job_type') as string;
        const salary_info = formData.get('salary_info') as string;
        const contact_phone = formData.get('contact_phone') as string;
        
        const { data: { user } } = await supabaseServer.auth.getUser();
        if (!user) return;

        const { error } = await supabaseServer.from('jobs').insert({
            employer_id: user.id,
            title,
            description,
            job_type,
            salary_info,
            contact_phone
        });

        if (error) {
            console.error('Post job insert error:', error);
            throw new Error(`Failed to post job: ${error.message}`);
        }

        revalidateTag('jobs');
        revalidatePath('/jobs');
        redirect('/jobs');
    }

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pt-6 pb-24">
            <div className="max-w-3xl mx-auto px-4">
                <div className="mb-6">
                    <BackButton label="Back to Jobs" className="!static !bg-[var(--bg-surface)] !border-[var(--border-subtle)] !text-[var(--text-primary)] hover:!border-[#FF9F0A]/50 hover:!text-[#FF6B4A] shadow-none rounded-full" />
                </div>
                
                <div className="mb-6">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FF6B4A] mb-1.5">
                        Employer Workspace
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                        Post a Student Gig
                    </h1>
                </div>
                
                <form action={submitJob} className="bg-[var(--bg-surface)] p-6 sm:p-8 rounded-xl shadow-[var(--shadow-bento)] border border-[var(--border-subtle)] flex flex-col gap-5">
                    
                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Job Title</label>
                        <input name="title" required placeholder="e.g. Graphic Designer Needed" className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#FF9F0A] transition-colors" />
                    </div>

                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Job Description</label>
                        <textarea name="description" required rows={4} placeholder="Describe the responsibilities and requirements..." className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#FF9F0A] transition-colors" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Job Type</label>
                            <select name="job_type" required className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#FF9F0A] transition-colors">
                                <option value="part-time">Part Time</option>
                                <option value="internship">Internship</option>
                                <option value="freelance">Freelance / Gig</option>
                                <option value="tutoring">Tutoring</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Compensation</label>
                            <input name="salary_info" required placeholder="e.g. ₹500/day" className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#FF9F0A] transition-colors tabular-nums" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Contact WhatsApp / Phone</label>
                        <input name="contact_phone" required placeholder="+91..." className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#FF9F0A] transition-colors tabular-nums" />
                    </div>

                    <button type="submit" className="mt-2 bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 text-white font-medium tracking-[-0.01em] py-3.5 rounded-full shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] transition-all w-full">
                        Post Job Immediately
                    </button>
                </form>
            </div>
        </div>
    );
}
