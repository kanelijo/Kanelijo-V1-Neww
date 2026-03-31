import { Store } from 'lucide-react';

export default function ShopsLoading() {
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
                            <Store className="w-8 h-8 text-gray-300" />
                            <div className="h-10 w-72 bg-gray-300 rounded-xl" />
                        </div>
                        <div className="h-5 w-80 bg-gray-200 rounded-lg max-w-full" />
                    </div>
                </div>

                {/* Simulated Sponsorship Block */}
                <div className="mb-8 animate-pulse">
                    <div className="bg-gray-200 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 h-48 border border-gray-100" />
                </div>

                {/* Shop Skeletons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[...Array(8)].map((_, i) => (
                        <div key={i} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 animate-pulse relative h-[22rem]">
                            {/* Image Placeholder */}
                            <div className="w-full h-48 bg-gray-200" />
                            
                            {/* Card Content Placeholder */}
                            <div className="p-5 flex flex-col justify-between h-[calc(100%-12rem)]">
                                <div>
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="h-5 w-2/3 bg-gray-300 rounded" />
                                        <div className="h-5 w-12 bg-gray-200 rounded" />
                                    </div>
                                    <div className="h-4 w-1/2 bg-gray-200 rounded mb-4" />
                                </div>
                                <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
                                    <div className="h-8 w-16 bg-gray-200 rounded-lg" />
                                    <div className="h-8 w-24 bg-gray-200 rounded-xl" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </div>
    );
}
