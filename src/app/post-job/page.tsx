import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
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

        await supabaseServer.from('jobs').insert({
            employer_id: user.id,
            title,
            description,
            job_type,
            salary_info,
            contact_phone
        }).select().single();

        redirect('/jobs');
    }

    const inputClass =
        'w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B24B2B] focus:ring-2 focus:ring-[#B24B2B]/15 focus:bg-[var(--bg-surface)] transition-colors';

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pt-6 sm:pt-10 pb-24">
            <div className="max-w-3xl mx-auto px-4">
                <div className="mb-6">
                    <BackButton label="Back to Jobs" className="!static !bg-[var(--bg-surface)] !border-[var(--border-subtle)] !text-[var(--text-primary)] hover:!border-[var(--border-strong)] shadow-none rounded-full" />
                </div>

                <div className="mb-6">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B] mb-1">
                        Student gigs
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                        Post a job or gig
                    </h1>
                </div>

                <form action={submitJob} className="bg-[var(--bg-surface)] p-6 sm:p-8 rounded-2xl border border-[var(--border-subtle)] flex flex-col gap-5">

                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Job Title</label>
                        <input name="title" required placeholder="e.g. Graphic Designer Needed" className={inputClass} />
                    </div>

                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Description</label>
                        <textarea name="description" required rows={4} placeholder="Describe the role and requirements..." className={`${inputClass} resize-none`} />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Job Type</label>
                            <select name="job_type" required className={inputClass}>
                                <option value="part-time">Part Time</option>
                                <option value="internship">Internship</option>
                                <option value="freelance">Freelance / Gig</option>
                                <option value="tutoring">Tutoring</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Pay</label>
                            <input name="salary_info" required placeholder="e.g. ₹500/day" className={`${inputClass} tabular-nums`} />
                        </div>
                    </div>

                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Contact WhatsApp / Phone</label>
                        <input name="contact_phone" required placeholder="+91..." className={`${inputClass} tabular-nums`} />
                    </div>

                    <button type="submit" className="mt-2 bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-[#E5E4DF] font-medium text-sm py-3.5 rounded-full transition-colors w-full">
                        Post Job
                    </button>
                </form>
            </div>
        </div>
    );
}
