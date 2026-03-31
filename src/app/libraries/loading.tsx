import { BookOpen } from 'lucide-react';

export default function LibrariesLoading() {
    return (
        <div className="min-h-screen bg-gray-50 pt-20 pb-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Simulated Back Button */}
                <div className="mb-6 mt-2 animate-pulse">
                    <div className="h-10 w-24 bg-gray-200 rounded-full" />
                </div>

                {/* Simulated Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                    <div className="animate-pulse">
                        <div className="flex items-center gap-3 mb-2">
                            <BookOpen className="w-8 h-8 text-gray-300" />
                            <div className="h-10 w-64 bg-gray-300 rounded-xl" />
                        </div>
                        <div className="h-5 w-96 bg-gray-200 rounded-lg max-w-full" />
                    </div>
                </div>

                {/* Simulated Sponsorship Block */}
                <div className="mb-8 animate-pulse">
                    <div className="bg-gray-200 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 h-48 border border-gray-100" />
                </div>

                {/* Library Skeletons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[...Array(8)].map((_, i) => (
                        <div key={i} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 animate-pulse relative h-96">
                            {/* Inner skeleton structure mimicking the LibraryCard perfectly */}
                            <div className="absolute inset-0 bg-gray-200 h-full w-full opacity-50" />
                            <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-white via-white to-transparent h-1/2 flex flex-col justify-end">
                                <div className="h-5 w-3/4 bg-gray-300 rounded mb-2 z-10" />
                                <div className="h-4 w-1/2 bg-gray-200 rounded mb-4 z-10" />
                                <div className="flex gap-2 mb-3 z-10">
                                    <div className="h-6 w-16 bg-gray-100 rounded-full" />
                                    <div className="h-6 w-16 bg-gray-100 rounded-full" />
                                </div>
                                <div className="h-10 w-full bg-gray-100 rounded-2xl z-10" />
                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </div>
    );
}
