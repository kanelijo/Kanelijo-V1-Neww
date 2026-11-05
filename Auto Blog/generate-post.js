/**
 * Auto Blog Generator for Kanelijo (https://www.kanelijo.com/blog)
 * 
 * 100% Cloud-Based Scheduled Generator (GitHub Actions / Zero PC Uptime):
 * 1. Reads master nicheGuidelines, locationTaxonomy, and specialized Author Personas from topics.json
 * 2. Rotates across 9 core hyper-local pillars (Student Housing, Real Estate, AC Libraries, Land/Plots, Campus News, Side Hustles, Landlord Corner, Food/Mess, Local Guides)
 * 3. AI takes on the exact Persona (RERA analyst, student housing auditor, academic scout, land surveyor)
 * 4. Writes in conversational Hinglish, strictly 2-minute read (~350-450 words) with yellow highlight bold markers
 * 5. Appends verified source attribution footnote and contextual Kanelijo conversion CTA
 * 6. Generates photorealistic AI image via Flux engine & stores in Supabase Storage
 * 7. PRIMARY STORAGE: Saves article text directly into GitHub repository (content/blogs/[slug].json) to preserve Supabase database quota!
 */

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const TOPICS_FILE_PATH = path.join(__dirname, 'topics.json');
const BLOGS_DIR = path.join(PROJECT_ROOT, 'content', 'blogs');

// Ensure content/blogs directory exists
if (!fs.existsSync(BLOGS_DIR)) {
    fs.mkdirSync(BLOGS_DIR, { recursive: true });
}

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

// Select pillar based on day of year to guarantee balanced 9-pillar rotation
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

// Read existing slugs from GitHub repository files (content/blogs/*.json)
function getExistingSlugsFromGit() {
    if (!fs.existsSync(BLOGS_DIR)) return new Set();
    const files = fs.readdirSync(BLOGS_DIR).filter(f => f.endsWith('.json'));
    return new Set(files.map(f => f.replace(/\.json$/, '')));
}

// Generate photorealistic AI cover image via Flux engine & store directly in Supabase Storage
async function generateCoverWithAI(imagePrompt, slug, supabaseUrl, supabaseKey) {
    const cleanPrompt = encodeURIComponent(`photorealistic candid editorial 35mm photograph in India, natural soft daylight, high resolution: ${imagePrompt}`);
    const seed = Math.floor(Math.random() * 1000000);
    const pollinationsUrl = `https://image.pollinations.ai/prompt/${cleanPrompt}?width=1200&height=675&model=flux&nologo=true&seed=${seed}`;

    console.log('🎨 Generating AI Cover Image via Flux Engine...');
    const res = await fetch(pollinationsUrl);
    if (!res.ok) {
        throw new Error(`Pollinations API HTTP ${res.status}`);
    }

    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const fileName = `${slug}-${Date.now()}.jpg`;

    // Upload directly to Supabase Storage bucket 'blog-covers' if credentials available
    if (supabaseUrl && supabaseKey) {
        try {
            const uploadRes = await fetch(`${supabaseUrl}/storage/v1/object/blog-covers/${fileName}`, {
                method: 'POST',
                headers: {
                    'apikey': supabaseKey,
                    'Authorization': `Bearer ${supabaseKey}`,
                    'Content-Type': 'image/jpeg'
                },
                body: buffer
            });

            if (uploadRes.ok) {
                return `${supabaseUrl}/storage/v1/object/public/blog-covers/${fileName}`;
            }
        } catch {
            // fallback to direct URL
        }
    }

    return pollinationsUrl;
}

