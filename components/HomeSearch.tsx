"use client";

/* Home search bar with problem categories. Typing a symptom suggests a category (never a diagnosis);
   emergency words show a go-to-hospital prompt first. Picking a category opens /care/ filtered to it. */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { I } from "@/components/Icon";
import { useLang } from "@/lib/i18n";
import { CATEGORIES, isEmergency, matchCategories } from "@/lib/categories";
import { DOCTORS, SPECS } from "@/lib/demo";

type L = [string, string];
const SERVICES: { href: string; l: L; icon: string; tone: string; keys: string }[] = [
  { href: "/serial/", l: ["ডাক্তার ও সিরিয়াল (ভিডিও, অডিও, চেম্বার)", "Doctors & serial (video, audio, chamber)"], icon: "steth", tone: "teal", keys: "doctor ডাক্তার video ভিডিও audio অডিও call কল serial সিরিয়াল chamber চেম্বার appointment fee ফি" },
  { href: "/hospital/", l: ["ঠিক হাসপাতাল", "Thik Hospital"], icon: "hospital", tone: "green", keys: "hospital হাসপাতাল er emergency icu ct mri test টেস্ট x-ray xray ultrasound আলট্রাসনো ecg diagnostic ডায়াগনস্টিক" },
  { href: "/ambulance/", l: ["অ্যাম্বুলেন্স", "Ambulance"], icon: "ambulance", tone: "red", keys: "ambulance অ্যাম্বুলেন্স" },
  { href: "/burn/", l: ["জরুরি বার্ন ইউনিট", "Emergency burn unit"], icon: "flame", tone: "amber", keys: "burn বার্ন পোড়া" },
  { href: "/lab/", l: ["বাসায় টেস্ট", "Home lab test"], icon: "flask", tone: "blue", keys: "test টেস্ট lab ল্যাব blood রক্ত cbc report" },
  { href: "/pharmacy/", l: ["ওষুধ বাসায়", "Medicine delivery"], icon: "bike", tone: "green", keys: "medicine ওষুধ pharmacy ফার্মেসি delivery" },
  { href: "/pregnancy/", l: ["মা ও শিশুর যত্ন", "Mother & child care"], icon: "baby", tone: "pink", keys: "special child বিশেষ শিশু autism অটিজম down syndrome ডাউন সিনড্রোম development বিকাশ pregnancy গর্ভ মা baby শিশু anc" },
  { href: "/mental/", l: ["মানসিক স্বাস্থ্য", "Mental health"], icon: "brain", tone: "purple", keys: "mental মানসিক psychologist সাইকোলজিস্ট" },
  { href: "/clinics/", l: ["কমিউনিটি ক্লিনিক", "Community clinic"], icon: "landmark", tone: "green", keys: "clinic ক্লিনিক free ফ্রি" },
  { href: "/vault/", l: ["হেলথ ভল্ট", "Health vault"], icon: "folder", tone: "slate", keys: "vault ভল্ট report রিপোর্ট document" },
  { href: "/radar/", l: ["রোগ রাডার", "Rog Radar"], icon: "radar", tone: "teal", keys: "radar রাডার dengue ডেঙ্গু outbreak symptom লক্ষণ" },
  { href: "/first-aid/", l: ["প্রাথমিক চিকিৎসা", "First aid"], icon: "firstaid", tone: "red", keys: "first aid প্রাথমিক cut কাটা sprain মচকা snake সাপ" },
  { href: "/reminders/", l: ["ওষুধের অ্যালার্ম", "Medicine alarms"], icon: "alarm", tone: "amber", keys: "alarm অ্যালার্ম reminder" },
  { href: "/blood/", l: ["রক্ত ও অঙ্গদাতা", "Blood & organ donors"], icon: "droplet", tone: "red", keys: "blood donor রক্তদাতা donate দান organ অঙ্গ kidney কিডনি liver লিভার cornea কর্নিয়া blood bank ব্লাড ব্যাংক" },
  { href: "/vaccine/", l: ["টিকার সময়সূচি", "Vaccine schedule"], icon: "syringe", tone: "blue", keys: "vaccine টিকা epi bcg mr penta tt td" },
  { href: "/period/", l: ["মাসিক ট্র্যাকার", "Period tracker"], icon: "calheart", tone: "pink", keys: "period পিরিয়ড মাসিক menstrual ঋতুস্রাব cycle চক্র pcos পিসিওএস ovulation ডিম্বস্ফোটন fertile উর্বর tracker ট্র্যাকার" },
  { href: "/ncd/", l: ["সুগার ও প্রেশার রিডিং", "Sugar & BP readings"], icon: "activity", tone: "red", keys: "sugar সুগার diabetes ডায়াবেটিস bp প্রেশার pressure reading রিডিং glucose" },
  { href: "/nurse/", l: ["বাসায় নার্স", "Home nurse"], icon: "handheart", tone: "amber", keys: "nurse নার্স home বাসা physio ফিজিও elderly বয়স্ক caregiver" },
  { href: "/no-smartphone/", l: ["স্মার্টফোন ছাড়াই সেবা (USSD, SMS)", "No smartphone? (USSD, SMS)"], icon: "smartphone", tone: "teal", keys: "ussd sms basic phone feature phone button phone বাটন ফোন স্মার্টফোন smartphone offline internet ইন্টারনেট community কমিউনিটি volunteer স্বেচ্ছাসেবী" },
  { href: "/probashi/", l: ["প্রবাসী কেয়ার", "Probashi care"], icon: "plane", tone: "blue", keys: "probashi প্রবাসী expat abroad বিদেশ family পরিবার connect" },
  { href: "/insurance/", l: ["ইন্স্যুরেন্স হাব", "Insurance Hub"], icon: "shieldok", tone: "green", keys: "insurance ইন্স্যুরেন্স বিমা bima takaful তাকাফুল claim ক্লেইম policy পলিসি premium প্রিমিয়াম cashless ক্যাশলেস" },
  { href: "/fund/", l: ["দান ও আর্থিক সহায়তা", "Donation & Financial Support"], icon: "handcoins", tone: "green", keys: "donation donate দান অনুদান fund তহবিল charity সাহায্য সহায়তা financial aid আর্থিক free ফ্রি zakat যাকাত sadaqah সদকা poor গরিব" },
  { href: "/cost/", l: ["খরচ তুলনা", "Compare costs"], icon: "scale", tone: "amber", keys: "cost খরচ price দাম compare তুলনা admission ভর্তি bed বেড" },
];

