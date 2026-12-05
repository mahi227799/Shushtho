"use client";

import { useEffect, useState } from "react";
import { Disclaimer, ListenButton, Phone, TopBack, useToast } from "@/components/Phone";
import { useLang } from "@/lib/i18n";
import { Guide } from "@/components/Guide";
import { useAlarms } from "@/lib/alarms";
import { RxScanner, type Level, type RxMed } from "@/components/RxScanner";
import { I } from "@/components/Icon";


/* Demo data: one parsed prescription, hard-coded. */
const MEDS: RxMed[] = [
  {
    id: "g", brand: "Gastroril 20", generic: "Omeprazole", use: "গ্যাস ও অম্বলের জন্য", useEn: "For gas and acidity", dose: [1, 0, 1], food: "খাবারের ৩০ মিনিট আগে", foodEn: "30 minutes before food", days: 14,
    cheaper: { brand: "Seclo 20", save: 50 },
    text: {
      easy: "পেটের গ্যাস কমায়। সকালে আর রাতে খাবারের আগে ১টা করে।",
      normal: "পাকস্থলীর অ্যাসিড কমায়। দিনে ২ বার, খাবারের ৩০ মিনিট আগে, ১৪ দিন।",
      detail: "Omeprazole একটি প্রোটন পাম্প ইনহিবিটর। পাকস্থলীর অ্যাসিড তৈরি কমায়। মাথাব্যথা বা পেট ফাঁপা হতে পারে। দীর্ঘদিন খেলে ডাক্তারের সাথে কথা বলুন।",
    },
    textEn: {
      easy: "Reduces stomach gas. One before breakfast and one before dinner.",
      normal: "Lowers stomach acid. Twice a day, 30 minutes before food, for 14 days.",
      detail: "Omeprazole is a proton pump inhibitor that cuts acid production. It can cause headache or bloating. Talk to your doctor before long-term use.",
    },
  },
  {
    id: "a", brand: "Azicin 500", generic: "Azithromycin", use: "জীবাণু সংক্রমণের জন্য (অ্যান্টিবায়োটিক)", useEn: "For bacterial infection (antibiotic)", dose: [0, 0, 1], food: "খাবারের ১ ঘণ্টা আগে", foodEn: "1 hour before food", days: 5, abx: true,
    text: {
      easy: "জীবাণু মারে। রাতে ১টা। ভালো লাগলেও ৫ দিন পুরো খাবেন।",
      normal: "অ্যান্টিবায়োটিক। দিনে ১ বার রাতে, ৫ দিন। মাঝপথে বন্ধ করবেন না।",
      detail: "Azithromycin একটি ম্যাক্রোলাইড অ্যান্টিবায়োটিক (WHO AWaRe: Watch)। পাতলা পায়খানা বা বমি ভাব হতে পারে। পুরো কোর্স শেষ না করলে জীবাণু ওষুধ-প্রতিরোধী হতে পারে।",
    },
    textEn: {
      easy: "Kills germs. One at night. Take all 5 days even if you feel better.",
      normal: "Antibiotic. Once a day at night for 5 days. Do not stop halfway.",
      detail: "Azithromycin is a macrolide antibiotic (WHO AWaRe: Watch). It can cause loose stools or nausea. Stopping early can make germs resistant.",
    },
  },
  {
    id: "n", brand: "Napa 500", generic: "Paracetamol", use: "জ্বর ও ব্যথার জন্য", useEn: "For fever and pain", dose: [1, 1, 1], food: "খাবারের পরে", foodEn: "After food", days: 3,
    text: {
      easy: "জ্বর কমায়। দিনে ৩ বার খাবারের পরে।",
      normal: "জ্বর ও ব্যথা কমায়। দিনে ৩ বার, ৩ দিন। দিনে ৮টার বেশি নয়।",
      detail: "Paracetamol জ্বর ও ব্যথা কমায়। ২৪ ঘণ্টায় ৪ গ্রামের বেশি খেলে লিভারের ক্ষতি হতে পারে। ডেঙ্গুতে ব্যথার জন্য শুধু এটাই নিরাপদ, NSAID নয়।",
    },
    textEn: {
      easy: "Brings down fever. Three times a day after food.",
      normal: "Eases fever and pain. Three times a day for 3 days. No more than 8 a day.",
      detail: "Paracetamol eases fever and pain. More than 4 g in 24 hours can harm the liver. In dengue it is the only safe painkiller, not NSAIDs.",
    },
  },
];

