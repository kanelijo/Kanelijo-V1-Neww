import ListRoomForm from '@/app/list-room/ListRoomForm';
import BackButton from '@/components/ui/BackButton';

export default function QuickListPage() {
    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] pt-6 sm:pt-10 pb-16">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-4">
                    <BackButton className="static" />
                </div>
                <div className="mb-8 text-center">
                    <span className="inline-block bg-[var(--tint-peach)] text-[#B24B2B] dark:text-[#E07A5B] border border-[#D99B84]/30 px-3.5 py-1 rounded-full font-semibold text-[11px] uppercase tracking-wider mb-3">
                        No account needed
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                        Quick list a room
                    </h1>
                    <p className="text-[var(--text-secondary)] text-sm mt-2 max-w-lg mx-auto">
                        Submit your room in a few steps without signing in.
                    </p>
                </div>
                <div className="bg-[var(--bg-surface)] p-5 md:p-8 rounded-2xl border border-[var(--border-subtle)]">
                    <ListRoomForm isGuestMode={true} />
                </div>
            </div>
        </div>
    );
}
