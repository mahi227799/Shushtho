"use client";

import Link from "next/link";
import { useState } from "react";
import { Phone, useToast } from "@/components/Phone";
import { bn, tk } from "@/lib/bn";

type Traffic = "light" | "mid" | "heavy";
const TRAFFIC: { id: Traffic; label: string }[] = [
  { id: "light", label: "হালকা" },
  { id: "mid", label: "মাঝারি" },
  { id: "heavy", label: "বেশি" },
];

/* Demo data: ETAs per traffic level are hard-coded. */
const ETA = {
  A: { light: 12, mid: 18, heavy: 31 },
  B: { light: 17, mid: 26, heavy: 44 },
  C: { light: 4, mid: 6, heavy: 11 },
};

export default function Hospital() {
  return (
    <Phone tab="sos" nav={false}>
      <HospitalBody />
    </Phone>
  );
}

function HospitalBody() {
  const toast = useToast();
  const [traffic, setTraffic] = useState<Traffic>("mid");
  const [sheet, setSheet] = useState<null | "alert" | "sent">(null);
  const etaA = ETA.A[traffic];

  return (
    <>
      {/* Map */}
      <div style={{ height: 300, position: "relative", background: "#0D1A17", overflow: "hidden" }}>
        <svg width="100%" height="300" viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0 }}>
          <g stroke="#1B2C27" strokeWidth="14" fill="none">
            <path d="M-10 230 L400 170" /><path d="M60 -10 L170 310" /><path d="M250 -10 L330 310" /><path d="M-10 90 L400 60" />
          </g>
          <g stroke="#15241F" strokeWidth="6" fill="none">
            <path d="M-10 140 L400 120" /><path d="M200 -10 L180 310" /><path d="M-10 280 L400 250" />
          </g>
          <path d="M120 245 L150 205 L245 180 L275 140 L330 105" stroke={traffic === "heavy" ? "#FF4D61" : traffic === "mid" ? "#FFB547" : "#22D39B"} strokeOpacity=".35" strokeWidth="12" fill="none" strokeLinecap="round" />
          <path className="route" d="M120 245 L150 205 L245 180 L275 140 L330 105" stroke="#22D39B" strokeWidth="6" fill="none" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 6px #22D39B)" }} />
          <circle className="pulse-dot" cx="120" cy="245" r="10" fill="#5AB8FF" />
          <circle cx="120" cy="245" r="9" fill="#5AB8FF" stroke="#08110F" strokeWidth="3" />
          <circle cx="160" cy="272" r="8" fill="#3A4A45" />
          <circle cx="60" cy="150" r="8" fill="#1E6B52" />
          <circle cx="330" cy="105" r="12" fill="#22D39B" stroke="#08110F" strokeWidth="3" />
          <text x="330" y="109" textAnchor="middle" fontSize="11" fontWeight="700" fill="#04221A">A</text>
          <text x="60" y="154" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ECF4F1">B</text>
        </svg>
        <div style={{ position: "absolute", top: 16, left: 14, right: 14 }} className="row">
          <Link href="/triage/" className="back" aria-label="ফিরে যান" style={{ background: "rgba(17,28,25,.9)" }}>‹</Link>
          <div style={{ background: "rgba(17,28,25,.92)", border: "1px solid var(--line)", borderRadius: 14, padding: "6px 12px" }}>
            <b style={{ fontSize: 16 }}>ঠিক হাসপাতাল</b>
            <div className="muted" style={{ fontSize: 11 }}>স্ট্রোক · দরকার CT + নিউরোলজিস্ট</div>
          </div>
        </div>
        <span style={{ position: "absolute", left: 92, top: 262, fontSize: 11, color: "#5AB8FF", fontWeight: 700 }}>আপনি · মিরপুর ১০</span>
        <span style={{ position: "absolute", left: 172, top: 280, fontSize: 10 }} className="muted">C · CT নেই</span>
        <span className="demo" style={{ position: "absolute", right: 12, bottom: 10 }}>ডেমো ডেটা</span>
      </div>

      {/* Traffic */}
      <div className="row" style={{ padding: "12px 14px 10px", gap: 8 }}>
        <b className="muted" style={{ fontSize: 13 }}>ট্রাফিক</b>
        {TRAFFIC.map((t) => (
          <button key={t.id} className={"pill" + (traffic === t.id ? (t.id === "heavy" ? " on-r" : t.id === "mid" ? " on-a" : " on") : "")} onClick={() => setTraffic(t.id)}>
            {t.label}
          </button>
        ))}
        <div className="sp" />
        <span style={{ fontSize: 11, color: "var(--g)" }}>● লাইভ</span>
      </div>

      {/* Best match */}
      <div className="card" style={{ border: "1.5px solid var(--g)", boxShadow: "0 0 0 4px rgba(34,211,155,.08),0 12px 30px rgba(0,0,0,.4)" }}>
        <div className="row">
          <div>
            <span className="chip">★ সেরা মিল · A</span>
            <div style={{ fontSize: 18, fontWeight: 700, marginTop: 6 }}>সেবা নিউরো হাসপাতাল</div>
            <div className="muted small">আগারগাঁও · ৬.২ কিমি · আপডেট ৪ মিনিট আগে</div>
          </div>
          <div className="sp" />
          <div style={{ textAlign: "center" }}>
            <div key={etaA} className="fade-in" style={{ fontSize: 38, fontWeight: 700, color: "var(--g)", lineHeight: 1 }}>{bn(etaA)}</div>
            <div className="muted" style={{ fontSize: 11 }}>মিনিট</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "10px 0" }}>
          <span className="chip">CT ✓</span><span className="chip">নিউরোলজিস্ট ডিউটিতে</span><span className="chip">ICU ২ বেড</span>
        </div>
        <div className="muted small" style={{ marginBottom: 4 }}>কেন: CT আর নিউরোলজিস্ট দুটোই আছে, {bn(etaA)} মিনিটে পৌঁছানো যাবে</div>
        <div className="muted small" style={{ marginBottom: 10 }}>জরুরি ভর্তি আনুমানিক ৳{tk(8000)} থেকে ৳{tk(15000)}</div>
        <button className="btn g" onClick={() => setSheet("alert")}>🔔 ER কে আগে জানান</button>
      </div>

      <div className="card" style={{ padding: "11px 14px" }}>
        <div className="row">
          <div>
            <b style={{ fontSize: 14 }}>B · রূপনগর জেনারেল</b>
            <div style={{ marginTop: 4, display: "flex", gap: 5 }}><span className="chip">CT ✓</span><span className="chip a">নিউরো ৪০ মিনিটে</span></div>
          </div>
          <div className="sp" />
          <b style={{ fontSize: 22 }}>{bn(ETA.B[traffic])}<small className="muted" style={{ fontSize: 11 }}> মি</small></b>
        </div>
      </div>

      <div className="card" style={{ padding: "10px 14px", opacity: 0.6, borderStyle: "dashed" }}>
        <div style={{ fontSize: 13 }}><b>C · পল্লবী ক্লিনিক · {bn(ETA.C[traffic])} মিনিট</b></div>
        <div className="muted small">সবচেয়ে কাছে, কিন্তু CT নেই। স্ট্রোকের জন্য উপযুক্ত নয়।</div>
      </div>

      <div className="row" style={{ padding: "0 14px", gap: 8 }}>
        <button className="btn o sm" style={{ flex: 1 }} onClick={() => toast("🚑 ৩টি যাচাই করা অ্যাম্বুলেন্স কাছে আছে (ডেমো)")}>🚑 অ্যাম্বুলেন্স</button>
        <button className="btn o sm" style={{ flex: 1 }} onClick={() => toast("📍 লোকেশন পরিবারকে পাঠানো হয়েছে (ডেমো)")}>📍 শেয়ার</button>
        <a href="tel:999" className="btn r sm" style={{ flex: 1 }}>📞 ৯৯৯</a>
      </div>
      <div className="disclaimer" style={{ paddingTop: 12 }}>এটি তথ্যের জন্য, ডাক্তারের পরামর্শের বিকল্প নয়</div>

      {sheet && <div className="scrim" onClick={() => setSheet(null)} />}
      {sheet === "alert" && (
        <div className="sheet" role="dialog" aria-label="ER Pre-Alert">
          <div className="grab" />
          <b style={{ fontSize: 18 }}>সেবা নিউরো হাসপাতালকে জানাবো?</b>
          <div className="muted small" style={{ margin: "4px 0 12px" }}>এই তথ্য ER টিমের কাছে যাবে, যাতে তারা CT প্রস্তুত রাখে।</div>
          <div className="card" style={{ margin: "0 0 14px", background: "var(--s2)" }}>
            {[
              ["রোগী", "পুরুষ, ৬৪"],
              ["লক্ষণ", "মুখ বেঁকে যাওয়া + ডান হাত দুর্বল"],
              ["শুরু", "২০ মিনিট আগে"],
              ["ETA", `${bn(etaA)} মিনিট`],
            ].map(([k, v]) => (
              <div key={k} className="row" style={{ padding: "5px 0", fontSize: 14 }}>
                <span className="muted" style={{ width: 60 }}>{k}</span><b>{v}</b>
              </div>
            ))}
          </div>
          <button className="btn g" onClick={() => setSheet("sent")}>পাঠান</button>
          <button className="btn o" style={{ marginTop: 8 }} onClick={() => setSheet(null)}>বাতিল</button>
        </div>
      )}
      {sheet === "sent" && (
        <div className="sheet" role="dialog" aria-label="Pre-Alert sent" style={{ textAlign: "center" }}>
          <div className="grab" />
          <div style={{ width: 72, height: 72, borderRadius: "50%", background: "var(--gd)", border: "2px solid var(--g)", display: "grid", placeItems: "center", fontSize: 34, margin: "4px auto 10px", boxShadow: "0 0 30px rgba(34,211,155,.5)" }}>✓</div>
          <b style={{ fontSize: 20 }}>হাসপাতাল জানে আপনি আসছেন</b>
          <div className="muted" style={{ margin: "4px 0 14px" }}>ETA {bn(etaA)} মিনিট · CT টিম প্রস্তুত হচ্ছে</div>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn o sm" style={{ flex: 1 }} onClick={() => toast("🚑 অ্যাম্বুলেন্স খোঁজা হচ্ছে (ডেমো)")}>🚑 অ্যাম্বুলেন্স</button>
            <button className="btn o sm" style={{ flex: 1 }} onClick={() => toast("👪 পরিবারকে ট্রিপ শেয়ার করা হয়েছে (ডেমো)")}>👪 পরিবারকে জানান</button>
          </div>
          <Link href="/partner/" className="btn g" style={{ marginTop: 10 }}>হাসপাতাল কী দেখছে →</Link>
          <div className="disclaimer">চিন্তা করবেন না, আমরা পথ দেখাচ্ছি</div>
        </div>
      )}
    </>
  );
}
