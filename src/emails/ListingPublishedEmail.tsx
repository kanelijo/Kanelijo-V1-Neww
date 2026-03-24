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

interface ListingPublishedEmailProps {
    userFirstname: string;
    listingType: string;
    listingTitle: string;
    listingUrl: string;
}

export const ListingPublishedEmail = ({
    userFirstname,
    listingType,
    listingTitle,
    listingUrl,
}: ListingPublishedEmailProps) => (
    <Html>
        <Head />
        <Preview>Boom! Your {listingType} is now live! 🚀</Preview>
        <Body style={main}>
            <Container style={container}>
                {/* Canva style vibrant header */}
                <Section style={header}>
                    <Img
                        src="https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png"
                        width="70"
                        height="70"
                        alt="Kanelijo"
                        style={logo}
                    />
                    <Heading style={heading}>It's Live, {userFirstname}! 🌟</Heading>
                    <Text style={subheading}>Your {listingType} has hit the spotlight.</Text>
                </Section>
                
                <Section style={bodySection}>
                    {/* Celebration / Premium Listing Graphic */}
                    <Img 
                        src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=800&auto=format&fit=crop"
                        width="100%"
                        style={celebrationImage}
                        alt="Premium Property Celebration"
                    />
                    <Text style={paragraph}>
                        Congratulations! Your <strong>{listingType}</strong> listing titled <span style={highlight}>"{listingTitle}"</span> has been successfully published to Kanelijo. 
                    </Text>
                    
                    <Text style={paragraph}>
                        Students and professionals in Sehore can now discover your property, view your details, and reach out to you directly. Get ready for the traffic!
                    </Text>
                    
                    <Section style={buttonContainer}>
                        <Link href={listingUrl} style={button}>
                            See Your Masterpiece 🚀
                        </Link>
                    </Section>

                    <Hr style={hr} />
                    
                    <Text style={footer}>
                        Need to make a quick edit? You can update your listing details anytime right from your Kanelijo Dashboard.<br /><br />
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
    background: 'linear-gradient(135deg, #8B5CF6 0%, #D946EF 100%)', // Canva signature purple/pink vibes
    backgroundColor: '#8B5CF6',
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
    color: '#f3e8ff',
    margin: '10px 0 0 0',
    fontWeight: '500',
};

const bodySection = {
    padding: '40px 30px',
};

const celebrationImage = {
    borderRadius: '12px',
    margin: '0 0 24px 0',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
};

const highlight = {
    color: '#8B5CF6',
    fontWeight: 'bold',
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

export default ListingPublishedEmail;
