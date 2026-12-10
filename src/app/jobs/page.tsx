import { createClient } from '@/utils/supabase/server';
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

export const dynamic = 'force-dynamic';

export default async function JobsPage() {
    const supabase = createClient();

    // Fetch active jobs
    const { data: jobs, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-24">
            {/* Editorial Header Band */}
            <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] pt-6 pb-8 sm:pt-8 sm:pb-9 mb-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="mb-4">
                        <BackButton label="Home" className="!static !bg-[var(--bg-canvas)] !border-[var(--border-subtle)] !text-[var(--text-primary)] hover:!border-[var(--border-strong)] shadow-none rounded-full" />
                    </div>

                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B] mb-2">
                                Part-Time &amp; Gigs
                            </p>
                            <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[var(--text-primary)] flex items-center gap-3 mb-2">
                                <Briefcase className="w-8 h-8 sm:w-9 sm:h-9 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
                                <span>Student <span className="text-[#B24B2B] dark:text-[#E07A5B]">Jobs</span></span>
                            </h1>
                            <p className="text-[var(--text-secondary)] text-sm sm:text-base max-w-2xl">
                                Part-time roles, tutoring, and local gigs for students.
                            </p>
                        </div>
                        <Link
                            href="/post-job"
                            className="inline-flex shrink-0 items-center justify-center px-5 py-2.5 rounded-full text-sm font-medium tracking-[-0.01em] bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-white transition-colors"
                        >
                            Post a job
                        </Link>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {error && (
                    <div className="p-4 bg-[#FDF1EF] dark:bg-[#2B1917] text-[#B93829] dark:text-[#EA7B6E] rounded-xl border border-[#E8B4AE] dark:border-[#B93829]/40 font-medium text-sm mb-6">
                        Failed to load jobs: {error.message}
                    </div>
                )}

                {!error && (!jobs || jobs.length === 0) ? (
                    <div className="text-center py-16 px-6 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] max-w-lg mx-auto">
                        <div className="w-14 h-14 bg-[#FAF0E9] dark:bg-[#231B16] border border-[#D99B84]/45 dark:border-[#B24B2B]/35 text-[#B24B2B] dark:text-[#E07A5B] rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <Briefcase className="w-7 h-7" />
                        </div>
                        <h3 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-2">No jobs listed yet</h3>
                        <p className="text-[var(--text-secondary)] text-sm max-w-sm mx-auto mb-6">Hiring a student helper or tutor? Post a listing for free.</p>
                        <Link href="/post-job" className="inline-flex items-center justify-center bg-[#1A1A1A] text-[#FAF9F6] dark:bg-[#F3F2EE] dark:text-[#141413] font-medium px-6 py-2.5 rounded-full hover:opacity-90 transition-opacity text-sm">
                            Post a job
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
