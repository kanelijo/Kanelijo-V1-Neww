import {
    Body,
    Container,
    Head,
    Heading,
    Hr,
    Html,
    Img,
    Link,
    Preview,
    Section,
    Text,
} from '@react-email/components';
import * as React from 'react';

interface WelcomeEmailProps {
    userFirstname: string;
}

export const WelcomeEmail = ({
    userFirstname,
}: WelcomeEmailProps) => (
    <Html>
        <Head />
        <Preview>Welcome to Kanelijo! Let's celebrate! 🎉</Preview>
        <Body style={main}>
            <Container style={container}>
                {/* Canva style gradient/vibrant header */}
                <Section style={header}>
                    <Img
                        src="https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png"
                        width="80"
                        height="80"
                        alt="Kanelijo"
                        style={logo}
                    />
                    <Heading style={heading}>Woohoo, {userFirstname}! 🎉</Heading>
                    <Text style={subheading}>You are officially on the inside.</Text>
                </Section>
                
                <Section style={bodySection}>
                    <Text style={paragraph}>
                        We are absolutely <strong>thrilled</strong> to have you on board! You just joined Sehore's premier platform for discovering the best student rooms, libraries, tiffins, and gig opportunities.
                    </Text>
                    
                    {/* Celebration Graphic */}
                    <Img 
                        src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=800&auto=format&fit=crop"
                        width="100%"
                        style={celebrationGif}
                        alt="Celebration Time"
                    />
                    
                    <Text style={paragraph}>
                        Get ready to explore, connect, and elevate your student lifestyle. Your perfect space is waiting for you.
                    </Text>
                    
                    <Section style={buttonContainer}>
                        <Link href="https://team.kanelijo.com" style={button}>
                            Let's Go! 🚀
                        </Link>
                    </Section>

                    <Hr style={hr} />
                    
                    <Text style={footer}>
                        Need help getting started? Reply to this email or contact our support team anytime.<br /><br />
                        © 2026 Kanelijo, Sehore, MP.
                    </Text>
                </Section>
            </Container>
        </Body>
    </Html>
);

const main = {
    backgroundColor: '#f3f4f6',
    fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif',
};

const container = {
    backgroundColor: '#ffffff',
    margin: '40px auto',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
    maxWidth: '600px',
};

const header = {
    // A vibrant gradient background (fallback to solid color)
    background: 'linear-gradient(135deg, #FF6B6B 0%, #E83A30 100%)',
    backgroundColor: '#E83A30', 
    padding: '40px 20px',
    textAlign: 'center' as const,
};

const logo = {
    margin: '0 auto',
    marginBottom: '20px',
    borderRadius: '16px',
    boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
    backgroundColor: '#ffffff',
    padding: '4px',
};

const heading = {
    fontSize: '32px',
    fontWeight: '900',
    color: '#ffffff',
    margin: '0',
    letterSpacing: '-1px',
};

const subheading = {
    fontSize: '18px',
    color: '#ffe4e4',
    margin: '10px 0 0 0',
    fontWeight: '500',
};

const bodySection = {
    padding: '40px 30px',
};

const celebrationGif = {
    borderRadius: '12px',
    margin: '20px 0',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
};

const paragraph = {
    fontSize: '16px',
    lineHeight: '1.6',
    color: '#4B5563',
    margin: '0 0 20px',
};

const buttonContainer = {
    textAlign: 'center' as const,
    margin: '32px 0 10px',
};

const button = {
    backgroundColor: '#111827',
    borderRadius: '9999px',
    color: '#ffffff',
    fontSize: '16px',
    fontWeight: 'bold',
    textDecoration: 'none',
    textAlign: 'center' as const,
    display: 'inline-block',
    padding: '16px 40px',
    boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
};

const hr = {
    borderColor: '#e5e7eb',
    margin: '40px 0 30px',
};

const footer = {
    color: '#9ca3af',
    fontSize: '13px',
    lineHeight: '1.5',
    textAlign: 'center' as const,
};

export default WelcomeEmail;
