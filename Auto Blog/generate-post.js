/**
 * Auto Blog Generator for Kanelijo (https://www.kanelijo.com/blog)
 * 
 * 100% Cloud-Based Scheduled Generator (GitHub Actions / Zero PC Uptime):
 * 1. Rotates across 4 core SEO pillars:
 *    - Student Living & College Life
 *    - Real Estate & Rental Guides
 *    - Tech, Side Hustles & Student Earning
 *    - Sehore & Local MP College Guides
 * 2. Generates an SEO-optimized 2-minute read article (~350-450 words) via Gemini AI
 * 3. Generates a UNIQUE, 100% AI-generated cover image via FLUX model
 * 4. Publishes directly into Supabase (public.blogs table) with zero code touches
 */

const fs = require('fs');
const path = require('path');

// Universal WebSocket compatibility across all Node.js runtimes (< v22 and v22+)
let wsPackage = null;
try {
    wsPackage = require('ws');
    globalThis.WebSocket = wsPackage;
    if (typeof global !== 'undefined') global.WebSocket = wsPackage;
} catch {
    if (typeof globalThis.WebSocket === 'undefined') {
        class DummyWebSocket {}
        globalThis.WebSocket = DummyWebSocket;
        if (typeof global !== 'undefined') global.WebSocket = DummyWebSocket;
    }
}

const { createClient } = require('@supabase/supabase-js');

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

// Get today's date formatted as YYYY-MM-DD in IST (UTC+5:30)
function getTodayIST() {
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istDate = new Date(now.getTime() + istOffset);
    return istDate.toISOString().split('T')[0];
}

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

// Attempt official Google Gemini Image Generation & upload to Supabase Storage
async function generateCoverWithGoogleGemini(apiKey, imagePrompt, slug, supabase) {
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

    // Upload directly to Supabase Storage 'blog-covers' public bucket
    const { error: uploadError } = await supabase.storage
        .from('blog-covers')
        .upload(fileName, buffer, { contentType: mimeType, upsert: true });

    if (uploadError) {
        throw new Error(`Supabase Storage upload failed: ${uploadError.message}`);
    }

    const { data: pubData } = supabase.storage.from('blog-covers').getPublicUrl(fileName);
    return pubData.publicUrl;
}

// Call Google Gemini API
async function generatePostWithGemini(apiKey, pillar, topic, existingSlugs) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const prompt = `
You are the senior SEO editor and student living specialist for Kanelijo (https://www.kanelijo.com), India's leading student housing, verified PG, library, and room-finding platform founded in Sehore, Madhya Pradesh.

Pillar: ${pillar.name}
Category: ${pillar.category}
Base Topic: ${topic ? topic.title : 'Trending Student/Rental Advice in 2026'}
Target Keywords to naturally integrate: ${topic ? topic.keywords.join(', ') : 'kanelijo, student rooms, zero brokerage, sehore, college living'}

OBJECTIVE:
Write an authoritative, engaging, high-CTR, strictly 2-MINUTE READ (~350 to 450 words) blog article.

STRICT SEO & FORMATTING RULES:
1. SEO TITLE: Catchy, click-worthy, includes numbers or strong action words (e.g. "5 Hidden Costs to Watch When Renting a PG in Sehore (2026 Guide)").
2. SLUG: Clean URL string, lowercase, hyphenated (cannot duplicate: ${Array.from(existingSlugs).join(', ')}).
3. EXCERPT: 140-160 characters summarizing the article for Google search snippets.
4. CONTENT FORMATTING:
   - Use clean Markdown format.
   - Use "## " for 2 to 3 main heading sections.
   - Use "### " for key tips or sub-points.
   - Use "- " for bullet points and "1. " for numbered lists.
   - Strictly NO HTML tags, NO frontmatter, NO wrapping markdown code fences.
   - Length: Strictly ~350 to 450 words (2-minute read).
   - In-content CTA: Naturally mention Kanelijo (e.g., finding zero-brokerage verified rooms, AC study libraries in Sehore, or earning pocket money via Kanelijo Referral Program).
5. ACCURATE AI IMAGE PROMPT (MANDATORY):
   - You MUST generate an "imagePrompt" field describing a single, realistic photographic scene that depicts the EXACT subject of this specific article.
   - Style: Photorealistic 35mm photography, warm natural sunlight, clean editorial magazine aesthetic, peaceful atmosphere.
   - Indian Context: Grounded in real Indian student or rental settings (e.g. rental agreement on wooden desk with keys, neat study table with laptop and chai, tiffin meal, modern hostel room).
   - STRICT NEGATIVE RULES: Strictly NO text, NO letters, NO words, NO logos, NO watermark on the image. Strictly NO cartoons or 3D animations.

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
        excerpt: `Discover essential insights on ${topic.keywords[0]} with practical tips for students and renters in Sehore and MP. Read in 2 minutes.`,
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
Instead of spending days wandering local lanes or paying steep broker commissions, use platforms like **Kanelijo** to find verified rooms, hostels, and quiet AC study libraries in Sehore with zero brokerage. You can also earn extra income through the **Kanelijo Referral Program (KRP)** by helping peers find verified listings.
        `.trim()
    };
}

