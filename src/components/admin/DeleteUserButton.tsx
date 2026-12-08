'use client'

import { useState } from 'react'
import { Trash2, Loader2 } from 'lucide-react'
import { deleteSystemUser } from '@/app/admin/actions'

export default function DeleteUserButton({ userId, userName }: { userId: string, userName: string }) {
    const [isDeleting, setIsDeleting] = useState(false)
    const [confirmPhase, setConfirmPhase] = useState(false)

    const handleDelete = async () => {
        if (!confirmPhase) {
            setConfirmPhase(true)
            setTimeout(() => setConfirmPhase(false), 3000) // reset after 3 seconds
            return
        }

        setIsDeleting(true)
        try {
            await deleteSystemUser(userId)
            // Page will revalidate and refresh automatically from server action
        } catch (error: any) {
            alert(`Error deleting user: ${error.message}`)
            setIsDeleting(false)
            setConfirmPhase(false)
        }
    }

    return (
        <button
            onClick={handleDelete}
            disabled={isDeleting}
            className={`h-8 rounded-lg text-xs font-semibold transition-all flex items-center justify-center min-w-[32px] ${
                confirmPhase 
                ? 'bg-[#FF375F] text-white hover:brightness-110 w-auto px-3' 
                : 'bg-[#FF375F]/12 text-[#FF375F] hover:bg-[#FF375F]/20 border border-[#FF375F]/20 px-2'
            } disabled:opacity-50`}
        >
            {isDeleting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : confirmPhase ? (
                `Confirm Delete`
            ) : (
                <Trash2 className="w-3.5 h-3.5" />
            )}
        </button>
    )
}
