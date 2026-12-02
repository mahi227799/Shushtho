"use client";

import { useState } from "react";
import { ListenButton, Phone, TopBack, useToast } from "@/components/Phone";
import { bn } from "@/lib/bn";

type Level = "easy" | "normal" | "detail";

/* Demo data: one parsed prescription, hard-coded. */
const MEDS = [
  {
    id: "g", brand: "Gastroril 20", generic: "Omeprazole", use: "গ্যাস ও অম্বলের জন্য", dose: [1, 0, 1], food: "খাবারের ৩০ মিনিট আগে", days: 14,
    cheaper: { brand: "Seclo 20", save: 50 },
    text: {
      easy: "পেটের গ্যাস কমায়। সকালে আর রাতে খাবারের আগে ১টা করে।",
      normal: "পাকস্থলীর অ্যাসিড কমায়। দিনে ২ বার, খাবারের ৩০ মিনিট আগে, ১৪ দিন।",
      detail: "Omeprazole একটি প্রোটন পাম্প ইনহিবিটর। পাকস্থলীর অ্যাসিড তৈরি কমায়। মাথাব্যথা বা পেট ফাঁপা হতে পারে। দীর্ঘদিন খেলে ডাক্তারের সাথে কথা বলুন।",
    },
  },
  {
    id: "a", brand: "Azicin 500", generic: "Azithromycin", use: "জীবাণু সংক্রমণের জন্য (অ্যান্টিবায়োটিক)", dose: [0, 0, 1], food: "খাবারের ১ ঘণ্টা আগে", days: 5, abx: true,
    text: {
      easy: "জীবাণু মারে। রাতে ১টা। ভালো লাগলেও ৫ দিন পুরো খাবেন।",
      normal: "অ্যান্টিবায়োটিক। দিনে ১ বার রাতে, ৫ দিন। মাঝপথে বন্ধ করবেন না।",
      detail: "Azithromycin একটি ম্যাক্রোলাইড অ্যান্টিবায়োটিক (WHO AWaRe: Watch)। পাতলা পায়খানা বা বমি ভাব হতে পারে। পুরো কোর্স শেষ না করলে জীবাণু ওষুধ-প্রতিরোধী হতে পারে।",
    },
  },
  {
    id: "n", brand: "Napa 500", generic: "Paracetamol", use: "জ্বর ও ব্যথার জন্য", dose: [1, 1, 1], food: "খাবারের পরে", days: 3,
    text: {
      easy: "জ্বর কমায়। দিনে ৩ বার খাবারের পরে।",
      normal: "জ্বর ও ব্যথা কমায়। দিনে ৩ বার, ৩ দিন। দিনে ৮টার বেশি নয়।",
      detail: "Paracetamol জ্বর ও ব্যথা কমায়। ২৪ ঘণ্টায় ৪ গ্রামের বেশি খেলে লিভারের ক্ষতি হতে পারে। ডেঙ্গুতে ব্যথার জন্য শুধু এটাই নিরাপদ, NSAID নয়।",
    },
  },
];

const SLOTS = [
  { icon: "☀️", label: "সকাল" },
  { icon: "🌤️", label: "দুপুর" },
  { icon: "🌙", label: "রাত" },
];

export default function Prescription() {
  return (
    <Phone tab="understand">
      <Body />
    </Phone>
  );
}

