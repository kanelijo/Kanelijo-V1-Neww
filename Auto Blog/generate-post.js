/**
 * Auto Blog Generator for Kanelijo (https://www.kanelijo.com/blog)
 * 
 * 100% GitHub-First Multi-Niche Autonomous Generator:
 * 1. Smart Rotation across all 9 hyper-local pillars (Student Housing, Real Estate, AC Libraries, Land/Plots, College Updates, Side Hustles, Landlord Corner, Food/Mess, Local Guides).
 * 2. Selects the LEAST-represented pillar so every run publishes a fresh, distinct niche (Zero repetition).
 * 3. 100% Persona-driven Hinglish guides generated via Gemini API with automatic model fallback & retries.
 * 4. NEVER falls back to generic repetitive templates (strictly Blog 1 quality).
 * 5. Niche-accurate 35mm photorealistic image generation via Flux engine stored directly in public/blog-covers/.
 * 6. Zero Supabase dependencies: saves directly to content/blogs/[slug].json and auto-pushes to GitHub.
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

// Clean, SEO-friendly slug
function slugify(text) {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '')
        .slice(0, 80)
        .replace(/-+$/, '');
}

// Load all existing articles from GitHub repository (content/blogs/*.json)
function getExistingArticles() {
    if (!fs.existsSync(BLOGS_DIR)) return [];
    const files = fs.readdirSync(BLOGS_DIR).filter(f => f.endsWith('.json'));
    const articles = [];
    for (const file of files) {
        try {
            const raw = fs.readFileSync(path.join(BLOGS_DIR, file), 'utf8');
            const parsed = JSON.parse(raw);
            if (parsed && parsed.slug) {
                articles.push(parsed);
            }
        } catch {
            // skip corrupted files
        }
    }
    return articles;
}

// Strict 9-Niche Sequential Round-Robin Selector:
// Day 1 -> Niche 1, Day 2 -> Niche 2 ... Day 9 -> Niche 9, then repeats the 9-niche cycle indefinitely!
function pickNextPillarAndTopic(pillars, existingArticles) {
    const existingTitlesLower = new Set(existingArticles.map(a => a.title.toLowerCase().trim()));
    const existingSlugs = new Set(existingArticles.map(a => a.slug));

    // Helper to check if a specific topic was already written
    function isTopicWritten(topic) {
        const slug = slugify(topic.title);
        if (existingSlugs.has(slug)) return true;

        const topicLower = topic.title.toLowerCase().trim();
        for (const existingTitle of existingTitlesLower) {
            if (existingTitle === topicLower) return true;
            if (existingTitle.includes(topicLower) || topicLower.includes(existingTitle)) return true;
        }

        return false;
    }

    // 1. Sort all existing articles from newest to oldest
    const sorted = [...existingArticles].sort((a, b) => {
        return new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime();
    });

    // 2. Identify the pillar index of the latest published article
    let lastPillarIndex = -1;
    if (sorted.length > 0) {
        const latestArticle = sorted[0];
        lastPillarIndex = pillars.findIndex(p => {
            const catMatches = (p.category || '').toLowerCase() === (latestArticle.category || '').toLowerCase();
            return catMatches;
        });
    }

    // 3. Strictly advance to the NEXT niche in the 9-niche sequence (0 -> 1 -> ... -> 8 -> 0)
    const nextPillarIndex = (lastPillarIndex + 1) % pillars.length;
    const pillar = pillars[nextPillarIndex];

    // 4. Find the first unwritten topic in this niche
    let chosenTopic = pillar.topics.find(t => !isTopicWritten(t));

    // If all predefined topics in this niche have already been written once, rotate to the oldest topic
    if (!chosenTopic) {
        const publishedInThisPillar = existingArticles.filter(a => {
            return (a.category || '').toLowerCase() === (pillar.category || '').toLowerCase();
        });
        const topicUsage = {};
        pillar.topics.forEach(t => { topicUsage[t.title] = 0; });
        publishedInThisPillar.forEach(a => {
            pillar.topics.forEach(t => {
                if (a.title.toLowerCase().includes(t.title.toLowerCase()) || t.title.toLowerCase().includes(a.title.toLowerCase())) {
                    topicUsage[t.title] = (topicUsage[t.title] || 0) + 1;
                }
            });
        });
        const sortedTopics = [...pillar.topics].sort((a, b) => (topicUsage[a.title] || 0) - (topicUsage[b.title] || 0));
        chosenTopic = sortedTopics[0];
    }

    return {
        pillar,
        topic: chosenTopic,
        currentPillarIndex: nextPillarIndex,
        totalPillars: pillars.length,
        cycleDay: nextPillarIndex + 1
    };
}

// Generate photorealistic AI cover image via Flux engine & store directly in public/blog-covers/
async function generateCoverWithAI(topic, slug) {
    const subject = (topic.imageKeywords && topic.imageKeywords.length > 0)
        ? topic.imageKeywords.join(', ')
        : topic.title;

    const cleanPrompt = encodeURIComponent(`photorealistic candid editorial 35mm photograph in India, natural soft daylight, high resolution: ${subject}`);
    const seed = Math.floor(Math.random() * 1000000);
    const pollinationsUrl = `https://image.pollinations.ai/prompt/${cleanPrompt}?width=1200&height=675&model=flux&nologo=true&seed=${seed}`;

    console.log(`🎨 Generating AI Cover Image for: "${subject}"...`);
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

// Safe sleep helper for retries
const sleep = (ms) => new Promise(res => setTimeout(res, ms));

// Call Google Gemini API with multi-model fallback and retries (Ensures Blog 1 Quality)
async function generatePostWithGemini(apiKey, pillar, topic, guidelines) {
    const models = [
        'gemini-2.5-flash',
        'gemini-2.5-flash-lite',
        'gemini-2.5-pro'
    ];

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
You are writing a top-ranking SEO blog post for Kanelijo (https://www.kanelijo.com) — starting with zero-brokerage room finding, now expanded into Real Estate, Personal Financing, Verified Stay, Students, and #kanelijocommuniti across India.

### MANDATORY LANGUAGE & TONE RULE (CONVERSATIONAL HINGLISH + NATURAL HINDI SCRIPT):
- Primary Language: Authentic, warm, street-smart conversational Roman Hinglish (spoken Hindi written in English letters, mixed naturally with English keywords).
- INCLUDE DEVANAGARI HINDI (हिंदी) SOMETIMES: Sprinkle actual Hindi script naturally 3 to 6 times across the article for punchy local authenticity:
  * In the excerpt: e.g. "Sehore में plot या land खरीद रहे हैं? MP Bhulekh पर Khasra, Khatauni कैसे चेक करें? Land fraud से बचें..."
  * In portal menu options & button names: e.g. 2. **"खसरा / खतौनी" Option Chunein**, भू-अभिलेख पोर्टल, नामांतरण (Namantaran), किरायानामा, बिजली बिल
  * In punchy warnings or proverbs: e.g. (सावधानी हटी, दुर्घटना घटी!), धोखाधड़ी से सावधान, ज़रूरी दस्तावेज़, सही जानकारी ही असली बचत है!
- DO NOT write in pure English. DO NOT write formal or textbook English. 
- Tone: Friendly, brotherly/mentor-like, local, practical, and highly engaging — exactly how a trusted senior or local expert talks to you over chai.

### GOLD-STANDARD BENCHMARK (MATCH THIS EXACT OPENING, FLOW & HINGLISH VOCABULARY):
"""
Excerpt: Sehore में plot या land खरीद रहे हैं? MP Bhulekh पर Khasra, Khatauni कैसे चेक करें? Land fraud से बचें और अपनी investment secure करें. Full guide!

Bhaiyon aur behno, Kanelijo Land & Investment Desk se main, aapka apna veteran property legal advisor, baat kar raha hoon. Jab baat aati hai Sehore mein zameen ya plot khareedne ki, toh sabse pehla rule hai – "Verify, then Invest!" Especially jab Sehore, Bhopal aur Ashta ke beech ka highway corridor itni tezi se develop ho raha hai, toh sahi information hona bahut zaroori hai. Aisa na ho ki aapko baad mein koi property dispute ya land fraud prevention mp ka scene dekhna pade.

## MP Bhulekh: Aapka Digital Patwari aur Land Record Search
Pehle ke time mein, land record search ke liye patwari ke chakkar lagane padte the. Ab Madhya Pradesh sarkar ne kaam kaafi aasaan kar diya hai MP Bhulekh portal se. Yeh ek online platform hai jahan aapko apni zameen ki poori jaankari mil jaati hai. Yeh aapka digital patwari hai, jo aapko property ki ownership, area, type, aur dusre details ke baare mein transparent information deta hai...

### Khasra aur Khatauni Online Kaise Check Karein?
How to check khasra online mp? Yeh sabse important step hai. Dhyan se dekho:
1. **MP Bhulekh Portal Visit Karein:** Seedha official website, mpbhulekh.gov.in, par jao. Kisi third-party site par trust mat karna.
2. **"खसरा / खतौनी" Option Chunein:** Homepage par aapko yeh option mil jaayega.
3. **District, Tehsil, Village Select Karein:** Yahan aapko Sehore district, phir apni concerned tehsil (jaise Sehore, Ichhawar, Bhairunda, Ashta) aur gaon select karna hoga.
...
Yeh sab steps follow karke aap apni investment ko secure kar sakte ho aur धोखाधड़ी से बच sakte ho. Kanelijo par aapko zero-brokerage verified plots aur properties milengi, jahan aap seedha owners se deal kar sakte ho. Bina kisi middleman ke tension free!

**Sources / Reference:** MP Bhulekh Portal, Department of Revenue, Government of Madhya Pradesh.
"""

### AUTHOR PERSONA TO ADOPT:
- Author Name: ${pillar.author}
- Author Role / Byline: ${pillar.authorRole}
- Voice Hook (REQUIRED OPENING): Always open the article with this exact warm persona greeting:
  "Bhaiyon aur behno, ${pillar.author} se main, aapka apna ${pillar.authorRole.toLowerCase()}, baat kar raha hoon. Jab baat aati hai [Topic] ki, toh sabse pehla rule hai – [Punchy advice]!..."

### TOPIC & PILLAR CONTEXT:
- Category / Pillar: ${pillar.category} (${pillar.name})
- Target Article Title: "${topic.title}"
- Focus Long-Tail Keywords to Naturally Weave: ${topic.keywords.join(', ')}
- Target Locations / Anchors: ${guidelines?.primaryLocations?.join(', ') || 'Sehore, Bhopal, Ashta, Ichhawar, Bhairunda (MP)'}

### GEOGRAPHIC TAXONOMY:
${taxonomySummary}

### STRICT CONTENT GUIDELINES:
1. Word Count & Read Time: Strictly 380 to 460 words total. Fits perfectly in an engaging 2-minute quick read.
2. Language Style: Conversational Hinglish with occasional Devanagari Hindi (हिंदी) script. Use natural Hinglish for narrative flow ('Bhaiyon aur behno', 'Dhyan se dekho:', 'Pehle ke time mein...', 'Bina kisi middleman ke tension free!'), and sprinkle Devanagari Hindi 3 to 6 times where impactful (e.g. in the excerpt, in button/portal names like "खसरा / खतौनी", or in cautionary proverbs like 'सावधानी ही बचाव है').
3. Sentence Arrangement & Highlighting:
   - Use clear markdown H2 (##) and H3 (###) headers in clean Hinglish/English.
   - Use concise paragraphs (2-3 sentences each).
   - Use numbered steps (1., 2., 3.) and bullet points with bold lead-ins.
   - Mark key takeaways, numbers, portal names, and crucial rules in **bold**. (In our reader, bold words are accented with a yellow highlighter).
4. Authentic Citations & Footnote:
   - End with: "**Sources / Reference:** [Official source name, e.g. MP Bhulekh / DTE MP / RERA MP / BU Bhopal / RGPV Official / Area Survey]".
5. Contextual Kanelijo CTA:
   - End with a smooth plug for Kanelijo's Properties, Stays, Personal Financing guidance, or #kanelijocommuniti referral earnings ("Kanelijo par zero-brokerage... #kanelijocommuniti ke saath bina kisi middleman ke tension free!").

### STRICT NEGATIVE CONSTRAINTS:
${negativeRules}

### OUTPUT FORMAT:
Respond with a valid JSON object matching the schema (no markdown code fences, no extra prose outside JSON):
{
  "title": "${topic.title}",
  "slug": "${slugify(topic.title)}",
  "excerpt": "A punchy 1-2 sentence meta description (120-150 chars) in authentic Hinglish.",
  "category": "${pillar.category}",
  "authorName": "${pillar.author}",
  "authorRole": "${pillar.authorRole}",
  "tags": ${JSON.stringify(topic.keywords)},
  "content": "Full markdown content with ## headings, ### subheadings, **bold highlights**, bullet lists, Kanelijo CTA, and ending with **Sources / Reference:** line."
}
`;

    const responseSchema = {
        type: 'OBJECT',
        properties: {
            title: { type: 'STRING' },
            slug: { type: 'STRING' },
            excerpt: { type: 'STRING' },
            category: { type: 'STRING' },
            authorName: { type: 'STRING' },
            authorRole: { type: 'STRING' },
            tags: { type: 'ARRAY', items: { type: 'STRING' } },
            content: { type: 'STRING' },
        },
        required: ['title', 'slug', 'excerpt', 'category', 'authorName', 'authorRole', 'tags', 'content'],
    };

    function parseModelJson(rawText) {
        const cleaned = rawText
            .replace(/^\uFEFF/, '')
            .replace(/^```(?:json)?\s*/i, '')
            .replace(/\s*```$/i, '')
            .trim();

        const candidates = [cleaned];
        const firstBrace = cleaned.indexOf('{');
        const lastBrace = cleaned.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace > firstBrace) {
            candidates.push(cleaned.slice(firstBrace, lastBrace + 1));
        }

        for (const candidate of candidates) {
            try {
                return JSON.parse(candidate);
            } catch {
                // Escape raw control characters inside JSON strings safely and retry
                const sanitized = candidate.replace(/[\u0000-\u001F]+/g, (match) => {
                    if (match === '\n') return '\\n';
                    if (match === '\r') return '\\r';
                    if (match === '\t') return '\\t';
                    return '';
                });
                try {
                    return JSON.parse(sanitized);
                } catch {
                    // try next candidate
                }
            }
        }

        throw new Error(`Invalid JSON returned by model (preview: ${cleaned.slice(0, 180).replace(/\s+/g, ' ')})`);
    }

    let lastError = null;

    for (const model of models) {
        for (let attempt = 1; attempt <= 2; attempt++) {
            try {
                console.log(`🤖 Attempting content generation with model: ${model} (Attempt ${attempt})...`);
                const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

                const generationConfig = {
                    temperature: 0.7,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 8192,
                    responseMimeType: 'application/json',
                    responseSchema,
                };
                if (model.includes('flash')) {
                    // Disable internal thinking tokens so the full token budget goes to valid JSON output
                    generationConfig.thinkingConfig = { thinkingBudget: 0 };
                }

                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: prompt }] }],
                        generationConfig,
                    })
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    console.warn(`⚠️ Model ${model} returned HTTP ${response.status}: ${errorText.slice(0, 180)}...`);
                    lastError = new Error(`HTTP ${response.status}: ${errorText}`);
                    await sleep(2000 * attempt);
                    continue;
                }

                const data = await response.json();
                const parts = data?.candidates?.[0]?.content?.parts || [];
                const textPart = parts.find(p => !p.thought && typeof p.text === 'string')?.text
                    || parts[0]?.text;
                if (!textPart) throw new Error('Empty response payload from Gemini');

                const parsed = parseModelJson(textPart);

                if (parsed && parsed.title && parsed.content) {
                    console.log(`✅ Successfully generated authentic content with ${model}!`);
                    return parsed;
                }
                throw new Error('Parsed JSON missing required title/content fields');
            } catch (err) {
                lastError = err;
                console.warn(`⚠️ Model ${model} parsing/network error: ${err.message}`);
                await sleep(1500 * attempt);
            }
        }
    }

    throw new Error(`Failed to generate authentic article across all Gemini models: ${lastError?.message}`);
}

async function run() {
    console.log('🚀 Starting Kanelijo Daily Auto Blog Generator (Smart Multi-Niche Flywheel)...');

    // 1. Fetch all existing articles from GitHub repository
    const existingArticles = getExistingArticles();
    console.log(`📚 Found ${existingArticles.length} existing blog posts in GitHub repository.`);

    // 2. Select next niche strictly following the 9-niche cycle (Day 1 -> 9, then repeats)
    const config = loadTopicsConfig();
    const selection = pickNextPillarAndTopic(config.pillars, existingArticles);
    const pillar = selection.pillar;
    const selectedTopic = selection.topic;

    console.log(`\n🔄 9-Niche Sequential Round-Robin Cycle:`);
    console.log(`   - Current Step:         Niche ${selection.cycleDay} of ${selection.totalPillars}`);
    console.log(`   - Selected Pillar:      "${pillar.name}" (Category: ${pillar.category})`);
    console.log(`   - Author Persona:       ${pillar.author} (${pillar.authorRole})`);
    console.log(`   - Target Topic:         "${selectedTopic.title}"`);

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!apiKey) {
        throw new Error('GEMINI_API_KEY environment variable is required to generate authentic Blog 1 quality posts.');
    }

    // 3. Generate 100% authentic Hinglish post with Gemini (Zero generic templates)
    const newPost = await generatePostWithGemini(apiKey, pillar, selectedTopic, config.nicheGuidelines);

    const finalSlug = newPost.slug || slugify(newPost.title);

    // 4. Generate niche-accurate candid 35mm photo via Flux engine
    let coverImage = null;
    try {
        coverImage = await generateCoverWithAI(selectedTopic, finalSlug);
        console.log(`✅ AI cover image generated: ${coverImage}`);
    } catch (aiImgErr) {
        console.warn(`⚠️ Flux AI image generation notice (${aiImgErr.message}). Using brand-safe curated photography.`);
        const imageIndex = existingArticles.length % config.curatedImages.length;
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

    // 5. PRIMARY STORAGE: Save article JSON directly to GitHub repository (content/blogs/[slug].json)
    const targetFilePath = path.join(BLOGS_DIR, `${finalSlug}.json`);
    fs.writeFileSync(targetFilePath, JSON.stringify(postRecord, null, 2), 'utf8');
    console.log(`\n💾 Saved Article Directly to GitHub Repository:`);
    console.log(`   File:     content/blogs/${finalSlug}.json`);
    console.log(`   Title:    ${postRecord.title}`);
    console.log(`   Slug:     /blog/${postRecord.slug}`);
    console.log(`   Date:     ${postRecord.publishedAt}`);
    console.log(`   Category: ${postRecord.category}`);
    console.log(`   Author:   ${postRecord.authorName} (${postRecord.authorRole})`);
    console.log(`   Cover:    ${postRecord.coverImage}`);
    console.log(`   Tags:     ${postRecord.tags.join(', ')}`);

    // 6. If running inside GitHub Actions, automatically commit & push the newly generated file(s) to the repository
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
            execSync('git pull --rebase origin main', { stdio: 'inherit' });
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
    console.error('❌ Error during auto blog generation:', err.message);
    process.exit(1);
});
