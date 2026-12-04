"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Disclaimer, Phone, TopBack } from "@/components/Phone";
import { Tilt } from "@/components/Fx";
import { useLang } from "@/lib/i18n";
import { I } from "@/components/Icon";

type Cat = "all" | "urgent" | "doctor" | "medicine" | "mother" | "care" | "govt";
const CATS: { id: Cat; bn: string; en: string }[] = [
  { id: "all", bn: "সব", en: "All" },
  { id: "urgent", bn: "জরুরি", en: "Urgent" },
  { id: "doctor", bn: "ডাক্তার", en: "Doctors" },
  { id: "medicine", bn: "ওষুধ ও টেস্ট", en: "Medicine & tests" },
  { id: "mother", bn: "মা ও শিশু", en: "Mother & child" },
  { id: "care", bn: "নিয়মিত যত্ন", en: "Ongoing care" },
  { id: "govt", bn: "সরকারি / ফ্রি", en: "Govt / free" },
];

type Svc = { id: string; cat: Cat; icon: string; tone: string; bn: string; en: string; subBn: string; subEn: string; href: string; keys?: string };

/* Every service opens its own screen. Old ?s= links (and the retired Doctor screen) are sent to the right one. */
const SERVICES: Svc[] = [
  { id: "serial", cat: "doctor", icon: "steth", tone: "teal", bn: "ডাক্তার ও সিরিয়াল", en: "Doctors & serial", subBn: "ভিডিও · অডিও · চেম্বার", subEn: "Video · audio · chamber", href: "/serial/", keys: "doctor ডাক্তার video ভিডিও audio অডিও chamber চেম্বার serial সিরিয়াল telemed" },
  { id: "ambulance", cat: "urgent", icon: "ambulance", tone: "red", bn: "অ্যাম্বুলেন্স", en: "Ambulance", subBn: "৯৯৯ ফ্রি · প্রাইভেট", subEn: "999 free · private", href: "/ambulance/" },
  { id: "blood", cat: "urgent", icon: "droplet", tone: "red", bn: "রক্ত ও অঙ্গদাতা", en: "Blood & organ donors", subBn: "দাতা · ব্লাড ব্যাংক · অঙ্গ", subEn: "Donors · blood banks · organs", href: "/blood/", keys: "blood রক্ত donor দাতা organ অঙ্গ kidney কিডনি" },
  { id: "burn", cat: "urgent", icon: "flame", tone: "amber", bn: "জরুরি বার্ন ইউনিট", en: "Burn unit", subBn: "খালি বেড ও বিশেষজ্ঞ", subEn: "Free beds & specialists", href: "/burn/" },
  { id: "firstaid", cat: "urgent", icon: "firstaid", tone: "red", bn: "প্রাথমিক চিকিৎসা", en: "First aid", subBn: "পোড়া, কাটা, মচকানো, সাপ", subEn: "Burns, cuts, sprains, snakes", href: "/first-aid/" },
  { id: "radar", cat: "urgent", icon: "radar", tone: "teal", bn: "রোগ রাডার", en: "Rog Radar", subBn: "এখন কোন রোগ ছড়াচ্ছে", subEn: "What is spreading now", href: "/radar/" },
  { id: "lab", cat: "medicine", icon: "flask", tone: "blue", bn: "বাসায় টেস্ট", en: "Home lab test", subBn: "স্যাম্পল বাসা থেকে", subEn: "Sample from home", href: "/lab/" },
  { id: "pharmacy", cat: "medicine", icon: "bike", tone: "green", bn: "ওষুধ বাসায়", en: "Medicine delivery", subBn: "bKash · Nagad · ক্যাশ", subEn: "bKash · Nagad · cash", href: "/pharmacy/" },
  { id: "cost", cat: "medicine", icon: "scale", tone: "amber", bn: "খরচ তুলনা", en: "Compare costs", subBn: "টেস্ট ও ভর্তির দাম", subEn: "Test & admission prices", href: "/cost/", keys: "cost খরচ price দাম admission ভর্তি" },
  { id: "insurance", cat: "medicine", icon: "shieldok", tone: "green", bn: "ইন্স্যুরেন্স হাব", en: "Insurance Hub", subBn: "প্ল্যান, ক্যাশলেস, ক্লেইম", subEn: "Plans, cashless, claims", href: "/insurance/", keys: "insurance ইন্স্যুরেন্স বিমা bima takaful তাকাফুল claim ক্লেইম policy পলিসি premium প্রিমিয়াম" },
  { id: "maternal", cat: "mother", icon: "baby", tone: "pink", bn: "মা ও শিশুর যত্ন", en: "Pregnancy care", subBn: "মা ও শিশুর সব তথ্য", subEn: "Mother & child info", href: "/pregnancy/" },
  { id: "period", cat: "mother", icon: "calheart", tone: "pink", bn: "মাসিক ট্র্যাকার", en: "Period tracker", subBn: "ক্যালেন্ডার · রিমাইন্ডার", subEn: "Calendar · reminders", href: "/period/", keys: "period পিরিয়ড মাসিক menstrual ঋতুস্রাব cycle চক্র pcos ovulation ডিম্বস্ফোটন fertile উর্বর" },
  { id: "vaccine", cat: "mother", icon: "syringe", tone: "blue", bn: "টিকার সময়সূচি", en: "Vaccine schedule", subBn: "কার্ড স্ক্যান · রিমাইন্ডার", subEn: "Card scan · reminders", href: "/vaccine/", keys: "vaccine টিকা EPI" },
  { id: "ncd", cat: "care", icon: "activity", tone: "red", bn: "সুগার ও প্রেশার", en: "Sugar & BP", subBn: "রিডিং ভালো না খারাপ", subEn: "Good or bad readings", href: "/ncd/", keys: "sugar সুগার diabetes ডায়াবেটিস bp প্রেশার pressure" },
  { id: "homecare", cat: "care", icon: "handheart", tone: "amber", bn: "বাসায় নার্স", en: "Home nurse", subBn: "নার্সের তালিকা ও বুকিং", subEn: "Nurse list & booking", href: "/nurse/", keys: "nurse নার্স physio ফিজিও" },
  { id: "mental", cat: "care", icon: "brain", tone: "purple", bn: "মানসিক স্বাস্থ্য", en: "Mental health", subBn: "সাইকোলজিস্ট ও সময়সূচি", subEn: "Psychologists & times", href: "/mental/" },
  { id: "vault", cat: "care", icon: "folder", tone: "slate", bn: "হেলথ ভল্ট", en: "Health vault", subBn: "রিপোর্ট সহজ ভাষায়", subEn: "Reports explained", href: "/vault/" },
  { id: "probashi", cat: "care", icon: "plane", tone: "blue", bn: "প্রবাসী কেয়ার", en: "Probashi care", subBn: "Sustho ID দিয়ে যুক্ত হন", subEn: "Connect by Sustho ID", href: "/probashi/", keys: "probashi প্রবাসী expat abroad বিদেশ family পরিবার connect" },
  { id: "clinic", cat: "govt", icon: "landmark", tone: "green", bn: "কমিউনিটি ক্লিনিক", en: "Community clinic", subBn: "সরকারি · ফ্রি ওষুধ", subEn: "Govt · free medicine", href: "/clinics/" },
];
const ALIAS: Record<string, string> = { doctor: "serial", telemed: "serial", nurse: "homecare" };

