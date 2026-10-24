import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'SecureBox — Private Vault & Stealth Chatting Disguised as a Game | Kanelijo',
    description: 'SecureBox hides an end-to-end encrypted private vault and secret chat behind fully playable Brick & Ball and Animal Smash arcade games. Zero-knowledge AES-256 privacy.',
    keywords: [
        'SecureBox', 'private vault', 'secret chat app', 'game disguise vault',
        'brick and ball vault', 'animal smash hide chat', 'hide photos app',
        'decoy pin vault', 'stealth camera', 'offline encrypted vault', 'kanelijo apps'
    ],
    openGraph: {
        title: 'SecureBox — Private Vault & Stealth Chatting Disguised as a Game',
        description: 'Looks like a casual arcade game. Unlocks a military-grade privacy vault & secret end-to-end encrypted chat with your custom gesture.',
        url: 'https://kanelijo.com/securebox',
        siteName: 'Kanelijo Apps',
        locale: 'en_IN',
        type: 'website',
        images: [{
            url: 'https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png',
            width: 512,
            height: 512,
            alt: 'SecureBox by Kanelijo',
        }],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'SecureBox — Private Vault & Stealth Chatting Disguised as a Game',
        description: 'Playable Brick & Ball game on the surface. Encrypted privacy vault & secret chatting underneath.',
    },
};

export default function SecureBoxLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
