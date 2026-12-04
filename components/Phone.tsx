"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import { useLang } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { AiTag } from "@/components/AiTag";
import { useAlarms, useFmtTime } from "@/lib/alarms";
import { Pill3D } from "./Fx";
import { ONBOARD_EVENT, Onboarding } from "./Onboarding";
import { I } from "@/components/Icon";

export const SCREENS = [
  { href: "/", bn: "হোম", en: "Home", icon: "home" },
  { href: "/triage/", bn: "জরুরি: ভয়েস ট্রায়াজ", en: "Emergency voice triage", icon: "mic" },
  { href: "/hospital/", bn: "ঠিক হাসপাতাল", en: "Thik Hospital", icon: "hospital" },
  { href: "/prescription/", bn: "প্রেসক্রিপশন বুঝুন", en: "Read prescription", icon: "file" },
  { href: "/scan/", bn: "ক্যামেরায় ওষুধ স্ক্যান", en: "Camera medicine scan", icon: "camera" },
  { href: "/reminders/", bn: "ওষুধের অ্যালার্ম", en: "Medicine alarms", icon: "alarm" },
  { href: "/services/", bn: "সব সেবা", en: "All services", icon: "grid" },
  { href: "/serial/", bn: "ডাক্তার ও সিরিয়াল", en: "Doctors & serial", icon: "steth" },
  { href: "/burn/", bn: "জরুরি বার্ন ইউনিট", en: "Emergency burn unit", icon: "flame" },
  { href: "/blood/", bn: "রক্ত ও অঙ্গদাতা", en: "Blood & organ donors", icon: "droplet" },
  { href: "/vaccine/", bn: "টিকার সময়সূচি", en: "Vaccine schedule", icon: "syringe" },
  { href: "/ncd/", bn: "সুগার ও প্রেশার", en: "Sugar & BP", icon: "activity" },
  { href: "/period/", bn: "মাসিক ট্র্যাকার", en: "Period tracker", icon: "calheart" },
  { href: "/nurse/", bn: "বাসায় নার্স", en: "Home nurse", icon: "handheart" },
  { href: "/probashi/", bn: "প্রবাসী কেয়ার", en: "Probashi care", icon: "plane" },
  { href: "/cost/", bn: "খরচ তুলনা", en: "Compare costs", icon: "scale" },
  { href: "/insurance/", bn: "ইন্স্যুরেন্স হাব", en: "Insurance Hub", icon: "shieldok" },
  { href: "/first-aid/", bn: "প্রাথমিক চিকিৎসা", en: "First aid", icon: "firstaid" },
  { href: "/radar/", bn: "রোগ রাডার", en: "Rog Radar", icon: "radar" },
  { href: "/no-smartphone/", bn: "স্মার্টফোন ছাড়াই সেবা", en: "No smartphone? No problem", icon: "smartphone" },
  { href: "/partner/", bn: "হাসপাতাল ড্যাশবোর্ড", en: "Hospital dashboard", icon: "monitor" },
  { href: "/profile/", bn: "প্রোফাইল", en: "Profile", icon: "user" },
  { href: "/login/", bn: "সাইন ইন", en: "Sign in", icon: "login" },
  { href: "/settings/", bn: "সেটিংস", en: "Settings", icon: "settings" },
];

const ToastCtx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export type Tab = "home" | "scan" | "sos" | "services" | "profile" | null;

