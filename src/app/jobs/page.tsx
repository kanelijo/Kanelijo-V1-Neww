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
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                <div className="mb-6 mt-2">
                    <BackButton label="Home" />
                </div>

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-black text-gray-900 flex items-center gap-3 mb-2">
                            <Briefcase className="w-8 h-8 text-blue-600" />
                            Find Jobs
                        </h1>
                        <p className="text-gray-500 font-medium">Find part-time work, tutoring opportunities, and local gigs specifically for students.</p>
                    </div>
                </div>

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
