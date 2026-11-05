/**
 * Auto Blog Generator for Kanelijo (https://www.kanelijo.com/blog)
 * 
 * 100% GitHub-First Scheduled Generator (Zero Supabase DB/Storage consumption):
 * 1. Reads master nicheGuidelines, locationTaxonomy, and specialized Author Personas from topics.json
 * 2. Rotates across 9 core hyper-local pillars (Student Housing, Real Estate, AC Libraries, Land/Plots, Campus News, Side Hustles, Landlord Corner, Food/Mess, Local Guides)
 * 3. AI takes on the exact Persona (RERA analyst, student housing auditor, academic scout, land surveyor)
 * 4. Writes in conversational Hinglish, strictly 2-minute read (~350-450 words) with yellow highlight bold markers
 * 5. Appends verified source attribution footnote and contextual Kanelijo conversion CTA
 * 6. Generates photorealistic AI image via Flux engine & stores directly in public/blog-covers/
 * 7. PRIMARY STORAGE: Saves article text directly into GitHub repository (content/blogs/[slug].json)
 * 8. ZERO Supabase dependency for blogs: never saves, updates, or queries Supabase blogs!
 */

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const TOPICS_FILE_PATH = path.join(__dirname, 'topics.json');
const BLOGS_DIR = path.join(PROJECT_ROOT, 'content', 'blogs');
const PUBLIC_COVERS_DIR = path.join(PROJECT_ROOT, 'public', 'blog-covers');

// Ensure necessary directories exist
if (!fs.existsSync(BLOGS_DIR)) {
    fs.mkdirSync(BLOGS_DIR, { recursive: true });
}
if (!fs.existsSync(PUBLIC_COVERS_DIR)) {
    fs.mkdirSync(PUBLIC_COVERS_DIR, { recursive: true });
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

// Generate photorealistic AI cover image via Flux engine & store directly in public/blog-covers/
async function generateCoverWithAI(imagePrompt, slug) {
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
    const fileName = `${slug}.jpg`;
    const targetFilePath = path.join(PUBLIC_COVERS_DIR, fileName);

    fs.writeFileSync(targetFilePath, buffer);
    console.log(`🖼️ Saved Cover Image to public/blog-covers/${fileName}`);

    return `/blog-covers/${fileName}`;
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
        "STRICTLY FORBIDDEN: Any foreign locations or irrelevant cities. Must stay strictly anchored in Sehore, Bhopal, Ashta, Ichhawar, Bhairunda (MP)."
    ]).join('\n');

    const prompt = `
You are writing a top-ranking SEO blog post for Kanelijo (https://www.kanelijo.com), India's modern zero-brokerage living and property discovery platform.

### AUTHOR PERSONA TO ADOPT:
- Author Name: ${pillar.author}
- Author Role / Byline: ${pillar.authorRole}
- Voice & Stance: Write from the authentic first-person perspective of this exact professional. Share practical ground reality, actionable advice, and clear steps.

### TOPIC & PILLAR CONTEXT:
- Category / Pillar: ${pillar.category} (${pillar.name})
- Target Article Title: "${topic.title}"
- Focus Long-Tail Keywords to Naturally Weave: ${topic.keywords.join(', ')}
- Target Locations / Anchors: ${guidelines?.primaryLocations?.join(', ') || 'Sehore, Bhopal, Ashta, Ichhawar, Bhairunda (MP)'}

### GEOGRAPHIC TAXONOMY:
${taxonomySummary}

### STRICT CONTENT GUIDELINES:
1. Word Count & Read Time: Strictly 350 to 450 words total. Fits perfectly in an engaging 2-minute quick read.
2. Tone & Language: Conversational Hinglish (Friendly, practical, relatable Indian English blended naturally with terms like 'jugaad', 'chai tapri', 'deposit scene', 'broker-free', 'tiffin mess').
3. Sentence Arrangement & Highlighting:
   - Use clear markdown H2 (##) and H3 (###) headers.
   - Use concise, well-spaced paragraphs (2-3 sentences each).
   - Use clear bullet points or numbered steps with bold lead-ins for effortless scanning.
   - Mark key takeaways, essential numbers, deadlines, or warnings in **bold**. In our reading view, bold text is styled with a subtle yellow highlighter accent. Keep bold phrases focused and punchy (2 to 5 words).
4. Authentic Citations & Footnote:
   - Do NOT invent fake circulars, imaginary court dates, or hallucinated fees.
   - End the article with a clean 1-line source attribution: "**Sources / Reference:** [Mention official source name, e.g. MP Bhulekh / DTE MP / RERA MP / Dainik Bhaskar / Area Survey]".
5. Contextual Kanelijo CTA:
   - Naturally integrate Kanelijo's zero-brokerage verified rooms, direct WhatsApp listing for landlords, or cash earnings via the Kanelijo Referral Program (KRP).

### STRICT NEGATIVE CONSTRAINTS:
${negativeRules}

### OUTPUT FORMAT:
Respond with a strict JSON object (enclosed in \`\`\`json ... \`\`\` code block):
{
  "title": "${topic.title}",
  "slug": "${slugify(topic.title)}",
  "excerpt": "A punchy 1-2 sentence meta description (120-150 chars) in Hinglish.",
  "category": "${pillar.category}",
  "authorName": "${pillar.author}",
  "authorRole": "${pillar.authorRole}",
  "tags": ${JSON.stringify(topic.keywords)},
  "imagePrompt": "Realistic candid 35mm photograph of ${topic.title}, soft natural light, Indian setting, high resolution, no CGI",
  "content": "Full markdown content with ## headings, ### subheadings, **bold highlights**, bullet lists, Kanelijo CTA, and ending with **Sources / Reference:** line."
}
`;

    const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
                temperature: 0.7,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 4096,
                responseMimeType: "application/json"
            }
        })
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Gemini API HTTP ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) throw new Error('Empty response from Gemini API');

    const cleanJson = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    try {
        return JSON.parse(cleanJson);
    } catch {
        const sanitized = cleanJson.replace(/[\u0000-\u001F]+/g, (match) => {
            if (match === '\n') return '\\n';
            if (match === '\r') return '\\r';
            if (match === '\t') return '\\t';
            return '';
        });
        return JSON.parse(sanitized);
    }
}

