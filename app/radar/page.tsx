"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Disclaimer, ListenButton, Phone, TopBack } from "@/components/Phone";
import { I } from "@/components/Icon";
import { useLang } from "@/lib/i18n";
import { Scene } from "@/components/Scene";
import { Guide } from "@/components/Guide";

/* Rog Radar (demo data): which diseases are rising in each division, and a symptom checker
   that shows which of them the person's symptoms are similar to.
   It never diagnoses (rules.md 2.1): it says "signs match" and points to a doctor or test.
   Red flags are fixed rules (2.8) and are shown first (2.2), stricter for children, pregnancy and older people (2.10). */

type L = [string, string];

const DIVS: L[] = [["ঢাকা", "Dhaka"], ["চট্টগ্রাম", "Chattogram"], ["সিলেট", "Sylhet"], ["রাজশাহী", "Rajshahi"], ["খুলনা", "Khulna"], ["বরিশাল", "Barishal"], ["রংপুর", "Rangpur"], ["ময়মনসিংহ", "Mymensingh"]];

type Sym = { id: string; l: L; red?: boolean };
const SYMS: Sym[] = [
  { id: "fever", l: ["জ্বর", "Fever"] },
  { id: "headache", l: ["মাথাব্যথা", "Headache"] },
  { id: "eyepain", l: ["চোখের পেছনে ব্যথা", "Pain behind the eyes"] },
  { id: "joint", l: ["গিঁটে / শরীরে ব্যথা", "Joint or body pain"] },
  { id: "rash", l: ["গায়ে লাল দানা (র‍্যাশ)", "Skin rash"] },
  { id: "cough", l: ["কাশি", "Cough"] },
  { id: "throat", l: ["গলাব্যথা", "Sore throat"] },
  { id: "runny", l: ["সর্দি", "Runny nose"] },
  { id: "diarrhoea", l: ["পাতলা পায়খানা", "Loose stools"] },
  { id: "vomit", l: ["বমি", "Vomiting"] },
  { id: "bellypain", l: ["পেটে ব্যথা", "Belly pain"] },
  { id: "yellow", l: ["চোখ বা প্রস্রাব হলুদ", "Yellow eyes or urine"] },
  { id: "weakness", l: ["খুব দুর্বল লাগা", "Feeling very weak"] },
  { id: "breath", l: ["শ্বাসকষ্ট", "Trouble breathing"], red: true },
  { id: "fastbreath", l: ["খুব দ্রুত শ্বাস", "Very fast breathing"], red: true },
  { id: "bleed", l: ["মাড়ি / নাক দিয়ে রক্ত", "Bleeding gums or nose"], red: true },
  { id: "confusion", l: ["এলোমেলো কথা / খিঁচুনি", "Confusion or seizure"], red: true },
  { id: "drowsy", l: ["ঝিমিয়ে পড়া, পানি খেতে না পারা", "Very drowsy, cannot drink"], red: true },
];
const EXPOSURES: Sym[] = [
  { id: "rawsap", l: ["কাঁচা খেজুরের রস খেয়েছেন", "Drank raw date palm sap"] },
  { id: "water", l: ["দূষিত পানি / বাইরের খাবার", "Unsafe water or street food"] },
  { id: "mosquito", l: ["আশেপাশে অনেক মশা", "Many mosquitoes around"] },
];
const CONDS: Sym[] = [
  { id: "diabetes", l: ["ডায়াবেটিস", "Diabetes"] },
  { id: "asthma", l: ["হাঁপানি", "Asthma"] },
  { id: "heart", l: ["হার্টের রোগ", "Heart disease"] },
  { id: "kidney", l: ["কিডনির রোগ", "Kidney disease"] },
];
type Who = "adult" | "child" | "pregnant" | "elderly";
const WHO: { id: Who; l: L; icon: string }[] = [
  { id: "adult", l: ["প্রাপ্তবয়স্ক", "Adult"], icon: "user" },
  { id: "child", l: ["শিশু (৫ বছরের কম)", "Child under 5"], icon: "baby" },
  { id: "pregnant", l: ["গর্ভবতী", "Pregnant"], icon: "heart" },
  { id: "elderly", l: ["৬০ বছরের বেশি", "Over 60"], icon: "userround" },
];

