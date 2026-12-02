# Shushtho (সুস্থ): Round 1 static mockup

**সঠিক হাসপাতাল, সঠিক ওষুধ, সহজ বাংলায়**
The right hospital, the right medicine, in simple Bangla.

This is the Round 1 frontend prototype for the Aethermind 2026 National Innovation Challenge (Category 2.2, Medical and Healthcare).

> **Static prototype, demo data.** This folder is a frontend-only UI. It has no backend, no database, no API routes, no server actions and no AI calls. All hospitals, doctors, prices, patients and readings are made-up demo data. The Rulebook allows only a static frontend mockup and documentation in the repo before **Dec 11, 2026, 12:00 PM**.

## Screens

| # | Route | Screen | What you can tap |
|---|---|---|---|
| 1 | `/` | Home | Family member switcher, বাং / EN toggle, SOS card, Rog Radar banner, quick actions, tick off today's medicines (progress ring updates) |
| 2 | `/triage/` | Emergency voice triage | Tap the mic to play a demo Bangla voice input, toggle symptom chips, watch the result card change, go to Thik Hospital |
| 3 | `/hospital/` | Thik Hospital | Traffic level (হালকা / মাঝারি / বেশি) changes ETAs, ER Pre-Alert flow with confirmation sheet, ambulance and share buttons |
| 4 | `/prescription/` | Prescription Porhi + Shosta Bikolpo | Reading level (সহজ / সাধারণ / বিস্তারিত) changes the explanation, expand medicines, confirm a low-confidence reading, reminder toggle, শুনুন button |
| 5 | `/dengue/` | Dengue Shield | Pick the fever day, answer warning signs (the red "go to hospital" banner appears only when a sign is "yes"), platelet trend, water/ORS counter |
| 6 | `/partner/` | Hospital partner dashboard (desktop) | Live ETA countdowns, accept or redirect ER Pre-Alerts, doctor on-duty toggles, ICU and dengue ward bed counters |

On a desktop browser the patient screens show inside a phone frame, with a screen list on the left so judges can jump between them. On a phone they fill the screen. The hospital dashboard is a full-width desktop page.

The "demo" behaviour (for example the triage result or the ETAs) comes from small hard-coded lookup tables in each page. The real triage rules engine, ranker, routing and AI pipeline are built in the build phase from Dec 11, 12:00 PM.

## Tech

- Next.js (App Router) with `output: "export"`, so `next build` writes plain HTML, CSS and JS to `out/`
- React and TypeScript, plain CSS (`app/globals.css`), no UI library
- Hind Siliguri font from Google Fonts
- Colours and layout follow `docs/design.md` and the dark UI reference screens

```
app/
  layout.tsx          Root layout, font, metadata
  globals.css         Design tokens and all styles
  page.tsx            1. Home
  triage/page.tsx     2. Emergency voice triage
  hospital/page.tsx   3. Thik Hospital
  prescription/page.tsx  4. Prescription
  dengue/page.tsx     5. Dengue Shield
  partner/page.tsx    6. Hospital partner dashboard
components/
  Phone.tsx           Phone frame, bottom nav, screen list, toast, Listen button
  MicIcon.tsx
lib/
  bn.ts               Bangla digit helpers
```

## Run locally

Needs Node.js 20 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

Build the static site:

```bash
npm run build      # writes ./out
npm start          # serves ./out on http://localhost:3000
```

## Deploy (Round 1 needs a public link)

**Vercel (recommended):** import the GitHub repo at vercel.com/new. If this folder sits inside a bigger repo (for example `apps/web/`), set **Root Directory** to that folder. Vercel detects Next.js; no settings or environment variables are needed.

**Netlify:** build command `npm run build`, publish directory `out`.

**GitHub Pages:** the site would be served under `/<repo-name>/`, so add `basePath: "/<repo-name>"` to `next.config.mjs` before building, then publish `out/`.

## AI and third-party tool disclosure (Rulebook 7.2)

| Tool | Used for |
|---|---|
| Claude (Anthropic) | Helped write the code of this static mockup from the team's design docs and reference screens |
| Next.js, React, TypeScript | Frontend framework |
| Google Fonts (Hind Siliguri) | Bangla font |

No AI-generated images are used. Emoji are standard Unicode emoji.

## Medical disclaimer

Shushtho gives information, not diagnosis. In an emergency call **999**. For health advice call **16263**. এটি তথ্যের জন্য, ডাক্তারের পরামর্শের বিকল্প নয়।
