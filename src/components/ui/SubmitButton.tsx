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
        <svg
            className="animate-spin w-4 h-4 text-current"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
        >
            <circle
                className="opacity-25"
                cx="12" cy="12" r="10"
                stroke="currentColor"
                strokeWidth="4"
            />
            <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
        </svg>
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