type Disease = {
  id: string; icon: string; tone: string; name: L; how: L; w: Record<string, number>; cases: number[]; trend: number[];
  test: L; prevent: L; warn?: L;
};

/* Demo numbers: weekly reported cases per division (same order as DIVS) and % change from last week. */
const DISEASES: Disease[] = [
  { id: "flu", icon: "wind", tone: "blue", name: ["ইনফ্লুয়েঞ্জা (মৌসুমি ফ্লু)", "Influenza (seasonal flu)"], how: ["শীতে বাড়ে, হাঁচি-কাশিতে ছড়ায়", "Rises in winter, spreads by coughs and sneezes"],
    w: { fever: 2, cough: 2, throat: 2, runny: 1, headache: 1, joint: 1, weakness: 1 }, cases: [2140, 980, 460, 720, 610, 380, 690, 540], trend: [28, 19, 22, 31, 17, 12, 35, 24],
    test: ["সাধারণত টেস্ট লাগে না, ৩ দিনে না কমলে ডাক্তার দেখান", "Usually no test needed. See a doctor if not better in 3 days"], prevent: ["মাস্ক, হাত ধোয়া, বয়স্কদের ফ্লু টিকা", "Masks, hand washing, flu vaccine for older people"] },
  { id: "pneumonia", icon: "activity", tone: "purple", name: ["নিউমোনিয়া (শিশু ও বয়স্ক)", "Pneumonia (children and elderly)"], how: ["শীতে শিশু ও বয়স্কদের বেশি", "More common in children and the elderly in winter"],
    w: { fever: 2, cough: 3, breath: 3, fastbreath: 3, weakness: 1 }, cases: [860, 410, 230, 390, 300, 210, 440, 280], trend: [21, 15, 18, 26, 12, 9, 30, 20],
    test: ["ডাক্তার দেখান, এক্স-রে লাগতে পারে", "See a doctor, an X-ray may be needed"], prevent: ["শিশুকে PCV টিকা, গরম রাখা, ধোঁয়া থেকে দূরে রাখা", "PCV vaccine for children, keep warm, avoid smoke"] },
  { id: "dengue", icon: "bug", tone: "amber", name: ["ডেঙ্গু", "Dengue"], how: ["এডিস মশার কামড়ে, এখন কমছে কিন্তু শেষ হয়নি", "Spread by Aedes mosquitoes. Falling now but not over"],
    w: { fever: 3, headache: 1, eyepain: 2, joint: 2, rash: 1, vomit: 1, bleed: 2, weakness: 1, mosquito: 1 }, cases: [1320, 610, 90, 140, 260, 330, 70, 120], trend: [-14, -9, -20, -6, -11, -4, -18, -10],
    test: ["জ্বরের ১ম থেকে ৩য় দিনে NS1, পরে CBC (প্লেটলেট)", "NS1 test on fever days 1 to 3, then CBC (platelets)"], prevent: ["মশারি, ফুলহাতা জামা, জমা পানি ফেলে দিন", "Bed nets, long sleeves, empty standing water"],
    warn: ["ব্যথায় শুধু প্যারাসিটামল, অন্য ব্যথার ওষুধ নয়", "For pain use only paracetamol, no other painkillers"] },
  { id: "diarrhoea", icon: "water", tone: "teal", name: ["ডায়রিয়া ও কলেরা", "Diarrhoea and cholera"], how: ["দূষিত পানি ও খাবার থেকে", "From unsafe water and food"],
    w: { diarrhoea: 3, vomit: 2, bellypain: 1, weakness: 1, drowsy: 1, water: 2 }, cases: [1650, 920, 510, 480, 700, 840, 390, 450], trend: [6, 11, 4, 2, 9, 14, 3, 5],
    test: ["খাবার স্যালাইন ও জিংক, শিশুদের বুকের দুধ চালিয়ে যান", "ORS and zinc, keep breastfeeding babies"], prevent: ["ফোটানো পানি, সাবান দিয়ে হাত ধোয়া", "Boiled water, wash hands with soap"] },
  { id: "typhoid", icon: "heat", tone: "red", name: ["টাইফয়েড", "Typhoid"], how: ["দূষিত পানি ও খাবার থেকে", "From unsafe water and food"],
    w: { fever: 3, headache: 1, bellypain: 2, weakness: 2, diarrhoea: 1, water: 2 }, cases: [540, 290, 120, 160, 200, 180, 110, 130], trend: [3, 5, 1, -2, 4, 6, 0, 2],
    test: ["৫ দিনের বেশি জ্বর হলে ডাক্তার দেখান, ব্লাড কালচার লাগতে পারে", "See a doctor if fever lasts more than 5 days. A blood culture may be needed"], prevent: ["নিরাপদ পানি ও খাবার, টাইফয়েড টিকা", "Safe water and food, typhoid vaccine"] },
  { id: "jaundice", icon: "sun", tone: "amber", name: ["জন্ডিস (হেপাটাইটিস এ / ই)", "Jaundice (hepatitis A / E)"], how: ["দূষিত পানি ও খাবার থেকে", "From unsafe water and food"],
    w: { yellow: 3, weakness: 2, vomit: 1, bellypain: 1, fever: 1, water: 2 }, cases: [310, 170, 80, 90, 120, 110, 70, 85], trend: [4, 2, 0, 3, 5, 1, 2, 3],
    test: ["লিভার টেস্ট (বিলিরুবিন), গর্ভবতী হলে আজই ডাক্তার", "Liver test (bilirubin). If pregnant, see a doctor today"], prevent: ["ফোটানো পানি, ঝাড়ফুঁক নয়, চিকিৎসকের কাছে যান", "Boiled water. See a doctor, not a healer"] },
  { id: "nipah", icon: "warn", tone: "red", name: ["নিপাহ ভাইরাস", "Nipah virus"], how: ["শীতে কাঁচা খেজুরের রস থেকে, বিরল কিন্তু মারাত্মক", "From raw date palm sap in winter. Rare but deadly"],
    w: { rawsap: 4, fever: 2, headache: 1, confusion: 3, breath: 1, vomit: 1 }, cases: [2, 0, 0, 1, 1, 0, 1, 0], trend: [0, 0, 0, 0, 0, 0, 0, 0],
    test: ["এখনই হাসপাতালে যান", "Go to hospital now"], prevent: ["কাঁচা খেজুরের রস খাবেন না, ফুটিয়ে খান", "Never drink raw date palm sap; boil it first"] },
  { id: "chik", icon: "bone", tone: "pink", name: ["চিকুনগুনিয়া", "Chikungunya"], how: ["এডিস মশার কামড়ে", "Spread by Aedes mosquitoes"],
    w: { fever: 2, joint: 3, rash: 1, headache: 1, weakness: 1, mosquito: 1 }, cases: [180, 70, 10, 20, 30, 25, 8, 15], trend: [-8, -5, -10, -3, -6, -2, -9, -4],
    test: ["ডাক্তার দেখান, রক্ত পরীক্ষা লাগতে পারে", "See a doctor, a blood test may be needed"], prevent: ["মশারি, জমা পানি ফেলে দিন", "Bed nets, empty standing water"] },
];

