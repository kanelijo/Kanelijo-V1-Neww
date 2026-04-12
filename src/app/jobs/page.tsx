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
        <div className="min-h-screen bg-gray-50 pt-20 pb-20">
            {/* Hero Banner — instant CSS gradient */}
            <div className="w-full border-b border-gray-200 mb-8">
                <div className="relative w-full h-56 md:h-64 bg-gradient-to-br from-[#E83A30] via-[#d04535] to-[#F0994E] overflow-hidden">
                    {/* Decorative shapes */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
                    <div className="absolute bottom-0 left-1/3 w-40 h-40 bg-white/5 rounded-full translate-y-1/2" />
                    <div className="absolute top-1/2 right-1/4 w-20 h-20 bg-white/10 rounded-full" />
                    {/* Bottom fade */}
                    <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 to-transparent" />
                    
                    {/* Content */}
                    <div className="absolute inset-0 flex flex-col justify-end px-4 sm:px-6 lg:px-8 pb-8 max-w-7xl mx-auto">
                        <div className="mb-4">
                            <BackButton label="Home" className="!bg-white/10 !backdrop-blur-md !border-white/20 !text-white hover:!bg-white/20 hover:!text-white shadow-none" />
                        </div>
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                            <div>
                                <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-2 flex items-center gap-3 drop-shadow-sm">
                                    <Briefcase className="w-10 h-10 text-white/90" />
                                    Find Jobs
                                </h1>
                                <p className="text-white/90 text-lg font-medium drop-shadow-sm">
                                    Find part-time work, tutoring opportunities, and local gigs specifically for students.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {error && (
                    <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 font-medium">
                        Failed to load jobs: {error.message}
                    </div>
                )}

                {!error && (!jobs || jobs.length === 0) ? (
                    <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
                        <Briefcase className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No Jobs Listed Yet</h3>
                        <p className="text-gray-500 max-w-sm mx-auto mb-6">Looking for a student employee or private tutor? Post your requirement here.</p>
                        <Link href="/post-job" className="bg-gray-900 text-white font-bold px-6 py-3 rounded-xl hover:bg-gray-800 transition-colors">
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
