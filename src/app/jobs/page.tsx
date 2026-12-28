import { unstable_cache } from 'next/cache';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import JobCard from '@/components/jobs/JobCard';
import { Briefcase } from 'lucide-react';
import Link from 'next/link';
import { Metadata } from 'next';
import BackButton from '@/components/ui/BackButton';

export const metadata: Metadata = {
    title: 'Find Student Jobs & Gigs | Kanelijo Sehore',
    description: 'Explore part-time tutoring gigs, local shop jobs, and freelance opportunities specifically curated for students.',
    openGraph: {
        title: 'Find Student Jobs & Gigs in Sehore | Kanelijo',
        description: 'Explore part-time tutoring gigs, local shop jobs, and freelance opportunities. Get hired today.',
        images: ['https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png'],
    }
}

export const revalidate = 300;

function getPublicSupabase() {
    return createSupabaseClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { auth: { persistSession: false } }
    );
}

const getCachedJobs = unstable_cache(
    async () => {
        const supabase = getPublicSupabase();
        const { data, error } = await supabase
            .from('jobs')
            .select('*')
            .eq('is_active', true)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
    },
    ['jobs-list'],
    { revalidate: 300, tags: ['jobs'] }
);

export default async function JobsPage() {
    let jobs: any[] = [];
    let error: { message: string } | null = null;
    try {
        jobs = await getCachedJobs();
    } catch (err: any) {
        error = { message: err?.message || 'Unable to load jobs.' };
    }

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-24">
            {/* Editorial Header Band */}
            <div className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] pt-6 pb-8 sm:pt-8 sm:pb-10 mb-8">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 left-1/2 h-[260px] w-[600px] -translate-x-1/2 rounded-full opacity-25 blur-[90px] dark:opacity-20"
                    style={{
                        background:
                            'radial-gradient(circle, rgba(255,159,10,0.45) 0%, rgba(255,107,74,0.28) 55%, transparent 100%)',
                    }}
                />
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="mb-4">
                        <BackButton label="Home" className="!static !bg-[var(--bg-canvas)] !border-[var(--border-subtle)] !text-[var(--text-primary)] hover:!border-[#FF9F0A]/50 hover:!text-[#FF6B4A] shadow-none rounded-full" />
                    </div>

                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FF6B4A] mb-2">
                                Student Gigs &amp; Part-Time Work
                            </p>
                            <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[var(--text-primary)] flex items-center gap-3 mb-2">
                                <Briefcase className="w-8 h-8 sm:w-9 sm:h-9 text-[#FF9F0A]" aria-hidden="true" />
                                <span>Find <span className="mango-text-gradient">Jobs</span></span>
                            </h1>
                            <p className="text-[var(--text-secondary)] text-base sm:text-lg max-w-2xl">
                                Find part-time work, tutoring opportunities, and local gigs specifically for students.
                            </p>
                        </div>
                        <Link
                            href="/post-job"
                            className="inline-flex shrink-0 items-center justify-center px-6 py-3 rounded-full text-sm font-medium tracking-[-0.01em] text-white bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] hover:brightness-105 transition-all shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)]"
                        >
                            Post a Job
                        </Link>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {error && (
                    <div className="p-4 bg-[#FF375F]/10 text-[#FF375F] rounded-xl border border-[#FF375F]/30 font-medium text-sm mb-6">
                        Failed to load jobs: {error.message}
                    </div>
                )}

                {!error && (!jobs || jobs.length === 0) ? (
                    <div className="text-center py-20 px-6 bg-[var(--bg-surface)] rounded-[24px] border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] max-w-lg mx-auto">
                        <div className="w-16 h-16 bg-[#FF9F0A]/15 border border-[#FF9F0A]/25 text-[#FF9F0A] rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <Briefcase className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">No Jobs Listed Yet</h3>
                        <p className="text-[var(--text-secondary)] text-sm max-w-sm mx-auto mb-6">Looking for a student employee or private tutor? Post your requirement here.</p>
                        <Link href="/post-job" className="inline-flex items-center justify-center bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] font-medium px-6 py-3 rounded-full hover:opacity-90 transition-all">
                            Post a Job
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {jobs?.map((job) => (
                            <JobCard
                                key={job.id}
                                id={job.id}
                                title={job.title}
                                description={job.description}
                                job_type={job.job_type}
                                salary_info={job.salary_info}
                                contact_email={job.contact_email}
                                contact_phone={job.contact_phone}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
