'use client'

import { useState } from 'react'
import { Trash2, Loader2 } from 'lucide-react'
import { deleteSystemEntity } from '@/app/admin/actions'

export default function DeleteEntityButton({ entityId, entityName, table }: { entityId: string, entityName: string, table: 'rooms' | 'libraries' | 'shops' }) {
    const [isDeleting, setIsDeleting] = useState(false)
    const [confirmPhase, setConfirmPhase] = useState(false)

    const handleDelete = async () => {
        if (!confirmPhase) {
            setConfirmPhase(true)
            setTimeout(() => setConfirmPhase(false), 3000)
            return
        }

        setIsDeleting(true)
        try {
            await deleteSystemEntity(entityId, table)
        } catch (error: any) {
            alert(`Error deleting ${entityName}: ${error.message}`)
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