async function run() {
    console.log('🚀 Starting Kanelijo Daily Auto Blog Generator...');

    // Supabase Credentials
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
        throw new Error('Supabase configuration missing! Please ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set.');
    }

    const clientOptions = {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
        }
    };
    if (wsPackage || globalThis.WebSocket) {
        clientOptions.realtime = { transport: wsPackage || globalThis.WebSocket };
    }

    const supabase = createClient(supabaseUrl, supabaseKey, clientOptions);

    // 1. Fetch all existing slugs directly from Supabase database
    const { data: dbPosts, error: dbError } = await supabase.from('blogs').select('slug');
    if (dbError) {
        throw new Error(`Failed to query blogs table: ${dbError.message}`);
    }

    const existingSlugs = new Set((dbPosts || []).map(p => p.slug));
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
        console.log('✨ Generating fresh AI article via Gemini API (2-min SEO read)...');
        try {
            newPost = await generatePostWithGemini(apiKey, pillar, selectedTopic, existingSlugs);
            console.log('✅ AI content generation successful!');
        } catch (err) {
            console.warn(`⚠️ Gemini API error (${err.message}). Using structured SEO template.`);
            newPost = generateTemplatePost(pillar, selectedTopic, existingSlugs);
        }
    } else {
        console.log('ℹ️ No GEMINI_API_KEY set. Generating using structured SEO template.');
        newPost = generateTemplatePost(pillar, selectedTopic, existingSlugs);
    }

    const todayDate = getTodayIST();
    const finalSlug = newPost.slug || slugify(newPost.title);

    // Cover Image: Try official Google Gemini image generation first
    let coverImage = null;
    if (apiKey && newPost.imagePrompt) {
        try {
            console.log('🎨 Attempting Google Gemini official image generation...');
            coverImage = await generateCoverWithGoogleGemini(apiKey, newPost.imagePrompt, finalSlug, supabase);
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

    console.log(`\n📝 Publishing Article Directly to Supabase:`);
    console.log(`   Title:    ${postRecord.title}`);
    console.log(`   Slug:     /blog/${postRecord.slug}`);
    console.log(`   Date:     ${postRecord.published_at}`);
    console.log(`   Category: ${postRecord.category}`);
    console.log(`   Tags:     ${postRecord.tags.join(', ')}`);

    const { error: insertError } = await supabase.from('blogs').upsert(postRecord, { onConflict: 'slug' });
    if (insertError) {
        throw new Error(`Failed to insert article into Supabase: ${insertError.message}`);
    }

    console.log(`\n🎉 Successfully published new article to Supabase! (Zero Git code touched)`);
    console.log(`🌐 Live URL (revalidates within 60s): https://www.kanelijo.com/blog/${postRecord.slug}`);
}

run().catch(err => {
    console.error('❌ Error during auto blog generation:', err);
    process.exit(1);
});