export function Phone({ children, tab = null, nav = true }: { children: React.ReactNode; tab?: Tab; nav?: boolean }) {
  const path = usePathname();
  const { t } = useLang();
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = useCallback((msg: string) => {
    setToast(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2400);
  }, []);
  const norm = (p: string) => (p.endsWith("/") ? p : p + "/");

  return (
    <ToastCtx.Provider value={show}>
      <div className="stage">
        <div className="bg-blobs" aria-hidden>
          <i /><i /><i />
        </div>
        <aside className="side">
          <div className="brand">
            <div className="logo"><img src="/logo-mark.png" alt="Sustho" /></div>
            <div>
              <h1>Sustho</h1>
              <div className="muted small">{t("সঠিক হাসপাতাল, সঠিক ওষুধ, সহজ বাংলায়", "Right hospital, right medicine, simple Bangla")}</div>
              <AiTag style={{ marginTop: 6 }} />
            </div>
          </div>
          <LangSwitch />
          <p>{t("Round 1 স্ট্যাটিক প্রোটোটাইপ। বোতাম, চিপ আর টগলে চাপ দিয়ে দেখুন। সব ডেটা ডেমো।", "Round 1 static prototype. Tap the buttons, chips and toggles. All data is demo data.")}</p>
          {SCREENS.map((s, i) => (
            <Link key={s.href} href={s.href} className={"scr" + (norm(path) === s.href ? " on" : "")}>
              <span className="n"><I n={s.icon} size={16} /></span>
              <span>
                {t(s.bn, s.en)}
                <span className="small" style={{ display: "block", opacity: 0.6 }}>{i + 1}</span>
              </span>
            </Link>
          ))}
          <button className="scr" style={{ width: "100%", marginTop: 6 }} onClick={() => window.dispatchEvent(new Event(ONBOARD_EVENT))}>
            <span className="n"><I n="hand" /></span><span>{t("স্বাগতম স্ক্রিন আবার দেখুন", "Replay welcome screen")}</span>
          </button>
          <div className="note">{t("শুধু ফ্রন্টএন্ড। কোনো ব্যাকএন্ড, AI কল বা আসল রোগীর তথ্য নেই। জরুরি হলে ৯৯৯ কল করুন।", "Frontend only. No backend, no AI calls, no real patient data. Emergency? Call 999.")}</div>
        </aside>

        <div className="phone">
          <div className="notch" aria-hidden />
          <div className={"phone-scroll" + (nav ? "" : " no-nav")} key={path}>
            <div className="page-in">{children}</div>
          </div>
          {nav && <BottomNav tab={tab} />}
          {toast && <div className="toast" role="status">{toast}</div>}
          <AlarmOverlay />
          <Onboarding />
        </div>
      </div>
    </ToastCtx.Provider>
  );
}

