export interface BlogPost {
    slug: string
    title: string
    excerpt: string
    content: string
    coverImage: string
    category: string
    author: string
    authorRole: string
    publishDate: string
    readTime: string
}

export const BLOG_POSTS: BlogPost[] = [
    {
        slug: 'introducing-kanelijo-referral-program',
        title: 'Earn Extra Income: Introducing the Kanelijo Referral Program (KRP)',
        excerpt: 'Learn how students and locals can earn direct cash payouts up to ₹100 per verified property listing on Kanelijo with zero hassle.',
        coverImage: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&q=80&w=800',
        category: 'Announcements',
        author: 'Kanelijo Founder Team',
        authorRole: 'Community Lead',
        publishDate: '2026-07-28',
        readTime: '3 min read',
        content: `
## Help Your Peers and Get Paid

We are thrilled to launch the **Kanelijo Referral Program (KRP)**! At Kanelijo, our goal is to build a student-first housing ecosystem that completely eliminates the middleman, high brokerage charges, and misleading listings.

Now, you can be a key part of this mission and earn direct pocket money while doing it.

### How the Referral Program Works

If you are a student, local resident, or agent, you can help us list real properties. When you list a property:
1. Log in to Kanelijo and open the **Referral Program** from your dashboard.
2. Complete your payout details (UPI ID, PhonePe number, or Bank details).
3. Submit a new room listing with the real landlord's name and contact number.
4. Our team manually calls and verifies the landlord and room listing.
5. Once verified, the room goes live on the platform and cash is credited to your wallet instantly!

### Payout Milestones Ladder
We pay progressively based on your verified listings count:
- **1st Verified Listing**: Earn ₹5
- **2nd Verified Listing**: Earn ₹10 total (Withdraw ₹5 instantly!)
- **3rd Verified Listing**: Earn ₹12 total
- **5th Verified Listing**: Earn ₹25 total
- **10th Verified Listing**: Earn ₹100 total

Our admin team reviews pending rooms manually within 24 hours to approve or release payouts. Join the program today!
        `
    },
    {
        slug: 'find-verified-rooms-sehore-zero-brokerage',
        title: 'How to Find Verified Rooms & PGs in Sehore with Zero Brokerage',
        excerpt: 'Moving to Sehore for college? Here is a comprehensive guide to finding verified rooms, student hostels, and premium libraries without paying commission.',
        coverImage: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=800',
        category: 'Guides',
        author: 'Kanelijo Editorial',
        authorRole: 'Student Welfare',
        publishDate: '2026-07-25',
        readTime: '5 min read',
        content: `
## The Student Housing Dilemma in Sehore

Every academic year, thousands of students migrate to Sehore for coaching, colleges, and university studies. Unfortunately, they are met with local brokers demanding heavy brokerages, hidden maintenance fees, and room conditions that look nothing like the photos.

At **Kanelijo**, we are solving this problem by verifying every room and putting you in direct contact with the owner.

### 3 Tips to Spot the Perfect Room

1. **Verify the Distance to College**: Always check if the property is within walking or cycling distance. Look at landmarks.
2. **Review Amenities**: Make sure key utilities like water filters, high-speed Wi-Fi, electricity back-up, and laundry are clearly listed.
3. **Say No to Brokerage**: Use platforms like Kanelijo where owner phone numbers are accessible directly so you don't pay 15 days' or 1 month's rent to brokers.

### Best Libraries to Study in Sehore
Finding a quiet study zone is crucial. Check out the **Libraries** category on our homepage to locate study spaces with individual desks, proper light, charging points, and quiet zones in Sehore.
        `
    },
    {
        slug: 'list-property-on-kanelijo-using-whatsapp',
        title: 'How to List Your Room on Kanelijo Using WhatsApp Instantly',
        excerpt: 'Property owners and referrers can now list their accommodations automatically via our smart WhatsApp chatbot. Learn how it works step-by-step.',
        coverImage: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=800',
        category: 'Technology',
        author: 'Kanelijo Tech Team',
        authorRole: 'Engineering Lead',
        publishDate: '2026-07-20',
        readTime: '4 min read',
        content: `
## Next-Gen Listing: No App Required

Did you know you don't even need to fill out a website form to put your room on Kanelijo? We have built a custom **WhatsApp Listing Bot** that lets you register and publish properties in less than 2 minutes.

### Step-by-Step WhatsApp Listing Guide

1. **Say Hi to the Bot**: Save our official business number and send a message.
2. **Send Property Details**: Answer simple automated questions about rent, location, and tenant types.
3. **Upload Room Photos**: Send photos of the rooms directly in the chat.
4. **Get Your Claim Code**: Once completed, the bot automatically registers the room and sends you a **Secret Claim Code**.

### How to Claim Your Listing
If you are the landlord or a referrer, you can link the WhatsApp-submitted room to your profile on the website by signing up and entering the Claim Code under the dashboard. This assigns ownership to your account so you can manage availability or receive payout reviews.
        `
    }
]
