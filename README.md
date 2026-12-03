# Shushtho (সুস্থ): Round 1 static mockup

**সঠিক হাসপাতাল, সঠিক ওষুধ, সহজ বাংলায়**
The right hospital, the right medicine, in simple Bangla.

This is the Round 1 frontend prototype for the Aethermind 2026 National Innovation Challenge (Category 2.2, Medical and Healthcare).

> **Static prototype, demo data.** This folder is a frontend-only UI. It has no backend, no database, no API routes, no server actions and no AI calls. All hospitals, doctors, prices, patients and readings are made-up demo data. The Rulebook allows only a static frontend mockup and documentation in the repo before **Dec 11, 2026, 12:00 PM**.

## Screens

| # | Route | Screen | What you can tap |
|---|---|---|---|
| 1 | `/` | Home | Family member switcher, বাং / EN switch, 3D SOS card, Rog Radar banner, quick actions, today's medicines (linked to the alarms) |
| 2 | `/triage/` | Emergency voice triage | Tap the mic to play a demo voice input, toggle symptom chips, the result card changes, go to Thik Hospital |
| 3 | `/hospital/` | Thik Hospital | 3D tilted map with standing pins (2D / 3D toggle), traffic level changes ETAs, ER Pre-Alert flow |
| 4 | `/prescription/` | Prescription Porhi + Shosta Bikolpo | Photograph a prescription with the camera (or upload / demo): it shows the medicines it read, asks you to confirm any unclear line, then adds them to the list and sets alarms in the ⏰ tab automatically. Reading level changes the explanation, cheaper option, turn on alarms |
| 5 | `/scan/` | Camera medicine scan | Opens the phone's back camera, scan frame, capture, demo detection result (name, genuine check, MRP, cheaper option), add an alarm. Upload a photo or try the demo if there is no camera |
| 6 | `/reminders/` | Medicine alarms | Next-dose card, schedule with on/off toggles, add a new alarm, "test in 10 seconds", full-screen alarm with sound, vibration and system notification, snooze |
| 7 | `/services/` | All services | 18 Bangladesh services with search and category filters: video doctor, ambulance, doctor serial, home lab test, medicine delivery (bKash / Nagad / Rocket / cash on delivery), blood donor, pregnancy care, EPI vaccine schedule, sugar and BP, home nurse, mental health, community clinic, first aid, health vault, Probashi care, cost comparison, Rog Radar |
| 7b | `/first-aid/` | First aid | 9 step-by-step guides (burns, cuts and bleeding, sprains, snakebite, drowning, electric shock, fainting, choking, heatstroke). Each guide shows "Call 999 now if" red flags first, 999 and 16263 buttons, numbered steps, a "Do not" list, its source (IFRC / Red Crescent, WHO, DGHS) and the disclaimer |
| 8 | `/radar/` | Rog Radar | Diseases spreading now in Bangladesh by division (dengue, flu, pneumonia, diarrhoea, typhoid, jaundice, chikungunya, Nipah) with weekly trend, signs, test and prevention. A symptom checker compares your symptoms, days of illness, exposures and conditions against them and shows possible matches only, with red flags and 999 / 16263 first. Stricter for children, pregnancy and older people. Demo data |
| 9 | `/partner/` | Hospital partner dashboard (desktop) | Live ETA countdowns, accept or redirect ER Pre-Alerts, doctor on-duty toggles, bed counters |

The first time the app opens, a **welcome screen** asks for the language, who the app is for (myself, mother, father, child) and offers to turn on alarm notifications. It shows once; "Replay welcome screen" in the laptop side panel shows it again.

Every screen works in **বাংলা and English**. The choice is saved in the browser.

On a laptop the patient screens show inside a phone frame, with a screen list on the left. On a phone they fill the screen like an app, with a fixed bottom bar and safe-area support for notched phones. The hospital dashboard is a full-width page that also stacks on small screens.

The 3D effects (tilting cards that follow the mouse or phone tilt, the 3D map, the spinning orb and capsule) are pure CSS, so they run on low-end Android phones without WebGL, and they switch off when the phone asks for reduced motion.

The "demo" behaviour (triage result, ETAs, scan result) comes from small hard-coded tables in each page. Camera, notifications, vibration and sound are real browser features, but nothing leaves the phone: there is no server. Alarms ring while the page is open; real background alarms come with the installable app in the build phase. The camera needs HTTPS, which Vercel provides.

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
  scan/page.tsx       5. Camera medicine scan
  reminders/page.tsx  6. Medicine alarms
  services/page.tsx   7. All services
  first-aid/page.tsx  7b. First aid guides
  radar/page.tsx      8. Rog Radar
  partner/page.tsx    9. Hospital partner dashboard
components/
  Phone.tsx           Phone frame, bottom nav, screen list, language switch, toast, alarm overlay
  Fx.tsx              3D tilt card, 3D orb, 3D capsule
  Icon.tsx            Lucide line icons and the morning/noon/night icon
  Providers.tsx       Language + alarm providers
  Onboarding.tsx      First-open welcome screen
  CameraCapture.tsx   Reusable camera box (back camera, upload, demo)
  RxScanner.tsx       Prescription photo flow: read, confirm, add medicines and alarms
  MicIcon.tsx
lib/
  i18n.tsx            বাংলা / English switch and number formatting
  alarms.tsx          Medicine schedule, alarm clock, sound, vibration, notifications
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

We list every AI tool, outside API and open-source tool used in this repo, and update it the same day a tool is added.

| Tool | Type | Used for |
|---|---|---|
| Claude (Anthropic) | AI tool | Helped write the code and README of this static mockup from the team's design docs and reference screens. The demo data (hospitals, doctors, prices) was also drafted with Claude and is labelled "Demo data" on screen |
| Next.js, React, React DOM | Open source (MIT) | Frontend framework and static export |
| TypeScript | Open source (Apache 2.0) | Type checking |
| Lucide icons (lucide-react) | Open source (ISC) | Line icons on buttons, tiles and the bottom bar |
| Google Fonts: Hind Siliguri | Open font (OFL) | Bangla and English text |
| Vercel | Hosting | Public static deployment of the mockup |
| Browser features (camera, notifications, vibration, Web Audio, local storage) | Built into the browser | Camera scan, medicine alarms and saving settings on the phone. No data is sent anywhere |

No outside APIs are called and no AI runs in this mockup. There are no AI-generated images or videos; icons are Lucide line icons and hand-written SVG. If we add any AI-made image or video later, it will carry a clear "AI-generated" label.

## Rulebook checklist for this mockup

- Static frontend and docs only until Dec 11, 2026, 12:00 PM: `output: "export"`, no API routes, no server actions, no backend, no database, no AI calls
- MIT licence in [`LICENSE`](LICENSE)
- Every mock list shows a "Demo data" label
- 999 and 16263 are one tap away on the emergency, hospital, Rog Radar and services screens
- Medical safety copy: "possible / signs of", never a diagnosis; red flags shown first; the medicine check only says "Looks OK", "Suspicious" or "Not found"; cheaper brands say "Same generic and strength. Ask your doctor or pharmacist before switching."; every explanation ends with "এটি তথ্যের জন্য, ডাক্তারের পরামর্শের বিকল্প নয়"; guide screens show their source (DGHS, EPI, WHO)
- Tap targets at least 48 px; বাংলা first with an English switch on every screen

## Medical disclaimer

Shushtho gives information, not diagnosis. In an emergency call **999**. For health advice call **16263**. এটি তথ্যের জন্য, ডাক্তারের পরামর্শের বিকল্প নয়।

## License

[MIT](LICENSE)
