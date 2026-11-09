'use client'

import { useFormStatus } from 'react-dom'
import { ReactNode } from 'react'

interface SubmitButtonProps {
    children: ReactNode
    pendingText?: string
    className?: string
}

function Spinner() {
    return (
        <i className="fa-solid fa-circle-notch fa-spin text-current" aria-hidden="true" />
    )
}

function LoadingDots({ text }: { text: string }) {
    return (
        <span className="flex items-center gap-2">
            <Spinner />
            <span className="relative">
                {text}
                <span className="loading-dots" />
            </span>
        </span>
    )
}

export default function SubmitButton({
    children,
    pendingText = 'Please wait',
    className,
}: SubmitButtonProps) {
    const { pending } = useFormStatus()

    return (
        <button
            type="submit"
            disabled={pending}
            className={`flex items-center justify-center gap-2 transition-all duration-150 active:scale-[0.97] select-none ${
                pending ? 'opacity-80 cursor-not-allowed' : 'cursor-pointer'
            } ${className || ''}`}
        >
            {pending ? <LoadingDots text={pendingText} /> : children}
        </button>
    )
}