export default function Services() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t } = useLang();
  const [cat, setCat] = useState<Cat>("all");
  const [q, setQ] = useState("");

  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("s");
    if (!s) return;
    const found = SERVICES.find((x) => x.id === (ALIAS[s] ?? s));
    if (found) window.location.replace(found.href);
  }, []);

  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return SERVICES.filter((s) => (cat === "all" || s.cat === cat) && (!k || (s.bn + s.en + s.subBn + s.subEn + (s.keys ?? "")).toLowerCase().includes(k)));
  }, [cat, q]);

  return (
    <>
      <TopBack title={t("সব সেবা", "All services")} />
      <div style={{ padding: "0 14px 10px" }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("সেবা খুঁজুন: টিকা, নার্স, টেস্ট…", "Search: vaccine, nurse, test…")} aria-label={t("সেবা খুঁজুন", "Search services")} />
      </div>
      <div className="seg">
        {CATS.map((c) => (
          <button key={c.id} className={"pill" + (cat === c.id ? " on" : "")} onClick={() => setCat(c.id)} aria-pressed={cat === c.id}>{t(c.bn, c.en)}</button>
        ))}
      </div>

      <div className="svc-grid stagger" key={cat + q}>
        {list.map((s) => (
          <Link key={s.id} href={s.href} style={{ display: "block", textAlign: "center" }}>
            <Tilt max={14} className={"svc tinted tone-" + s.tone}>
              <span className={"ic z1 tone-" + s.tone}><I n={s.icon} size={22} /></span>
              <b className="z1" style={{ fontSize: 12.5 }}>{t(s.bn, s.en)}</b>
              <small className="z1">{t(s.subBn, s.subEn)}</small>
            </Tilt>
          </Link>
        ))}
      </div>
      {list.length === 0 && <div className="muted" style={{ textAlign: "center", padding: 20 }}>{t("কিছু পাওয়া যায়নি", "Nothing found")}</div>}

      <div className="card" style={{ background: "linear-gradient(135deg,#3A1219,#1A0D10)", borderColor: "#6A1E2A" }}>
        <div className="row">
          <span className="ic tone-red"><I n="phonecall" /></span>
          <div style={{ flex: 1 }}>
            <b>{t("জরুরি নম্বর", "Emergency numbers")}</b>
            <div className="small muted">{t("৯৯৯ জরুরি · ১৬২৬৩ স্বাস্থ্য বাতায়ন · ১০৯ নারী ও শিশু", "999 emergency · 16263 health line · 109 women & children")}</div>
          </div>
        </div>
        <div className="row" style={{ gap: 8, marginTop: 10 }}>
          <a href="tel:999" className="btn r sm" style={{ flex: 1 }}>{t("৯৯৯", "999")}</a>
          <a href="tel:16263" className="btn o sm" style={{ flex: 1 }}>{t("১৬২৬৩", "16263")}</a>
          <a href="tel:109" className="btn o sm" style={{ flex: 1 }}>{t("১০৯", "109")}</a>
        </div>
      </div>
      <Disclaimer />
    </>
  );
}
