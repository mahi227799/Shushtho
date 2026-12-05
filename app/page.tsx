"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Phone, useToast } from "@/components/Phone";
import { MicIcon } from "@/components/MicIcon";
import { Tilt } from "@/components/Fx";
import { useLang } from "@/lib/i18n";
import { useAlarms, useFmtTime } from "@/lib/alarms";
import { I, SlotIcon } from "@/components/Icon";
import { BurnLogo } from "@/components/BurnLogo";
import { HomeSearch } from "@/components/HomeSearch";
import { useAccount } from "@/lib/account";
import { Scene } from "@/components/Scene";
import { useStored } from "@/lib/store";
import { NOTIFS, NOTIF_READ_KEY } from "@/lib/notifs";
import { initials } from "@/components/Dir";
import { DOCTORS, SPECS, SPEC_TONE, type Spec } from "@/lib/demo";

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
  const { t, n, lang, money } = useLang();
  const [notifRead] = useStored<string[]>(NOTIF_READ_KEY, []);
  const unreadN = NOTIFS.filter((x) => !notifRead.includes(x.id)).length;
  const { meds, taken, toggleTaken } = useAlarms();
  const fmt = useFmtTime();
  const [who, setWho] = useState(FAMILY[0]);
  const [menu, setMenu] = useState(false);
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
      <div className="top" style={{ position: "relative" }}>
        <button className="who" onClick={() => setMenu(!menu)} aria-expanded={menu}>
          <div className="av" style={{ fontSize: init(who).length > 1 ? 11 : 16 }}>{init(who)}</div>
          <div>
            <b>{lang === "bn" ? ({ me: "নিজের জন্য", child: "সন্তানের জন্য" } as Record<string, string>)[who.id] ?? `${who.bn}র জন্য` : who.id === "me" ? "For myself" : `For ${who.en}`} ▾</b>
            <small>{greet}, {firstName}</small>
          </div>
        </button>
        <div className="row" style={{ gap: 8 }}>
          <Link href="/notifications/" className="round-btn" style={{ position: "relative" }} aria-label={unreadN ? t(`নোটিফিকেশন, ${n(unreadN)}টি নতুন`, `Notifications, ${unreadN} new`) : t("নোটিফিকেশন", "Notifications")}><I n="bell" size={19} />{unreadN > 0 && <span className="notif-dot bell" aria-hidden />}</Link>
          {/* Sustho logo mark; the small AI badge labels it as AI-generated (Rulebook 7.2) */}
          <span className="top-logo" title={t("সুস্থ লোগো · লোগোটি AI দিয়ে তৈরি", "Sustho logo · made with an AI image tool")}>
            <span className="logo"><img src="/logo-mark.png" alt={t("সুস্থ লোগো, AI দিয়ে তৈরি", "Sustho logo, AI-generated")} /></span>
            <span className="ai-mini" aria-hidden>AI</span>
          </span>
        </div>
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
      <Scene kind="home" />

      {/* Emergency block: voice triage hero, burn unit and Rog Radar side by side, medicine reminders */}
      <Link href="/triage/" className="hx-hero-link">
        <Tilt max={10} className="card on-dark hx-hero" style={{ margin: 0 }}>
          <svg className="hx-ecg" viewBox="0 0 260 60" preserveAspectRatio="none" aria-hidden>
            <path d="M0 32 H96 L104 32 L112 8 L121 54 L129 20 L135 32 H260" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
          <div className="row" style={{ position: "relative", zIndex: 1, alignItems: "center" }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <span className="hx-tag"><span className="live-dot" /> {t("জরুরি সাহায্য · ২৪/৭", "Emergency help · 24/7")}</span>
              <div className="hx-title">{t("কি হয়েছে বলুন", "Tell us what happened")}</div>
              <div className="hx-sub">{t("আমরা সঠিক হাসপাতাল খুঁজে দেব!", "We find the right hospital!")}</div>
            </div>
            <span className="hx-mic" aria-hidden><MicIcon color="#D61F3A" size={24} /></span>
          </div>
        </Tilt>
      </Link>

      <div className="hx-pair">
        <Link href="/burn/" className="hx-card hx-burn">
          <div className="row" style={{ alignItems: "flex-start" }}>
            <BurnLogo size={34} />
            <div className="sp" />
            <I n="chevron" size={18} className="hx-chev" />
          </div>
          <div className="hx-label"><span className="live-dot" /> {t("লাইভ বেড (ডেমো)", "Live beds (demo)")}</div>
          <b className="hx-name">{t("জরুরি বার্ন ইউনিট", "Emergency burn unit")}</b>
          <div className="hx-desc">{t("খালি বেড, বিশেষজ্ঞ, পোড়ার প্রাথমিক চিকিৎসা", "Free beds, specialists, burn first aid")}</div>
        </Link>
        <Link href="/radar/" className="hx-card hx-radar">
          <div className="row" style={{ alignItems: "flex-start" }}>
            <span className="hx-virus" aria-hidden>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                <circle cx="12" cy="12" r="5" />
                <path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4M5.3 5.3l2.8 2.8M15.9 15.9l2.8 2.8M18.7 5.3l-2.8 2.8M8.1 15.9l-2.8 2.8" />
                <circle cx="10.5" cy="11" r=".9" fill="currentColor" stroke="none" /><circle cx="13.6" cy="13.2" r=".9" fill="currentColor" stroke="none" />
              </svg>
            </span>
            <div className="sp" />
            <I n="chevron" size={18} className="hx-chev" />
          </div>
          <div className="hx-label"><span className="hx-dot" /> {t("রোগ রাডার", "Rog Radar")}</div>
          <b className="hx-name">{t("ঢাকায় ফ্লু ও নিউমোনিয়া বাড়ছে", "Flu and pneumonia rising in Dhaka")}</b>
          <div className="hx-desc">{t("ডেমো ডেটা · নিজের লক্ষণ মিলিয়ে দেখুন", "Demo data · compare your symptoms")}</div>
        </Link>
      </div>

      <Link href="/reminders/" className="hx-card hx-meds">
        <span className="hx-pill" aria-hidden>
          <svg width="30" height="30" viewBox="0 0 24 24"><g transform="rotate(-40 12 12)"><rect x="3" y="8" width="18" height="8" rx="4" fill="currentColor" opacity=".55" /><path d="M7 8h5v8H7a4 4 0 0 1 0-8z" fill="currentColor" /></g></svg>
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <b className="hx-name" style={{ marginTop: 0 }}>{t("ওষুধের রিমাইন্ডার", "Medicine reminders")}</b>
          <div className="hx-desc">{t("ওষুধ আর ভুলবেন না", "Never miss your medicine again")}</div>
        </div>
        <span className="hx-set"><I n="bell" size={15} /> {t("রিমাইন্ডার দিন", "Set reminder")}</span>
      </Link>

      <Link href="/fund/" className="hx-card hx-meds">
        <span className="hx-pill" aria-hidden><I n="handcoins" size={28} /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <b className="hx-name" style={{ marginTop: 0 }}>{t("দান ও আর্থিক সহায়তা", "Donation & Financial Support")}</b>
          <div className="hx-desc">{t("খরচ দিতে না পারলে সাহায্য নিন, বা অন্যকে দিন", "Get help if you cannot pay, or give to others")}</div>
        </div>
        <span className="hx-set"><I n="gift" size={15} /> {t("দান করুন", "Donate")}</span>
      </Link>

      <div className="sec-row">
        <b>{t("কী করতে চান?", "What do you need?")}</b>
        <div className="sp" />
        <Link href="/services/" className="sec-link">{t("সব দেখুন", "See all")} <I n="chevron" size={16} /></Link>
      </div>
      <div className="round-grid stagger">
        {[
          { href: "/prescription/", icon: "file", tone: "green", bn: "প্রেসক্রিপশন বুঝুন", en: "Read prescription" },
          { href: "/scan/", icon: "camera", tone: "blue", bn: "ওষুধ স্ক্যান", en: "Scan medicine" },
          { href: "/reminders/", icon: "alarm", tone: "purple", bn: "ওষুধের অ্যালার্ম", en: "Medicine alarms" },
          { href: "/blood/", icon: "droplet", tone: "red", bn: "রক্ত দরকার", en: "Need blood" },
          { href: "/radar/", icon: "radar", tone: "teal", bn: "রোগ রাডার", en: "Rog Radar" },
          { href: "/pharmacy/", icon: "pill", tone: "amber", bn: "ওষুধ বাসায়", en: "Medicine delivery" },
          { href: "/lab/", icon: "flask", tone: "pink", bn: "বাসায় টেস্ট", en: "Home lab test" },
          { href: "/vault/", icon: "folder", tone: "slate", bn: "হেলথ ভল্ট", en: "Health vault" },
        ].map((q) => (
          <Link key={q.href} href={q.href} className="round-tile">
            <span className={"round-ic tone-" + q.tone}><I n={q.icon} size={26} /></span>
            <span>{t(q.bn, q.en)}</span>
          </Link>
        ))}
      </div>

      {/* Doctors, laid out like a booking app: specialties as round tiles, then popular doctors */}
      <div className="sec-row">
        <b>{t("ডাক্তার খুঁজুন", "Find your doctor")}</b>
        <div className="sp" />
        <Link href="/serial/" className="sec-link">{t("সব দেখুন", "See all")} <I n="chevron" size={16} /></Link>
      </div>
      <div className="round-grid">
        {SPECS.filter((x) => x.id !== "all").slice(0, 4).map((x) => (
          <Link key={x.id} href={`/serial/?spec=${x.id}`} className="round-tile">
            <span className={"round-ic tone-" + SPEC_TONE[x.id as Spec]}><I n={x.icon} size={26} /></span>
            <span>{t(...x.l)}</span>
          </Link>
        ))}
      </div>
      <div className="sec-row">
        <b>{t("জনপ্রিয় ডাক্তার", "Popular doctors")}</b>
        <div className="sp" />
        <Link href="/serial/" className="sec-link">{t("সব দেখুন", "See all")} <I n="chevron" size={16} /></Link>
      </div>
      <div className="doc-list">
        {[...DOCTORS].sort((a, b) => b.rating - a.rating).slice(0, 3).map((d) => {
          const sp = SPECS.find((x) => x.id === d.spec)!;
          return (
            <Link key={d.id} href={`/serial/?d=${d.id}`} className="doc-card">
              <span className={"doc-av tone-" + SPEC_TONE[d.spec]}>
                {initials(t(...d.name))}
                {d.online && <span className="doc-on" />}
              </span>
              <span className="doc-mid">
                <b>{t(...d.name)}</b>
                <span className="doc-spec">{t(...sp.l)} · {t(...d.hosp)}</span>
                <span className="doc-rate"><I n="star" size={15} className="doc-star" /> {n(d.rating.toFixed(1))} <span className="muted">· {t(`${n(d.exp)} বছর`, `${d.exp} yrs`)}</span></span>
              </span>
              <span className="doc-right">
                <span className="doc-fee"><span className="muted">{t("ফি", "Fees")}</span> <b>{money(d.chamber)}</b></span>
                <span className="doc-book">{t("বুক করুন", "Book Now")}</span>
              </span>
            </Link>
          );
        })}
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
            <circle cx="18" cy="18" r="15" fill="none" stroke="var(--ring-track)" strokeWidth="4" />
            <circle cx="18" cy="18" r="15" fill="none" stroke="var(--g)" strokeWidth="4" strokeDasharray={`${dash} 94`} strokeLinecap="round" transform="rotate(-90 18 18)" style={{ transition: "stroke-dasharray .5s", filter: "drop-shadow(0 0 3px #22D39B)" }} />
            <text x="18" y="22" textAnchor="middle" fontSize="10" fill="var(--t)" fontWeight="700">{n(done)}/{n(active.length)}</text>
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
