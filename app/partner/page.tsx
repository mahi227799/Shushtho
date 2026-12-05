"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LangSwitch } from "@/components/Phone";
import { useLang } from "@/lib/i18n";
import { AiTag } from "@/components/AiTag";
import { Guide } from "@/components/Guide";

type T2 = [string, string];
type Alert = { id: number; tone: "r" | "a"; tag: T2; who: T2; detail: T2; secs: number; status: "new" | "accepted" | "redirected" };

/* Demo data only. */
const INITIAL: Alert[] = [
  { id: 1, tone: "r", tag: ["স্ট্রোক সন্দেহ", "Suspected stroke"], who: ["পুরুষ, ৬৪ · মুখ বেঁকে যাওয়া + ডান হাত দুর্বল", "Male, 64 · face drooping + right arm weak"], detail: ["শুরু: ২০ মিনিট আগে · মিরপুর ১০ থেকে · দরকার CT + নিউরো", "Onset 20 min ago · from Mirpur 10 · needs CT + neuro"], secs: 18 * 60, status: "new" },
  { id: 2, tone: "a", tag: ["ডেঙ্গু সতর্ক সংকেত", "Dengue warning signs"], who: ["নারী, ২৩ · জ্বরের দিন ৪, বমি, পেটে ব্যথা", "Female, 23 · fever day 4, vomiting, belly pain"], detail: ["পল্লবী থেকে · দরকার ডেঙ্গু বেড", "From Pallabi · needs a dengue bed"], secs: 27 * 60 + 40, status: "new" },
  { id: 3, tone: "r", tag: ["বুকে ব্যথা", "Chest pain"], who: ["পুরুষ, ৫৮ · ঘাম, বাম হাতে ব্যথা", "Male, 58 · sweating, left arm pain"], detail: ["শ্যামলী থেকে · দরকার কার্ডিওলজি", "From Shyamoli · needs cardiology"], secs: 4 * 60 + 10, status: "accepted" },
];

const DOCTORS = [
  { name: ["ডা. ফারহানা", "Dr. Farhana"] as T2, dept: ["নিউরোলজি", "Neurology"] as T2, on: true },
  { name: ["ডা. করিম", "Dr. Karim"] as T2, dept: ["কার্ডিওলজি", "Cardiology"] as T2, on: true },
  { name: ["ডা. সুমাইয়া", "Dr. Sumaiya"] as T2, dept: ["মেডিসিন", "Medicine"] as T2, on: false },
  { name: ["ডা. রাশেদ", "Dr. Rashed"] as T2, dept: ["রেডিওলজি (CT)", "Radiology (CT)"] as T2, on: true },
];

const NAV: T2[] = [["ER Pre-Alerts", "ER Pre-Alerts"], ["ডাক্তার ডিউটি", "Doctor duty"], ["বেড ও ICU", "Beds & ICU"], ["আজকের বুকিং", "Today's bookings"], ["রিপোর্ট", "Reports"]];

