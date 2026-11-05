# 🤖 Kanelijo Auto Blog Automation

> **100% Cloud-Based, Zero-PC-Uptime Daily SEO Blog Generator** for [kanelijo.com/blog](https://www.kanelijo.com/blog).

---

## 🌟 Overview

This system automatically researches, writes, pairs images, and publishes a high-ranking, strictly **2-minute read** (~350–450 words) blog post to your website **every morning at 9:00 AM IST (03:30 UTC)**.

Because it runs via **GitHub Actions in the cloud**, your computer **does not** need to be turned on or connected to the internet.

---

## 📂 Folder Structure

All automation files are consolidated inside this folder:

```
Auto Blog/
├── generate-post.js      # Core generator engine & Next.js integration
├── topics.json           # 4-pillar keyword and topic database + image pool
├── daily-blog.yml        # GitHub Actions cloud cron workflow
└── README.md             # Complete documentation and setup guide
```

A copy of the workflow is also placed at `.github/workflows/daily-blog.yml` for automatic GitHub detection.

---

## 🎯 4 SEO Pillars (Continuous Daily Rotation)

The automation rotates across 4 core search-intent pillars to maximize Google ranking across multiple keywords:

| Pillar | Category | Target Audience / Search Intent |
| :--- | :--- | :--- |
| **1. Student Living & College Life** | `Guides` / `Lifestyle` | Student budgeting, hostel hacks, roommate rules, healthy habits. |
| **2. Real Estate & Rental Guides** | `Guides` | PG security deposits, tenant rights in MP, avoiding broker scams, lease checklists. |
| **3. Tech, Side Hustles & Student Earning** | `Technology` | Earning pocket money, Kanelijo Referral Program, AI study tools, WhatsApp listing. |
| **4. Sehore & Local MP College Guides** | `Campus` | AC study libraries in Sehore, coaching hubs, student mess, local campus transport. |

---

## ⚡ How the Cloud Automation Works

```mermaid
flowchart LR
    A["GitHub Actions Cron<br/>(Every day at 9:00 AM IST)"] --> B["Run generate-post.js<br/>in Cloud VM"]
    B --> C["Generate 2-Min SEO Post<br/>& Topic Cover Image"]
    C --> D["Append into<br/>src/app/blog/posts.ts"]
    D --> E["Git Commit & Push<br/>to main branch"]
    E --> F["Hosting / Vercel Auto-Deploy<br/>Live at kanelijo.com/blog"]
```

1. **Trigger:** At **03:30 UTC (9:00 AM IST)**, GitHub Actions wakes up a free Ubuntu VM.
2. **Generation:** `generate-post.js` reads existing posts from `src/app/blog/posts.ts` to prevent duplicate topics.
3. **AI Content:** It crafts a high-CTR title, SEO slug, meta description, and ~350-450 words of formatted Markdown (`##`, `###`, bullets, and contextual Kanelijo platform mentions).
4. **Image:** Selects a high-resolution Unsplash photo matched to the topic.
5. **Publish:** Prepends the new post into `BLOG_POSTS` in `src/app/blog/posts.ts`.
6. **Deployment:** Pushes the commit to `main`. Your website rebuilds and deploys the new post live within 60 seconds.

---

## 🔑 GitHub Secret Setup (Optional for AI Generation)

The script works **with or without** an API key:
- **With `GEMINI_API_KEY`:** Generates 100% unique, fresh, real-time AI articles every single day.
- **Without Key (Fallback):** Generates structured, high-quality SEO articles from the pre-built `topics.json` template engine without crashing.

### To add your free Gemini API Key:
1. Go to [Google AI Studio](https://aistudio.google.com/) and create a free API key.
2. Open your GitHub Repository: `https://github.com/kanelijo/Kanelijo-V1-Neww`.
3. Go to **Settings** > **Secrets and variables** > **Actions**.
4. Click **New repository secret**.
5. Name: `GEMINI_API_KEY`
6. Value: *(paste your Gemini API key)*
7. Click **Add secret**.

---

## 🧪 Testing the Generator Locally

You can run the script manually anytime on your PC to test it:

```bash
# In your terminal inside the project directory:
node "Auto Blog/generate-post.js"
```

To test with a Gemini API key locally:
```powershell
$env:GEMINI_API_KEY="your-gemini-key-here"; node "Auto Blog/generate-post.js"
```

---

## 🚀 Manual 1-Click Trigger on GitHub

You don't have to wait until 9:00 AM to test the cloud automation:
1. Go to your GitHub repository on `github.com`.
2. Click the **Actions** tab.
3. Click **Kanelijo Daily Auto Blog (SEO)** in the left sidebar.
4. Click the **Run workflow** dropdown button on the right, and select **Run workflow**.
5. Within 1 minute, the new post will be generated, committed, and published live to `kanelijo.com/blog`!