// Fallback Structured SEO Content Generator (If Gemini API quota / key unavailable)
function generateTemplatePost(pillar, topic, existingSlugs) {
    const slug = slugify(topic.title);
    return {
        title: topic.title,
        slug: slug,
        excerpt: `A complete practical ground guide on ${topic.title} across Sehore and Bhopal for students, renters, and property seekers.`,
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

async function run() {
    console.log('🚀 Starting Kanelijo Daily Auto Blog Generator (100% GitHub-First Architecture)...');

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

    // Cover Image: Generate photorealistic AI image via Flux engine and store in public/blog-covers/
    let coverImage = null;
    const promptForImage = newPost.imagePrompt || `${selectedTopic.title}, authentic Indian residential college setting`;
    try {
        coverImage = await generateCoverWithAI(promptForImage, finalSlug);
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

    // 4. If running inside GitHub Actions, automatically commit & push the newly generated file(s) to the repository
    if (process.env.GITHUB_ACTIONS === 'true') {
        const { execSync } = require('child_process');
        execSync('git config user.name "github-actions[bot]"', { stdio: 'inherit' });
        execSync('git config user.email "github-actions[bot]@users.noreply.github.com"', { stdio: 'inherit' });
        execSync(`git add "content/blogs/${finalSlug}.json"`, { stdio: 'inherit' });
        if (coverImage && coverImage.startsWith('/blog-covers/')) {
            execSync(`git add "public${coverImage}"`, { stdio: 'inherit' });
        }
        execSync(`git commit -m "content(blog): auto-publish ${finalSlug} [skip ci]"`, { stdio: 'inherit' });

        try {
            execSync('git push origin main', { stdio: 'inherit' });
            console.log(`🚀 Successfully committed and pushed new article to GitHub repository!`);
        } catch (gitErr) {
            console.error(`\n❌ Failed to push commit to GitHub repository (${gitErr.message}).`);
            console.error(`👉 REQUIRED ONE-TIME GITHUB SETUP:`);
            console.error(`   1. Go to https://github.com/kanelijo/Kanelijo-V1-Neww/settings/actions`);
            console.error(`   2. Under 'Workflow permissions', select 'Read and write permissions'`);
            console.error(`   3. Check 'Allow GitHub Actions to create and approve pull requests'`);
            console.error(`   4. Click 'Save'`);
            throw gitErr;
        }
    }

    console.log(`\n🎉 Successfully published new article to GitHub Repository! (0 Supabase DB quota consumed)`);
    console.log(`🌐 Live URL: https://www.kanelijo.com/blog/${postRecord.slug}`);
}

run().catch(err => {
    console.error('❌ Error during auto blog generation:', err);
    process.exit(1);
});