export default function Partner() {
  const { t, n } = useLang();
  const [alerts, setAlerts] = useState(INITIAL);
  const [docs, setDocs] = useState(DOCTORS);
  const [icuUsed, setIcuUsed] = useState(10);
  const [dengueUsed, setDengueUsed] = useState(18);
  const [updated, setUpdated] = useState(12);
  const mmss = (s: number) => n(`${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`);

  useEffect(() => {
    const iv = setInterval(() => {
      setAlerts((a) => a.map((x) => ({ ...x, secs: Math.max(0, x.secs - 1) })));
      setUpdated((u) => (u >= 30 ? 2 : u + 1));
    }, 1000);
    return () => clearInterval(iv);
  }, []);

  const setStatus = (id: number, status: Alert["status"]) => setAlerts((a) => a.map((x) => (x.id === id ? { ...x, status } : x)));
  const incoming = alerts.filter((a) => a.status !== "redirected").length;
  const onDuty = docs.filter((d) => d.on).length;
  const tt = (x: T2) => t(x[0], x[1]);

  return (
    <div className="dash">
      <aside className="dash-side">
        <div className="row brandbox" style={{ marginBottom: 24 }}>
          <div className="logo" style={{ width: 40, height: 40, borderRadius: 12 }}><img src="/logo-mark.png" alt="Sustho" /></div>
          <div>
            <b>Sustho Partner</b>
            <div className="muted" style={{ fontSize: 11 }}>{t("সেবা নিউরো হাসপাতাল", "Sheba Neuro Hospital")}</div>
            <AiTag style={{ marginTop: 4 }} />
          </div>
        </div>
        {NAV.map((x, i) => (
          <button key={x[1]} className={"lnk" + (i === 0 ? " on" : "")}>{i === 0 && "● "}{tt(x)}</button>
        ))}
        <div className="sp" />
        <Link href="/" className="lnk">‹ {t("রোগীর অ্যাপ দেখুন", "See the patient app")}</Link>
      </aside>

      <main className="dash-main">
        <div className="row" style={{ marginBottom: 18, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 26, fontWeight: 700 }}>ER Pre-Alerts</div>
            <div className="muted" style={{ fontSize: 13 }}><span style={{ color: "var(--g)" }}>● {t("লাইভ", "Live")}</span> · {t(`শেষ আপডেট ${n(updated)} সেকেন্ড আগে`, `updated ${updated} s ago`)}</div>
          </div>
          <div className="sp" />
          <span className="demo">{t("ডেমো ডেটা · স্ট্যাটিক প্রোটোটাইপ", "Demo data · Static prototype")}</span>
          <LangSwitch compact />
        </div>
        <div className="guide-wide"><Guide id="partner" /></div>

        <div className="kpis">
          {[
            { l: t("আসছে এখন", "Arriving now"), v: n(incoming), c: "var(--r)" },
            { l: t("ICU খালি", "ICU free"), v: `${n(12 - icuUsed)} / ${n(12)}`, c: "var(--g)" },
            { l: t("ডিউটিতে ডাক্তার", "Doctors on duty"), v: n(onDuty + 3), c: "var(--t)" },
            { l: t("আজকের বুকিং", "Bookings today"), v: n(41), c: "var(--b)" },
          ].map((k) => (
            <div key={k.l} className="card">
              <div className="muted small z1">{k.l}</div>
              <div className="kpi-n z1" style={{ color: k.c }}>{k.v}</div>
            </div>
          ))}
        </div>

        <div className="dash-cols">
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {alerts.map((a) => (
              <div key={a.id} className={"card fade-in" + (a.status === "new" && a.tone === "r" ? " alert-new" : "")} style={{ opacity: a.status === "redirected" ? 0.5 : 1 }}>
                <div className="row" style={{ flexWrap: "wrap" }}>
                  <span className={"chip " + (a.status === "accepted" ? "" : a.status === "redirected" ? "n" : a.tone === "r" ? "solid-r" : "a")}>
                    {a.status === "accepted" ? t("গ্রহণ করা হয়েছে", "Accepted") : a.status === "redirected" ? t("রিডাইরেক্ট করা হয়েছে", "Redirected") : a.tone === "r" ? t("নতুন", "New") : t("দ্রুত", "Urgent")} · {tt(a.tag)}
                  </span>
                  <div className="sp" />
                  <b style={{ fontSize: 28, color: a.status === "accepted" ? "var(--g)" : a.tone === "r" ? "var(--r)" : "var(--t)", fontVariantNumeric: "tabular-nums" }}>{mmss(a.secs)}</b>
                  <span className="muted small">ETA</span>
                </div>
                <div style={{ fontSize: 17, fontWeight: 700, margin: "8px 0 4px" }}>{tt(a.who)}</div>
                <div className="muted" style={{ fontSize: 13 }}>{tt(a.detail)}</div>
                {a.status === "new" ? (
                  <div className="row" style={{ gap: 10, marginTop: 12 }}>
                    <button className="btn g" style={{ flex: 1 }} onClick={() => setStatus(a.id, "accepted")}>✓ {t("গ্রহণ করুন", "Accept")}, {a.tone === "r" ? t("CT প্রস্তুত", "CT ready") : t("বেড প্রস্তুত", "bed ready")}</button>
                    <button className="btn o" style={{ width: "34%" }} onClick={() => setStatus(a.id, "redirected")}>{t("রিডাইরেক্ট", "Redirect")}</button>
                  </div>
                ) : (
                  <button className="small muted" style={{ marginTop: 8 }} onClick={() => setStatus(a.id, "new")}>↺ {t("আগের অবস্থায় ফেরান", "Undo")}</button>
                )}
              </div>
            ))}
          </div>

          <div className="card">
            <b style={{ fontSize: 16 }}>{t("ডাক্তার এখন ডিউটিতে", "Doctors on duty now")}</b>
            {docs.map((d, i) => (
              <div key={d.name[1]} className="row" style={{ padding: "11px 0", borderBottom: "1px solid var(--line)" }}>
                <div>
                  <b style={{ fontSize: 14 }}>{tt(d.name)}</b>
                  <div className="muted small">{tt(d.dept)}</div>
                </div>
                <div className="sp" />
                <button className={"toggle" + (d.on ? "" : " off")} aria-pressed={d.on} aria-label={tt(d.name)}
                  onClick={() => setDocs(docs.map((x, j) => (j === i ? { ...x, on: !x.on } : x)))} />
              </div>
            ))}
            <Counter label={t("ICU বেড", "ICU beds")} used={icuUsed} total={12} set={setIcuUsed} />
            <Counter label={t("ডেঙ্গু ওয়ার্ড", "Dengue ward")} used={dengueUsed} total={30} set={setDengueUsed} />
            <div className="muted" style={{ fontSize: 11, marginTop: 12 }}>{t("বেড সংখ্যা বদলালে রোগীর অ্যাপে র‍্যাংকিং আপডেট হবে (বিল্ড ফেজে)", "Changing bed counts will update rankings in the patient app (build phase)")}</div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Counter({ label, used, total, set }: { label: string; used: number; total: number; set: (n: number) => void }) {
  const { t, n } = useLang();
  const pct = (used / total) * 100;
  return (
    <div style={{ marginTop: 14 }}>
      <div className="row" style={{ fontSize: 13 }}>
        <span>{label}</span>
        <div className="sp" />
        <div className="stepper">
          <button onClick={() => set(Math.max(0, used - 1))} aria-label="−">−</button>
          <b style={{ minWidth: 80, textAlign: "center" }}>{n(used)} / {n(total)} {t("ভর্তি", "full")}</b>
          <button onClick={() => set(Math.min(total, used + 1))} aria-label="+">+</button>
        </div>
      </div>
      <div className="bar" style={{ marginTop: 6 }}>
        <b style={{ width: `${pct}%`, background: pct > 80 ? "linear-gradient(90deg,#FFB547,#FF4D61)" : "var(--g)" }} />
      </div>
    </div>
  );
}
