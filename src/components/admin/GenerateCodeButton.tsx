'use client'

import { useState } from 'react'
import { Key } from 'lucide-react'

export default function GenerateCodeButton({ roomId }: { roomId: string }) {
    const [isLoading, setIsLoading] = useState(false)

    const handleGenerate = async () => {
        setIsLoading(true)
        try {
            const res = await fetch('/api/admin/generate-claim-code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ roomId })
            })
            const data = await res.json()
            if (res.ok && data.success) {
                alert(`✅ SUCCESS!\n\nHere is the Room Claim Code:\n${data.claimCode}\n\nGive this to the owner. They can go to Kanelijo.com dashboard and submit it to claim the room.`)
            } else {
                alert(`Error: ${data.error}`)
            }
        } catch (err) {
            alert('Network error')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <button
            onClick={handleGenerate}
            disabled={isLoading}
            title="Generate/View Claim Code"
            className="h-8 w-8 text-[#FF9F0A] hover:bg-[#FF9F0A]/12 rounded-lg transition-colors flex items-center justify-center border border-transparent hover:border-[#FF9F0A]/25 disabled:opacity-50"
        >
            <Key className="w-3.5 h-3.5" />
        </button>
    )
}
