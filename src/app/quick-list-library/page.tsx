import ListLibraryForm from '@/app/list-library/ListLibraryForm';
import BackButton from '@/components/ui/BackButton';
import { Sparkles } from 'lucide-react';

export default function QuickListLibraryPage() {
    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] pt-4 sm:pt-8 pb-16 relative">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-4">
                    <BackButton className="static" />
                </div>
                <div className="mb-8 text-center">
                    <div className="inline-flex items-center justify-center bg-[#FF9F0A]/12 text-[#FF9F0A] border border-[#FF9F0A]/25 px-3.5 py-1 rounded-full font-semibold text-[11px] uppercase tracking-wider mb-3 gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" /> Guest Listing Mode
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">Quick List Library Without Account</h1>
                    <p className="text-[var(--text-secondary)] text-sm mt-2 max-w-xl mx-auto">
                        You are listing a library securely without logging in. You can claim full ownership of this library later by contacting the platform owner.
                    </p>
                </div>
                <ListLibraryForm isGuestMode={true} />
            </div>
        </div>
    );
}
