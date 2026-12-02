"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useRef, useState } from "react";

export const SCREENS = [
  { href: "/", n: 1, label: "হোম", en: "Home" },
  { href: "/triage/", n: 2, label: "জরুরি: ভয়েস ট্রায়াজ", en: "Voice triage" },
  { href: "/hospital/", n: 3, label: "ঠিক হাসপাতাল", en: "Thik Hospital" },
  { href: "/prescription/", n: 4, label: "প্রেসক্রিপশন বুঝুন", en: "Prescription" },
  { href: "/dengue/", n: 5, label: "ডেঙ্গু শিল্ড", en: "Dengue Shield" },
  { href: "/partner/", n: 6, label: "হাসপাতাল ড্যাশবোর্ড", en: "Hospital dashboard" },
];

const ToastCtx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

type Tab = "home" | "understand" | "sos" | "care" | "family" | null;

export function Phone({ children, tab = null, nav = true }: { children: React.ReactNode; tab?: Tab; nav?: boolean }) {
  const path = usePathname();
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = useCallback((msg: string) => {
    setToast(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2200);
  }, []);
  const norm = (p: string) => (p.endsWith("/") ? p : p + "/");

  return (
    <ToastCtx.Provider value={show}>
      <div className="stage">
        <aside className="side">
          <div className="brand">
            <div className="av" style={{ borderRadius: 14, width: 44, height: 44, fontSize: 20 }}>স</div>
            <div>
              <h1>Shushtho</h1>
              <div className="muted small">সুস্থ · সঠিক হাসপাতাল, সঠিক ওষুধ</div>
            </div>
          </div>
          <p>Round 1 static prototype. Tap around: buttons, chips and toggles respond. All data is demo data.</p>
          {SCREENS.map((s) => (
            <Link key={s.href} href={s.href} className={"scr" + (norm(path) === s.href ? " on" : "")}>
              <span className="n">{s.n}</span>
              <span>
                {s.label}
                <span className="small" style={{ display: "block", opacity: 0.7 }}>{s.en}</span>
              </span>
            </Link>
          ))}
          <div className="note">Static frontend only. No backend, no AI calls, no real patient data. Emergency? Call 999.</div>
        </aside>

        <div className="phone">
          <div className={"phone-scroll" + (nav ? "" : " no-nav")}>{children}</div>
          {nav && <BottomNav tab={tab} onSoon={show} />}
          {toast && <div className="toast" role="status">{toast}</div>}
        </div>
      </div>
    </ToastCtx.Provider>
  );
}

function BottomNav({ tab, onSoon }: { tab: Tab; onSoon: (m: string) => void }) {
  const item = (key: Tab, label: string, icon: string, href?: string) =>
    href ? (
      <Link href={href} className={tab === key ? "on" : ""}>
        <span className="ni">{icon}</span>
        {label}
      </Link>
    ) : (
      <a href="#" className={tab === key ? "on" : ""} onClick={(e) => { e.preventDefault(); onSoon("এই অংশটি বিল্ড ফেজে আসবে"); }}>
        <span className="ni">{icon}</span>
        {label}
      </a>
    );
  return (
    <nav className="nav" aria-label="Main">
      {item("home", "হোম", "⌂", "/")}
      {item("understand", "বুঝুন", "📄", "/prescription/")}
      <Link href="/triage/" aria-label="জরুরি সাহায্য">
        <span className="sos">জরুরি</span>
      </Link>
      {item("care", "চিকিৎসা", "🩺")}
      {item("family", "পরিবার", "👪")}
    </nav>
  );
}

export function TopBack({ title, right }: { title: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="top">
      <Link href="/" className="back" aria-label="ফিরে যান">‹</Link>
      <div className="title" style={{ flex: 1 }}>{title}</div>
      {right}
    </div>
  );
}

export function ListenButton() {
  const [on, setOn] = useState(false);
  const toast = useToast();
  return (
    <button
      className={"listen" + (on ? " playing" : "")}
      onClick={() => { setOn(!on); if (!on) toast("🔊 বাংলায় পড়ে শোনানো হচ্ছে (ডেমো)"); }}
      aria-pressed={on}
    >
      {on ? "⏸ থামান" : "🔊 শুনুন"}
    </button>
  );
}
