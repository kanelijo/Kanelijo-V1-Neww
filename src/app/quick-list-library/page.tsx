import ListLibraryForm from '@/app/list-library/ListLibraryForm';
import BackButton from '@/components/ui/BackButton';
import { Sparkles, FileWarning } from 'lucide-react';

export default function QuickListLibraryPage() {
    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-12 relative">
            <BackButton />
            
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8 text-center">
                    <div className="inline-flex items-center justify-center bg-orange-100 text-orange-700 px-4 py-1.5 rounded-full font-bold text-sm mb-4 gap-2">
                        <Sparkles className="w-4 h-4" /> Guest Listing Mode
                    </div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Quick List Library Without Account</h1>
                    <p className="text-gray-500 mt-2">
                        You are listing a library securely without logging in. You can claim full ownership of this library later by contacting the platform owner.
                    </p>
                </div>
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                    <ListLibraryForm isGuestMode={true} />
                </div>
            </div>
        </div>
    );
}
