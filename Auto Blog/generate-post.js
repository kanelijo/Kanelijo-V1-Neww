/**
 * Auto Blog Generator for Kanelijo (https://www.kanelijo.com/blog)
 * 
 * 100% Cloud-Based Scheduled Generator (GitHub Actions / Zero PC Uptime):
 * 1. Enforces strict Niche Guidelines & Negative AI Rules from topics.json
 * 2. Rotates across 4 core SEO pillars:
 *    - Student Living & College Life
 *    - Real Estate & Rental Guides
 *    - Tech, Side Hustles & Student Earning
 *    - Sehore & Bhopal Local Campus Guides
 * 3. Generates an SEO-optimized 2-minute read article (~350-450 words) via Gemini AI
 * 4. Matched with brand-safe, topic-verified photography
 * 5. Publishes directly into Supabase REST API with zero third-party dependencies (100% Node native fetch)
 */

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const TOPICS_FILE_PATH = path.join(__dirname, 'topics.json');

// Helper to load .env.local when running locally
function loadLocalEnv() {
    const envPath = path.join(PROJECT_ROOT, '.env.local');
    if (fs.existsSync(envPath)) {
        const lines = fs.readFileSync(envPath, 'utf8').split('\n');
        lines.forEach(line => {
            const trimmed = line.trim();
            if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
                const [k, ...v] = trimmed.split('=');
                const key = k.trim();
                const val = v.join('=').trim().replace(/^["']|["']$/g, '');
                if (!process.env[key]) {
                    process.env[key] = val;
                }
            }
        });
    }
}
loadLocalEnv();

function loadTopicsConfig() {
    if (fs.existsSync(TOPICS_FILE_PATH)) {
        return JSON.parse(fs.readFileSync(TOPICS_FILE_PATH, 'utf-8'));
    }
    throw new Error(`topics.json not found at ${TOPICS_FILE_PATH}`);
}

// Select pillar based on day of year to guarantee balanced 4-pillar rotation
function pickPillar(pillars) {
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 0);
    const diff = now - startOfYear;
    const oneDay = 1000 * 60 * 60 * 24;
    const dayOfYear = Math.floor(diff / oneDay);
    const pillarIndex = dayOfYear % pillars.length;
    return pillars[pillarIndex];
}

// Clean, SEO-friendly slug
function slugify(text) {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '')
        .slice(0, 80)
        .replace(/-+$/, '');
}

// Attempt official Google Gemini Image Generation & upload to Supabase Storage via REST
async function generateCoverWithGoogleGemini(apiKey, imagePrompt, slug, supabaseUrl, supabaseKey) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${apiKey}`;
    
    const promptText = `A clean, warm, beautiful, photorealistic editorial photograph for a student housing platform in India: ${imagePrompt}. 35mm photography, warm soft natural lighting, peaceful atmosphere, high resolution. Strictly NO text, NO watermarks, NO cartoons, NO distorted anatomy.`;

    const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
            generationConfig: {
                responseModalities: ["IMAGE"]
            }
        })
    });

    if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error?.message || `HTTP ${res.status}`);
    }

    const data = await res.json();
    const imagePart = data.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    if (!imagePart || !imagePart.inlineData?.data) {
        throw new Error('No inline image returned by Gemini');
    }

    const buffer = Buffer.from(imagePart.inlineData.data, 'base64');
    const mimeType = imagePart.inlineData.mimeType || 'image/jpeg';
    const ext = mimeType.includes('png') ? 'png' : 'jpg';
    const fileName = `${slug}-${Date.now()}.${ext}`;

    // Upload directly to Supabase Storage via pure REST
    const uploadRes = await fetch(`${supabaseUrl}/storage/v1/object/blog-covers/${fileName}`, {
        method: 'POST',
        headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`,
            'Content-Type': mimeType
        },
        body: buffer
    });

    if (!uploadRes.ok) {
        const err = await uploadRes.text();
        throw new Error(`Supabase Storage upload failed: ${err}`);
    }

    return `${supabaseUrl}/storage/v1/object/public/blog-covers/${fileName}`;
}

