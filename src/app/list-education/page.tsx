import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import ListEducationForm from './ListEducationForm';
import BackButton from '@/components/ui/BackButton';
import { GraduationCap } from 'lucide-react';

export default async function ListEducationPage() {
    const supabase = createClient();

    // Verify authentication
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login?message=You must be logged in to list a service.');
    }

    // Ensure the user has a profile record initialized
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

    if (!profile) {
        await supabase.from('profiles').insert([
            { id: user.id, role: 'owner', full_name: user.email?.split('@')[0] || 'User' }
        ]);
    }

    // Students must become hosts first
    if (profile && profile.role !== 'owner') {
        redirect('/become-a-host');
    }

    return (
        <div className="min-h-screen bg-gray-50 pt-14 md:pt-24 pb-12 relative">
            <BackButton label="Back to Education Hub" url="/education" />
            
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-4 text-center">
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-center justify-center gap-3">
                        <GraduationCap className="w-8 h-8 text-[#E83A30]" />
                        List Your Education Service
                    </h1>
                    <p className="text-gray-500 mt-2 font-medium">
                        Join the Kanelijo ecosystem and attract thousands of students.
                    </p>
                </div>
                <div className="bg-white p-5 md:p-8 rounded-3xl shadow-sm border border-gray-100">
                    <ListEducationForm />
                </div>
            </div>
        </div>
    );
}
