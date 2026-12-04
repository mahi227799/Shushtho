"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LangSwitch, Phone, useToast } from "@/components/Phone";
import { MicIcon } from "@/components/MicIcon";
import { Orb3D, Tilt } from "@/components/Fx";
import { useLang } from "@/lib/i18n";
import { useAlarms, useFmtTime } from "@/lib/alarms";
import { I, SlotIcon } from "@/components/Icon";
import { BurnLogo } from "@/components/BurnLogo";
import { HomeSearch } from "@/components/HomeSearch";
import { initials, saveAccount, useAccount } from "@/lib/account";
import { AiTag } from "@/components/AiTag";

const FAMILY = [
  { id: "amma", init: "আ", initEn: "M", bn: "আম্মা", en: "Mother", age: 62 },
  { id: "abba", init: "আব্বা", initEn: "F", bn: "আব্বা", en: "Father", age: 68 },
  { id: "me", init: "ত", initEn: "T", bn: "নিজে (তানভীর)", en: "Me (Tanvir)", age: 29 },
  { id: "child", init: "শি", initEn: "C", bn: "সন্তান (রিয়া)", en: "Child (Ria)", age: 6 },
];

export default function Home() {
  return (
    <Phone tab="home">
      <HomeBody />
    </Phone>
  );
}