// Call Google Gemini API with strict Niche Guardrails and Negative Rules
async function generatePostWithGemini(apiKey, pillar, topic, existingSlugs, guidelines) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const allowedNiches = (guidelines?.allowedNiches || [
        "Student Living & College Life (Hostel hacks, packing, budget management, roommate tips)",
        "Real Estate & Rental Guides (Rent agreements, PG inspection, security deposit safety, zero brokerage)",
        "AC Study Libraries & Exam Prep (AC self-study spaces, quiet library timings, semester exam prep)",
        "Student Earning & Tech (Kanelijo Referral Program (KRP), legit college side hustles, WhatsApp room listing)",
        "Campus & Local Area Guides (Sehore & Bhopal college hubs, mess & tiffin services, local transport routes)"
    ]).map(n => `  - ${n}`).join('\n');

    const negativeRules = (guidelines?.negativeRules || [
        "STRICTLY FORBIDDEN: Cryptocurrency, day trading, forex, gambling, or get-rich-quick schemes.",
        "STRICTLY FORBIDDEN: Politics, elections, religious debates, or controversial social controversies.",
        "STRICTLY FORBIDDEN: Medical treatments, prescription drugs, health diagnosis, or body supplements.",
        "STRICTLY FORBIDDEN: Any foreign locations or irrelevant cities. Must stay strictly anchored in Sehore, Bhopal, and Madhya Pradesh / India college life.",
        "STRICTLY FORBIDDEN: Mentioning or promoting unverified third-party local brokers. Always champion direct zero-brokerage verified listings.",
        "STRICTLY FORBIDDEN: Generic robotic filler phrases like 'In conclusion', 'In today's fast-paced world', or 'It is crucial to note'."
    ]).map(r => `  - ${r}`).join('\n');

    const prompt = `
You are the senior SEO editor and student housing specialist for Kanelijo (https://www.kanelijo.com), the verified student living, zero-brokerage room rental, and quiet AC study library discovery platform operating in Sehore and Bhopal, Madhya Pradesh.

TARGET SPECIFICATIONS:
- Pillar: ${pillar.name}
- Category: ${pillar.category}
- Base Topic: ${topic ? topic.title : 'Verified Student Accommodation & Living Guide'}
- Target SEO Keywords: ${topic ? topic.keywords.join(', ') : 'kanelijo, student rooms, zero brokerage, sehore, bhopal, college living'}

APPROVED BRAND NICHES (STRICT BOUNDARY - STAY WITHIN THESE NICHES):
${allowedNiches}

STRICT GUARDRAILS & FORBIDDEN TOPICS (ZERO TOLERANCE):
${negativeRules}

CONTENT SPECIFICATIONS:
1. OBJECTIVE: Write an authoritative, engaging, high-CTR, strictly 2-MINUTE READ (~350 to 450 words) blog post.
2. AUDIENCE: College students, freshers, UPSC/exam aspirants, and rental property owners in Sehore & Bhopal, MP.
3. SEO TITLE: High click-through rate, informative, numbers or actionable hook (e.g., "5 Must-Check Clauses in Madhya Pradesh Rent Agreements for Students").
4. SLUG: Clean URL string, lowercase, hyphenated (cannot duplicate: ${Array.from(existingSlugs).join(', ')}).
5. EXCERPT: 140-160 characters summarizing the article for Google search snippets.
6. CONTENT FORMATTING:
   - Clean Markdown with "## " for 2 to 3 main sections.
   - Use "### " for actionable tips and "- " for clean bullet points.
   - Strictly NO HTML tags, NO frontmatter, NO wrapping code fences.
   - Word count: Strictly ~350 to 450 words.
   - In-content CTA: Naturally mention Kanelijo solutions (zero-brokerage verified rooms, AC study libraries in Sehore/Bhopal, or earning cash rewards via the Kanelijo Referral Program).
7. ACCURATE AI IMAGE PROMPT (MANDATORY):
   - Describe a single photorealistic 35mm DSLR photographic scene depicting the specific topic in an authentic Indian student/rental setting.
   - Absolutely NO text, NO letters, NO logos, NO watermarks, NO cartoons, NO CGI.

Output strictly a JSON object with keys:
{
  "title": "...",
  "slug": "...",
  "excerpt": "...",
  "category": "${pillar.category}",
  "authorName": "${pillar.author}",
  "authorRole": "${pillar.authorRole}",
  "tags": ["..."],
  "imagePrompt": "...",
  "content": "..."
}
`;

    const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
                temperature: 0.7,
                responseMimeType: 'application/json'
            }
        })
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Gemini API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    const candidateText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!candidateText) {
        throw new Error('No candidate content received from Gemini API');
    }

    return JSON.parse(candidateText);
}

