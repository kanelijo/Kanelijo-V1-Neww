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
    Font,
    Row,
    Column,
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
        <Head>
            <Font
                fontFamily="Poppins"
                fallbackFontFamily={['Helvetica', 'Arial', 'sans-serif']}
                webFont={{
                    url: 'https://fonts.gstatic.com/s/poppins/v21/pxiEyp8kv8JHgFVrJJfecg.woff2',
                    format: 'woff2',
                }}
                fontWeight={400}
                fontStyle="normal"
            />
            <Font
                fontFamily="Poppins"
                fallbackFontFamily={['Helvetica', 'Arial', 'sans-serif']}
                webFont={{
                    url: 'https://fonts.gstatic.com/s/poppins/v21/pxiByp8kv8JHgFVrLEj6Z1xlFQ.woff2',
                    format: 'woff2',
                }}
                fontWeight={700}
                fontStyle="normal"
            />
        </Head>
        <Preview>Your {listingType} is now live on Kanelijo! 🚀</Preview>
        <Body style={main}>
            <Container style={container}>
                {/* Brand Accent Stripe */}
                <Section style={accentStripe} />

                {/* Logo Header */}
                <Section style={logoSection}>
                    <Img
                        src="https://res.cloudinary.com/dbfhzoeid/image/upload/v1714494191/kanelijo/logo_uvjzzp.png"
                        width="56"
                        height="56"
                        alt="Kanelijo"
                        style={logo}
                    />
                    <Text style={brandName}>KANELIJO</Text>
                </Section>

                <Hr style={lightDivider} />

                {/* Hero */}
                <Section style={heroSection}>
                    <Text style={heroEmoji}>🎉</Text>
                    <Heading style={heading}>You&apos;re Live, {userFirstname}!</Heading>
                    <Text style={subheading}>
                        Your {listingType.toLowerCase()} is now published and visible to everyone on Kanelijo.
                    </Text>
                </Section>

                {/* Listing Card */}
                <Section style={cardSection}>
                    <Section style={listingCard}>
                        <Text style={cardLabel}>{listingType.toUpperCase()} LISTING</Text>
                        <Heading as="h2" style={cardTitle}>&quot;{listingTitle}&quot;</Heading>
                        <Section style={cardStatus}>
                            <Text style={cardStatusText}>✅ Published and ready for students to discover</Text>
                        </Section>
                    </Section>
                </Section>

                {/* What Happens Next */}
                <Section style={stepsSection}>
                    <Heading as="h3" style={stepsHeading}>What happens next</Heading>
                    
                    <Row style={stepRow}>
                        <Column style={stepIconCol}>
                            <Text style={stepIcon}>🔍</Text>
                        </Column>
                        <Column style={stepTextCol}>
                            <Text style={stepTitle}>Students will discover you</Text>
                            <Text style={stepDesc}>Your listing appears on the browse page and in search results.</Text>
                        </Column>
                    </Row>
                    
                    <Row style={stepRow}>
                        <Column style={stepIconCol}>
                            <Text style={stepIcon}>📩</Text>
                        </Column>
                        <Column style={stepTextCol}>
                            <Text style={stepTitle}>Get inquiry notifications</Text>
                            <Text style={stepDesc}>We&apos;ll email you when someone views your contact info.</Text>
                        </Column>
                    </Row>
                    
                    <Row style={stepRow}>
                        <Column style={stepIconCol}>
                            <Text style={stepIcon}>⚙️</Text>
                        </Column>
                        <Column style={stepTextCol}>
                            <Text style={stepTitle}>Manage from your Dashboard</Text>
                            <Text style={stepDesc}>Edit details, update photos, or mark as occupied anytime.</Text>
                        </Column>
                    </Row>
                </Section>

                {/* CTA Button */}
                <Section style={ctaSection}>
                    <Link href={listingUrl} style={ctaButton}>
                        View Your Listing →
                    </Link>
                </Section>

                <Hr style={lightDivider} />

                {/* Footer */}
                <Section style={footer}>
                    <Text style={socialLinks}>
                        <Link href="https://instagram.com/kanelijo" style={socialLink}>Instagram</Link>
                        {' · '}
                        <Link href="https://youtube.com/@kanelijo" style={socialLink}>YouTube</Link>
                        {' · '}
                        <Link href="https://wa.me/917389937186" style={socialLink}>WhatsApp</Link>
                    </Text>
                    <Text style={footerHelp}>
                        Need help? Reply to this email or visit{' '}
                        <Link href="https://kanelijo.com/contact" style={footerLink}>kanelijo.com/contact</Link>
                    </Text>
                    <Text style={footerCopy}>
                        © {new Date().getFullYear()} Kanelijo · Sehore, Madhya Pradesh
                    </Text>
                </Section>
            </Container>
        </Body>
    </Html>
);

// ─── Styles ───────────────────────────────────────────────────────────

