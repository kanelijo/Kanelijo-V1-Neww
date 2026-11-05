# Kanelijo Daily Auto Blog: AI Rules & Niches Guide

This document explains **where** and **how** to control, restrict, and set rules for the AI blog generator.

---

## 1. Where the Files Are Located

| File | Purpose | Who Edits This |
|---|---|---|
| **[`Auto Blog/topics.json`](file:///d:/Lets%20Build%20Kanelijo/Kanelijo-V1-Neww/Auto%20Blog/topics.json)** | **Niches, Guardrails & Topics Control Center**: Define allowed niches, forbidden topics, locations, pillars, and SEO keywords. | **You** (No coding needed) |
| **[`Auto Blog/generate-post.js`](file:///d:/Lets%20Build%20Kanelijo/Kanelijo-V1-Neww/Auto%20Blog/generate-post.js)** | **AI Prompt Engine**: Enforces word count (~350-450 words), persona, formatting, Gemini API calls, and Supabase REST sync. | Developer / System |
| **`.github/workflows/daily-blog.yml`** | **Daily Cloud Scheduler**: Runs automatically every morning at 9:00 AM without keeping your computer on. | GitHub Actions |

---

## 2. Setting Rules for the AI in `topics.json`

Open [`Auto Blog/topics.json`](file:///d:/Lets%20Build%20Kanelijo/Kanelijo-V1-Neww/Auto%20Blog/topics.json). At the very top, you will find the `nicheGuidelines` section:

```json
{
  "nicheGuidelines": {
    "brandName": "Kanelijo",
    "primaryLocations": [
      "Sehore, Madhya Pradesh",
      "Bhopal, Madhya Pradesh"
    ],
    "allowedNiches": [
      "Student Living & College Life (Hostel hacks, packing, budget management, roommate tips)",
      "Real Estate & Rental Guides (Rent agreements, PG inspection, security deposit safety, zero brokerage)",
      "AC Study Libraries & Exam Prep (AC self-study spaces, quiet library timings, semester exam prep)",
      "Student Earning & Tech (Kanelijo Referral Program (KRP), legit college side hustles, WhatsApp room listing)",
      "Campus & Local Area Guides (Sehore & Bhopal college hubs, mess & tiffin services, local transport routes)"
    ],
    "negativeRules": [
      "STRICTLY FORBIDDEN: Cryptocurrency, day trading, forex, gambling, or get-rich-quick schemes.",
      "STRICTLY FORBIDDEN: Politics, elections, religious debates, or controversial social controversies.",
      "STRICTLY FORBIDDEN: Medical treatments, prescription drugs, health diagnosis, or body supplements.",
      "STRICTLY FORBIDDEN: Any foreign locations or irrelevant cities. Must stay strictly anchored in Sehore, Bhopal, and Madhya Pradesh / India college life.",
      "STRICTLY FORBIDDEN: Mentioning or promoting unverified third-party local brokers. Always champion direct zero-brokerage verified listings.",
      "STRICTLY FORBIDDEN: Generic robotic filler phrases like 'In conclusion', 'In today's fast-paced world', or 'It is crucial to note'.",
      "STRICTLY FORBIDDEN: Text, logos, brand watermarks, cartoons, or 3D graphics in the AI image prompt."
    ]
  }
}
```

### How to Restrict or Add Niches:
* **To add a new niche**: Add a new line inside `"allowedNiches"`. For example:
  ```json
  "College Gyms & Healthy Student Fitness in Sehore & Bhopal"
  ```
* **To blacklist a topic**: Add a rule to `"negativeRules"`. For example:
  ```json
  "STRICTLY FORBIDDEN: Discussing movie piracy or torrents."
  ```
* **To expand to a new city**: Add the city under `"primaryLocations"` (e.g. `"Indore, Madhya Pradesh"`).

---

## 3. How to Add Topics & SEO Keywords

Under `"pillars"` in `topics.json`, each pillar has pre-configured topic suggestions with target SEO keywords:

```json
{
  "name": "Real Estate & Rental Guides",
  "category": "Guides",
  "author": "Kanelijo Legal & Housing",
  "authorRole": "Tenant Rights Specialist",
  "topics": [
    {
      "title": "Standard Rent Agreement Format in MP: What Every Student Must Check",
      "keywords": ["rent agreement for students", "rent agreement clauses", "tenant rights India", "stamp paper rent"],
      "imageKeywords": ["signing agreement document", "contract review"]
    }
  ]
}
```

* The script automatically rotates across all pillars every day so your blog has a balanced mix of student advice, rental legal guides, local guides, and earning tips.
* It checks Supabase before generating: if a topic has already been published, it automatically advances to the next unwritten topic.

---

## 4. How the AI Guardrails Are Enforced

In [`Auto Blog/generate-post.js`](file:///d:/Lets%20Build%20Kanelijo/Kanelijo-V1-Neww/Auto%20Blog/generate-post.js#L125-L165):
1. **Length**: Strictly locked to **2-minute read** (~350 to 450 words) to maximize reader completion and SEO engagement.
2. **Structure**: 2–3 `## ` headings with actionable bullet points and bold highlights.
3. **Internal Brand Mention**: Naturally links Kanelijo's zero-brokerage listings, verified AC libraries, or the Kanelijo Referral Program (KRP).
4. **Image Safety**: Gemini Image prompts strictly prohibit text, watermarks, distorted faces, or cartoons, defaulting to clean, high-resolution 35mm photography.
