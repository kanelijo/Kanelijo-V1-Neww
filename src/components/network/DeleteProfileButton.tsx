'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { deleteNetworkProfile } from '@/app/network/actions'
import { Trash2, Loader2 } from 'lucide-react'

export default function DeleteProfileButton() {
    const [isDeleting, setIsDeleting] = useState(false)
    const router = useRouter()

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to permanently delete your founder profile? This cannot be undone.')) return
        
        setIsDeleting(true)
        const result = await deleteNetworkProfile()
        if (result.success) {
            router.push('/network/join')
            router.refresh()
            setIsDeleting(false)
        } else {
            alert(result.error || 'Failed to delete profile.')
            setIsDeleting(false)
        }
    }

    return (
        <button 
            onClick={handleDelete}
            disabled={isDeleting}
            className="inline-flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-4 py-2 rounded-xl text-sm font-bold transition-colors disabled:opacity-50"
        >
            {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            Delete Profile
        </button>
    )
}
