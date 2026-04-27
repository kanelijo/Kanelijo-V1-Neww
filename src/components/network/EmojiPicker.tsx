'use client'

import { useState, useRef, useEffect } from 'react'
import { Smile } from 'lucide-react'

const EMOJI_CATEGORIES: Record<string, string[]> = {
    'Smileys': ['😀','😂','🤣','😊','😍','🥰','😘','😜','🤪','😎','🤓','🥳','😇','🙃','😋','🤗','🤔','🫡','🫣','😶','🙄','😏','😌','😴','🤤'],
    'Hands': ['👍','👎','👏','🤝','🙌','✌️','🤞','🤙','💪','🫶','👋','🖐️','☝️','🫰','✊','👊','🤜','🤛','👆','👇'],
    'Hearts': ['❤️','🧡','💛','💚','💙','💜','🖤','🤍','💖','💝','💕','💗','💓','💞','💘','❤️‍🔥','💯'],
    'Objects': ['🔥','⭐','✨','💫','🎯','🚀','💡','🎉','🏆','💎','🎵','📸','💻','📱','🎨','📚','🛠️','⚡','🌟','💰'],
}

interface EmojiPickerProps {
    onSelect: (emoji: string) => void
    className?: string
}

export default function EmojiPicker({ onSelect, className = '' }: EmojiPickerProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [activeCategory, setActiveCategory] = useState('Smileys')
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false) }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [])

    return (
        <div className={`relative ${className}`} ref={ref}>
            <button onClick={() => setIsOpen(!isOpen)} className="p-2 text-gray-400 hover:text-[#E8623A] hover:bg-orange-50 rounded-lg transition-colors" type="button">
                <Smile className="w-5 h-5" />
            </button>
            {isOpen && (
                <div className="absolute bottom-full mb-2 right-0 w-72 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#363636] rounded-2xl shadow-2xl overflow-hidden z-50">
                    <div className="flex border-b border-gray-100 dark:border-[#363636] px-2 pt-2">
                        {Object.keys(EMOJI_CATEGORIES).map(cat => (
                            <button key={cat} onClick={() => setActiveCategory(cat)} className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${activeCategory === cat ? 'bg-gray-900 text-white' : 'text-gray-400 hover:text-gray-600'}`}>{cat}</button>
                        ))}
                    </div>
                    <div className="grid grid-cols-8 gap-1 p-3 max-h-48 overflow-y-auto">
                        {EMOJI_CATEGORIES[activeCategory].map(emoji => (
                            <button key={emoji} onClick={() => { onSelect(emoji); setIsOpen(false) }} className="w-8 h-8 flex items-center justify-center text-xl hover:bg-gray-100 dark:hover:bg-[#262626] rounded-lg transition-colors">{emoji}</button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
