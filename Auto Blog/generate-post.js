/**
 * Auto Blog Generator for Kanelijo (https://www.kanelijo.com/blog)
 * 
 * 100% Cloud-Based Scheduled Generator (GitHub Actions / Zero PC Uptime):
 * 1. Rotates across 4 core SEO pillars:
 *    - Student Living & College Life
 *    - Real Estate & Rental Guides
 *    - Tech, Side Hustles & Student Earning
 *    - Sehore & Local MP College Guides
 * 2. Generates an SEO-optimized 2-minute read article (~350-450 words)
 * 3. Pairs with a high-resolution, topic-matched cover image
 * 4. Updates src/lib/blogs.ts (and Supabase if configured)
 * 5. Next.js statically builds and publishes the post live to kanelijo.com/blog
 */

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const LIB_BLOGS_PATH = path.join(PROJECT_ROOT, 'src', 'lib', 'blogs.ts');
const APP_POSTS_PATH = path.join(PROJECT_ROOT, 'src', 'app', 'blog', 'posts.ts');
const TOPICS_FILE_PATH = path.join(__dirname, 'topics.json');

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

function extractExistingSlugs(content) {
    const slugRegex = /slug:\s*['"`]([^'"`]+)['"`]/g;
    const slugs = new Set();
    let match;
    while ((match = slugRegex.exec(content)) !== null) {
        slugs.add(match[1]);
    }
    return slugs;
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

// Call Google Gemini API (Free tier)
async function generatePostWithGemini(apiKey, pillar, topic, existingSlugs) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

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

Output strictly a JSON object with keys:
{
  "title": "...",
  "slug": "...",
  "excerpt": "...",
  "category": "${pillar.category}",
  "authorName": "${pillar.author}",
  "authorRole": "${pillar.authorRole}",
  "tags": ["..."],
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

// Optional: Insert into Supabase if credentials exist
async function tryInsertIntoSupabase(post) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
        return;
    }

    try {
        const { createClient } = require('@supabase/supabase-js');
        const supabase = createClient(supabaseUrl, supabaseKey);
        const { error } = await supabase.from('blogs').upsert({
            slug: post.slug,
            title: post.title,
            excerpt: post.excerpt,
            content: post.content,
            cover_image: post.coverImage,
            category: post.category,
            author_name: post.authorName,
            author_role: post.authorRole,
            read_time: post.readTime,
            published_at: post.publishedAt,
            tags: post.tags,
            views_count: 0,
            is_featured: false
        }, { onConflict: 'slug' });

        if (error) {
            console.warn(`ℹ️ Note: Supabase insert skipped (${error.message}). Static fallback file active.`);
        } else {
            console.log('⚡ Successfully synced new blog post to Supabase database!');
        }
    } catch {
        // Non-blocking
    }
}

async function run() {
    console.log('🚀 Starting Kanelijo Daily Auto Blog Generator...');
    
    const targetFile = fs.existsSync(LIB_BLOGS_PATH) ? LIB_BLOGS_PATH : APP_POSTS_PATH;
    if (!fs.existsSync(targetFile)) {
        throw new Error(`Target file not found at ${targetFile}`);
    }

    const fileContent = fs.readFileSync(targetFile, 'utf-8');
    const existingSlugs = extractExistingSlugs(fileContent);
    console.log(`📚 Found ${existingSlugs.size} existing blog posts in ${path.basename(targetFile)}.`);

    const config = loadTopicsConfig();
    const pillar = pickPillar(config.pillars);
    console.log(`🎯 Today's Selected Pillar: "${pillar.name}" (Category: ${pillar.category})`);

    // Pick an unwritten topic in this pillar
    let selectedTopic = pillar.topics.find(t => !existingSlugs.has(slugify(t.title)));
    if (!selectedTopic) {
        selectedTopic = pillar.topics[existingSlugs.size % pillar.topics.length];
    }
    console.log(`💡 Target Topic: "${selectedTopic.title}"`);

    // High-resolution cover image
    const imageIndex = existingSlugs.size % config.curatedImages.length;
    const coverImage = config.curatedImages[imageIndex];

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

    const postObject = {
        id: String(Date.now()),
        slug: finalSlug,
        title: newPost.title,
        excerpt: newPost.excerpt,
        coverImage: coverImage,
        category: newPost.category || pillar.category,
        authorName: newPost.authorName || pillar.author,
        authorRole: newPost.authorRole || pillar.authorRole,
        publishedAt: todayDate,
        readTime: '2 min read',
        viewsCount: 0,
        isFeatured: false,
        tags: newPost.tags || selectedTopic.keywords,
        content: newPost.content.trim()
    };

    console.log(`\n📝 Generated Article:`);
    console.log(`   Title:    ${postObject.title}`);
    console.log(`   Slug:     /blog/${postObject.slug}`);
    console.log(`   Date:     ${postObject.publishedAt}`);
    console.log(`   Category: ${postObject.category}`);
    console.log(`   Tags:     ${postObject.tags.join(', ')}`);

    // Find array in target file
    const isLibBlogs = targetFile === LIB_BLOGS_PATH;
    const arrayRegex = isLibBlogs
        ? /export\s+const\s+FALLBACK_BLOG_POSTS:\s*BlogPost\[\]\s*=\s*\[/
        : /export\s+const\s+BLOG_POSTS:\s*BlogPost\[\]\s*=\s*\[/;

    const match = fileContent.match(arrayRegex);
    if (!match) {
        throw new Error(`Could not locate blog posts array in ${targetFile}`);
    }

    const insertionIndex = match.index + match[0].length;
    
    const postString = `\n    {\n` +
        `        id: ${JSON.stringify(postObject.id)},\n` +
        `        slug: ${JSON.stringify(postObject.slug)},\n` +
        `        title: ${JSON.stringify(postObject.title)},\n` +
        `        excerpt: ${JSON.stringify(postObject.excerpt)},\n` +
        `        coverImage: ${JSON.stringify(postObject.coverImage)},\n` +
        `        category: ${JSON.stringify(postObject.category)},\n` +
        `        authorName: ${JSON.stringify(postObject.authorName)},\n` +
        `        authorRole: ${JSON.stringify(postObject.authorRole)},\n` +
        `        publishedAt: ${JSON.stringify(postObject.publishedAt)},\n` +
        `        readTime: ${JSON.stringify(postObject.readTime)},\n` +
        `        viewsCount: 0,\n` +
        `        isFeatured: false,\n` +
        `        tags: ${JSON.stringify(postObject.tags)},\n` +
        `        content: \`\n${postObject.content.replace(/`/g, '\\`').replace(/\${/g, '\\${')}\n        \`\n` +
        `    },`;

    const updatedContent = 
        fileContent.slice(0, insertionIndex) +
        postString +
        fileContent.slice(insertionIndex);

    fs.writeFileSync(targetFile, updatedContent, 'utf-8');
    console.log(`\n🎉 Successfully saved new post to ${targetFile}!`);

    // Also sync to Supabase if available
    await tryInsertIntoSupabase(postObject);

    console.log(`🌐 Live URL once deployed: https://www.kanelijo.com/blog/${postObject.slug}`);
}

run().catch(err => {
    console.error('❌ Error during auto blog generation:', err);
    process.exit(1);
});
