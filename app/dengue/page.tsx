"use client";

import Link from "next/link";
import { useState } from "react";
import { Disclaimer, EmergencyCalls, ListenButton, Phone, TopBack } from "@/components/Phone";
import { useLang } from "@/lib/i18n";
import { Tilt } from "@/components/Fx";
import { I } from "@/components/Icon";

const SIGNS = [
  { id: "vomit", icon: "frown", label: "বারবার বমি", en: "Repeated vomiting" },
  { id: "pain", icon: "zap", label: "পেটে তীব্র ব্যথা", en: "Severe belly pain" },
  { id: "bleed", icon: "droplet", label: "মাড়ি বা নাক দিয়ে রক্ত", en: "Bleeding gums or nose" },
  { id: "drowsy", icon: "clock", label: "অস্থিরতা বা ঝিমুনি", en: "Restless or drowsy" },
  { id: "cold", icon: "snow", label: "হাত-পা ঠান্ডা হয়ে যাওয়া", en: "Cold hands and feet" },
];

/* Demo data: platelet readings from report photos */
const PLATELETS = [165000, 148000, 121000, 96000, 82000];

export default function Dengue() {
  const { t, n } = useLang();
  const bn = n;
  const tk = (v: number) => n(v.toLocaleString("en-IN"));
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
      <TopBack title={t("ডেঙ্গু শিল্ড", "Dengue Shield")} right={<ListenButton />} />

      {warn ? (
        <div key="warn" className="card fade-in" style={{ background: "radial-gradient(120% 140% at 90% 0%,#FF5A6C,#8A1022)", border: "none" }}>
          <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.9 }}><I n="warn" /> {t("সতর্ক সংকেত পাওয়া গেছে", "Warning sign found")}</div>
          <div style={{ fontSize: 21, fontWeight: 700, margin: "4px 0 8px" }}>{t("এখনই হাসপাতালে যান", "Go to hospital now")}</div>
          <Link href="/hospital/" className="btn w sm">{t("ডেঙ্গু বেড আছে এমন হাসপাতাল →", "Hospitals with dengue beds →")}</Link>
        </div>
      ) : (
        <div key="ok" className="card fade-in" style={{ background: "linear-gradient(135deg,#0B3B2E,#112A23)", borderColor: "#1E6B52" }}>
          <div className="row">
            <span className="ic tone-green">✓</span>
            <div>
              <b style={{ color: "var(--g)" }}>{t("আজ কোনো সতর্ক সংকেত নেই", "No warning signs today")}</b>
              <div className="muted small">{t("পানি খান, বিশ্রাম নিন। কাল আবার চেক করুন।", "Drink fluids and rest. Check again tomorrow.")}</div>
            </div>
          </div>
        </div>
      )}

      <EmergencyCalls />

      <div className="card" style={{ textAlign: "center", padding: 16 }}>
        <div className="muted" style={{ fontSize: 13 }}>{t("জ্বরের কত দিন? (চাপ দিয়ে বদলান)", "Day of fever? (tap to change)")}</div>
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
          {risky ? t("দিন ৩ থেকে ৭: সবচেয়ে ঝুঁকির সময়। জ্বর কমলেও সাবধান।", "Days 3 to 7 are the riskiest. Stay alert even if the fever drops.") : t("প্রথম ২ দিন: বিশ্রাম, পানি, শুধু প্যারাসিটামল।", "First 2 days: rest, fluids, only paracetamol.")}
        </div>
      </div>

      <div className="section-h" style={{ fontSize: 14 }}>{t("আজকের চেকলিস্ট", "Today's checklist")}</div>
      <div className="card" style={{ padding: "4px 14px" }}>
        {SIGNS.map((s, i) => (
          <div key={s.id} className="row" style={{ padding: "8px 0", borderBottom: i < SIGNS.length - 1 ? "1px solid var(--line)" : "none" }}>
            <span className="ic tone-red" style={{ width: 32, height: 32, borderRadius: 10 }}><I n={s.icon} size={16} /></span>
            <span style={{ fontSize: 14 }}>{t(s.label, s.en)}</span>
            <div className="sp" />
            <button className={"chip " + (ans[s.id] ? "r" : "n")} onClick={() => setAns({ ...ans, [s.id]: true })} aria-pressed={!!ans[s.id]}>{t("হ্যাঁ", "Yes")}</button>
            <button className={"chip " + (!ans[s.id] ? "" : "n")} onClick={() => setAns({ ...ans, [s.id]: false })} aria-pressed={!ans[s.id]}>{t("না", "No")}</button>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="row">
          <b style={{ fontSize: 14 }}>{t("প্লেটলেট", "Platelets")}</b>
          <span className="muted small">{t("রিপোর্টের ছবি থেকে", "from report photos")}</span>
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
          <text x={W} y={limitY - 4} textAnchor="end" fontSize="9" fill="#FFB547">{t("১,০০,০০০ সীমা", "100,000 line")}</text>
          <path d={line} stroke="#FF4D61" strokeWidth="3" fill="none" />
          {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === pts.length - 1 ? 4.5 : 3} fill="#FF4D61" />)}
          {pts.map(([x], i) => <text key={"t" + i} x={x} y={H + 14} textAnchor="middle" fontSize="9" fill="#8DA29B">{t("দিন ", "Day ")}{bn(i + 1)}</text>)}
        </svg>
      </div>

      <div className="card" style={{ padding: "11px 14px" }}>
        <div className="row">
          <span><I n="water" /></span>
          <b style={{ fontSize: 14 }}>{t("পানি / ORS আজ", "Water / ORS today")}</b>
          <div className="sp" />
          <div className="stepper">
            <button onClick={() => setGlasses(Math.max(0, glasses - 1))} aria-label={t("কমান", "Less")}>−</button>
            <span style={{ color: "var(--b)", fontWeight: 700, minWidth: 70, textAlign: "center" }}>{bn(glasses)} / {bn(10)} {t("গ্লাস", "glasses")}</span>
            <button onClick={() => setGlasses(Math.min(10, glasses + 1))} aria-label={t("বাড়ান", "More")}>+</button>
          </div>
        </div>
        <div className="bar" style={{ marginTop: 8 }}><b style={{ width: `${glasses * 10}%`, background: "linear-gradient(90deg,#5AB8FF,#22D39B)" }} /></div>
      </div>
      <Disclaimer source={["DGHS জাতীয় ডেঙ্গু গাইডলাইন", "DGHS national dengue guideline"]} />
    </Phone>
  );
}
