# Ilham Kaleel — Portfolio Website (v8)

A modern, interactive, ATS-friendly single-page portfolio. Split-layout hero with photo, floating skill chips, a starfield + drifting wireframe shapes, typewriter role rotation, scrollspy navigation, magnetic buttons, a scrolling tech marquee, clean single-line project cards with hover-sharpening cover photos, company logos in the timeline, a redesigned education path, and custom SVG icons throughout (no emoji anywhere). Plain HTML/CSS/JS — no build step.

## Add your images (all optional — the site looks complete without them)

| What | Path | Notes |
|---|---|---|
| Profile photo | `assets/profile.png` | Falls back to your initials in a gradient frame until added. |
| Company logos | `assets/logos/port-city.png`<br>`assets/logos/mastermind.png` | Falls back to "PC" / "MT" initials in the timeline circle until added. Square images work best. |
| Project covers | `assets/projects/brain-tumor-detection.jpg`<br>`assets/projects/phishing-detection.jpg`<br>`assets/projects/hospital-management.jpg`<br>`assets/projects/oceanview-reservation.jpg`<br>`assets/projects/kaldeen-restaurant.jpg`<br>`assets/projects/email-spam-detection.jpg` | Each card falls back to a clean colored gradient with a category icon until its image is added. Aim for 16:10 images (e.g. 800×500px) so nothing gets awkwardly cropped — the image is centered and covers the frame without stretching. |

Drop a file in with the exact name above and it appears automatically — no code changes needed. If a file is missing or fails to load, the existing icon-based placeholder stays in place, so nothing ever looks broken.

## File structure

```
ilham-portfolio/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── profile.png              # ← add your photo here (see below)
│   ├── Ilham-Kaleel-Resume.pdf   # your resume, wired to the "Resume" button
│   └── logos/                    # optional: real company logos
└── README.md
```

## 1. Add your photo

