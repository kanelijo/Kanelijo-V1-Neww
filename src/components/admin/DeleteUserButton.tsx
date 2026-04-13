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
            className={`p-2 rounded-xl text-sm font-bold transition-all flex items-center justify-center min-w-[36px] ${
                confirmPhase 
                ? 'bg-red-600 text-white shadow-md hover:bg-red-700 w-auto px-4' 
                : 'bg-red-50 text-red-500 hover:bg-red-100'
            } disabled:opacity-50`}
        >
            {isDeleting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
            ) : confirmPhase ? (
                `Confirm Delete`
            ) : (
                <Trash2 className="w-4 h-4" />
            )}
        </button>
    )
}