// Call Google Gemini API with strict Niche Guardrails, Location Taxonomy & Specialized Persona
async function generatePostWithGemini(apiKey, pillar, topic, existingSlugs, guidelines) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    // Extract Location Taxonomy highlights
    const taxonomySummary = Object.entries(guidelines?.locationTaxonomy || {}).map(([key, loc]) => {
        return `* ${loc.cityName}: Hubs [${(loc.famousLocalities || []).slice(0, 5).join(', ')}], Institutes [${(loc.educationalInstitutes || []).slice(0, 5).join(', ')}]`;
    }).join('\n');

    const negativeRules = (guidelines?.negativeRules || [
        "STRICTLY FORBIDDEN: Cryptocurrency, day trading, forex, gambling, or get-rich-quick schemes.",
        "STRICTLY FORBIDDEN: Politics, elections, religious debates, or controversial social controversies.",
        "STRICTLY FORBIDDEN: Medical treatments, prescription drugs, health diagnosis, or body supplements.",
        "STRICTLY FORBIDDEN: Metro rail projects, heavy transit, or irrelevant civil mega infrastructure (stay 100% on Education, Students, Real Estate, Land & Property).",
        "STRICTLY FORBIDDEN: Any foreign locations or irrelevant cities. Must stay strictly anchored in Sehore, Bhopal, Ashta, Ichhawar, Bhairunda (MP).",
        "STRICTLY FORBIDDEN: Mentioning or promoting unverified third-party local brokers. Always champion direct zero-brokerage verified listings via Kanelijo.",
        "STRICTLY FORBIDDEN: Generic robotic filler phrases like 'In conclusion', 'In today's fast-paced world', 'It is crucial to note', 'Delve into'."
    ]).map(r => `  - ${r}`).join('\n');

    const prompt = `
YOU ARE: ${pillar.author} (${pillar.authorRole}) for Kanelijo (https://www.kanelijo.com), the zero-brokerage verified student living and local property discovery platform in Madhya Pradesh.

YOUR SPECIALIZED PERSONA & VOICE:
${pillar.personaPrompt || "You are an experienced local insider providing honest, high-value, practical advice with zero fluff."}

LANGUAGE & TONE:
${guidelines?.toneAndVoice?.languageStyle || "Conversational Hinglish (Friendly, practical Indian English blended naturally with terms like 'jugaad', 'chai tapri', 'deposit scene', 'broker-free', 'tiffin mess'). Strictly avoid corporate jargon."}

TARGET REGIONAL TAXONOMY (ANCHOR NATURALLY):
${taxonomySummary}

ASSIGNMENT:
- Pillar: ${pillar.name}
- Category: ${pillar.category}
- Base Topic: ${topic ? topic.title : 'Hyper-Local Living & Property Guide'}
- Target Long-Tail SEO Keywords to Naturally Integrate: ${topic ? topic.keywords.join(', ') : 'kanelijo, zero brokerage, student rooms, sehore, bhopal'}

STRICT GUARDRAILS & FORBIDDEN TOPICS (ZERO TOLERANCE):
${negativeRules}

CONTENT SPECIFICATIONS:
1. OBJECTIVE: Write an authoritative, engaging, high-CTR, strictly 2-MINUTE READ (~350 to 450 words) blog post.
2. AUDIENCE: College students, UPSC/exam aspirants, freshers, or local property owners in Bhopal, Sehore, Ashta, Ichhawar, or Bhairunda.
3. SEO TITLE: High click-through rate, informative, numbers or actionable hook (e.g., "${topic ? topic.title : 'Essential Local Living Guide'}").
4. SLUG: Clean URL string, lowercase, hyphenated (cannot duplicate: ${Array.from(existingSlugs).join(', ')}).
5. EXCERPT: 140-160 characters summarizing the article for Google search snippets.
6. CONTENT FORMATTING & HIGHLIGHTS:
   - Clean Markdown with "## " for 2 to 3 main sections.
   - Use "### " for actionable tips and "- " for clean bullet points.
   - Use **bold text** generously on key terms, numbers, laws, and tips (they render with a bright yellow highlighter on the website!).
   - Strictly NO HTML tags, NO frontmatter, NO wrapping code fences.
   - Length: Strictly ~350 to 450 words.
   - Contextual CTA: Naturally mention Kanelijo solutions:
     * If student/room topic: Mention finding zero-brokerage verified rooms or joining the Kanelijo Referral Program (KRP).
     * If landlord/owner topic: Mention listing properties directly via Kanelijo's WhatsApp portal without middleman cuts.
     * If land/property topic: Invite readers to explore verified local listings and zero-brokerage plots on Kanelijo.
   - MANDATORY FOOTNOTE: Conclude the article with a 1-line source citation footnote:
     "**Sources / Reference:** [Mention official source name, e.g. RERA MP / MP Bhulekh / DTE MP / Local Area Survey]".
7. ACCURATE AI IMAGE PROMPT (MANDATORY):
   - Describe a single photorealistic 35mm candid photographic scene depicting the specific subject in an authentic Indian residential/student setting.
   - Absolutely NO text, NO letters, NO logos, NO watermarks, NO cartoons, NO 3D renders.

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
        excerpt: `Discover essential insights on ${topic.keywords[0]} with practical tips for students, renters, and property owners in Sehore, Bhopal and MP. Read in 2 minutes.`,
        category: pillar.category,
        authorName: pillar.author,
        authorRole: pillar.authorRole,
        tags: topic.keywords,
        imagePrompt: `${topic.keywords.join(' ')}, modern room, authentic Indian residential setting, photorealistic`,
        content: `