export function HomeSearch() {
  const { t, n } = useLang();
  const tt = (l: L) => t(l[0], l[1]);
  const router = useRouter();
  const [q, setQ] = useState("");
  const k = q.trim().toLowerCase();
  const cats = useMemo(() => matchCategories(q), [q]);
  const emerg = isEmergency(q);
  const docs = useMemo(() => (k.length < 2 ? [] : DOCTORS.filter((d) => (d.name.join(" ") + d.deg).toLowerCase().includes(k) || (cats[0]?.strong && d.spec === cats[0].cat.spec)).slice(0, 3)), [k, cats]);
  const svcs = useMemo(() => (k.length < 2 ? [] : SERVICES.filter((s) => (s.l.join(" ") + " " + s.keys).toLowerCase().includes(k)).slice(0, 3)), [k]);
  const nothing = k.length >= 2 && !cats.length && !docs.length && !svcs.length;

  return (
    <div className="hsearch">
      <div style={{ position: "relative" }}>
        <I n="search" size={18} style={{ position: "absolute", left: 14, top: 14, color: "var(--m)" }} />
        <input
          value={q} onChange={(e) => setQ(e.target.value)} enterKeyHint="search"
          onKeyDown={(e) => { if (e.key === "Enter" && cats[0]) router.push(`/care/?c=${cats[0].cat.id}`); }}
          placeholder={t("সমস্যা বা লক্ষণ লিখুন: বুকে ব্যথা, জ্বর…", "Type a problem: chest pain, fever…")}
          aria-label={t("সমস্যা, লক্ষণ বা ডাক্তার খুঁজুন", "Search a problem, symptom or doctor")}
          style={{ paddingLeft: 42, paddingRight: q ? 44 : 12, minHeight: 48, borderRadius: 16 }}
        />
        {q && <button onClick={() => setQ("")} aria-label={t("মুছুন", "Clear")} style={{ position: "absolute", right: 2, top: 0, bottom: 0, width: 44, display: "grid", placeItems: "center", color: "var(--m)" }}><I n="x" size={18} /></button>}
      </div>

      {k.length >= 2 && (
        <div className="hs-drop fade-in">
          {emerg && (
            <div className="hs-emerg">
              <I n="siren" size={20} />
              <div style={{ flex: 1 }}>
                <b>{t("জরুরি মনে হচ্ছে, দেরি করবেন না", "This may be an emergency, do not wait")}</b>
                <div className="small" style={{ opacity: 0.9 }}>{t("এখনই কাছের হাসপাতালে যান, তারপর নিচের বিভাগ দেখুন", "Go to the nearest hospital now, then see the category below")}</div>
              </div>
              <Link href="/hospital/" className="btn w sm" style={{ width: "auto", paddingInline: 14 }}><I n="hospital" size={16} /> {t("হাসপাতাল", "Hospital")}</Link>
            </div>
          )}
          {cats.length > 0 && <div className="hs-h">{t("এই বিভাগে দেখুন", "Look in this category")}</div>}
          {cats.map(({ cat, strong }) => (
            <Link key={cat.id} href={`/care/?c=${cat.id}`} className="hs-row">
              <span className={"ic tone-" + cat.tone} style={{ width: 36, height: 36 }}><I n={cat.icon} size={18} /></span>
              <span style={{ flex: 1, minWidth: 0 }}><b>{tt(cat.l)}</b><small>{tt(cat.sub)}</small></span>
              {strong && <span className="chip" style={{ fontSize: 10.5 }}>{t("মিলেছে", "Match")}</span>}
              <I n="chevron" size={16} style={{ color: "var(--m)" }} />
            </Link>
          ))}
          {docs.length > 0 && <div className="hs-h">{t("ডাক্তার", "Doctors")}</div>}
          {docs.map((d) => {
            const sp = SPECS.find((s) => s.id === d.spec)!;
            return (
              <Link key={d.id} href={`/serial/?d=${d.id}`} className="hs-row">
                <span className="ic tone-teal" style={{ width: 36, height: 36 }}><I n={sp.icon} size={18} /></span>
                <span style={{ flex: 1, minWidth: 0 }}><b>{tt(d.name)}</b><small>{tt(sp.l)} · {tt(d.hosp)}</small></span>
                <I n="chevron" size={16} style={{ color: "var(--m)" }} />
              </Link>
            );
          })}
          {svcs.length > 0 && <div className="hs-h">{t("সেবা", "Services")}</div>}
          {svcs.map((s) => (
            <Link key={s.href} href={s.href === "/hospital/" ? `/hospital/?q=${encodeURIComponent(k)}` : s.href} className="hs-row">
              <span className={"ic tone-" + s.tone} style={{ width: 36, height: 36 }}><I n={s.icon} size={18} /></span>
              <span style={{ flex: 1 }}><b>{tt(s.l)}</b></span>
              <I n="chevron" size={16} style={{ color: "var(--m)" }} />
            </Link>
          ))}
          {nothing && <div className="small muted" style={{ padding: "10px 12px" }}>{t("মেলেনি। নিচের বিভাগ থেকে বেছে নিন, বা জরুরি হলে এখনই হাসপাতালে যান।", "No match. Pick a category below, or go to hospital now in an emergency.")}</div>}
          <div className="small muted" style={{ padding: "6px 12px 8px" }}>{t("এটি রোগ নির্ণয় নয়, শুধু কোথায় দেখবেন তা দেখায়।", "This is not a diagnosis, it only shows where to look.")}</div>
        </div>
      )}

      <div className="row" style={{ padding: "10px 4px 6px" }}>
        <b style={{ fontSize: 13.5 }}>{t("কোন ধরনের সমস্যা?", "What kind of problem?")}</b>
        <div className="sp" />
        <span className="small muted">{t(`${n(CATEGORIES.length)}টি বিভাগ`, `${CATEGORIES.length} categories`)}</span>
      </div>
      <div className="cat-row">
        {CATEGORIES.map((c) => (
          <Link key={c.id} href={`/care/?c=${c.id}`} className={"cat-chip tone-" + c.tone}>
            <span className="ic"><I n={c.icon} size={20} /></span>
            <span>{tt(c.l).split(" (")[0]}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
