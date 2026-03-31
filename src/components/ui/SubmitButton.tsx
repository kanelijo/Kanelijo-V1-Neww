'use client'

import { useFormStatus } from 'react-dom'
import { ReactNode } from 'react'
import { MapPin } from 'lucide-react'

interface SubmitButtonProps {
    children: ReactNode
    pendingText?: string
    className?: string
}

export default function SubmitButton({ children, pendingText = 'Please wait...', className }: SubmitButtonProps) {
    const { pending } = useFormStatus()

    return (
        <button
            type="submit"
            disabled={pending}
            className={`flex items-center justify-center gap-2 transition-all ${
                pending ? 'opacity-70 cursor-not-allowed' : ''
            } ${className || ''}`}
        >
            {pending ? (
                <>
                    <MapPin className="animate-bounce w-5 h-5 text-current" />
                    {pendingText}
                </>
            ) : (
                children
            )}
        </button>
    )
}