const SLOTS = [
  { icon: "sun", label: "সকাল", en: "Morning" },
  { icon: "cloudsun", label: "দুপুর", en: "Noon" },
  { icon: "moon", label: "রাত", en: "Night" },
];

export default function Prescription() {
  return (
    <Phone tab="scan">
      <Body />
    </Phone>
  );
}

function Body() {
  const toast = useToast();
  const { t, n } = useLang();
  const { addMed } = useAlarms();
  const bn = n;
  const [level, setLevel] = useState<Level>("easy");
  const [open, setOpen] = useState<string>("g");
  const [confirm, setConfirm] = useState<null | "yes" | "no" | "other">(null);
  const [reminder, setReminder] = useState(false);
  const [added, setAdded] = useState<RxMed[]>([]);
  useEffect(() => {
    try { setAdded(JSON.parse(localStorage.getItem("sustho-rx-added") || "[]")); } catch {}
  }, []);
  const rx = [...added, ...MEDS];
  const SLOT_TIME = ["08:00", "14:00", "21:00"];
  const onAdd = (meds: RxMed[]) => {
    const next = [...meds, ...added.filter((a) => !meds.some((m) => m.brand === a.brand))];
    setAdded(next);
    localStorage.setItem("sustho-rx-added", JSON.stringify(next));
    meds.forEach((m) => m.dose.forEach((d, i) => {
      if (d > 0) addMed({ bn: m.brand, forBn: m.use, forEn: m.useEn, time: SLOT_TIME[i], dose: String(d), foodBn: m.food, foodEn: m.foodEn, abx: m.abx });
    }));
    if (meds[0]) setOpen(meds[0].id);
    toast(t("ওষুধ যোগ হয়েছে, অ্যালার্ম সেট হয়েছে", "Medicines added, alarms set"));
  };

  return (
    <>
      <TopBack title={t("প্রেসক্রিপশন বুঝুন", "Your prescription")} right={<ListenButton />} />
      <Guide id="prescription" />

      <RxScanner onAdd={onAdd} />

      <div className="card row" style={{ padding: 10 }}>
        <div style={{ width: 54, height: 54, borderRadius: 12, background: "repeating-linear-gradient(170deg,#E8E2D0 0 6px,#CFC6B0 6px 7px)", flexShrink: 0 }} />
        <div>
          <b style={{ fontSize: 15 }}>{t(`${n(rx.length + 1)}টি ওষুধ পাওয়া গেছে`, `${rx.length + 1} medicines found`)}</b>
          <div className="muted small">{added.length ? t("২টি প্রেসক্রিপশন · ডা. করিম, ডা. রহমান", "2 prescriptions · Dr. Karim, Dr. Rahman") : t("ডা. রহমান · ২ ডিসেম্বর", "Dr. Rahman · 2 December")}</div>
        </div>
        <div className="sp" />
        <span className="chip">{t("৯৪% নিশ্চিত", "94% sure")}</span>
      </div>

      <div className="row" style={{ padding: "0 14px 10px", gap: 6 }}>
        <span className="small muted" style={{ marginRight: 2 }}>{t("ভাষা:", "Reading level:")}</span>
        {([["easy", t("সহজ", "Simple")], ["normal", t("সাধারণ", "Normal")], ["detail", t("বিস্তারিত", "Detailed")]] as [Level, string][]).map(([id, l]) => (
          <button key={id} className={"pill" + (level === id ? " on" : "")} onClick={() => setLevel(id)}>{l}</button>
        ))}
      </div>

      {rx.map((m) => {
        const isOpen = open === m.id;
        return (
          <div key={m.id} className="card">
            <button className="row" style={{ width: "100%", textAlign: "left" }} onClick={() => setOpen(isOpen ? "" : m.id)} aria-expanded={isOpen}>
              <span className={"ic " + (m.abx ? "tone-red" : "tone-green")}><I n={m.abx ? "shield" : "pill"} size={20} /></span>
              <div>
                <b style={{ fontSize: 16 }}>{m.brand}</b>{" "}
                {m.isNew && <span className="chip b" style={{ fontSize: 10, padding: "1px 7px" }}>{t("নতুন", "New")}</span>}{" "}
                {m.abx && <span className="chip a" style={{ fontSize: 10, padding: "1px 7px" }}>{t("অ্যান্টিবায়োটিক", "Antibiotic")}</span>}
                <div className="muted small">{m.generic} · {t(m.use, m.useEn)}</div>
              </div>
              <div className="sp" />
              <span style={{ color: "var(--g)", fontSize: 18, transition: "transform .2s", transform: isOpen ? "rotate(90deg)" : "none" }}>▸</span>
            </button>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, margin: "12px 0 8px" }}>
              {SLOTS.map((s, i) => {
                const n = m.dose[i];
                return (
                  <div key={s.label} style={{ background: n ? "var(--gd)" : "var(--s2)", border: n ? "1px solid var(--g)" : "1px solid transparent", borderRadius: 14, padding: 8, textAlign: "center", opacity: n ? 1 : 0.5 }}>
                    <div style={{ display: "grid", placeItems: "center", height: 26 }}><I n={s.icon} size={22} style={{ color: n ? "var(--g)" : "var(--m)" }} /></div>
                    <b style={{ color: n ? "var(--g)" : undefined }}>{bn(n)}</b>
                    <div className="muted" style={{ fontSize: 11 }}>{t(s.label, s.en)}</div>
                  </div>
                );
              })}
            </div>
            <div className="row muted small">
              <span><I n="food" /> {t(m.food, m.foodEn)}</span><div className="sp" /><span>{bn(m.dose.join("+"))} · {bn(m.days)} {t("দিন", "days")}</span>
            </div>

            {isOpen && (
              <div className="fade-in">
                <div key={level} className="fade-in" style={{ marginTop: 10, background: "var(--s2)", borderRadius: 14, padding: "10px 12px", fontSize: 14 }}>
                  {t(m.text[level], m.textEn[level])}
                </div>
                {m.abx && (
                  <div style={{ marginTop: 10 }}>
                    <div className="bar"><b style={{ width: "40%", background: "var(--a)" }} /></div>
                    <div className="muted" style={{ fontSize: 11, marginTop: 3 }}>{t("কোর্স: দিন ২ / ৫ · পুরো কোর্স শেষ করুন", "Course: day 2 of 5 · finish the full course")}</div>
                  </div>
                )}
                {m.cheaper && (
                  <div style={{ marginTop: 10, background: "var(--ok-bg)", border: "1px solid var(--ok-line)", borderRadius: 14, padding: 10 }}>
                    <div className="row">
                      <span style={{ fontSize: 18 }}><I n="wallet" /></span>
                      <div>
                        <b style={{ color: "var(--g)", fontSize: 14 }}>{t("সস্তা বিকল্প: ", "Cheaper option: ")}{m.cheaper.brand}</b>
                        <div className="muted" style={{ fontSize: 11.5 }}>{t("একই জেনেরিক, একই মাত্রা", "Same generic and strength")}</div>
                      </div>
                      <div className="sp" />
                      <div style={{ textAlign: "right" }}>
                        <b style={{ fontSize: 18, color: "var(--g)" }}>-{t("৳", "Tk ")}{bn(m.cheaper.save)}</b>
                        <div className="muted" style={{ fontSize: 10 }}>{t("প্রতি পাতা", "per strip")}</div>
                      </div>
                    </div>
                    <div className="muted" style={{ fontSize: 10.5, marginTop: 5 }}>{t("বদলানোর আগে ডাক্তার বা ফার্মাসিস্টকে জিজ্ঞেস করুন", "Ask your doctor or pharmacist before switching")}</div>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* Low-confidence confirmation */}
      <div className="card" style={{ background: confirm === "yes" ? "var(--s1)" : "var(--warn-bg)", borderColor: confirm === "yes" ? "var(--line)" : "var(--warn-line)" }}>
        {confirm === null ? (
          <>
            <div className="row">
              <span className="ic tone-amber"><I n="warn" /></span>
              <div>
                <b style={{ color: "var(--a)", fontSize: 14 }}>{t("এটা কি Montelukast 10?", "Is this Montelukast 10?")}</b>
                <div className="muted small">{t("হাতের লেখা অস্পষ্ট · ৬২% নিশ্চিত", "Handwriting unclear · 62% sure")}</div>
              </div>
            </div>
            <div className="row" style={{ gap: 8, marginTop: 10 }}>
              <button className="btn sm" style={{ flex: 1, background: "var(--a)", color: "var(--on-a)" }} onClick={() => setConfirm("yes")}>{t("হ্যাঁ", "Yes")}</button>
              <button className="btn o sm" style={{ flex: 1 }} onClick={() => setConfirm("no")}>{t("না", "No")}</button>
              <button className="btn o sm" style={{ flex: 1 }} onClick={() => setConfirm("other")}>{t("অন্যটা", "Other")}</button>
            </div>
          </>
        ) : confirm === "yes" ? (
          <div className="row fade-in">
            <span className="ic tone-green">✓</span>
            <div>
              <b style={{ fontSize: 14 }}>{t("Montelukast 10 নিশ্চিত হয়েছে", "Montelukast 10 confirmed")}</b>
              <div className="muted small">{t("অ্যালার্জি ও হাঁপানির জন্য · রাতে ১টা", "For allergy and asthma · 1 at night")}</div>
            </div>
            <div className="sp" />
            <button className="small muted" onClick={() => setConfirm(null)}>{t("বদলান", "Change")}</button>
          </div>
        ) : (
          <div className="fade-in">
            <b style={{ color: "var(--a)", fontSize: 14 }}>{t("কোনটা হতে পারে?", "Which one could it be?")}</b>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 8 }}>
              {["Monas 10", "Montene 10", "Lukast 10"].map((o) => (
                <button key={o} className="chip a" onClick={() => { setConfirm("yes"); toast(t(`${o} বেছে নেওয়া হয়েছে (ডেমো)`, `${o} selected (demo)`)); }}>{o}</button>
              ))}
              <button className="chip n" onClick={() => toast(t("আবার ছবি তুলুন (ডেমো)", "Retake the photo (demo)"))}><I n="camera" /> {t("আবার ছবি", "Retake")}</button>
            </div>
          </div>
        )}
      </div>

      <div className="row" style={{ padding: "0 14px", gap: 8 }}>
        <button className="btn o" style={{ flex: 1, fontSize: 13 }} onClick={() => toast(t("৫টি প্রশ্ন তৈরি হয়েছে (ডেমো)", "5 questions ready (demo)"))}><I n="help" /> {t("ডাক্তারকে প্রশ্ন", "Ask the doctor")}</button>
        <button className={"btn " + (reminder ? "o" : "g")} style={{ flex: 1, fontSize: 13 }} onClick={() => {
          if (!reminder) addMed({ bn: "Montelukast 10", forBn: "অ্যালার্জি ও হাঁপানি", forEn: "Allergy and asthma", time: "21:30", dose: "1", foodBn: "খাবারের পরে", foodEn: "After food" });
          setReminder(!reminder); toast(reminder ? t("রিমাইন্ডার বন্ধ", "Reminders off") : t("সব ওষুধের অ্যালার্ম সেট হয়েছে", "Alarms set for all medicines")); }}>
          {reminder ? t("✓ অ্যালার্ম চালু আছে", "✓ Alarms on") : t("অ্যালার্ম চালু", "Turn on alarms")}
        </button>
      </div>
      <Disclaimer />
    </>
  );
}
