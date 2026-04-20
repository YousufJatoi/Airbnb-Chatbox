# Host Concierge — Airbnb Reply Assistant (FREE Version)

**100% free** AI-powered reply assistant for Airbnb hosts. Uses Google Gemini's free API tier — no credit card required, no monthly fees.

---

## What it does

- **Instant Greeting** — One-click "Assalam o Alaikum" template (English + Roman Urdu)
- **AI Reply Generator** — Screenshot ya text se professional hotel-style reply
- **Property Settings** — browser me automatically save
- **Quick refinements** — shorter, warmer, stronger closing
- **Bilingual** — English aur Roman Urdu dono

---

## Cost: **$0**

| Service | Cost |
|---------|------|
| Google Gemini API | **FREE** (250–1,000 requests/day) |
| Vercel hosting | **FREE** (Hobby plan) |
| GitHub | **FREE** |
| **TOTAL** | **$0 / month** |

For a typical Airbnb host: **30–100 inquiries per month easily fit in the free quota.**

---

## Deployment Guide (Step-by-Step)

### Total time: ~15 minutes
### Total cost: **Zero**

### STEP 1 — Get FREE Google Gemini API Key (3 min)

1. Go to: **https://aistudio.google.com/apikey**
2. Sign in with your Google account (Gmail)
3. Click **"Create API key"** button
4. Click **"Create API key in new project"**
5. Copy the key (starts with `AIzaSy...`) — save it somewhere safe
6. **No credit card needed!** No billing setup. Done.

> **Note:** Pakistan & most countries supported. If your country shows "not available", use a VPN once during signup, then it works normally afterwards.

### STEP 2 — Create GitHub account & upload code (5 min)

1. Go to **https://github.com/signup** — create free account
2. Click **"+"** top right → **"New repository"**
   - Name: `airbnb-reply-assistant`
   - Set to **Private** (recommended)
   - Click **"Create repository"**
3. On the new repo page, click **"uploading an existing file"** link
4. Drag & drop **all files** from this project folder into the upload box
   - **Important:** Drag the contents, NOT the parent folder
5. Click **"Commit changes"**

### STEP 3 — Deploy to Vercel for FREE (5 min)

1. Go to **https://vercel.com/signup**
2. Click **"Continue with GitHub"** — sign up with your GitHub account
3. On dashboard, click **"Add New..."** → **"Project"**
4. Find your `airbnb-reply-assistant` repo → click **"Import"**
5. Scroll down to **"Environment Variables"** section. Add:
   - **Key:** `GEMINI_API_KEY`
   - **Value:** paste the API key from Step 1
   - Click **"Add"**
6. Click **"Deploy"** (big black button)
7. Wait 1–2 minutes ⏳
8. Done! You'll get a live URL like: `https://airbnb-reply-assistant-abc123.vercel.app`

### STEP 4 — Use your live tool

- Open the URL on phone or computer
- **Mobile:** Browser ke share button → "Add to Home Screen" — ab app jaisi shortcut mil jayegi
- Click **Settings** (top right) → fill your property info once → Save
- **Ready to use!**

---

## Free Tier Limits (more than enough for most hosts)

| Model | Free Daily Limit | Best For |
|-------|------------------|----------|
| `gemini-2.5-flash` (default) | 250 requests/day | Recommended balance |
| `gemini-2.5-flash-lite` | 1,000 requests/day | Maximum quota |
| `gemini-2.5-pro` | 100 requests/day | Highest quality replies |

To switch model, add a second environment variable in Vercel:
- Key: `GEMINI_MODEL`
- Value: `gemini-2.5-flash-lite` (or whichever you want)

Then redeploy.

---

## Troubleshooting

**"GEMINI_API_KEY is not set" error**
→ Vercel project settings → Environment Variables → add `GEMINI_API_KEY` → Deployments tab → click latest deployment's three-dot menu → **"Redeploy"**

**"Quota exceeded" / 429 error**
→ You hit the daily free limit. Options:
- Wait until midnight Pacific time (resets daily)
- Switch to `gemini-2.5-flash-lite` (1,000/day instead of 250)
- Create another Google account & API key for backup

**Reply taking too long**
→ Try switching `GEMINI_MODEL` to `gemini-2.5-flash-lite` — faster

**Pakistan / region not supported**
→ Use a VPN once when creating the API key. After that, the key works from any country.

**Image too large error**
→ Crop the screenshot to just the inquiry text before uploading

---

## Local Development (optional)

Requires [Node.js](https://nodejs.org/) 18+

```bash
cd airbnb-reply-assistant-free
npm install
cp .env.example .env.local
# edit .env.local and put your GEMINI_API_KEY
npm run dev
```

Open: http://localhost:3000

---

## Privacy & Security

- API key is stored **server-side only** (Vercel environment variable) — never exposed to browser
- Screenshots are sent to Google Gemini for analysis — Google's data policy applies
- Property settings stored in browser's localStorage — never leave your device
- Don't put any payment info or sensitive personal info in screenshots

---

## Tips for Maximum Bookings

1. **Keep response time under 1 hour** — Airbnb prioritizes fast hosts in search results
2. **Send Instant Greeting first** — buys time while you craft the perfect reply
3. **Fill complete property settings** — better info = better, more accurate AI replies
4. **Always read AI reply before sending** — quick personalization makes a huge difference
5. **Use refinement buttons** — "Stronger closing" especially for guests on the fence

---

Built for Airbnb hosts. Close more bookings. Spend zero rupees.