const SRC: L = ["DGHS ও IEDCR জাতীয় নির্দেশিকা, WHO", "DGHS and IEDCR national guidance, WHO"];

export default function Radar() {
  return (
    <Phone tab="home">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n } = useLang();
  const tt = (x: L) => t(x[0], x[1]);
  const [div, setDiv] = useState(0);
  const [tab, setTab] = useState<"now" | "check">("now");
  const [who, setWho] = useState<Who>("adult");
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [days, setDays] = useState(2);
  const [checked, setChecked] = useState(false);
  const [openD, setOpenD] = useState<string | null>(null);

  const toggle = (id: string) => {
    const s = new Set(sel);
    s.has(id) ? s.delete(id) : s.add(id);
    setSel(s);
    setChecked(false);
  };

  const spreading = useMemo(() => [...DISEASES].filter((d) => d.cases[div] > 0).sort((a, b) => b.cases[div] - a.cases[div]), [div]);
  const rising = spreading.filter((d) => d.trend[div] > 0).length;

  // ---- checker ----
  const vulnerable = who !== "adult" || ["diabetes", "asthma", "heart", "kidney"].some((c) => sel.has(c));
  const redHits = SYMS.filter((s) => s.red && sel.has(s.id));
  const extraRed: L[] = [];
  if (sel.has("fever") && sel.has("vomit") && sel.has("bellypain")) extraRed.push(["জ্বরের সাথে বমি ও পেটে ব্যথা", "Fever with vomiting and belly pain"]);
  if (who === "pregnant" && sel.has("yellow")) extraRed.push(["গর্ভাবস্থায় জন্ডিস", "Jaundice in pregnancy"]);
  if (sel.has("rawsap") && (sel.has("fever") || sel.has("confusion"))) extraRed.push(["কাঁচা খেজুরের রস খাওয়ার পর জ্বর", "Fever after drinking raw date palm sap"]);
  if (who === "child" && sel.has("fever") && days >= 2) extraRed.push(["৫ বছরের কম শিশুর ২ দিনের বেশি জ্বর", "Fever over 2 days in a child under 5"]);
  if (who === "child" && sel.has("diarrhoea") && sel.has("vomit")) extraRed.push(["শিশুর বমি ও পাতলা পায়খানা একসাথে", "Vomiting and loose stools together in a child"]);
  if (who === "elderly" && sel.has("fever") && (sel.has("cough") || sel.has("weakness"))) extraRed.push(["বয়স্ক মানুষের জ্বরের সাথে কাশি বা দুর্বলতা", "Fever with cough or weakness in an older person"]);
  const urgent = redHits.length > 0 || extraRed.length > 0;
  const seeToday = !urgent && (days >= 3 || (vulnerable && sel.has("fever")));

  const matches = DISEASES.map((d) => {
    const total = Object.values(d.w).reduce((a, b) => a + b, 0);
    let got = 0;
    const hit: string[] = [];
    for (const [k, v] of Object.entries(d.w)) if (sel.has(k)) { got += v; hit.push(k); }
    let score = got / total;
    if (d.id === "typhoid" && sel.has("fever") && days >= 5) score += 0.15;
    if (d.id === "dengue" && sel.has("fever") && days >= 2 && days <= 7) score += 0.08;
    if (d.id === "nipah" && !sel.has("rawsap")) score = Math.min(score, 0.2);
    return { d, score: Math.min(1, score), hit };
  }).filter((m) => m.hit.length >= 2 && m.score >= 0.3).sort((a, b) => b.score - a.score);

  const label = (s: number): [L, string] => (s >= 0.65 ? [["অনেক মিল", "Strong match"], "r"] : s >= 0.45 ? [["কিছুটা মিল", "Some match"], "a"] : [["অল্প মিল", "Weak match"], "n"]);
  const symName = (id: string) => tt(([...SYMS, ...EXPOSURES].find((s) => s.id === id) || { l: [id, id] as L }).l);
  const anySym = SYMS.some((s) => sel.has(s.id));

  return (
    <>
      <TopBack title={t("রোগ রাডার", "Rog Radar")} right={<ListenButton />} />
      <Scene kind="radar" />
      <Guide id="radar" />

      {/* Radar hero */}
      <div className="card radar-hero">
        <div className="radar" aria-hidden>
          <div className="sweep" />
          <i style={{ left: "62%", top: "30%" }} /><i style={{ left: "35%", top: "58%", animationDelay: ".8s" }} /><i style={{ left: "70%", top: "66%", animationDelay: "1.6s" }} />
        </div>
        <div style={{ flex: 1 }}>
          <div className="small" style={{ color: "var(--mint-t)", fontWeight: 600 }}>{t("এই সপ্তাহে", "This week")} · {tt(DIVS[div])}</div>
          <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.2 }}>{t(`${n(rising)}টি রোগ বাড়ছে`, `${rising} diseases rising`)}</div>
          <div className="small muted">{t("নিচে দেখুন, বা নিজের লক্ষণ মিলিয়ে দেখুন", "See below, or compare your own symptoms")}</div>
        </div>
      </div>

      <div className="row" style={{ padding: "0 14px 10px", gap: 8 }}>
        <button className={"btn sm " + (tab === "now" ? "g" : "o")} style={{ flex: 1 }} onClick={() => setTab("now")}><I n="radar" size={16} /> {t("এখন ছড়াচ্ছে", "Spreading now")}</button>
        <button className={"btn sm " + (tab === "check" ? "g" : "o")} style={{ flex: 1 }} onClick={() => setTab("check")}><I n="steth" size={16} /> {t("লক্ষণ মিলিয়ে দেখুন", "Check symptoms")}</button>
      </div>

      {tab === "now" && (
        <div className="fade-in">
          <div className="seg">
            {DIVS.map((d, i) => <button key={d[1]} className={"pill" + (div === i ? " on" : "")} onClick={() => setDiv(i)}>{tt(d)}</button>)}
          </div>
          <div className="stagger" style={{ display: "grid", gap: 8, padding: "0 14px 12px" }}>
            {spreading.map((d) => {
              const tr = d.trend[div];
              const max = Math.max(...DISEASES.map((x) => x.cases[div]));
              const isOpen = openD === d.id;
              return (
                <div key={d.id} className={"dept-row tone-" + d.tone} style={{ display: "block" }}>
                  <button className="row" style={{ width: "100%", textAlign: "left" }} onClick={() => setOpenD(isOpen ? null : d.id)} aria-expanded={isOpen}>
                    <span className={"ic tone-" + d.tone} style={{ width: 40, height: 40, borderRadius: 13 }}><I n={d.icon} size={20} /></span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <b style={{ fontSize: 14.5, display: "block" }}>{tt(d.name)}</b>
                      <span className="small muted">{t(`${n(d.cases[div].toLocaleString("en-IN"))} জন এই সপ্তাহে`, `${d.cases[div].toLocaleString("en-IN")} cases this week`)}</span>
                    </span>
                    <span className={"chip " + (tr > 15 ? "r" : tr > 0 ? "a" : "")}>{tr > 0 ? "↑" : tr < 0 ? "↓" : "•"} {n(Math.abs(tr))}%</span>
                  </button>
                  <div className="bar" style={{ marginTop: 8, height: 6 }}><b style={{ width: `${Math.max(3, (d.cases[div] / max) * 100)}%`, background: "var(--tc)" }} /></div>
                  {isOpen && (
                    <div className="fade-in small" style={{ marginTop: 10, display: "grid", gap: 6 }}>
                      <div><b>{t("কীভাবে ছড়ায়: ", "How it spreads: ")}</b>{tt(d.how)}</div>
                      <div><b>{t("লক্ষণ: ", "Signs: ")}</b>{Object.keys(d.w).filter((k) => SYMS.some((s) => s.id === k)).map(symName).join(", ")}</div>
                      <div><b>{t("প্রতিরোধ: ", "Prevention: ")}</b>{tt(d.prevent)}</div>
                      {d.warn && <div style={{ color: "var(--a)" }}><I n="warn" size={14} /> {tt(d.warn)}</div>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div style={{ padding: "0 14px 6px" }}>
            <button className="btn g" onClick={() => setTab("check")}><I n="steth" size={18} /> {t("আমার লক্ষণ মিলিয়ে দেখুন", "Compare my symptoms")}</button>
          </div>
        </div>
      )}

      {tab === "check" && (
        <div className="fade-in">
          {checked && urgent && (
            <>
              <div className="card fade-in on-dark" style={{ background: "radial-gradient(120% 140% at 90% 0%,#FF5A6C,#8A1022)", border: "none" }}>
                <div className="row" style={{ fontWeight: 700 }}><I n="siren" size={18} />{t("এখনই হাসপাতালে যান", "Go to hospital now")}</div>
                <ul style={{ margin: "8px 0 0 20px", fontSize: 14, lineHeight: 1.5 }}>
                  {redHits.map((s) => <li key={s.id}>{tt(s.l)}</li>)}
                  {extraRed.map((r, i) => <li key={i}>{tt(r)}</li>)}
                </ul>
                <Link href="/hospital/" className="btn w sm" style={{ marginTop: 10 }}>{t("ঠিক হাসপাতাল খুঁজুন →", "Find the right hospital →")}</Link>
              </div>
            </>
          )}

          {checked && (
            <div className="fade-in">
              {seeToday && (
                <div className="card" style={{ background: "var(--warn-bg)", borderColor: "var(--warn-line)" }}>
                  <div className="row" style={{ color: "var(--a)", fontWeight: 700 }}><I n="warn" size={18} />{t("আজই ডাক্তার দেখান", "See a doctor today")}</div>
                  <div className="small muted" style={{ marginTop: 4 }}>{vulnerable ? t("শিশু, গর্ভবতী, বয়স্ক বা দীর্ঘ রোগ থাকলে দেরি করবেন না", "Do not wait for children, pregnancy, older people or long-term illness") : t("৩ দিনের বেশি জ্বর", "Fever for more than 3 days")}</div>
                </div>
              )}
              <div className="section-h" style={{ fontSize: 15 }}>{t("আপনার লক্ষণের সাথে যেগুলোর মিল আছে", "Diseases your symptoms are similar to")}</div>
              <div className="small muted" style={{ padding: "0 18px 8px" }}>{t("এটি রোগ নির্ণয় নয়। নিশ্চিত হতে ডাক্তার বা পরীক্ষা দরকার।", "This is not a diagnosis. Only a doctor or a test can confirm.")}</div>
              {matches.length === 0 ? (
                <div className="card muted small">{t("ছড়ানো রোগগুলোর সাথে তেমন মিল পাওয়া যায়নি। খারাপ লাগলে ডাক্তার দেখান।", "No clear match with the diseases spreading now. See a doctor if you feel unwell.")}</div>
              ) : (
                <div className="stagger" style={{ display: "grid", gap: 8, padding: "0 14px 12px" }}>
                  {matches.map(({ d, score, hit }) => {
                    const [lb, tone] = label(score);
                    return (
                      <div key={d.id} className={"dept-row tone-" + d.tone} style={{ display: "block" }}>
                        <div className="row">
                          <span className={"ic tone-" + d.tone} style={{ width: 40, height: 40, borderRadius: 13 }}><I n={d.icon} size={20} /></span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <b style={{ fontSize: 14.5 }}>{t(`লক্ষণ মিলছে: ${d.name[0]}`, `Signs similar to ${d.name[1]}`)}</b>
                            <div className="small muted">{t("মিলছে: ", "Matching: ")}{hit.map(symName).join(", ")}</div>
                          </div>
                          <span className={"chip " + tone}>{tt(lb)}</span>
                        </div>
                        <div className="bar" style={{ marginTop: 8, height: 6 }}><b style={{ width: `${Math.round(score * 100)}%`, background: "var(--tc)" }} /></div>
                        <div className="small" style={{ marginTop: 8 }}><b>{t("এরপর: ", "Next: ")}</b>{tt(d.test)}</div>
                        {d.warn && <div className="small" style={{ marginTop: 4, color: "var(--a)" }}><I n="warn" size={14} /> {tt(d.warn)}</div>}
                      </div>
                    );
                  })}
                </div>
              )}
              <div className="row" style={{ padding: "0 14px 12px", gap: 8 }}>
                <Link href="/serial/" className="btn g sm" style={{ flex: 1 }}><I n="video" size={16} /> {t("ডাক্তার দেখান", "See a doctor")}</Link>
                <Link href="/lab/" className="btn o sm" style={{ flex: 1 }}><I n="flask" size={16} /> {t("টেস্ট বুক করুন", "Book a test")}</Link>
              </div>
              <div style={{ padding: "0 14px 12px" }}>
                <button className="btn o sm" onClick={() => { setChecked(false); document.querySelector(".phone-scroll")?.scrollTo({ top: 0, behavior: "smooth" }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{t("লক্ষণ বদলান", "Change symptoms")}</button>
              </div>
            </div>
          )}

          {!checked && (
            <>
              <div className="section-h" style={{ fontSize: 15 }}>{t("কার জন্য?", "Who is this for?")}</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: "0 14px 12px" }}>
                {WHO.map((w) => (
                  <button key={w.id} className={"dept-row " + (who === w.id ? "tone-green" : "tone-slate")} style={{ padding: "10px 12px", outline: who === w.id ? "1.5px solid var(--g)" : "none" }} onClick={() => setWho(w.id)} aria-pressed={who === w.id}>
                    <I n={w.icon} size={18} style={{ color: who === w.id ? "var(--g)" : "var(--m)" }} />
                    <span style={{ fontSize: 13.5, fontWeight: 600 }}>{tt(w.l)}</span>
                  </button>
                ))}
              </div>

              <div className="card">
                <div className="row">
                  <b style={{ fontSize: 14 }}>{t("কত দিন ধরে অসুস্থ?", "Unwell for how many days?")}</b>
                  <div className="sp" />
                  <div className="stepper">
                    <button onClick={() => { setDays(Math.max(0, days - 1)); setChecked(false); }} aria-label="−">−</button>
                    <b style={{ minWidth: 60, textAlign: "center" }}>{n(days)} {t("দিন", "days")}</b>
                    <button onClick={() => { setDays(Math.min(30, days + 1)); setChecked(false); }} aria-label="+">+</button>
                  </div>
                </div>
              </div>

              <div className="section-h" style={{ fontSize: 15 }}>{t("লক্ষণ বেছে নিন", "Pick your symptoms")}</div>
              <div style={{ padding: "0 14px 12px", display: "flex", flexWrap: "wrap", gap: 7 }}>
                {SYMS.map((s) => (
                  <button key={s.id} className={"chip " + (sel.has(s.id) ? (s.red ? "r" : "") : "n")} onClick={() => toggle(s.id)} aria-pressed={sel.has(s.id)}>
                    {sel.has(s.id) && "✓ "}{tt(s.l)}
                  </button>
                ))}
              </div>
              <div className="section-h" style={{ fontSize: 15 }}>{t("সম্প্রতি কি এমন হয়েছে?", "Anything like this recently?")}</div>
              <div style={{ padding: "0 14px 12px", display: "flex", flexWrap: "wrap", gap: 7 }}>
                {EXPOSURES.map((s) => (
                  <button key={s.id} className={"chip " + (sel.has(s.id) ? "b" : "n")} onClick={() => toggle(s.id)} aria-pressed={sel.has(s.id)}>{sel.has(s.id) && "✓ "}{tt(s.l)}</button>
                ))}
              </div>
              <div className="section-h" style={{ fontSize: 15 }}>{t("আগে থেকে কোনো রোগ আছে?", "Any long-term conditions?")}</div>
              <div style={{ padding: "0 14px 14px", display: "flex", flexWrap: "wrap", gap: 7 }}>
                {CONDS.map((s) => (
                  <button key={s.id} className={"chip " + (sel.has(s.id) ? "b" : "n")} onClick={() => toggle(s.id)} aria-pressed={sel.has(s.id)}>{sel.has(s.id) && "✓ "}{tt(s.l)}</button>
                ))}
              </div>
              <div style={{ padding: "0 14px" }}>
                <button className="btn g big" disabled={!anySym} style={{ opacity: anySym ? 1 : 0.5 }} onClick={() => { setChecked(true); document.querySelector(".phone-scroll")?.scrollTo({ top: 0, behavior: "smooth" }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                  <I n="steth" size={20} /> {t("মিলিয়ে দেখুন", "Compare")}
                </button>
                {!anySym && <div className="small muted" style={{ textAlign: "center", marginTop: 6 }}>{t("অন্তত একটি লক্ষণ বেছে নিন", "Pick at least one symptom")}</div>}
              </div>
            </>
          )}
        </div>
      )}

      <Disclaimer source={SRC} />
    </>
  );
}
