import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import ChatThread from './ChatThread'

export default async function MessageThreadPage({ 
    params,
    searchParams 
}: { 
    params: { id: string },
    searchParams: { room?: string }
}) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    const roomId = searchParams.room

    if (!roomId) {
        // Fallback or error state
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="bg-white p-8 rounded-2xl shadow-sm text-center">
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Invalid Conversation</h2>
                    <p className="text-gray-500 mb-6">No room context provided for this conversation.</p>
                    <a href="/dashboard" className="px-6 py-2 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition-colors">
                        Back to Dashboard
                    </a>
                </div>
            </div>
        )
    }

    return (
        <ChatThread 
            otherUserId={params.id} 
            roomId={roomId} 
            currentUser={user} 
        />
    )
}