// Fallback high-quality template generator if no API key is present
function generateTemplatePost(pillar, topic, existingSlugs) {
    const rawSlug = slugify(topic.title);
    let finalSlug = rawSlug;
    let counter = 1;
    while (existingSlugs.has(finalSlug)) {
        finalSlug = `${rawSlug}-${counter++}`;
    }

    return {
        title: topic.title,
        slug: finalSlug,
        excerpt: `Discover essential insights on ${topic.keywords[0]} with practical tips for students and renters in Sehore, Bhopal and MP. Read in 2 minutes.`,
        category: pillar.category,
        authorName: pillar.author,
        authorRole: pillar.authorRole,
        tags: topic.keywords,
        imagePrompt: `${topic.keywords.join(' ')}, modern student room, Indian college accommodation, photorealistic`,
        content: `
## Why ${topic.keywords[0].toUpperCase()} Matters in 2026

For college students moving away from home, figuring out accommodations, expenses, and daily routines can feel overwhelming. Staying informed about ${topic.keywords.join(', ')} helps you avoid unnecessary stress and save money every semester.

Here are the key factors every student should keep in mind:

### 1. Plan Ahead and Verify Details
- Never rely on verbal promises from local brokers or intermediaries.
- Double-check key amenities such as water supply, Wi-Fi speed, and electricity backup before paying an advance.
- Inspect the distance to your college or coaching institute during peak morning hours.

### 2. Prioritize Security and Transparent Agreements
- Ensure rent receipts and deposit conditions are explicitly documented.
- Check security features including main gate curfews, CCTV coverage, and safe neighborhood lighting.
- Keep emergency contacts and student community helpline numbers handy.

### 3. Leverage Student-First Platforms
Instead of spending days wandering local lanes or paying steep broker commissions, use platforms like **Kanelijo** to find verified rooms, hostels, and quiet AC study libraries in Sehore and Bhopal with zero brokerage. You can also earn extra income through the **Kanelijo Referral Program (KRP)** by helping peers find verified listings.
        `.trim()
    };
}

// Pure REST Supabase helpers (Zero WebSocket dependencies, works on any Node.js version)
async function getExistingSlugsFromSupabase(supabaseUrl, supabaseKey) {
    const res = await fetch(`${supabaseUrl}/rest/v1/blogs?select=slug`, {
        headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`,
            'Content-Type': 'application/json'
        }
    });

    if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Failed to query Supabase blogs REST endpoint: ${errText}`);
    }

    const data = await res.json();
    return new Set((data || []).map(p => p.slug));
}

async function upsertPostToSupabase(supabaseUrl, supabaseKey, postRecord) {
    const res = await fetch(`${supabaseUrl}/rest/v1/blogs?on_conflict=slug`, {
        method: 'POST',
        headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`,
            'Content-Type': 'application/json',
            'Prefer': 'resolution=merge-duplicates,return=representation'
        },
        body: JSON.stringify([postRecord])
    });

    if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Failed to insert article into Supabase via REST: ${errText}`);
    }

    return await res.json();
}

