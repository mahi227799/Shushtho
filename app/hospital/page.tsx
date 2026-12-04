"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Disclaimer, LangSwitch, Phone, useToast } from "@/components/Phone";
import { Tilt } from "@/components/Fx";
import { useLang } from "@/lib/i18n";
import { I } from "@/components/Icon";
import { HospSearch } from "@/components/HospSearch";

type Traffic = "light" | "mid" | "heavy";
const TRAFFIC: { id: Traffic; bn: string; en: string }[] = [
  { id: "light", bn: "হালকা", en: "Light" },
  { id: "mid", bn: "মাঝারি", en: "Medium" },
  { id: "heavy", bn: "বেশি", en: "Heavy" },
];

/* Demo data: ETAs per traffic level are hard-coded. */
const ETA = {
  A: { light: 12, mid: 18, heavy: 31 },
  B: { light: 17, mid: 26, heavy: 44 },
  C: { light: 4, mid: 6, heavy: 11 },
};

const W = 400, H = 360;
const ROUTE = [[130, 290], [160, 245], [250, 215], [285, 170], [340, 125]];
const MAP_H = 300;

/* Where a map point lands on screen. The map plane is tilted with one CSS 3D transform
   (rotateX 52deg, scale 1.15, up 30px, perspective 700px, see .map3d in globals.css). The pins sit in a
   flat layer above it and are placed with the same maths, so no nested 3D (preserve-3d) is needed:
   that nesting is what phone browsers such as Safari on iPhone fail to draw. */
function project(x: number, y: number, mw: number, tilt: boolean) {
  const pw = mw * 1.2, ph = MAP_H * 1.2, pl = -0.1 * mw, pt = -0.06 * MAP_H;
  const px = (x / W) * pw, py = (y / H) * ph;
  if (!tilt) return { left: pl + px, top: pt + py };
  const a = (52 * Math.PI) / 180, s = 1.15, lift = -30, persp = 700;
  const x2 = s * (px - 0.5 * pw), y2 = s * (py - 0.6 * ph + lift);
  const X = pl + 0.5 * pw + x2, Y = pt + 0.6 * ph + y2 * Math.cos(a), Z = y2 * Math.sin(a);
  const f = persp / (persp - Z);
  return { left: mw / 2 + (X - mw / 2) * f, top: MAP_H / 2 + (Y - MAP_H / 2) * f };
}

export default function Hospital() {
  return (
    <Phone tab="sos" nav={false}>
      <HospitalBody />
    </Phone>
  );
}

