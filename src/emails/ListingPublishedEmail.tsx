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
        <Preview>Your {listingType} is now live on Kanelijo!</Preview>
        <Body style={main}>
            <Container style={container}>
                <Img
                    src="https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png"
                    width="60"
                    height="60"
                    alt="Kanelijo"
                    style={logo}
                />
                <Heading style={heading}>Congratulations, {userFirstname}! 🚀</Heading>
                
                <Text style={paragraph}>
                    Your <strong>{listingType}</strong> listing titled "{listingTitle}" has been successfully published to Kanelijo. 
                </Text>
                
                <Text style={paragraph}>
                    Students in Sehore can now discover your listing, view your contact details, and connect with you directly.
                </Text>
                
                <Section style={buttonContainer}>
                    <Link href={listingUrl} style={button}>
                        View Your Listing
                    </Link>
                </Section>

                <Hr style={hr} />
                
                <Text style={footer}>
                    Need to make changes? You can edit your listing anytime from your Kanelijo Dashboard.<br />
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

export default ListingPublishedEmail;