Drop a square photo into `assets/profile.png` (roughly 400×400px, JPG or PNG both fine — just keep the filename `profile.png`, or update the `src` in `index.html`'s hero section).

Until you add it, the hero shows a graceful fallback: your initials ("KI") inside the same animated gradient ring, so the layout never breaks.

## 2. Setup (run locally)

```bash
# Python
python3 -m http.server 8000

# or Node
npx serve .
```
Visit `http://localhost:8000`.

## What's new in v8

### Section order changed
Sections now run: About → Skills → Experience → Education → Projects → Contact (nav links updated to match).

### SEO
- Title/description/keywords rewritten to target searches like "Ilham Kaleel" and "Ilham portfolio."
- Added Open Graph and Twitter Card tags (for clean previews when the link is shared on LinkedIn, WhatsApp, etc).
- Added a `canonical` link tag and expanded the JSON-LD `Person` schema (alumniOf, knowsAbout, alternateName, GitHub link).
- Added `robots.txt` and `sitemap.xml` at the project root.

**Before this actually helps your ranking, you need to:**
1. Deploy to Vercel and get your real URL (or connect a custom domain).
2. Find-and-replace every `https://ilhamkaleel.vercel.app/` placeholder in `index.html`, `robots.txt`, and `sitemap.xml` with your real deployed URL.
3. Add a real `assets/og-image.jpg` (1200×630px) — a banner-style screenshot of the site — referenced in the `og:image`/`twitter:image` tags. Until you add it, those tags just won't resolve to an image; nothing breaks.
4. Submit your site to [Google Search Console](https://search.google.com/search-console) and submit the sitemap URL there — this is what actually gets you indexed and crawled, not just having the tags.
5. Link to the site from places Google already trusts and crawls often — your LinkedIn profile, GitHub profile README, and any other bio pages. Backlinks from those matter more for ranking than on-page tags alone.

Since "Ilham Kaleel" / "Kaleel Mohamed Ilham" is a fairly unique name, once the site is indexed and has a couple of backlinks, ranking near the top for your own name is realistic — you're not competing with much for that exact query.

### "Prevent inspecting the code"
Being direct about this: **there's no way to actually stop someone from viewing a website's HTML/CSS/JS.** The browser has to download and run that code to display the page at all, so it's always sitting in the user's browser and accessible via DevTools, `view-source:`, a browser extension, or simply saving the page. This is true of every website, including large companies' — "protecting" client-side source code isn't something HTML/CSS/JS can do.

What I added instead are **cosmetic deterrents** — they block casual right-click and the most common shortcuts (F12, Ctrl+Shift+I/J/C, Ctrl+U):
```js
document.addEventListener("contextmenu", e => e.preventDefault());
document.addEventListener("keydown", e => { /* blocks F12, Ctrl+Shift+I/J/C, Ctrl+U */ });
```
These stop absent-minded right-clicking, nothing more — anyone who actually wants to see the code still can (DevTools has other ways in, and view-source/curl bypass this entirely). They also block **legitimate** things like right-clicking to copy your email address, so consider removing that block from `js/script.js` (search for "view source deterrents") if that trade-off isn't worth it to you.

If you're deploying real backend logic or anything sensitive, that always needs to live server-side (an API you call from the frontend) — never in code the browser downloads.


- **Projects trimmed and reordered** — removed the IoT Smart Lighting project and cut each card down to just a title, one clean sentence, 3 tags, and links. The separate "problem statement" line and bullet-point achievements list are gone — all key results (accuracy %, etc.) are folded into that one sentence instead.
- **New project order**: Brain Tumor Detection → Phishing Website Detection → Hospital Management System → OceanView Reservation System → Kaldeen Restaurant Website → Email Spam Detection.
- **Cover photo fit fixed** — images now use `object-fit: cover` with centered positioning at a 16:10 ratio, so they fill the frame cleanly without stretching or odd cropping, regardless of the source image's original dimensions.
- **Soft blur reveal on hover** — cover photos sit at a light blur by default (image is still clearly recognizable, just softened) and sharpen to fully clear the moment you hover the card — a small, deliberate interaction instead of a flat static image.
- **Category badge moved onto the photo** — the old full-width colored bar above each card is gone; the category label (Machine Learning / Full-Stack Web App / Web & SEO) is now a small pill overlaid on the bottom-left of the cover photo itself, which is what freed up the vertical space that made cards feel oversized before.

## What's still from v5

- Split hero layout, floating skill chips, starfield + wireframe background, typewriter role rotation, slower/calmer motion throughout, no custom cursor, scrollspy nav, magnetic buttons, tech marquee, rotating-gradient project card borders, animated timeline reveal.

All motion still respects `prefers-reduced-motion`, and hover-only effects are automatically disabled on touch devices.

## Customize

- **Colors**: edit `:root` and `[data-theme="light"]` at the top of `css/style.css`. The `--accent`, `--accent-2`, and `--accent-warm` variables drive the aurora, gradient ring, and glow effects everywhere.
- **Typewriter roles**: edit the `roles` array near the top of `js/script.js`.
- **Project links**: replace the `#` placeholders in each `.project-links` block with real GitHub/demo URLs.
- **Company logos**: replace the two-letter `.timeline-logo` badges with real `<img>` logos once you have them.
- **Contact form**: currently a front-end-only demo. Wire it to [Formspree](https://formspree.io) (`action="https://formspree.io/f/yourFormId"` + `method="POST"` on the `<form>`), [EmailJS](https://www.emailjs.com), or your own backend.

## Deployment

### Vercel
Push to GitHub → [vercel.com/new](https://vercel.com/new) → import repo → framework preset "Other" → deploy.

### Netlify
Push to GitHub, or drag-and-drop the folder onto [app.netlify.com/drop](https://app.netlify.com/drop). No build command needed.

### GitHub Pages
Push to a repo → **Settings → Pages** → source: `Deploy from a branch`, branch `main`, folder `/root`. Live at `https://<username>.github.io/<repo>/`.

## Suggested next enhancements

1. **Real company logos** in the timeline once you have permission/assets to use them.
2. **Live project links** — deploy each project (Vercel/Render/Netlify) and swap in the real URLs.
3. **og:image** — a custom banner screenshot so LinkedIn/Slack link previews look polished.
4. **Analytics** (Plausible or GA4) to see which sections recruiters actually spend time on.
5. **Case-study pages** — turn your top 2–3 projects into their own detail pages (problem → process → result) for deeper recruiter engagement.
