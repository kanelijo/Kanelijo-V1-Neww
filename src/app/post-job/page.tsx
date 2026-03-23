import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import BackButton from '@/components/ui/BackButton';
import { sendListingPublishedEmail } from '@/utils/sendListingEmail';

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

        const { data: newJob, error } = await supabaseServer.from('jobs').insert({
            employer_id: user.id,
            title,
            description,
            job_type,
            salary_info,
            contact_phone
        }).select().single();

        if (!error && newJob && user.email) {
            const fullName = user.user_metadata?.full_name || 'Employer'
            const firstName = fullName.split(' ')[0]
            const listingUrl = `https://team.kanelijo.com/jobs` // Jobs don't have individual dynamic routes yet
            sendListingPublishedEmail(user.email, firstName, 'Job', title, listingUrl).catch(console.error)
        }

        redirect('/jobs');
    }

    return (
        <div className="min-h-screen bg-gray-50 pt-20 pb-20">
            <div className="max-w-3xl mx-auto px-4">
                <div className="mb-6">
                    <BackButton label="Back to Jobs" />
                </div>
                
                <h1 className="text-3xl font-black text-gray-900 mb-6">Post a Student Gig</h1>
                
                <form action={submitJob} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-5">
                    
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Job Title</label>
                        <input name="title" required placeholder="e.g. Graphic Designer Needed" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Job Description</label>
                        <textarea name="description" required rows={4} placeholder="Describe the responsibilities and requirements..." className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1.5">Job Type</label>
                            <select name="job_type" required className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none">
                                <option value="part-time">Part Time</option>
                                <option value="internship">Internship</option>
                                <option value="freelance">Freelance / Gig</option>
                                <option value="tutoring">Tutoring</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1.5">Compensation</label>
                            <input name="salary_info" required placeholder="e.g. ₹500/day" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Contact WhatsApp / Phone</label>
                        <input name="contact_phone" required placeholder="+91..." className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>

                    <button type="submit" className="mt-4 bg-gray-900 text-white font-bold py-4 rounded-xl hover:bg-gray-800 transition-colors w-full">
                        Post Job Immediately
                    </button>
                </form>
            </div>
        </div>
    );
}