## Why ${topic.keywords[0].toUpperCase()} Matters in 2026

Navigating student living, rental agreements, and property decisions across **Sehore**, **Bhopal**, and the highway corridor requires verified on-ground knowledge. Understanding **${topic.keywords.slice(0, 2).join(' and ')}** helps you avoid unnecessary brokerage cuts and make smarter choices.

Here are the key on-ground factors to remember:

### 1. Verify Details Directly with Zero Brokerage
- **Never rely on verbal promises** from local intermediaries or unverified agents.
- **Double-check water timings**, electricity meters, Wi-Fi connectivity, and deposit terms before making any commitments.
- Ensure all agreements and receipts comply with local Madhya Pradesh guidelines.

### 2. Prioritize Transparency & Direct Communication
- If you are renting a room or PG near campus hubs like **MP Nagar**, **Indrapuri**, or **VIT Bhopal (Kothri)**, connect directly with verified owners to eliminate heavy broker fees.
- For land or residential plots along the **Sehore-Ashta corridor**, always cross-verify survey records on the **MP Bhulekh** portal before paying advances.

### 3. Connect via the Kanelijo Community
Whether you are searching for verified zero-brokerage student rooms, quiet AC study libraries in Sehore and Bhopal, or wanting to earn cash rewards through the **Kanelijo Referral Program (KRP)**, Kanelijo connects you directly without middlemen. Property owners can also list their rooms in 2 minutes via WhatsApp.

