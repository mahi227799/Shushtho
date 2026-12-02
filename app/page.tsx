"use client";

import Link from "next/link";
import { useState } from "react";
import { Phone, useToast } from "@/components/Phone";
import { bn } from "@/lib/bn";
import { MicIcon } from "@/components/MicIcon";

const FAMILY = [
  { id: "amma", init: "আ", name: "আম্মা", age: 62 },
  { id: "abba", init: "আব্বা", name: "আব্বা", age: 68 },
  { id: "me", init: "ত", name: "নিজে (তানভীর)", age: 29 },
];

const MEDS = [
  { id: 1, icon: "☀️", name: "Gastroril 20", note: "খাবারের আগে · ১+০+১", abx: false },
  { id: 2, icon: "🌤️", name: "Napa 500", note: "দুপুর · জ্বর থাকলে", abx: false },
  { id: 3, icon: "🌙", name: "Azicin 500", note: "দিন ২ / ৫ · রাত ৯টা", abx: true },
  { id: 4, icon: "🌙", name: "Amdocal 5", note: "রাতে খাবারের পরে", abx: false },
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
  const [who, setWho] = useState(FAMILY[0]);
  const [menu, setMenu] = useState(false);
  const [lang, setLang] = useState<"bn" | "en">("bn");
  const [taken, setTaken] = useState<Record<number, boolean>>({ 1: true, 2: true });
  const done = MEDS.filter((m) => taken[m.id]).length;
  const dash = (done / MEDS.length) * 94;
  const soon = () => toast("এই ফিচারটি বিল্ড ফেজে আসবে");

  return (
    <>
      <div className="top" style={{ position: "relative" }}>
        <button className="who" onClick={() => setMenu(!menu)} aria-expanded={menu}>
          <div className="av" style={{ fontSize: who.init.length > 1 ? 11 : 16 }}>{who.init}</div>
          <div>
            <b>{who.name}র জন্য ▾</b>
            <small>শুভ সন্ধ্যা, তানভীর</small>
          </div>
        </button>
        <div className="row" style={{ gap: 6 }}>
          <button className={"pill" + (lang === "bn" ? " on" : "")} onClick={() => setLang("bn")}>বাং</button>
          <button className={"pill" + (lang === "en" ? " on" : "")} onClick={() => { setLang("en"); toast("English mode comes in the build phase"); }}>EN</button>
        </div>
        {menu && (
          <div className="menu">
            <div className="small muted" style={{ padding: "4px 8px" }}>কার জন্য দেখছেন?</div>
            {FAMILY.map((f) => (
              <button key={f.id} className={f.id === who.id ? "on" : ""} onClick={() => { setWho(f); setMenu(false); }}>
                <div className="av" style={{ width: 30, height: 30, fontSize: f.init.length > 1 ? 9 : 13 }}>{f.init}</div>
                <div>
                  <b style={{ fontSize: 14 }}>{f.name}</b>
                  <div className="small muted">{bn(f.age)} বছর</div>
                </div>
              </button>
            ))}
            <button onClick={soon}><span className="ic" style={{ width: 30, height: 30, fontSize: 14, background: "var(--s3)" }}>＋</span>সদস্য যোগ করুন</button>
          </div>
        )}
      </div>

      {/* SOS card */}
      <Link href="/triage/" className="card" style={{ display: "block", background: "radial-gradient(120% 140% at 85% 20%,#FF5A6C 0%,#B5172D 55%,#5A0A16 100%)", border: "none", padding: 18, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: -30, top: -30, width: 170, height: 170, borderRadius: "50%", border: "2px solid rgba(255,255,255,.12)" }} />
        <div style={{ position: "absolute", right: 0, top: 0, width: 110, height: 110, borderRadius: "50%", border: "2px solid rgba(255,255,255,.18)" }} />
        <div className="row">
          <div>
            <div style={{ fontSize: 12, opacity: 0.85, fontWeight: 600 }}>জরুরি সাহায্য · ২৪/৭</div>
            <div style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.15 }}>কি হয়েছে বলুন</div>
            <div style={{ fontSize: 13, opacity: 0.9 }}>আমরা সঠিক হাসপাতাল খুঁজে দেব</div>
          </div>
          <div className="sp" />
          <div style={{ width: 74, height: 74, borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center", boxShadow: "0 0 0 8px rgba(255,255,255,.2),0 0 0 16px rgba(255,255,255,.08)" }}>
            <MicIcon color="#E0263D" />
          </div>
        </div>
      </Link>
      <div className="row" style={{ margin: "-4px 14px 12px", gap: 8 }}>
        <a href="tel:999" className="btn r sm" style={{ flex: 1 }}>📞 ৯৯৯ জরুরি</a>
        <a href="tel:16263" className="btn o sm" style={{ flex: 1 }}>📞 ১৬২৬৩ স্বাস্থ্য বাতায়ন</a>
      </div>

      {/* Rog Radar */}
      <Link href="/dengue/" className="card" style={{ display: "block", background: "linear-gradient(90deg,#3A2A10,#1C1A10)", borderColor: "#5A4318", padding: "11px 14px" }}>
        <div className="row">
          <span className="ic" style={{ background: "#5A4318", width: 34, height: 34, fontSize: 16 }}>📡</span>
          <div>
            <div style={{ fontWeight: 700, color: "var(--a)", fontSize: 14 }}>রোগ রাডার: মিরপুরে ডেঙ্গু বাড়ছে</div>
            <div className="small muted">এই সপ্তাহে +৩২% · ডেঙ্গু চেক করুন</div>
          </div>
          <div className="sp" />
          <span style={{ color: "var(--a)", fontSize: 20 }}>›</span>
        </div>
      </Link>

      <div className="section-h">কী করতে চান?</div>
      <div className="grid3">
        <Link href="/prescription/" className="tile"><div className="ic" style={{ background: "var(--gd)" }}>📄</div>প্রেসক্রিপশন বুঝুন</Link>
        <button className="tile" onClick={soon}><div className="ic" style={{ background: "var(--bd)" }}>💊</div>ওষুধ স্ক্যান</button>
        <button className="tile" onClick={soon}><div className="ic" style={{ background: "var(--pd)" }}>🩺</div>ডাক্তার খুঁজুন</button>
        <Link href="/dengue/" className="tile"><div className="ic" style={{ background: "var(--ad)" }}>🦟</div>ডেঙ্গু চেক</Link>
        <button className="tile" onClick={soon}><div className="ic" style={{ background: "var(--rd)" }}>🩸</div>রক্ত দরকার</button>
        <button className="tile" onClick={soon}><div className="ic" style={{ background: "var(--s3)" }}>📘</div>রোগ গাইড</button>
      </div>

      {/* Today's medicines */}
      <div className="card">
        <div className="row" style={{ marginBottom: 6 }}>
          <div>
            <b style={{ fontSize: 15 }}>আজকের ওষুধ</b>
            <div className="small muted">{done === MEDS.length ? "সব খাওয়া হয়েছে, দারুণ! 🎉" : "খেলে টিক দিন"}</div>
          </div>
          <div className="sp" />
          <svg width="46" height="46" viewBox="0 0 36 36" aria-label={`${done} of ${MEDS.length} taken`}>
            <circle cx="18" cy="18" r="15" fill="none" stroke="#22362F" strokeWidth="4" />
            <circle cx="18" cy="18" r="15" fill="none" stroke="#22D39B" strokeWidth="4" strokeDasharray={`${dash} 94`} strokeLinecap="round" transform="rotate(-90 18 18)" style={{ transition: "stroke-dasharray .4s" }} />
            <text x="18" y="22" textAnchor="middle" fontSize="10" fill="#ECF4F1" fontWeight="700">{bn(done)}/{bn(MEDS.length)}</text>
          </svg>
        </div>
        {MEDS.map((m) => (
          <div key={m.id} className="row" style={{ padding: "8px 0", borderTop: "1px solid var(--line)" }}>
            <span style={{ fontSize: 18 }}>{m.icon}</span>
            <div>
              <b style={{ fontSize: 14 }}>{m.name}</b>{" "}
              {m.abx && <span className="chip a" style={{ fontSize: 10, padding: "1px 7px" }}>অ্যান্টিবায়োটিক</span>}
              <div style={{ fontSize: 11.5 }} className="muted">{m.note}</div>
            </div>
            <div className="sp" />
            <button className={"chip" + (taken[m.id] ? "" : " n")} onClick={() => setTaken({ ...taken, [m.id]: !taken[m.id] })} aria-pressed={!!taken[m.id]}>
              {taken[m.id] ? "✓ খেয়েছি" : "বাকি"}
            </button>
          </div>
        ))}
      </div>
      <div className="row" style={{ justifyContent: "center", paddingBottom: 8 }}><span className="demo">ডেমো ডেটা · Static prototype</span></div>
    </>
  );
}
