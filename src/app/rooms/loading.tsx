// Minimal loading indicator for rooms page — only shows during server data fetch
export default function RoomsLoading() {
    return (
        <div className="min-h-screen bg-white pt-24 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="h-1 w-full bg-gray-100 rounded overflow-hidden">
                    <div className="h-1 bg-[#E83A30]/60 rounded animate-pulse" style={{ width: '60%' }} />
                </div>
            </div>
        </div>
    )
}
