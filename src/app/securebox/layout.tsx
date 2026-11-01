import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'SecureBox — Private Vault & Stealth Chatting Disguised as a Game | Team43 & Kanelijo',
    description: 'SecureBox hides an end-to-end encrypted private vault and secret chat behind fully playable Brick & Ball and Animal Smash arcade games. Zero-knowledge AES-256 privacy. Built by Team43.',
    keywords: [
        'SecureBox', 'SecureBox apk', 'SecureBox download', 'Team43', 'Team43 SecureBox', 'Nilesh Kuntal',
        'private vault', 'secret chat app', 'game disguise vault',
        'brick and ball vault', 'animal smash hide chat', 'hide photos app',
        'decoy pin vault', 'stealth camera', 'offline encrypted vault', 'kanelijo apps'
    ],
    openGraph: {
        title: 'SecureBox — Private Vault & Stealth Chatting Disguised as a Game',
        description: 'Looks like a casual arcade game. Unlocks a military-grade privacy vault & secret end-to-end encrypted chat with your custom gesture. Built by Team43.',
        url: 'https://kanelijo.com/securebox',
        siteName: 'Kanelijo Apps & Team43',
        locale: 'en_IN',
        type: 'website',
        images: [{
            url: 'https://kanelijo.com/securebox-icon.png',
            width: 512,
            height: 512,
            alt: 'SecureBox by Team43',
        }],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'SecureBox — Private Vault & Stealth Chatting Disguised as a Game',
        description: 'Playable Brick & Ball game on the surface. Encrypted privacy vault & secret chatting underneath. Built by Team43.',
    },
};

export default function SecureBoxLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        '@context': 'https://schema.org',
                        '@graph': [
                            {
                                '@type': 'SoftwareApplication',
                                '@id': 'https://kanelijo.com/securebox#app',
                                name: 'SecureBox',
                                alternateName: ['SecureBox APK', 'Animal Smash SecureBox', 'SecureBox by Team43'],
                                operatingSystem: 'Android',
                                applicationCategory: 'CommunicationApplication',
                                downloadUrl: 'https://kanelijo.com/SecureBox.apk',
                                fileSize: '53.4MB',
                                softwareVersion: '1.0.4',
                                offers: {
                                    '@type': 'Offer',
                                    price: '0',
                                    priceCurrency: 'INR',
                                },
                                author: {
                                    '@type': 'Organization',
                                    name: 'Team43',
                                    url: 'https://kanelijo.com/team43',
                                },
                                publisher: {
                                    '@type': 'Organization',
                                    name: 'Kanelijo',
                                    url: 'https://kanelijo.com',
                                },
                                description: 'SecureBox hides an end-to-end encrypted private vault and secret chat behind arcade games. Zero-knowledge AES-256 privacy.',
                            },
                            {
                                '@type': 'BreadcrumbList',
                                itemListElement: [
                                    {
                                        '@type': 'ListItem',
                                        position: 1,
                                        name: 'Kanelijo',
                                        item: 'https://kanelijo.com',
                                    },
                                    {
                                        '@type': 'ListItem',
                                        position: 2,
                                        name: 'Team43',
                                        item: 'https://kanelijo.com/team43',
                                    },
                                    {
                                        '@type': 'ListItem',
                                        position: 3,
                                        name: 'SecureBox',
                                        item: 'https://kanelijo.com/securebox',
                                    },
                                ],
                            },
                        ],
                    }),
                }}
            />
            {children}
        </>
    );
}