function HomeBody() {
  const toast = useToast();
  const { t, n, lang } = useLang();
  const { meds, taken, toggleTaken } = useAlarms();
  const fmt = useFmtTime();
  const [who, setWho] = useState(FAMILY[0]);
  const [menu, setMenu] = useState(false);
  const [more, setMore] = useState(false);
  const { acc } = useAccount();
  const firstName = acc ? acc.name.split(/\s+/)[0] : t("তানভীর", "Tanvir");
  useEffect(() => {
    const read = () => { const f = FAMILY.find((x) => x.id === localStorage.getItem("sustho-for")); if (f) setWho(f); };
    read();
    window.addEventListener("sustho-for", read);
    return () => window.removeEventListener("sustho-for", read);
  }, []);
  const active = meds.filter((m) => m.on);
  const done = active.filter((m) => taken[m.id]).length;
  const dash = active.length ? (done / active.length) * 94 : 0;
  const hour = new Date().getHours();
  const greet = hour < 12 ? t("শুভ সকাল", "Good morning") : hour < 17 ? t("শুভ দুপুর", "Good afternoon") : t("শুভ সন্ধ্যা", "Good evening");
  const init = (f: (typeof FAMILY)[number]) => (lang === "bn" ? f.init : f.initEn);

  return (
    <>
      <div className="home-brand">
        <div className="logo home-logo"><img src="/logo-mark.png" alt="Sustho" /></div>
        <b>Sustho</b>
        <AiTag />
        <span>Heal • Connect • Thrive</span>
      </div>
      <div className="top home-top" style={{ position: "relative" }}>
        <button className="who" onClick={() => setMenu(!menu)} aria-expanded={menu}>
          <div className="av" style={{ fontSize: init(who).length > 1 ? 11 : 16 }}>{init(who)}</div>
          <div>
            <b>{lang === "bn" ? ({ me: "নিজের জন্য", child: "সন্তানের জন্য" } as Record<string, string>)[who.id] ?? `${who.bn}র জন্য` : who.id === "me" ? "For myself" : `For ${who.en}`} ▾</b>
            <small>{greet}, {firstName}</small>
          </div>
        </button>
        <div className="row" style={{ gap: 8 }}>
          <LangSwitch compact />
          <button className="more-btn" onClick={() => { setMore(!more); setMenu(false); }} aria-expanded={more} aria-label={t("আরও অপশন", "More options")}><I n="more" size={20} /></button>
        </div>
        {more && (
          <>
            <div style={{ position: "fixed", inset: 0, zIndex: 29 }} onClick={() => setMore(false)} />
            <div className="menu right" role="menu">
              {acc ? (
                <Link href="/settings/?s=profile" className="row" style={{ padding: 8, borderRadius: 12, gap: 10 }}>
                  <div className="av" style={{ width: 34, height: 34, fontSize: 14 }}>{initials(acc.name)}</div>
                  <div style={{ minWidth: 0 }}><b style={{ fontSize: 14 }}>{acc.name}</b><div className="small muted">{t("প্রোফাইল দেখুন", "View profile")}</div></div>
                </Link>
              ) : (
                <Link href="/login/" className="btn g sm" style={{ margin: "4px 4px 6px", width: "auto" }}><I n="login" size={16} /> {t("সাইন ইন / অ্যাকাউন্ট খুলুন", "Sign in / Create account")}</Link>
              )}
              {[
                { href: "/settings/", icon: "settings", bn: "সেটিংস", en: "Settings" },
                { href: "/settings/?s=privacy", icon: "lock", bn: "গোপনীয়তা", en: "Privacy" },
                { href: "/settings/?s=help", icon: "phonecall", bn: "সাহায্য ও হেল্পলাইন", en: "Help and helplines" },
                { href: "/settings/?s=bug", icon: "bug", bn: "বাগ রিপোর্ট", en: "Report a bug" },
                { href: "/settings/?s=issue", icon: "flag", bn: "সমস্যা জানান", en: "Report an issue" },
              ].map((m) => (
                <Link key={m.href} href={m.href} className="row" role="menuitem" style={{ padding: "10px 8px", borderRadius: 12, gap: 10, minHeight: 44, fontSize: 14 }}>
                  <I n={m.icon} size={18} style={{ color: "var(--g)" }} /> {t(m.bn, m.en)}
                </Link>
              ))}
              {acc && (
                <button role="menuitem" onClick={() => { saveAccount(null); setMore(false); toast(t("সাইন আউট হয়েছে", "Signed out")); }} style={{ color: "var(--r)", gap: 10, minHeight: 44, fontSize: 14 }}>
                  <I n="logout" size={18} /> {t("সাইন আউট", "Sign out")}
                </button>
              )}
            </div>
          </>
        )}
        {menu && (
          <div className="menu">
            <div className="small muted" style={{ padding: "4px 8px" }}>{t("কার জন্য দেখছেন?", "Who are you caring for?")}</div>
            {FAMILY.map((f) => (
              <button key={f.id} className={f.id === who.id ? "on" : ""} onClick={() => { setWho(f); setMenu(false); }}>
                <div className="av" style={{ width: 30, height: 30, fontSize: init(f).length > 1 ? 9 : 13 }}>{init(f)}</div>
                <div>
                  <b style={{ fontSize: 14 }}>{t(f.bn, f.en)}</b>
                  <div className="small muted">{n(f.age)} {t("বছর", "years")}</div>
                </div>
              </button>
            ))}
            <button onClick={() => { setMenu(false); toast(t("সদস্য যোগ করা বিল্ড ফেজে আসবে", "Adding members comes in the build phase")); }}>
              <span className="ic" style={{ width: 30, height: 30, fontSize: 14, background: "var(--s3)" }}>＋</span>{t("সদস্য যোগ করুন", "Add a member")}
            </button>
          </div>
        )}
      </div>

      {/* Search with problem categories */}
      <HomeSearch />

      {/* SOS hero with 3D orb */}
      <Link href="/triage/" style={{ display: "block", margin: "4px 14px 12px" }}>
        <Tilt max={12} className="card" style={{ margin: 0, background: "radial-gradient(120% 140% at 85% 20%,#FF5A6C 0%,#B5172D 55%,#5A0A16 100%)", border: "none", padding: 18, overflow: "hidden", boxShadow: "0 18px 40px rgba(181,23,45,.35)" }}>
          <div className="row">
            <div className="z1">
              <div style={{ fontSize: 12, opacity: 0.85, fontWeight: 600 }}>{t("জরুরি সাহায্য · ২৪/৭", "Emergency help · 24/7")}</div>
              <div style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.15 }}>{t("কি হয়েছে বলুন", "Tell us what happened")}</div>
              <div style={{ fontSize: 13, opacity: 0.9 }}>{t("আমরা সঠিক হাসপাতাল খুঁজে দেব", "We find the right hospital")}</div>
            </div>
            <div className="sp" />
            <div className="z2">
              <Orb3D size={96}>
                <MicIcon color="#E0263D" size={28} />
              </Orb3D>
            </div>
          </div>
        </Tilt>
      </Link>
      <div className="row" style={{ margin: "-2px 14px 12px", gap: 8 }}>
        <a href="tel:999" className="btn r sm" style={{ flex: 1 }}><I n="phone" /> {t("৯৯৯ জরুরি", "999 Emergency")}</a>
        <a href="tel:16263" className="btn o sm" style={{ flex: 1 }}><I n="phone" /> {t("১৬২৬৩ স্বাস্থ্য বাতায়ন", "16263 Health line")}</a>
      </div>

      {/* Emergency burn unit: its own section with its own logo */}
      <Link href="/burn/" className="home-burn">
        <BurnLogo size={54} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="row small" style={{ gap: 6, color: "#ffcfb3", fontWeight: 700 }}><span className="live-dot" /> {t("লাইভ বেড (ডেমো)", "Live beds (demo)")}</div>
          <div style={{ fontSize: 17, fontWeight: 800, lineHeight: 1.2 }}>{t("জরুরি বার্ন ইউনিট", "Emergency burn unit")}</div>
          <div className="small" style={{ color: "#ffd9c4" }}>{t("খালি বেড, বিশেষজ্ঞ, পোড়ার প্রাথমিক চিকিৎসা", "Free beds, specialists, burn first aid")}</div>
        </div>
        <span style={{ color: "#ffb08a", fontSize: 22 }}>›</span>
      </Link>

      {/* Rog Radar */}
      <Link href="/radar/" className="card" style={{ display: "block", background: "linear-gradient(90deg,#3A2A10,#1C1A10)", borderColor: "#5A4318", padding: "11px 14px" }}>
        <div className="row">
          <span className="ic tone-amber" style={{ width: 34, height: 34, fontSize: 16 }}><I n="radar" /></span>
          <div>
            <div style={{ fontWeight: 700, color: "var(--a)", fontSize: 14 }}>{t("রোগ রাডার: ঢাকায় ফ্লু ও নিউমোনিয়া বাড়ছে", "Rog Radar: flu and pneumonia rising in Dhaka")}</div>
            <div className="small muted">{t("ডেমো ডেটা · নিজের লক্ষণ মিলিয়ে দেখুন", "Demo data · compare your symptoms")}</div>
          </div>
          <div className="sp" />
          <span style={{ color: "var(--a)", fontSize: 20 }}>›</span>
        </div>
      </Link>

      <div className="row" style={{ padding: "2px 18px 8px" }}>
        <b style={{ fontSize: 16 }}>{t("কী করতে চান?", "What do you need?")}</b>
        <div className="sp" />
        <Link href="/services/" className="small" style={{ color: "var(--g)", fontWeight: 600 }}>{t("সব সেবা ›", "All services ›")}</Link>
      </div>
      <div className="grid3 stagger">
        {[
          { href: "/prescription/", icon: "file", tone: "green", bn: "প্রেসক্রিপশন বুঝুন", en: "Read prescription" },
          { href: "/scan/", icon: "camera", tone: "blue", bn: "ওষুধ স্ক্যান", en: "Scan medicine" },
          { href: "/reminders/", icon: "alarm", tone: "purple", bn: "ওষুধের অ্যালার্ম", en: "Medicine alarms" },
          { href: "/radar/", icon: "radar", tone: "teal", bn: "রোগ রাডার", en: "Rog Radar" },
          { href: "/serial/", icon: "steth", tone: "teal", bn: "ডাক্তার", en: "Doctor" },
          { href: "/blood/", icon: "droplet", tone: "red", bn: "রক্ত দরকার", en: "Need blood" },
        ].map((q) => (
          <Link key={q.href} href={q.href} style={{ display: "block" }}>
            <Tilt max={14} className={"tile tinted tone-" + q.tone}>
              <div className={"ic z1 tone-" + q.tone}><I n={q.icon} size={20} /></div>
              <div className="z1">{t(q.bn, q.en)}</div>
            </Tilt>
          </Link>
        ))}
      </div>

      {/* Today's medicines, linked to the alarms */}
      <div className="card">
        <div className="row" style={{ marginBottom: 6 }}>
          <div>
            <b style={{ fontSize: 15 }}>{t("আজকের ওষুধ", "Today's medicines")}</b>
            <div className="small muted">{done === active.length ? t("সব খাওয়া হয়েছে, দারুণ! ", "All taken, great! ") : t("খেলে টিক দিন · অ্যালার্ম চালু", "Tick when taken · alarms on")}</div>
          </div>
          <div className="sp" />
          <svg width="48" height="48" viewBox="0 0 36 36" aria-label={`${done} / ${active.length}`}>
            <circle cx="18" cy="18" r="15" fill="none" stroke="#22362F" strokeWidth="4" />
            <circle cx="18" cy="18" r="15" fill="none" stroke="#22D39B" strokeWidth="4" strokeDasharray={`${dash} 94`} strokeLinecap="round" transform="rotate(-90 18 18)" style={{ transition: "stroke-dasharray .5s", filter: "drop-shadow(0 0 3px #22D39B)" }} />
            <text x="18" y="22" textAnchor="middle" fontSize="10" fill="#ECF4F1" fontWeight="700">{n(done)}/{n(active.length)}</text>
          </svg>
        </div>
        {active.slice(0, 4).map((m) => (
          <div key={m.id} className="row" style={{ padding: "8px 0", borderTop: "1px solid var(--line)" }}>
            <SlotIcon time={m.time} />
            <div>
              <b style={{ fontSize: 14 }}>{m.bn}</b>{" "}
              {m.abx && <span className="chip a" style={{ fontSize: 10, padding: "1px 7px" }}>{t("অ্যান্টিবায়োটিক", "Antibiotic")}</span>}
              <div style={{ fontSize: 11.5 }} className="muted">{fmt(m.time)} · {t(m.foodBn, m.foodEn)}</div>
            </div>
            <div className="sp" />
            <button className={"chip" + (taken[m.id] ? "" : " n")} onClick={() => toggleTaken(m.id)} aria-pressed={!!taken[m.id]}>
              {taken[m.id] ? t("✓ খেয়েছি", "✓ Taken") : t("বাকি", "Due")}
            </button>
          </div>
        ))}
        <Link href="/reminders/" className="btn o sm" style={{ marginTop: 8 }}><I n="alarm" /> {t("অ্যালার্ম দেখুন ও বদলান", "View and edit alarms")}</Link>
      </div>
      <div className="row" style={{ justifyContent: "center", paddingBottom: 8 }}><span className="demo">{t("ডেমো ডেটা · স্ট্যাটিক প্রোটোটাইপ", "Demo data · Static prototype")}</span></div>
    </>
  );
}