function Body() {
  const toast = useToast();
  const [level, setLevel] = useState<Level>("easy");
  const [open, setOpen] = useState<string>("g");
  const [confirm, setConfirm] = useState<null | "yes" | "no" | "other">(null);
  const [reminder, setReminder] = useState(false);

  return (
    <>
      <TopBack title="প্রেসক্রিপশন বুঝুন" right={<ListenButton />} />

      <div className="card row" style={{ padding: 10 }}>
        <div style={{ width: 54, height: 54, borderRadius: 12, background: "repeating-linear-gradient(170deg,#E8E2D0 0 6px,#CFC6B0 6px 7px)", flexShrink: 0 }} />
        <div>
          <b style={{ fontSize: 15 }}>৪টি ওষুধ পাওয়া গেছে</b>
          <div className="muted small">ডা. রহমান · ১২ ডিসেম্বর</div>
        </div>
        <div className="sp" />
        <span className="chip">৯৪% নিশ্চিত</span>
      </div>

      <div className="row" style={{ padding: "0 14px 10px", gap: 6 }}>
        <span className="small muted" style={{ marginRight: 2 }}>ভাষা:</span>
        {([["easy", "সহজ"], ["normal", "সাধারণ"], ["detail", "বিস্তারিত"]] as [Level, string][]).map(([id, l]) => (
          <button key={id} className={"pill" + (level === id ? " on" : "")} onClick={() => setLevel(id)}>{l}</button>
        ))}
      </div>

      {MEDS.map((m) => {
        const isOpen = open === m.id;
        return (
          <div key={m.id} className="card">
            <button className="row" style={{ width: "100%", textAlign: "left" }} onClick={() => setOpen(isOpen ? "" : m.id)} aria-expanded={isOpen}>
              <span className="ic" style={{ background: m.abx ? "var(--rd)" : "var(--gd)" }}>{m.abx ? "🛡️" : "💊"}</span>
              <div>
                <b style={{ fontSize: 16 }}>{m.brand}</b>{" "}
                {m.abx && <span className="chip a" style={{ fontSize: 10, padding: "1px 7px" }}>অ্যান্টিবায়োটিক</span>}
                <div className="muted small">{m.generic} · {m.use}</div>
              </div>
              <div className="sp" />
              <span style={{ color: "var(--g)", fontSize: 18, transition: "transform .2s", transform: isOpen ? "rotate(90deg)" : "none" }}>▸</span>
            </button>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, margin: "12px 0 8px" }}>
              {SLOTS.map((s, i) => {
                const n = m.dose[i];
                return (
                  <div key={s.label} style={{ background: n ? "var(--gd)" : "var(--s2)", border: n ? "1px solid var(--g)" : "1px solid transparent", borderRadius: 14, padding: 8, textAlign: "center", opacity: n ? 1 : 0.5 }}>
                    <div style={{ fontSize: 22 }}>{s.icon}</div>
                    <b style={{ color: n ? "var(--g)" : undefined }}>{bn(n)}</b>
                    <div className="muted" style={{ fontSize: 11 }}>{s.label}</div>
                  </div>
                );
              })}
            </div>
            <div className="row muted small">
              <span>🍽️ {m.food}</span><div className="sp" /><span>{bn(m.dose.join("+"))} · {bn(m.days)} দিন</span>
            </div>

            {isOpen && (
              <div className="fade-in">
                <div key={level} className="fade-in" style={{ marginTop: 10, background: "var(--s2)", borderRadius: 14, padding: "10px 12px", fontSize: 14 }}>
                  {m.text[level]}
                </div>
                {m.abx && (
                  <div style={{ marginTop: 10 }}>
                    <div className="bar"><b style={{ width: "40%", background: "var(--a)" }} /></div>
                    <div className="muted" style={{ fontSize: 11, marginTop: 3 }}>কোর্স: দিন ২ / ৫ · পুরো কোর্স শেষ করুন</div>
                  </div>
                )}
                {m.cheaper && (
                  <div style={{ marginTop: 10, background: "linear-gradient(90deg,#0B3B2E,#112A23)", border: "1px solid #1E6B52", borderRadius: 14, padding: 10 }}>
                    <div className="row">
                      <span style={{ fontSize: 18 }}>💰</span>
                      <div>
                        <b style={{ color: "var(--g)", fontSize: 14 }}>সস্তা বিকল্প: {m.cheaper.brand}</b>
                        <div className="muted" style={{ fontSize: 11.5 }}>একই ওষুধ, একই মাত্রা</div>
                      </div>
                      <div className="sp" />
                      <div style={{ textAlign: "right" }}>
                        <b style={{ fontSize: 18, color: "var(--g)" }}>-৳{bn(m.cheaper.save)}</b>
                        <div className="muted" style={{ fontSize: 10 }}>প্রতি পাতা</div>
                      </div>
                    </div>
                    <div className="muted" style={{ fontSize: 10.5, marginTop: 5 }}>বদলানোর আগে ডাক্তার বা ফার্মাসিস্টকে জিজ্ঞেস করুন</div>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* Low-confidence confirmation */}
      <div className="card" style={{ background: confirm === "yes" ? "var(--s1)" : "linear-gradient(135deg,#3A2A10,#1C170E)", borderColor: confirm === "yes" ? "var(--line)" : "#6A4E1C" }}>
        {confirm === null ? (
          <>
            <div className="row">
              <span className="ic" style={{ background: "#5A4318" }}>⚠️</span>
              <div>
                <b style={{ color: "var(--a)", fontSize: 14 }}>এটা কি Montelukast 10?</b>
                <div className="muted small">হাতের লেখা অস্পষ্ট · ৬২% নিশ্চিত</div>
              </div>
            </div>
            <div className="row" style={{ gap: 8, marginTop: 10 }}>
              <button className="btn sm" style={{ flex: 1, background: "var(--a)", color: "#2A1C04" }} onClick={() => setConfirm("yes")}>হ্যাঁ</button>
              <button className="btn o sm" style={{ flex: 1 }} onClick={() => setConfirm("no")}>না</button>
              <button className="btn o sm" style={{ flex: 1 }} onClick={() => setConfirm("other")}>অন্যটা</button>
            </div>
          </>
        ) : confirm === "yes" ? (
          <div className="row fade-in">
            <span className="ic" style={{ background: "var(--gd)" }}>✓</span>
            <div>
              <b style={{ fontSize: 14 }}>Montelukast 10 নিশ্চিত হয়েছে</b>
              <div className="muted small">অ্যালার্জি ও হাঁপানির জন্য · রাতে ১টা</div>
            </div>
            <div className="sp" />
            <button className="small muted" onClick={() => setConfirm(null)}>বদলান</button>
          </div>
        ) : (
          <div className="fade-in">
            <b style={{ color: "var(--a)", fontSize: 14 }}>কোনটা হতে পারে?</b>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 8 }}>
              {["Monas 10", "Montene 10", "Lukast 10"].map((o) => (
                <button key={o} className="chip a" onClick={() => { setConfirm("yes"); toast(`${o} বেছে নেওয়া হয়েছে (ডেমো)`); }}>{o}</button>
              ))}
              <button className="chip n" onClick={() => toast("📷 আবার ছবি তুলুন (ডেমো)")}>📷 আবার ছবি</button>
            </div>
          </div>
        )}
      </div>

      <div className="row" style={{ padding: "0 14px", gap: 8 }}>
        <button className="btn o" style={{ flex: 1, fontSize: 13 }} onClick={() => toast("❓ ৫টি প্রশ্ন তৈরি হয়েছে (ডেমো)")}>❓ ডাক্তারকে প্রশ্ন</button>
        <button className={"btn " + (reminder ? "o" : "g")} style={{ flex: 1, fontSize: 13 }} onClick={() => { setReminder(!reminder); toast(reminder ? "রিমাইন্ডার বন্ধ" : "⏰ সকাল ৮টা ও রাত ৯টায় মনে করিয়ে দেব"); }}>
          {reminder ? "✓ রিমাইন্ডার চালু আছে" : "⏰ রিমাইন্ডার চালু"}
        </button>
      </div>
      <div className="disclaimer" style={{ paddingTop: 12 }}>এটি তথ্যের জন্য, ডাক্তারের পরামর্শের বিকল্প নয় · ডেমো ডেটা</div>
    </>
  );
}