async function run() {
    console.log('🚀 Starting Kanelijo Daily Auto Blog Generator...');

    // Supabase Credentials
    const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!rawUrl || !supabaseKey) {
        throw new Error('Supabase configuration missing! Please ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set.');
    }

    const supabaseUrl = rawUrl.replace(/\/+$/, '');

    // 1. Fetch all existing slugs directly via native REST
    const existingSlugs = await getExistingSlugsFromSupabase(supabaseUrl, supabaseKey);
    console.log(`📚 Found ${existingSlugs.size} existing blog posts in Supabase.`);

    // 2. Select pillar and topic
    const config = loadTopicsConfig();
    const pillar = pickPillar(config.pillars);
    console.log(`🎯 Today's Selected Pillar: "${pillar.name}" (Category: ${pillar.category})`);

    let selectedTopic = pillar.topics.find(t => !existingSlugs.has(slugify(t.title)));
    if (!selectedTopic) {
        selectedTopic = pillar.topics[existingSlugs.size % pillar.topics.length];
    }
    console.log(`💡 Target Topic: "${selectedTopic.title}"`);

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    let newPost;

    if (apiKey) {
        console.log('✨ Generating fresh AI article via Gemini API (2-min SEO read with strict niche guardrails)...');
        try {
            newPost = await generatePostWithGemini(apiKey, pillar, selectedTopic, existingSlugs, config.nicheGuidelines);
            console.log('✅ AI content generation successful!');
        } catch (err) {
            console.warn(`⚠️ Gemini API error (${err.message}). Using structured SEO template.`);
            newPost = generateTemplatePost(pillar, selectedTopic, existingSlugs);
        }
    } else {
        console.log('ℹ️ No GEMINI_API_KEY set. Generating using structured SEO template.');
        newPost = generateTemplatePost(pillar, selectedTopic, existingSlugs);
    }

    const finalSlug = newPost.slug || slugify(newPost.title);

    // Cover Image: Try official Google Gemini image generation first
    let coverImage = null;
    if (apiKey && newPost.imagePrompt) {
        try {
            console.log('🎨 Attempting Google Gemini official image generation...');
            coverImage = await generateCoverWithGoogleGemini(apiKey, newPost.imagePrompt, finalSlug, supabaseUrl, supabaseKey);
            console.log(`✅ Google Gemini image generated & stored in Supabase: ${coverImage}`);
        } catch (geminiImgErr) {
            console.warn(`⚠️ Google Gemini image generation unavailable (${geminiImgErr.message}). Using 100% brand-safe curated photography.`);
        }
    }

    if (!coverImage) {
        const imageIndex = existingSlugs.size % config.curatedImages.length;
        coverImage = config.curatedImages[imageIndex];
        console.log(`📷 Selected Brand-Safe High-Resolution Photography: ${coverImage}`);
    }

    const postRecord = {
        slug: finalSlug,
        title: newPost.title,
        excerpt: newPost.excerpt,
        content: newPost.content.trim(),
        cover_image: coverImage,
        category: newPost.category || pillar.category,
        author_name: newPost.authorName || pillar.author,
        author_role: newPost.authorRole || pillar.authorRole,
        read_time: '2 min read',
        published_at: new Date().toISOString(),
        tags: newPost.tags || selectedTopic.keywords,
        views_count: 0,
        is_featured: false
    };

    console.log(`\n📝 Publishing Article Directly to Supabase via REST:`);
    console.log(`   Title:    ${postRecord.title}`);
    console.log(`   Slug:     /blog/${postRecord.slug}`);
    console.log(`   Date:     ${postRecord.published_at}`);
    console.log(`   Category: ${postRecord.category}`);
    console.log(`   Tags:     ${postRecord.tags.join(', ')}`);

    await upsertPostToSupabase(supabaseUrl, supabaseKey, postRecord);

    console.log(`\n🎉 Successfully published new article to Supabase! (Zero Git code touched, Pure REST)`);
    console.log(`🌐 Live URL (revalidates within 60s): https://www.kanelijo.com/blog/${postRecord.slug}`);
}

run().catch(err => {
    console.error('❌ Error during auto blog generation:', err);
    process.exit(1);
});