const main = {
    backgroundColor: '#f0f0f5',
    fontFamily: "'Poppins',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif",
};

const container = {
    backgroundColor: '#ffffff',
    margin: '40px auto',
    borderRadius: '20px',
    overflow: 'hidden' as const,
    boxShadow: '0 20px 60px rgba(0,0,0,0.08)',
    maxWidth: '600px',
};

const accentStripe = {
    height: '5px',
    background: 'linear-gradient(90deg,#E83A30,#F0994E)',
    backgroundColor: '#E83A30',
};

const logoSection = {
    padding: '32px 32px 0',
    textAlign: 'center' as const,
};

const logo = {
    margin: '0 auto',
    display: 'block' as const,
    borderRadius: '14px',
    backgroundColor: '#ffffff',
    padding: '2px',
    border: '2px solid #f3f4f6',
};

const brandName = {
    margin: '12px 0 0',
    fontSize: '15px',
    fontWeight: '700',
    color: '#111827',
    letterSpacing: '1.5px',
    textTransform: 'uppercase' as const,
};

const lightDivider = {
    borderColor: '#f3f4f6',
    margin: '20px 40px 0',
};

const heroSection = {
    padding: '32px 40px 24px',
    textAlign: 'center' as const,
};

const heroEmoji = {
    margin: '0 0 8px',
    fontSize: '40px',
    lineHeight: '1',
};

const heading = {
    margin: '0 0 8px',
    fontSize: '26px',
    fontWeight: '800',
    color: '#111827',
    letterSpacing: '-0.5px',
    lineHeight: '1.2',
};

const subheading = {
    margin: '0',
    fontSize: '15px',
    color: '#6b7280',
    fontWeight: '400',
    lineHeight: '1.5',
};

const cardSection = {
    padding: '0 32px 28px',
};

const listingCard = {
    background: 'linear-gradient(135deg,#FFF5F5,#FFF8F0)',
    backgroundColor: '#FFF5F5',
    border: '1px solid #fde8e4',
    borderRadius: '16px',
    padding: '24px 24px 20px',
};

const cardLabel = {
    margin: '0 0 4px',
    fontSize: '11px',
    fontWeight: '600',
    color: '#E83A30',
    textTransform: 'uppercase' as const,
    letterSpacing: '1px',
};

const cardTitle = {
    margin: '0 0 16px',
    fontSize: '20px',
    fontWeight: '700',
    color: '#111827',
    lineHeight: '1.3',
};

const cardStatus = {
    background: '#ffffff',
    borderRadius: '10px',
    border: '1px solid #f3e8e6',
    padding: '12px 16px',
};

const cardStatusText = {
    margin: '0',
    fontSize: '13px',
    color: '#6b7280',
    lineHeight: '1.5',
};

const stepsSection = {
    padding: '0 40px 28px',
};

const stepsHeading = {
    margin: '0 0 16px',
    fontSize: '14px',
    fontWeight: '700',
    color: '#111827',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
};

const stepRow = {
    marginBottom: '14px',
};

const stepIconCol = {
    width: '44px',
    verticalAlign: 'top' as const,
};

const stepIcon = {
    margin: '0',
    width: '36px',
    height: '36px',
    backgroundColor: '#FFF5F5',
    borderRadius: '10px',
    textAlign: 'center' as const,
    lineHeight: '36px',
    fontSize: '16px',
};

const stepTextCol = {
    paddingLeft: '12px',
    verticalAlign: 'middle' as const,
};

const stepTitle = {
    margin: '0',
    fontSize: '14px',
    fontWeight: '600',
    color: '#111827',
};

const stepDesc = {
    margin: '2px 0 0',
    fontSize: '13px',
    color: '#9ca3af',
    lineHeight: '1.4',
};

const ctaSection = {
    padding: '0 40px 36px',
    textAlign: 'center' as const,
};

const ctaButton = {
    display: 'inline-block' as const,
    background: 'linear-gradient(135deg,#E83A30,#F0994E)',
    backgroundColor: '#E83A30',
    color: '#ffffff',
    fontSize: '15px',
    fontWeight: '700',
    textDecoration: 'none',
    padding: '16px 48px',
    borderRadius: '12px',
    letterSpacing: '0.3px',
};

const footer = {
    padding: '28px 40px 20px',
    textAlign: 'center' as const,
};

const socialLinks = {
    margin: '0 0 16px',
    fontSize: '13px',
    color: '#9ca3af',
};

const socialLink = {
    color: '#9ca3af',
    textDecoration: 'none',
};

const footerHelp = {
    margin: '0 0 4px',
    fontSize: '12px',
    color: '#d1d5db',
};

const footerLink = {
    color: '#E83A30',
    textDecoration: 'none',
    fontWeight: '600',
};

const footerCopy = {
    margin: '0',
    fontSize: '11px',
    color: '#d1d5db',
};

export default ListingPublishedEmail;