function HospitalBody() {
  const toast = useToast();
  const { t, n, money } = useLang();
  const [traffic, setTraffic] = useState<Traffic>("mid");
  const [is3d, setIs3d] = useState(true);
  const [sheet, setSheet] = useState<null | "alert" | "sent">(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState<string | null>(null);
  const toSearch = () => { searchRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); setTimeout(() => searchRef.current?.querySelector("input")?.focus({ preventScroll: true }), 450); };
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("q");
    setQ(v ?? "");
    if (v !== null) setTimeout(toSearch, 350);
  }, []);
  const [mw, setMw] = useState(0);
  useEffect(() => {
    const el = mapRef.current;
    if (!el) return;
    const fit = () => setMw(el.clientWidth);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const pin = (x: number, y: number) => ({ ...project(x, y, mw, is3d), opacity: mw ? 1 : 0 });
  const etaA = ETA.A[traffic];
  const trafficColor = traffic === "heavy" ? "#FF4D61" : traffic === "mid" ? "#FFB547" : "#22D39B";
  const d = ROUTE.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");

  return (
    <>
      {/* 3D map */}
      <div ref={mapRef} className={"map3d" + (is3d ? " is3d" : "")}>
        <div className="map-plane">
          <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#12201c" strokeWidth="1" /></pattern>
            </defs>
            <rect width={W} height={H} fill="url(#grid)" />
            <path d="M0 210 Q120 150 200 190 T400 160 L400 200 Q300 230 200 230 T0 250Z" fill="#0d2a33" opacity=".8" />
            <g stroke="#1B2C27" strokeWidth="16" fill="none" strokeLinecap="round">
              <path d="M-10 300 L410 230" /><path d="M70 -10 L190 370" /><path d="M260 -10 L340 370" /><path d="M-10 110 L410 80" />
            </g>
            <g stroke="#15241F" strokeWidth="7" fill="none">
              <path d="M-10 170 L410 150" /><path d="M210 -10 L190 370" /><path d="M-10 345 L410 320" /><path d="M120 -10 L60 370" />
            </g>
            {[[40, 30, 26, 18], [300, 30, 34, 22], [20, 200, 30, 20], [350, 260, 30, 26], [230, 290, 22, 18], [100, 120, 20, 16]].map(([x, y, w, h], i) => (
              <rect key={i} x={x} y={y} width={w} height={h} rx="3" fill="#13231f" stroke="#1c312b" />
            ))}
            <path d={d} stroke={trafficColor} strokeOpacity=".35" strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ transition: "stroke .4s" }} />
            <path d={d} stroke="#22D39B" strokeOpacity=".25" strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path className="route" d={d} stroke="#22D39B" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <circle className="pulse-dot" cx="130" cy="290" r="12" fill="#5AB8FF" />
            <circle cx="130" cy="290" r="8" fill="#5AB8FF" stroke="#08110F" strokeWidth="3" />
          </svg>
        </div>
        <div className="map-pins">
          <div className="pin" style={pin(340, 125)}>
            <span className="lbl" style={{ color: "var(--g)" }}>A · {n(etaA)} {t("মি", "min")}</span>
            <div className="head" style={{ background: "linear-gradient(135deg,#2BE3A8,#0FA97A)", boxShadow: "0 0 18px rgba(34,211,155,.7)" }}><b style={{ color: "#04221A" }}><I n="hospital" /></b></div>
          </div>
          <div className="pin" style={pin(70, 180)}>
            <span className="lbl">B · {n(ETA.B[traffic])} {t("মি", "min")}</span>
            <div className="head" style={{ background: "#1E6B52" }}><b><I n="hospital" /></b></div>
          </div>
          <div className="pin" style={pin(175, 330)}>
            <span className="lbl muted">C · {t("CT নেই", "no CT")}</span>
            <div className="head" style={{ background: "#3A4A45" }}><b>✚</b></div>
          </div>
          <div className="pin" style={pin(130, 282)}>
            <span className="lbl" style={{ color: "var(--b)" }}>{t("আপনি", "You")}</span>
          </div>
        </div>

        <div style={{ position: "absolute", top: 14, left: 14, right: 14 }} className="row">
          <Link href="/triage/" className="back glass" aria-label={t("ফিরে যান", "Go back")}>‹</Link>
          <div className="glass" style={{ border: "1px solid var(--line)", borderRadius: 14, padding: "6px 12px", flex: 1, minWidth: 0 }}>
            <b style={{ fontSize: 16 }}>{t("ঠিক হাসপাতাল", "Thik Hospital")}</b>
            <div className="muted" style={{ fontSize: 11 }}>{t("স্ট্রোক · দরকার CT + নিউরোলজিস্ট", "Stroke · needs CT + neurologist")}</div>
          </div>
          <button className="back glass" onClick={toSearch} aria-label={t("হাসপাতাল বা টেস্ট খুঁজুন", "Search a hospital or a test")}><I n="search" size={18} /></button>
          <LangSwitch compact />
        </div>
        <button className="pill glass" style={{ position: "absolute", left: 14, bottom: 12, color: "var(--t)" }} onClick={() => setIs3d(!is3d)}>
          {is3d ? "2D" : "3D"}
        </button>
        <span className="demo" style={{ position: "absolute", right: 12, bottom: 14 }}>{t("ডেমো ডেটা", "Demo data")}</span>
      </div>

      {/* Traffic */}
      <div className="row" style={{ padding: "12px 14px 10px", gap: 8 }}>
        <b className="muted" style={{ fontSize: 13 }}>{t("ট্রাফিক", "Traffic")}</b>
        {TRAFFIC.map((x) => (
          <button key={x.id} className={"pill" + (traffic === x.id ? (x.id === "heavy" ? " on-r" : x.id === "mid" ? " on-a" : " on") : "")} onClick={() => setTraffic(x.id)}>
            {t(x.bn, x.en)}
          </button>
        ))}
        <div className="sp" />
        <span style={{ fontSize: 11, color: "var(--g)" }}>● {t("লাইভ", "Live")}</span>
      </div>

      {/* Best match */}
      <div style={{ margin: "0 14px 12px" }}>
        <Tilt max={7} className="card" style={{ margin: 0, border: "1.5px solid var(--g)", boxShadow: "0 0 0 4px rgba(34,211,155,.08),0 12px 30px rgba(0,0,0,.4)" }}>
          <div className="row z1">
            <div style={{ minWidth: 0 }}>
              <span className="chip">★ {t("সেরা মিল", "Best match")} · A</span>
              <div style={{ fontSize: 18, fontWeight: 700, marginTop: 6 }}>{t("সেবা নিউরো হাসপাতাল", "Sheba Neuro Hospital")}</div>
              <div className="muted small">{t("আগারগাঁও · ৬.২ কিমি · আপডেট ৪ মিনিট আগে", "Agargaon · 6.2 km · updated 4 min ago")}</div>
            </div>
            <div className="sp" />
            <div style={{ textAlign: "center" }}>
              <div key={etaA} className="fade-in" style={{ fontSize: 40, fontWeight: 700, color: "var(--g)", lineHeight: 1, textShadow: "0 0 18px rgba(34,211,155,.5)" }}>{n(etaA)}</div>
              <div className="muted" style={{ fontSize: 11 }}>{t("মিনিট", "min")}</div>
            </div>
          </div>
          <div className="z1" style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "10px 0" }}>
            <span className="chip">CT ✓</span><span className="chip">{t("নিউরোলজিস্ট ডিউটিতে", "Neurologist on duty")}</span><span className="chip">{t("ICU ২ বেড", "ICU 2 beds")}</span>
          </div>
          <div className="muted small z1" style={{ marginBottom: 4 }}>{t(`কেন: CT আর নিউরোলজিস্ট দুটোই আছে, ${n(etaA)} মিনিটে পৌঁছানো যাবে`, `Why: has both CT and a neurologist, reachable in ${etaA} min`)}</div>
          <div className="muted small z1" style={{ marginBottom: 10 }}>{t("জরুরি ভর্তি আনুমানিক ", "Emergency admission about ")}{money(8000)}{t(" থেকে ", " to ")}{money(15000)}</div>
          <button className="btn g z1" onClick={() => setSheet("alert")}><I n="bellring" /> {t("ER কে আগে জানান", "Pre-alert the ER")}</button>
        </Tilt>
      </div>

      <div className="card" style={{ padding: "11px 14px" }}>
        <div className="row">
          <div>
            <b style={{ fontSize: 14 }}>B · {t("রূপনগর জেনারেল", "Rupnagar General")}</b>
            <div style={{ marginTop: 4, display: "flex", gap: 5 }}><span className="chip">CT ✓</span><span className="chip a">{t("নিউরো ৪০ মিনিটে", "Neuro in 40 min")}</span></div>
          </div>
          <div className="sp" />
          <b style={{ fontSize: 22 }}>{n(ETA.B[traffic])}<small className="muted" style={{ fontSize: 11 }}> {t("মি", "min")}</small></b>
        </div>
      </div>

      <div className="card" style={{ padding: "10px 14px", opacity: 0.6, borderStyle: "dashed" }}>
        <div style={{ fontSize: 13 }}><b>C · {t("পল্লবী ক্লিনিক", "Pallabi Clinic")} · {n(ETA.C[traffic])} {t("মিনিট", "min")}</b></div>
        <div className="muted small">{t("সবচেয়ে কাছে, কিন্তু CT নেই। স্ট্রোকের জন্য উপযুক্ত নয়।", "Closest, but has no CT. Not suitable for stroke.")}</div>
      </div>

      <div className="row" style={{ padding: "0 14px", gap: 8 }}>
        <button className="btn o sm" style={{ flex: 1 }} onClick={() => toast(t("৩টি যাচাই করা অ্যাম্বুলেন্স কাছে আছে (ডেমো)", "3 verified ambulances nearby (demo)"))}><I n="ambulance" /> {t("অ্যাম্বুলেন্স", "Ambulance")}</button>
        <button className="btn o sm" style={{ flex: 1 }} onClick={() => toast(t("লোকেশন পরিবারকে পাঠানো হয়েছে (ডেমো)", "Location sent to family (demo)"))}><I n="pin" /> {t("শেয়ার", "Share")}</button>
        <a href="tel:999" className="btn r sm" style={{ flex: 1 }}><I n="phone" /> {t("৯৯৯", "999")}</a>
        <a href="tel:16263" className="btn o sm" style={{ flex: 1 }}><I n="phone" /> {t("১৬২৬৩", "16263")}</a>
      </div>
      <div style={{ height: 12 }} />
      {q !== null && <HospSearch ref={searchRef} key={q} initialQ={q} />}
      <Disclaimer />

      {sheet && <div className="scrim" onClick={() => setSheet(null)} />}
      {sheet === "alert" && (
        <div className="sheet" role="dialog" aria-label="ER Pre-Alert">
          <div className="grab" />
          <b style={{ fontSize: 18 }}>{t("সেবা নিউরো হাসপাতালকে জানাবো?", "Alert Sheba Neuro Hospital?")}</b>
          <div className="muted small" style={{ margin: "4px 0 12px" }}>{t("এই তথ্য ER টিমের কাছে যাবে, যাতে তারা CT প্রস্তুত রাখে।", "This goes to the ER team so they can get the CT ready.")}</div>
          <div className="card" style={{ margin: "0 0 14px", background: "var(--s2)" }}>
            {[
              [t("রোগী", "Patient"), t("পুরুষ, ৬৪", "Male, 64")],
              [t("লক্ষণ", "Symptoms"), t("মুখ বেঁকে যাওয়া + ডান হাত দুর্বল", "Face drooping + right arm weak")],
              [t("শুরু", "Started"), t("২০ মিনিট আগে", "20 min ago")],
              ["ETA", `${n(etaA)} ${t("মিনিট", "min")}`],
            ].map(([k, v]) => (
              <div key={k} className="row" style={{ padding: "5px 0", fontSize: 14 }}>
                <span className="muted" style={{ width: 72 }}>{k}</span><b>{v}</b>
              </div>
            ))}
          </div>
          <button className="btn g" onClick={() => { navigator.vibrate?.(60); setSheet("sent"); }}>{t("পাঠান", "Send")}</button>
          <button className="btn o" style={{ marginTop: 8 }} onClick={() => setSheet(null)}>{t("বাতিল", "Cancel")}</button>
        </div>
      )}
      {sheet === "sent" && (
        <div className="sheet" role="dialog" aria-label="Pre-Alert sent" style={{ textAlign: "center" }}>
          <div className="grab" />
          <div style={{ width: 76, height: 76, borderRadius: "50%", background: "var(--gd)", border: "2px solid var(--g)", display: "grid", placeItems: "center", fontSize: 36, margin: "4px auto 10px", boxShadow: "0 0 30px rgba(34,211,155,.5)", animation: "corePulse 1.6s ease-in-out infinite" }}>✓</div>
          <b style={{ fontSize: 20 }}>{t("হাসপাতাল জানে আপনি আসছেন", "The hospital knows you're coming")}</b>
          <div className="muted" style={{ margin: "4px 0 14px" }}>ETA {n(etaA)} {t("মিনিট · CT টিম প্রস্তুত হচ্ছে", "min · CT team getting ready")}</div>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn o sm" style={{ flex: 1 }} onClick={() => toast(t("অ্যাম্বুলেন্স খোঁজা হচ্ছে (ডেমো)", "Finding an ambulance (demo)"))}><I n="ambulance" /> {t("অ্যাম্বুলেন্স", "Ambulance")}</button>
            <button className="btn o sm" style={{ flex: 1 }} onClick={() => toast(t("পরিবারকে ট্রিপ শেয়ার করা হয়েছে (ডেমো)", "Trip shared with family (demo)"))}><I n="users" /> {t("পরিবারকে জানান", "Tell family")}</button>
          </div>
          <Link href="/partner/" className="btn g" style={{ marginTop: 10 }}>{t("হাসপাতাল কী দেখছে →", "See what the hospital sees →")}</Link>
          <div className="disclaimer">{t("চিন্তা করবেন না, আমরা পথ দেখাচ্ছি", "Don't worry, we're showing the way")}</div>
        </div>
      )}
    </>
  );
}