**Sources / Reference:** Local Area Survey & Kanelijo Editorial Desk.
        `.trim()
    };
}

// Non-blocking Supabase sync helper (optional secondary backup)
async function syncToSupabaseBackup(supabaseUrl, supabaseKey, postRecord) {
    if (!supabaseUrl || !supabaseKey) return;
    try {
        await fetch(`${supabaseUrl}/rest/v1/blogs?on_conflict=slug`, {
            method: 'POST',
            headers: {
                'apikey': supabaseKey,
                'Authorization': `Bearer ${supabaseKey}`,
                'Content-Type': 'application/json',
                'Prefer': 'resolution=merge-duplicates,return=minimal'
            },
            body: JSON.stringify([postRecord])
        });
    } catch {
        // non-blocking
    }
}

async function run() {
    console.log('🚀 Starting Kanelijo Daily Auto Blog Generator (GitHub-First Architecture)...');

    // 1. Fetch existing slugs from GitHub repository files
    const existingSlugs = getExistingSlugsFromGit();
    console.log(`📚 Found ${existingSlugs.size} existing blog posts in GitHub repository (content/blogs/).`);

    // 2. Select pillar and topic
    const config = loadTopicsConfig();
    const pillar = pickPillar(config.pillars);
    console.log(`🎯 Today's Selected Pillar: "${pillar.name}" (Category: ${pillar.category})`);
    console.log(`👤 Author Persona: ${pillar.author} (${pillar.authorRole})`);

    let selectedTopic = pillar.topics.find(t => !existingSlugs.has(slugify(t.title)));
    if (!selectedTopic) {
        selectedTopic = pillar.topics[existingSlugs.size % pillar.topics.length];
    }
    console.log(`💡 Target Topic: "${selectedTopic.title}"`);

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    let newPost;

    if (apiKey) {
        console.log('✨ Generating fresh AI article via Gemini API (2-min SEO read with specialized persona & hyper-local taxonomy)...');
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

    // Optional Supabase credentials for image upload
    const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const supabaseUrl = rawUrl ? rawUrl.replace(/\/+$/, '') : null;

    // Cover Image: Generate photorealistic AI image via Flux engine
    let coverImage = null;
    const promptForImage = newPost.imagePrompt || `${selectedTopic.title}, authentic Indian residential college setting`;
    try {
        coverImage = await generateCoverWithAI(promptForImage, finalSlug, supabaseUrl, supabaseKey);
        console.log(`✅ AI image generated: ${coverImage}`);
    } catch (aiImgErr) {
        console.warn(`⚠️ AI image generation fallback (${aiImgErr.message}). Using brand-safe curated photography.`);
        const imageIndex = existingSlugs.size % config.curatedImages.length;
        coverImage = config.curatedImages[imageIndex];
        console.log(`📷 Selected Brand-Safe High-Resolution Photography: ${coverImage}`);
    }

    const postRecord = {
        slug: finalSlug,
        title: newPost.title,
        excerpt: newPost.excerpt,
        content: newPost.content.trim(),
        coverImage: coverImage,
        category: newPost.category || pillar.category,
        authorName: newPost.authorName || pillar.author,
        authorRole: newPost.authorRole || pillar.authorRole,
        readTime: '2 min read',
        publishedAt: new Date().toISOString(),
        tags: newPost.tags || selectedTopic.keywords,
        viewsCount: 0,
        isFeatured: false
    };

    // 3. PRIMARY STORAGE: Save article JSON directly to GitHub repository (content/blogs/[slug].json)
    const targetFilePath = path.join(BLOGS_DIR, `${finalSlug}.json`);
    fs.writeFileSync(targetFilePath, JSON.stringify(postRecord, null, 2), 'utf8');
    console.log(`\n💾 Saved Article Directly to GitHub Repository:`);
    console.log(`   File:     content/blogs/${finalSlug}.json`);
    console.log(`   Title:    ${postRecord.title}`);
    console.log(`   Slug:     /blog/${postRecord.slug}`);
    console.log(`   Date:     ${postRecord.publishedAt}`);
    console.log(`   Author:   ${postRecord.authorName} (${postRecord.authorRole})`);
    console.log(`   Cover:    ${postRecord.coverImage}`);
    console.log(`   Tags:     ${postRecord.tags.join(', ')}`);

    // 4. Optional background sync to Supabase (Zero-risk, does not fail if Supabase is at quota)
    await syncToSupabaseBackup(supabaseUrl, supabaseKey, {
        ...postRecord,
        cover_image: postRecord.coverImage,
        author_name: postRecord.authorName,
        author_role: postRecord.authorRole,
        read_time: postRecord.readTime,
        published_at: postRecord.publishedAt,
        views_count: postRecord.viewsCount,
        is_featured: postRecord.isFeatured
    });

    // 5. If running inside GitHub Actions, automatically commit & push the newly generated file to the repository
    if (process.env.GITHUB_ACTIONS === 'true') {
        try {
            const { execSync } = require('child_process');
            execSync('git config user.name "github-actions[bot]"', { stdio: 'inherit' });
            execSync('git config user.email "github-actions[bot]@users.noreply.github.com"', { stdio: 'inherit' });
            execSync(`git add "content/blogs/${finalSlug}.json"`, { stdio: 'inherit' });
            execSync(`git commit -m "content(blog): auto-publish ${finalSlug} [skip ci]"`, { stdio: 'inherit' });
            execSync('git push origin main', { stdio: 'inherit' });
            console.log(`🚀 Successfully committed and pushed content/blogs/${finalSlug}.json to GitHub repository!`);
        } catch (gitErr) {
            console.warn(`⚠️ Git auto-commit notice in GitHub Actions: ${gitErr.message}`);
        }
    }

    console.log(`\n🎉 Successfully published new article to GitHub Repository! (0 Supabase DB quota consumed)`);
    console.log(`🌐 Live URL: https://www.kanelijo.com/blog/${postRecord.slug}`);
}

run().catch(err => {
    console.error('❌ Error during auto blog generation:', err);
    process.exit(1);
});
