# Sustho (সুস্থ): Round 1 static mockup

**সঠিক হাসপাতাল, সঠিক ওষুধ, সহজ বাংলায়**
The right hospital, the right medicine, in simple Bangla.

This is the Round 1 frontend prototype for the Aethermind 2026 National Innovation Challenge (Category 2.2, Medical and Healthcare).

**Live demo:** https://sustho.vercel.app (the old shushtho.vercel.app link redirects here)

> **Static prototype, demo data.** This folder is a frontend-only UI. It has no backend, no database, no API routes, no server actions and no AI calls. All hospitals, doctors, prices, patients and readings are made-up demo data. The Rulebook allows only a static frontend mockup and documentation in the repo before **Dec 11, 2026, 12:00 PM**.

## Screens

| # | Route | Screen | What you can tap |
|---|---|---|---|
| 1 | `/` | Home | Family member switcher, বাং / EN switch, Sustho logo, search bar with 12 problem categories (typed symptoms suggest a category, emergency words show a go-to-hospital prompt first), emergency block in the app's green (a "Tell us what happened" voice card with a heartbeat line, a red live dot and a red mic, Emergency burn unit and Rog Radar cards side by side, a Medicine reminders card with Set reminder), quick actions, today's medicines (linked to the alarms) |
| 1b | `/care/?c=` | Problem category | Heart, neuro (brain), gynae, medicine, child, burns, mental, bone and joint, skin, diabetes, ENT, eye. Each shows danger signs (when to go to hospital) first where it applies, then only the matching specialists, hospitals equipped for it (cath lab, CT and neurologist, labour room, NICU / PICU, burn unit), usual tests with prices, and related services |
| 2 | `/triage/` | Emergency voice triage | Tap the mic to play a demo voice input, toggle symptom chips, the result card changes, go to Thik Hospital |
| 3 | `/hospital/` | Thik Hospital | 3D tilted map with standing pins (2D / 3D toggle), traffic level changes ETAs, ER Pre-Alert flow. A search bar right under the map: search by hospital name, area or facility (NICU, ICU...), or by test name (CBC, MRI, ultrasound, X-ray, EEG, hearing test and more) to see every place that does it, nearest first, with distance, time, hours, government or private, price, lowest price and home sample; each place opens with its full test and price list. Home search sends test names here |
| 4 | `/prescription/` | Prescription Porhi + Shosta Bikolpo | Photograph a prescription with the camera (or upload / demo): it shows the medicines it read, asks you to confirm any unclear line, then adds them to the list and sets alarms in the ⏰ tab automatically. Reading level changes the explanation, cheaper option, turn on alarms |
| 5 | `/scan/` | Camera medicine scan | Opens the phone's back camera, scan frame, capture, demo detection result (name, genuine check, MRP, cheaper option), add an alarm. Upload a photo or try the demo if there is no camera |
| 6 | `/reminders/` | Medicine alarms | Next-dose card, schedule with on/off toggles, add a new alarm, "test in 10 seconds", full-screen alarm with sound, vibration and system notification, snooze |
| 7 | `/services/` | All services | 22 Bangladesh services grouped under six headings (Emergency, Find care, Tests and medicine, Track my health, Women and child, Money and family), with search and category filters, each opening its own screen: ambulance, emergency burn unit, blood and organ donors, first aid, Rog Radar, Thik Hospital, doctors and serial, community clinic, home nurse, mental health, no smartphone (USSD and SMS), home lab test, medicine delivery, medicine alarms, sugar and BP, vaccine schedule, health vault, pregnancy care, period tracker, Insurance Hub, cost comparison, Probashi care |
| 7b | `/first-aid/` | First aid | 9 step-by-step guides (burns, cuts and bleeding, sprains, snakebite, drowning, electric shock, fainting, choking, heatstroke). Each guide shows "Go to hospital now if" red flags first, numbered steps, a "Do not" list, its source (IFRC / Red Crescent, WHO, DGHS) and the disclaimer |
| 7d | `/serial/` | Doctors and serial | The one doctor option (old `/doctors/` links redirect here, keeping their filters). Full doctor list with specialty, area, "sits today" and female filters; pick video call, audio call or chamber and see the fee for each; chamber days (week strip), hours, new and follow-up fees; book a call slot with payment, or take a chamber serial number (demo) |
| 7e | `/lab/` | Home lab test | Hospitals and labs that collect samples at home, the areas each serves, compare one test's price across labs, pick tests for a total, fasting notes, payment methods |
| 7f | `/pharmacy/` | Medicine delivery | Medicines from every pharmacy with each one's price and stock, cart across pharmacies, prescription photo required for prescription medicines, payment methods |
| 7g | `/ambulance/` | Ambulance | Nearby ambulances (AC, non-AC, ICU, freezer van) with distance, arrival time, fare estimate and phone number, send to my location (demo) |
| 7h | `/pregnancy/` | Mother & child care | Search bar at the top finds problems across mothers, children and special children. Three tabs (Mother, Child, Special child), each organised the same way with jump chips: tools first, then one short warning to see a doctor with the problem list, then the care guide. Mother: pregnancy tracker from the due date with week by week baby size and changes, and the 4 ANC check-ups with dates, done ticks, a reminder and a nearby clinic or gynae doctor to book. Child: next EPI vaccine with "Given today" and reminders (shared with the vaccine card at `/vaccine/`), and a height and weight growth chart against approximate WHO ranges that flags low height as a possible early sign of stunting and suggests a child doctor. Special child (for children with autism, Down syndrome, late talking or other developmental needs): development check by age, signs and conditions, help centres (demo), rights and government support. Each problem opens when to see a doctor, what is often normal with home care, and a doctor to call or book. Everything stays on the phone |
| 7i | `/vault/` | Health vault | Photograph or upload reports, prescriptions, X-rays, bills and vaccine cards, sort by type and family member. A prescription or test report can be explained in simple words (demo explanation, labelled): what each medicine is for, when to take it (morning, afternoon, night, before or after food, how many days), when to see the doctor again with a follow-up booking, set alarms for the medicines; for a report, danger check first, then what each result means and when to see a doctor. Files are kept only in the browser (IndexedDB), nothing is uploaded |
| 7j | `/mental/` | Mental health | Psychologists and psychiatrists with phone numbers, days and hours, fees per mode and focus areas, book a session (demo) |
| 7k | `/clinics/` | Community clinic | Nearby government community clinics by upazila: open now, vaccine day, provider (CHCP), services, free medicines, referral hospital |
| 7l | `/burn/` | Emergency burn unit | A pop-up bar at the top steps through on-the-spot burn first aid (links to the full guide). Red flags first, the ambulance line, a manual location picker (division, district, area, search, recent places or the phone's location) that filters burn units and specialists and shows rough distances, burn units with live-style ward / ICU / HDU bed counts (simulated in the browser), burn and plastic surgeons with numbers, alert the unit (demo) |
| 7m | `/blood/` | Blood and organ donors | Blood: pick the patient's group (shows which groups match), donors with "can give now" or "in N days" (120-day gap), call or ask them all, "Become a donor" form (saved on the phone, remove any time), hospital blood banks with stock per group, components, screening cost and what to bring. Organs: hospitals only (kidney, liver, cornea, bone marrow) with rough cost, wait and steps, and a note that organ trade is a crime, so no individual organ donors are listed |
| 7n | `/vaccine/` | Vaccine schedule | Add a child (birth date) or a woman (Td); every due date is worked out from a demo EPI schedule. Mark doses given by hand, or photograph the vaccine card and a demo scan fills the dates for you to check. Overdue warning, next vaccine, reminder 1, 3 or 7 days before with a test notification, danger signs after a vaccine |
| 7o | `/ncd/` | Sugar and BP | Enter sugar (mmol/L or mg/dL, fasting, after a meal or any time) or blood pressure with pulse; each reading is saved on the phone and marked good, a bit high or bad, with what to do, including when to go to hospital. Stricter ranges in pregnancy. 7-day average, trend chart, history with delete, reference ranges |
| 7p | `/nurse/` | Home nurse | Nurses and physiotherapists with phone numbers, services, areas, rates per visit, 12-hour shift or 24 hours; filter by service, shift, area or female nurse; book with start day, visits or days, total with service charge and payment (demo) |
| 7q | `/probashi/` | Probashi care | My Sustho ID (copy or share). Connect to a family member by their ID, choose "I look after them" or "they look after me" and what is shared; they must accept (demo button). A linked family dashboard shows their local time, medicines taken or missed today, sugar and BP, appointments, reports and SOS, with alerts. Change what you share or stop any time |
| 7r | `/cost/` | Compare costs | Rough prices of 12 tests and of admission and surgery (ward, cabin, ICU, dengue admission per day with a days stepper; delivery, C-section and appendix packages) at government and private hospitals, ranked low to high with lowest and highest marked, the difference from the lowest, and an overall cheaper-or-dearer ranking |
| 7s | `/insurance/` | Insurance Hub | Plans: demo health insurance plans (family, one person, senior, mother and baby, low-cost NGO card, expat's family, takaful) with premium, cover, members, room limit, co-pay, waiting period, claim speed, cashless network hospitals, covered and not covered, a premium estimate by age and people, and simple meanings of insurance words. Pick 2 or 3 to compare side by side with the best and worst in each row marked. My policy: a digital card (show at the hospital desk), cover used and left, renewal reminder, cashless hospitals, claim history; add it by hand or from a card photo (demo scan). Claims: cashless and reimbursement steps, papers checklist, start a claim and track it (demo) |
| 7t | `/period/` | Period tracker (from the Gynae category) | Danger signs first. "My period started today" / "ended today", a month calendar (tap any day to log period days, flow and symptoms such as cramps, acne or extra hair growth), cycle day ring, next period and fertile window estimates, late-period note with pregnancy test advice. Cycle check: short, long or changing cycles, periods over 7 days, heavy flow, no period for 3 months, and a PCOS note that points to a gynae doctor without diagnosing. Stage of life (teen, adult, 45+) changes the ranges. Reminders before the period and for the fertile window with discreet lock-screen text. Self-care and when to see a doctor. Data stays on the phone; demo cycles included. The fertile window is marked as not birth control |
| 7u | `/no-smartphone/` | No smartphone? No problem (planned) | For people without a smartphone or internet. A basic-phone simulator: dial the demo USSD code *787846# (SUSTHO on the keypad), choose 1 Bangla or 2 English for the menu language, then reply 1 to 4 for symptoms (danger signs first), nearest hospital, ambulance or health tips. An SMS chat demo: text JOR, BUK, PET, MA, HOSP or TIKA to a demo number and get advice back. Shared computers and tablets at local centres, with a privacy tip. Local health workers and volunteers, a home visit request and a link to Community clinic. Real USSD and SMS need a mobile operator partner after Round 1; nothing is dialled or sent |
| 8 | `/radar/` | Rog Radar | Diseases spreading now in Bangladesh by division (dengue, flu, pneumonia, diarrhoea, typhoid, jaundice, chikungunya, Nipah) with weekly trend, signs, test and prevention. A symptom checker compares your symptoms, days of illness, exposures and conditions against them and shows possible matches only, with red flags first. Stricter for children, pregnancy and older people. Demo data |
| 9 | `/partner/` | Hospital partner dashboard (desktop) | Live ETA countdowns, accept or redirect ER Pre-Alerts, doctor on-duty toggles, bed counters |
| 10 | `/login/` | Sign in / create account | Phone number with a one-time code (demo code shown on screen, no SMS) or email and password (checks, strength meter). The account is kept only in the browser, no password is stored |
| 11 | `/settings/` | Settings | Profile (name, phone, email, gender, birth date, blood group, district, emergency contact), language, theme (dark or light green), notifications, privacy toggles, download or delete my data, short privacy policy, helplines and FAQ, report a bug, report an issue, my reports, about and sign out |
| 12 | `/profile/` | Profile (bottom bar) | Account card with edit, or sign in / create account; Dark / Light theme switch (light mode is light green and is the default, the choice stays on the phone); links to settings, privacy, help and helplines, report a bug, report an issue; sign out |
| 13 | `/notifications/` | Notifications (bell on Home) | Only the list of notifications, grouped Today, Yesterday and Earlier (medicine time, serial confirmed, Rog Radar, report ready, vaccine due, blood request, insurance claim; demo data). Tap one to open its screen; unread ones are bold with a dot, and the bell shows a red dot while any are unread |

The first time the app opens, a **welcome screen** asks for the language, who the app is for (myself, mother, father, child) and offers to turn on alarm notifications. It shows once; "Replay welcome screen" in the laptop side panel shows it again.

Every screen works in **বাংলা and English**. The choice is saved in the browser.

On a laptop the patient screens show inside a phone frame, with a screen list on the left. On a phone they fill the screen like an app, with a fixed bottom bar and safe-area support for notched phones. The hospital dashboard is a full-width page that also stacks on small screens.

The 3D effects (tilting cards that follow the mouse or phone tilt, the 3D map, the spinning orb and capsule) are pure CSS, so they run on low-end Android phones without WebGL, and they switch off when the phone asks for reduced motion.

The "demo" behaviour (triage result, ETAs, scan result, service directories) comes from small hard-coded tables. All people, numbers and prices in the directories are made up; demo phone numbers start with 010, which no Bangladesh operator uses. Camera, notifications, vibration and sound are real browser features, but nothing leaves the phone: there is no server. Alarms ring while the page is open; real background alarms come with the installable app in the build phase. The camera needs HTTPS, which Vercel provides.

## Tech

- Next.js (App Router) with `output: "export"`, so `next build` writes plain HTML, CSS and JS to `out/`
- React and TypeScript, plain CSS (`app/globals.css`), no UI library
- Hind Siliguri font from Google Fonts
- Colours and layout follow `docs/design.md` and the dark UI reference screens
- Each main screen has a small flat illustration of its feature in use (for example a donor giving blood, a nurse checking blood pressure at home, a man dialling on a button phone), drawn as inline SVG in `components/Scene.tsx`; it is decoration only and is hidden from screen readers

```
app/
  layout.tsx          Root layout, font, metadata
  globals.css         Design tokens and all styles
  icon.png            Favicon (Sustho logo mark)
  apple-icon.png      Home screen icon for iPhone
  page.tsx            1. Home
  care/page.tsx       1b. Problem category
  triage/page.tsx     2. Emergency voice triage
  hospital/page.tsx   3. Thik Hospital
  prescription/page.tsx  4. Prescription
  scan/page.tsx       5. Camera medicine scan
  reminders/page.tsx  6. Medicine alarms
  services/page.tsx   7. All services
  first-aid/page.tsx  7b. First aid guides
  serial/ lab/ pharmacy/ ambulance/ pregnancy/ vault/ mental/ clinics/   7d to 7k. Service screens
  doctors/page.tsx    Redirects old Doctor links to Doctors and serial
  burn/page.tsx       7l. Emergency burn unit
  blood/ vaccine/ ncd/ nurse/ probashi/ cost/ insurance/   7m to 7s. Service screens
  period/page.tsx     7t. Period tracker (Gynae)
  no-smartphone/page.tsx  7u. No smartphone? (USSD, SMS, community)
  radar/page.tsx      8. Rog Radar
  partner/page.tsx    9. Hospital partner dashboard
  login/page.tsx      10. Sign in / create account
  settings/page.tsx   11. Settings
  profile/page.tsx    12. Profile
  notifications/page.tsx  13. Notifications
components/
  Phone.tsx           Phone frame, bottom nav, screen list, language switch, toast, alarm overlay
  Fx.tsx              3D tilt card, 3D orb, 3D capsule
  Icon.tsx            Lucide line icons and the morning/noon/night icon
  Providers.tsx       Language + alarm providers
  Onboarding.tsx      First-open welcome screen
  CameraCapture.tsx   Reusable camera box (back camera, upload, demo)
  RxScanner.tsx       Prescription photo flow: read, confirm, add medicines and alarms
  Dir.tsx             Shared pieces for the service directories (search, filters, sheet, demo call button, payment picker)
  BurnLogo.tsx        Logo for the burn unit section
  PeriodCard.tsx      Period tracker card on the Gynae screen
  AiTag.tsx           "AI-generated logo" label
  DocExplain.tsx      Plain-language explanation of a prescription or report in the vault (demo)
  HomeSearch.tsx      Home search bar with problem categories
  LocationPicker.tsx  Manual location picker (burn unit)
  MchFinder.tsx       Mother and child problem finder, problem sheet with doctor call or booking, Special child section
  MchTools.tsx        Pregnancy tracker, ANC check-ups, child vaccines and growth chart, jump chips for the Mother & child tabs
  HospSearch.tsx      Thik Hospital search by hospital name or test, place sheet with tests and prices
  Scene.tsx           Flat pastel SVG scenes under the search bar or title on the main screens: each one shows its feature in use with small flat people (follows the dark or light theme)
  MicIcon.tsx
public/
  logo-mark.png       Sustho logo symbol (background removed)
  logo-full.png       Full logo with the wordmark and "Heal • Connect • Thrive"
  icon-192.png, icon-512.png, manifest.webmanifest   Installable app icon and manifest
lib/
  i18n.tsx            বাংলা / English switch and number formatting
  alarms.tsx          Medicine schedule, alarm clock, sound, vibration, notifications
  demo.ts             Demo doctors, psychologists, labs, pharmacies, medicines, ambulances and clinics (all made up)
  categories.ts       Problem categories, search words, emergency words, demo hospitals and what they can do
  location.ts         Divisions, districts and areas for the location picker
  account.ts          Demo account kept in the browser (no server, no password stored)
  vault.ts            Health vault storage in the browser (IndexedDB) and photo compression
  demo2.ts            Demo blood donors, blood banks, organ hospitals, EPI and Td schedule, nurses, family profiles and prices (all made up)
  insurance.ts        Demo insurers, plans, network hospitals, claim papers and insurance words (all made up)
  period.ts           Period tracker maths: predictions, fertile window, cycle checks, demo cycles
  mch.ts              Mother, child and special child problems (danger signs, when to see a doctor, home care), milestones, help centres
  mchtools.ts         Pregnancy weeks (baby size and changes), ANC visit windows, approximate WHO growth ranges, demo growth log
  vax.ts              EPI schedule and dose status shared by the vaccine card and the Child tab
  hospsearch.ts       Tests catalogue and places with hours and prices for the Thik Hospital search (all made up)
  store.ts            Small helpers to keep screen data in the browser and work with dates
  theme.ts            Dark or light green theme: saved choice, applied before the page paints
  notifs.ts           Demo notifications for the bell and the Notifications screen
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
| AI image generator | AI tool | Made the Sustho logo (green cross with a leaf figure, "Heal • Connect • Thrive"). We removed the background and cropped the symbol for the app icon. It is labelled "AI-generated logo" next to the logo in the app (welcome screen, home (small AI badge on the logo), Profile, laptop side panel, sign in, partner dashboard and Settings > About) |
| Microsoft neural text-to-speech | AI tool | Made the English voiceover for the Round 1 video pitch (not part of the app). The video shows the label "AI-generated voiceover and logo" on screen the whole time; the app screens in it are real recordings of this mockup |
| Next.js, React, React DOM | Open source (MIT) | Frontend framework and static export |
| TypeScript | Open source (Apache 2.0) | Type checking |
| Lucide icons (lucide-react) | Open source (ISC) | Line icons on buttons, tiles and the bottom bar |
| Google Fonts: Hind Siliguri | Open font (OFL) | Bangla and English text |
| Vercel | Hosting | Public static deployment of the mockup |
| Browser features (camera, notifications, vibration, Web Audio, local storage) | Built into the browser | Camera scan, medicine alarms and saving settings on the phone. No data is sent anywhere |

No outside APIs are called and no AI runs in this mockup. The only AI-generated image is the Sustho logo (`public/logo-mark.png`, `public/logo-full.png` and the app icons made from it), and it carries an "AI-generated logo" label in the app. The Round 1 video pitch (not stored in this repo) uses an AI-generated voiceover made with Microsoft neural text-to-speech, and is labelled as such on screen. The other icons are Lucide line icons and hand-written SVG.

## Rulebook checklist for this mockup

- Static frontend and docs only until Dec 11, 2026, 12:00 PM: `output: "export"`, no API routes, no server actions, no backend, no database, no AI calls
- MIT licence in [`LICENSE`](LICENSE)
- The AI-generated logo is labelled "AI-generated logo" wherever it appears next to the app name
- Every mock list shows a "Demo data" label
- Danger signs say when to go to hospital, on the emergency, first aid and Rog Radar screens
- Medical safety copy: "possible / signs of", never a diagnosis; red flags shown first; the medicine check only says "Looks OK", "Suspicious" or "Not found"; cheaper brands say "Same generic and strength. Ask your doctor or pharmacist before switching."; every explanation ends with "এটি তথ্যের জন্য, ডাক্তারের পরামর্শের বিকল্প নয়"; guide screens show their source (DGHS, EPI, WHO)
- Tap targets at least 48 px; বাংলা first with an English switch on every screen

## Medical disclaimer

Sustho gives information, not diagnosis. In an emergency, go to the nearest hospital. এটি তথ্যের জন্য, ডাক্তারের পরামর্শের বিকল্প নয়।

## License

[MIT](LICENSE)
