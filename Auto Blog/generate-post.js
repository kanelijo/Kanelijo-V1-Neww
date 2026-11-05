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
            const authorMatches = (p.author || '').toLowerCase() === (latestArticle.authorName || '').toLowerCase();
            return catMatches || authorMatches;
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
        'gemini-2.0-flash',
        'gemini-1.5-flash'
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
You are writing a top-ranking SEO blog post for Kanelijo (https://www.kanelijo.com), India's modern zero-brokerage living and property discovery platform.

### AUTHOR PERSONA TO ADOPT:
- Author Name: ${pillar.author}
- Author Role / Byline: ${pillar.authorRole}
- Voice & Stance: Write from the authentic first-person perspective of this exact professional (e.g. "Main, aapka apna veteran legal property advisor...", "Students, let's talk about the ground reality..."). Share practical ground reality, actionable advice, and clear steps.

### TOPIC & PILLAR CONTEXT:
- Category / Pillar: ${pillar.category} (${pillar.name})
- Target Article Title: "${topic.title}"
- Focus Long-Tail Keywords to Naturally Weave: ${topic.keywords.join(', ')}
- Target Locations / Anchors: ${guidelines?.primaryLocations?.join(', ') || 'Sehore, Bhopal, Ashta, Ichhawar, Bhairunda (MP)'}

### GEOGRAPHIC TAXONOMY:
${taxonomySummary}

### STRICT CONTENT GUIDELINES:
1. Word Count & Read Time: Strictly 380 to 460 words total. Fits perfectly in an engaging 2-minute quick read.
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
  "content": "Full markdown content with ## headings, ### subheadings, **bold highlights**, bullet lists, Kanelijo CTA, and ending with **Sources / Reference:** line."
}
`;

    let lastError = null;

    for (const model of models) {
        for (let attempt = 1; attempt <= 2; attempt++) {
            try {
                console.log(`🤖 Attempting content generation with model: ${model} (Attempt ${attempt})...`);
                const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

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
                    console.warn(`⚠️ Model ${model} returned HTTP ${response.status}: ${errorText.slice(0, 150)}...`);
                    lastError = new Error(`HTTP ${response.status}: ${errorText}`);
                    await sleep(2000 * attempt);
                    continue;
                }

                const data = await response.json();
                const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
                if (!rawText) throw new Error('Empty response payload from Gemini');

                const cleanJson = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

                let parsed;
                try {
                    parsed = JSON.parse(cleanJson);
                } catch {
                    const sanitized = cleanJson.replace(/[\u0000-\u001F]+/g, (match) => {
                        if (match === '\n') return '\\n';
                        if (match === '\r') return '\\r';
                        if (match === '\t') return '\\t';
                        return '';
                    });
                    parsed = JSON.parse(sanitized);
                }

                if (parsed && parsed.title && parsed.content) {
                    console.log(`✅ Successfully generated authentic content with ${model}!`);
                    return parsed;
                }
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
