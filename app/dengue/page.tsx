"use client";

import Link from "next/link";
import { useState } from "react";
import { ListenButton, Phone, TopBack } from "@/components/Phone";
import { bn, tk } from "@/lib/bn";

const SIGNS = [
  { id: "vomit", icon: "🤮", label: "বারবার বমি" },
  { id: "pain", icon: "😣", label: "পেটে তীব্র ব্যথা" },
  { id: "bleed", icon: "🩸", label: "মাড়ি বা নাক দিয়ে রক্ত" },
  { id: "drowsy", icon: "😴", label: "অস্থিরতা বা ঝিমুনি" },
  { id: "cold", icon: "🥶", label: "হাত-পা ঠান্ডা হয়ে যাওয়া" },
];

/* Demo data: platelet readings from report photos */
const PLATELETS = [165000, 148000, 121000, 96000, 82000];

export default function Dengue() {
  const [day, setDay] = useState(4);
  const [ans, setAns] = useState<Record<string, boolean>>({ vomit: true, pain: true });
  const [glasses, setGlasses] = useState(6);
  const warn = Object.values(ans).some(Boolean);
  const risky = day >= 3 && day <= 7;

  const max = 180000, min = 0, W = 330, H = 70;
  const pts = PLATELETS.map((v, i) => [(i / (PLATELETS.length - 1)) * W, H - ((v - min) / (max - min)) * H] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(0)} ${y.toFixed(0)}`).join(" ");
  const limitY = H - (100000 / max) * H;

  return (
    <Phone tab="home">
      <TopBack title="ডেঙ্গু শিল্ড" right={<ListenButton />} />

      <div className="card" style={{ textAlign: "center", padding: 16 }}>
        <div className="muted" style={{ fontSize: 13 }}>জ্বরের কত দিন? (চাপ দিয়ে বদলান)</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 7, margin: "10px 0", alignItems: "center" }}>
          {[1, 2, 3, 4, 5, 6, 7].map((d) => {
            const cur = d === day, crit = d >= 3;
            return (
              <button key={d} onClick={() => setDay(d)} aria-pressed={cur}
                style={{ width: cur ? 44 : 36, height: cur ? 52 : 44, borderRadius: cur ? 14 : 12, display: "grid", placeItems: "center", fontWeight: cur ? 700 : 500, fontSize: cur ? 20 : 15, transition: "all .2s",
                  background: cur ? (crit ? "var(--r)" : "var(--g)") : crit ? "var(--ad)" : "var(--s2)",
                  color: cur ? (crit ? "#fff" : "#04221A") : crit ? "var(--a)" : "var(--m)",
                  boxShadow: cur ? `0 0 20px ${crit ? "rgba(255,77,97,.6)" : "rgba(34,211,155,.5)"}` : "none" }}>
                {bn(d)}
              </button>
            );
          })}
        </div>
        <div className="small" style={{ color: risky ? "var(--a)" : "var(--m)" }}>
          {risky ? "দিন ৩ থেকে ৭: সবচেয়ে ঝুঁকির সময়। জ্বর কমলেও সাবধান।" : "প্রথম ২ দিন: বিশ্রাম, পানি, শুধু প্যারাসিটামল।"}
        </div>
      </div>

      {warn ? (
        <div key="warn" className="card fade-in" style={{ background: "radial-gradient(120% 140% at 90% 0%,#FF5A6C,#8A1022)", border: "none" }}>
          <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.9 }}>⚠ সতর্ক সংকেত পাওয়া গেছে</div>
          <div style={{ fontSize: 21, fontWeight: 700, margin: "4px 0 8px" }}>এখনই হাসপাতালে যান</div>
          <Link href="/hospital/" className="btn w sm">ডেঙ্গু বেড আছে এমন হাসপাতাল →</Link>
        </div>
      ) : (
        <div key="ok" className="card fade-in" style={{ background: "linear-gradient(135deg,#0B3B2E,#112A23)", borderColor: "#1E6B52" }}>
          <div className="row">
            <span className="ic" style={{ background: "var(--gd)" }}>✓</span>
            <div>
              <b style={{ color: "var(--g)" }}>আজ কোনো সতর্ক সংকেত নেই</b>
              <div className="muted small">পানি খান, বিশ্রাম নিন। কাল আবার চেক করুন।</div>
            </div>
          </div>
        </div>
      )}

      <div className="section-h" style={{ fontSize: 14 }}>আজকের চেকলিস্ট</div>
      <div className="card" style={{ padding: "4px 14px" }}>
        {SIGNS.map((s, i) => (
          <div key={s.id} className="row" style={{ padding: "8px 0", borderBottom: i < SIGNS.length - 1 ? "1px solid var(--line)" : "none" }}>
            <span>{s.icon}</span>
            <span style={{ fontSize: 14 }}>{s.label}</span>
            <div className="sp" />
            <button className={"chip " + (ans[s.id] ? "r" : "n")} onClick={() => setAns({ ...ans, [s.id]: true })} aria-pressed={!!ans[s.id]}>হ্যাঁ</button>
            <button className={"chip " + (!ans[s.id] ? "" : "n")} onClick={() => setAns({ ...ans, [s.id]: false })} aria-pressed={!ans[s.id]}>না</button>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="row">
          <b style={{ fontSize: 14 }}>প্লেটলেট</b>
          <span className="muted small">রিপোর্টের ছবি থেকে</span>
          <div className="sp" />
          <span className="chip r">↓ {tk(PLATELETS[PLATELETS.length - 1])}</span>
        </div>
        <svg width="100%" height="96" viewBox={`-6 -6 ${W + 12} ${H + 22}`} style={{ marginTop: 6, display: "block" }}>
          <defs>
            <linearGradient id="gr" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#FF4D61" stopOpacity=".35" /><stop offset="1" stopColor="#FF4D61" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${line} L${W} ${H} L0 ${H}Z`} fill="url(#gr)" />
          <line x1="0" y1={limitY} x2={W} y2={limitY} stroke="#FFB547" strokeDasharray="4 4" />
          <text x={W} y={limitY - 4} textAnchor="end" fontSize="9" fill="#FFB547">১,০০,০০০ সীমা</text>
          <path d={line} stroke="#FF4D61" strokeWidth="3" fill="none" />
          {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === pts.length - 1 ? 4.5 : 3} fill="#FF4D61" />)}
          {pts.map(([x], i) => <text key={"t" + i} x={x} y={H + 14} textAnchor="middle" fontSize="9" fill="#8DA29B">দিন {bn(i + 1)}</text>)}
        </svg>
      </div>

      <div className="card" style={{ padding: "11px 14px" }}>
        <div className="row">
          <span>💧</span>
          <b style={{ fontSize: 14 }}>পানি / ORS আজ</b>
          <div className="sp" />
          <div className="stepper">
            <button onClick={() => setGlasses(Math.max(0, glasses - 1))} aria-label="কমান">−</button>
            <span style={{ color: "var(--b)", fontWeight: 700, minWidth: 70, textAlign: "center" }}>{bn(glasses)} / ১০ গ্লাস</span>
            <button onClick={() => setGlasses(Math.min(10, glasses + 1))} aria-label="বাড়ান">+</button>
          </div>
        </div>
        <div className="bar" style={{ marginTop: 8 }}><b style={{ width: `${glasses * 10}%`, background: "linear-gradient(90deg,#5AB8FF,#22D39B)" }} /></div>
      </div>
      <div className="disclaimer">সূত্র: DGHS জাতীয় ডেঙ্গু গাইডলাইন · এটি তথ্যের জন্য, ডাক্তারের পরামর্শের বিকল্প নয়</div>
    </Phone>
  );
}
