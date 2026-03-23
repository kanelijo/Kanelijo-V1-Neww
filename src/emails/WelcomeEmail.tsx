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
        <Preview>Welcome to Kanelijo - Find your perfect student home in Sehore!</Preview>
        <Body style={main}>
            <Container style={container}>
                <Img
                    src="https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png"
                    width="60"
                    height="60"
                    alt="Kanelijo"
                    style={logo}
                />
                <Heading style={heading}>Welcome to Kanelijo, {userFirstname}! 🎉</Heading>
                
                <Text style={paragraph}>
                    We are thrilled to have you on board. Kanelijo is Sehore's premier platform for discovering student rooms, libraries, tiffins, and gig opportunities.
                </Text>
                
                <Section style={buttonContainer}>
                    <Link href="https://team.kanelijo.com" style={button}>
                        Explore Top Rooms
                    </Link>
                </Section>
                
                <Text style={paragraph}>
                    If you're an owner, you can immediately start listing your Rooms, Libraries, or Shops by clicking "List Room" on our platform. Your listings will instantly be published in our mobile-first dynamic ecosystem!
                </Text>

                <Hr style={hr} />
                
                <Text style={footer}>
                    Need help? Reply to this email or contact support.<br />
                    © 2026 Kanelijo, Sehore, MP.
                </Text>
            </Container>
        </Body>
    </Html>
);

const main = {
    backgroundColor: '#f6f9fc',
    fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
    backgroundColor: '#ffffff',
    margin: '0 auto',
    padding: '40px 20px',
    marginBottom: '64px',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
};

const logo = {
    margin: '0 auto',
    marginBottom: '24px',
    borderRadius: '12px',
};

const heading = {
    fontSize: '24px',
    letterSpacing: '-0.5px',
    lineHeight: '1.3',
    fontWeight: '800',
    color: '#111827',
    textAlign: 'center' as const,
    padding: '0 0 10px',
};

const paragraph = {
    fontSize: '16px',
    lineHeight: '1.6',
    color: '#374151',
    margin: '0 0 20px',
};

const buttonContainer = {
    textAlign: 'center' as const,
    margin: '32px 0',
};

const button = {
    backgroundColor: '#E83A30',
    borderRadius: '8px',
    color: '#fff',
    fontSize: '16px',
    fontWeight: 'bold',
    textDecoration: 'none',
    textAlign: 'center' as const,
    display: 'inline-block',
    padding: '14px 32px',
};

const hr = {
    borderColor: '#e6ebf1',
    margin: '32px 0 24px',
};

const footer = {
    color: '#9ca3af',
    fontSize: '14px',
    lineHeight: '1.5',
    textAlign: 'center' as const,
};

export default WelcomeEmail;