export function LangSwitch({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useLang();
  return (
    <div className={"lang" + (compact ? " compact" : "")} role="group" aria-label="Language">
      <span className="lang-thumb" style={{ transform: lang === "bn" ? "translateX(0)" : "translateX(100%)" }} />
      <button className={lang === "bn" ? "on" : ""} onClick={() => setLang("bn")} aria-pressed={lang === "bn"}>বাং</button>
      <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")} aria-pressed={lang === "en"}>EN</button>
    </div>
  );
}

/** Dark or light green look, saved on this phone. */
export function ThemeSwitch() {
  const { t } = useLang();
  const [theme, setTheme] = useTheme();
  return (
    <div className="lang theme-sw" role="group" aria-label={t("থিম", "Theme")}>
      <span className="lang-thumb" style={{ transform: theme === "dark" ? "translateX(0)" : "translateX(100%)" }} />
      <button className={theme === "dark" ? "on" : ""} onClick={() => setTheme("dark")} aria-pressed={theme === "dark"}><I n="moon" size={14} /> {t("ডার্ক", "Dark")}</button>
      <button className={theme === "light" ? "on" : ""} onClick={() => setTheme("light")} aria-pressed={theme === "light"}><I n="sun" size={14} /> {t("লাইট", "Light")}</button>
    </div>
  );
}

function BottomNav({ tab }: { tab: Tab }) {
  const { t } = useLang();
  const item = (key: Tab, label: string, icon: string, href: string, badge?: number) => (
    <Link href={href} className={tab === key ? "on" : ""}>
      <span className="ni">
        <I n={icon} size={22} />
        {!!badge && <span className="badge">{badge}</span>}
      </span>
      {label}
    </Link>
  );
  return (
    <nav className="nav" aria-label="Main">
      {item("home", t("হোম", "Home"), "home", "/")}
      {item("scan", t("স্ক্যান", "Scan"), "camera", "/scan/")}
      <Link href="/triage/" aria-label={t("জরুরি সাহায্য", "Emergency help")} className="sos-link">
        <span className="sos">{t("জরুরি", "SOS")}</span>
      </Link>
      {item("services", t("সেবা", "Services"), "grid", "/services/")}
      {item("profile", t("প্রোফাইল", "Profile"), "user", "/profile/")}
    </nav>
  );
}

export function TopBack({ title, right, back = "/" }: { title: React.ReactNode; right?: React.ReactNode; back?: string }) {
  const { t } = useLang();
  return (
    <div className="top">
      <Link href={back} className="back" aria-label={t("ফিরে যান", "Go back")}>‹</Link>
      <div className="title" style={{ flex: 1 }}>{title}</div>
      {right}
    </div>
  );
}

/** Medical disclaimer (Bangla always, rules.md 2.11) + optional source (2.7) + "Demo data" label (2.13). */
export function Disclaimer({ source, demo = true }: { source?: [string, string]; demo?: boolean }) {
  const { t, lang } = useLang();
  return (
    <div className="disclaimer" style={{ paddingTop: 12 }}>
      {source && <div>{t("সূত্র: ", "Source: ")}{t(source[0], source[1])}</div>}
      <div>এটি তথ্যের জন্য, ডাক্তারের পরামর্শের বিকল্প নয়</div>
      {lang === "en" && <div>This is for information, not a replacement for a doctor&apos;s advice.</div>}
      {demo && <div style={{ marginTop: 6 }}><span className="demo">{t("ডেমো ডেটা", "Demo data")}</span></div>}
    </div>
  );
}

export function EmergencyCalls() {
  const { t } = useLang();
  return (
    <div className="row" style={{ padding: "0 14px 12px", gap: 8 }}>
      <a href="tel:999" className="btn r sm" style={{ flex: 1 }}><I n="phone" /> {t("৯৯৯ জরুরি", "999 Emergency")}</a>
      <a href="tel:16263" className="btn o sm" style={{ flex: 1 }}><I n="phone" /> {t("১৬২৬৩ স্বাস্থ্য বাতায়ন", "16263 Health line")}</a>
    </div>
  );
}

export function ListenButton() {
  const [on, setOn] = useState(false);
  const { t } = useLang();
  const toast = useToast();
  return (
    <button
      className={"listen" + (on ? " playing" : "")}
      onClick={() => {
        setOn(!on);
        if (!on) toast(t("বাংলায় পড়ে শোনানো হচ্ছে (ডেমো)", "Reading aloud (demo)"));
      }}
      aria-pressed={on}
    >
      {on ? (
        <>
          <span className="eq" aria-hidden><i /><i /><i /></span>
          {t("থামান", "Stop")}
        </>
      ) : (
        <><I n="volume" /> {t("শুনুন", "Listen")}</>
      )}
    </button>
  );
}

export function AlarmOverlay() {
  const { ringing, dismiss, snooze } = useAlarms();
  const { t } = useLang();
  const fmt = useFmtTime();
  if (!ringing) return null;
  return (
    <div className="overlay alarm" role="alertdialog" aria-label={t("ওষুধের অ্যালার্ম", "Medicine alarm")}>
      <div className="alarm-rings" aria-hidden><i /><i /><i /></div>
      <div className="small" style={{ opacity: 0.85, fontWeight: 600, letterSpacing: 0.5 }}><I n="alarm" /> {fmt(ringing.time)}</div>
      <div style={{ fontSize: 28, fontWeight: 700, margin: "4px 0 18px" }}>{t("ওষুধ খাওয়ার সময়!", "Time for your medicine!")}</div>
      <Pill3D a={ringing.abx ? "#FFB547" : "#22D39B"} size={1.3} />
      <div style={{ fontSize: 24, fontWeight: 700, marginTop: 26 }}>{ringing.bn}</div>
      <div className="muted">{t(ringing.forBn, ringing.forEn)}</div>
      <div className="chip" style={{ marginTop: 10 }}><I n="food" /> {t(ringing.foodBn, ringing.foodEn)} · {t("১টি", "1 tablet")}</div>
      {ringing.abx && <div className="chip a" style={{ marginTop: 8 }}>{t("অ্যান্টিবায়োটিক: কোর্স শেষ করুন", "Antibiotic: finish the course")}</div>}
      <div style={{ width: "100%", marginTop: 28, display: "grid", gap: 10 }}>
        <button className="btn g big" onClick={() => dismiss(true)}>✓ {t("খেয়েছি", "I took it")}</button>
        <div className="row" style={{ gap: 10 }}>
          <button className="btn o" style={{ flex: 1 }} onClick={snooze}><I n="clock" /> {t("১ মিনিট পরে", "Snooze 1 min")}</button>
          <button className="btn o" style={{ flex: 1 }} onClick={() => dismiss(false)}>{t("বন্ধ করুন", "Dismiss")}</button>
        </div>
      </div>
    </div>
  );
}
