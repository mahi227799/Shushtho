"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { bn } from "@/lib/bn";

type Alert = { id: number; tone: "r" | "a"; tag: string; who: string; detail: string; secs: number; status: "new" | "accepted" | "redirected" };

/* Demo data only. */
const INITIAL: Alert[] = [
  { id: 1, tone: "r", tag: "স্ট্রোক সন্দেহ", who: "পুরুষ, ৬৪ · মুখ বেঁকে যাওয়া + ডান হাত দুর্বল", detail: "শুরু: ২০ মিনিট আগে · মিরপুর ১০ থেকে · দরকার CT + নিউরো", secs: 18 * 60, status: "new" },
  { id: 2, tone: "a", tag: "ডেঙ্গু সতর্ক সংকেত", who: "নারী, ২৩ · জ্বরের দিন ৪, বমি, পেটে ব্যথা", detail: "পল্লবী থেকে · দরকার ডেঙ্গু বেড", secs: 27 * 60 + 40, status: "new" },
  { id: 3, tone: "r", tag: "বুকে ব্যথা", who: "পুরুষ, ৫৮ · ঘাম, বাম হাতে ব্যথা", detail: "শ্যামলী থেকে · দরকার কার্ডিওলজি", secs: 4 * 60 + 10, status: "accepted" },
];

const DOCTORS = [
  { name: "ডা. ফারহানা", dept: "নিউরোলজি", on: true },
  { name: "ডা. করিম", dept: "কার্ডিওলজি", on: true },
  { name: "ডা. সুমাইয়া", dept: "মেডিসিন", on: false },
  { name: "ডা. রাশেদ", dept: "রেডিওলজি (CT)", on: true },
];

const NAV = ["ER Pre-Alerts", "ডাক্তার ডিউটি", "বেড ও ICU", "আজকের বুকিং", "রিপোর্ট"];

const mmss = (s: number) => bn(`${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`);

export default function Partner() {
  const [alerts, setAlerts] = useState(INITIAL);
  const [docs, setDocs] = useState(DOCTORS);
  const [icuUsed, setIcuUsed] = useState(10);
  const [dengueUsed, setDengueUsed] = useState(18);
  const [updated, setUpdated] = useState(12);

  useEffect(() => {
    const t = setInterval(() => {
      setAlerts((a) => a.map((x) => ({ ...x, secs: Math.max(0, x.secs - 1) })));
      setUpdated((u) => (u >= 30 ? 2 : u + 1));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const setStatus = (id: number, status: Alert["status"]) => setAlerts((a) => a.map((x) => (x.id === id ? { ...x, status } : x)));
  const incoming = alerts.filter((a) => a.status !== "redirected").length;
  const onDuty = docs.filter((d) => d.on).length;

  return (
    <div className="dash">
      <aside className="dash-side">
        <div className="row brandbox" style={{ marginBottom: 24 }}>
          <div className="av" style={{ borderRadius: 12 }}>স</div>
          <div>
            <b>Shushtho Partner</b>
            <div className="muted" style={{ fontSize: 11 }}>সেবা নিউরো হাসপাতাল</div>
          </div>
        </div>
        {NAV.map((n, i) => (
          <button key={n} className={"lnk" + (i === 0 ? " on" : "")}>{i === 0 && "● "}{n}</button>
        ))}
        <div className="sp" />
        <Link href="/" className="lnk">‹ রোগীর অ্যাপ দেখুন</Link>
      </aside>

      <main className="dash-main">
        <div className="row" style={{ marginBottom: 18 }}>
          <div>
            <div style={{ fontSize: 26, fontWeight: 700 }}>ER Pre-Alerts</div>
            <div className="muted" style={{ fontSize: 13 }}><span style={{ color: "var(--g)" }}>● লাইভ</span> · শেষ আপডেট {bn(updated)} সেকেন্ড আগে</div>
          </div>
          <div className="sp" />
          <span className="demo">Demo data · Static prototype</span>
        </div>

        <div className="kpis">
          <div className="card"><div className="muted small">আসছে এখন</div><div className="kpi-n" style={{ color: "var(--r)" }}>{bn(incoming)}</div></div>
          <div className="card"><div className="muted small">ICU খালি</div><div className="kpi-n" style={{ color: "var(--g)" }}>{bn(12 - icuUsed)} / ১২</div></div>
          <div className="card"><div className="muted small">ডিউটিতে ডাক্তার</div><div className="kpi-n">{bn(onDuty + 3)}</div></div>
          <div className="card"><div className="muted small">আজকের বুকিং</div><div className="kpi-n" style={{ color: "var(--b)" }}>৪১</div></div>
        </div>

        <div className="dash-cols">
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {alerts.map((a) => (
              <div key={a.id} className={"card" + (a.status === "new" && a.tone === "r" ? " alert-new" : "")} style={{ opacity: a.status === "redirected" ? 0.5 : 1 }}>
                <div className="row">
                  <span className={"chip " + (a.status === "accepted" ? "" : a.status === "redirected" ? "n" : a.tone === "r" ? "solid-r" : "a")}>
                    {a.status === "accepted" ? "গ্রহণ করা হয়েছে" : a.status === "redirected" ? "রিডাইরেক্ট করা হয়েছে" : a.tone === "r" ? "নতুন" : "দ্রুত"} · {a.tag}
                  </span>
                  <div className="sp" />
                  <b style={{ fontSize: 28, color: a.status === "accepted" ? "var(--g)" : a.tone === "r" ? "var(--r)" : "var(--t)", fontVariantNumeric: "tabular-nums" }}>{mmss(a.secs)}</b>
                  <span className="muted small">ETA</span>
                </div>
                <div style={{ fontSize: 17, fontWeight: 700, margin: "8px 0 4px" }}>{a.who}</div>
                <div className="muted" style={{ fontSize: 13 }}>{a.detail}</div>
                {a.status === "new" && (
                  <div className="row" style={{ gap: 10, marginTop: 12 }}>
                    <button className="btn g" style={{ flex: 1 }} onClick={() => setStatus(a.id, "accepted")}>✓ গ্রহণ করুন, {a.tone === "r" ? "CT প্রস্তুত" : "বেড প্রস্তুত"}</button>
                    <button className="btn o" style={{ width: 160 }} onClick={() => setStatus(a.id, "redirected")}>রিডাইরেক্ট</button>
                  </div>
                )}
                {a.status !== "new" && (
                  <button className="small muted" style={{ marginTop: 8 }} onClick={() => setStatus(a.id, "new")}>↺ আগের অবস্থায় ফেরান</button>
                )}
              </div>
            ))}
          </div>

          <div className="card">
            <b style={{ fontSize: 16 }}>ডাক্তার এখন ডিউটিতে</b>
            {docs.map((d, i) => (
              <div key={d.name} className="row" style={{ padding: "11px 0", borderBottom: "1px solid var(--line)" }}>
                <div>
                  <b style={{ fontSize: 14 }}>{d.name}</b>
                  <div className="muted small">{d.dept}</div>
                </div>
                <div className="sp" />
                <button className={"toggle" + (d.on ? "" : " off")} aria-pressed={d.on} aria-label={`${d.name} ডিউটি`}
                  onClick={() => setDocs(docs.map((x, j) => (j === i ? { ...x, on: !x.on } : x)))} />
              </div>
            ))}
            <Counter label="ICU বেড" used={icuUsed} total={12} set={setIcuUsed} />
            <Counter label="ডেঙ্গু ওয়ার্ড" used={dengueUsed} total={30} set={setDengueUsed} />
            <div className="muted" style={{ fontSize: 11, marginTop: 12 }}>বেড সংখ্যা বদলালে রোগীর অ্যাপে র‍্যাংকিং আপডেট হবে (বিল্ড ফেজে)</div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Counter({ label, used, total, set }: { label: string; used: number; total: number; set: (n: number) => void }) {
  const pct = (used / total) * 100;
  return (
    <div style={{ marginTop: 14 }}>
      <div className="row" style={{ fontSize: 13 }}>
        <span>{label}</span>
        <div className="sp" />
        <div className="stepper">
          <button onClick={() => set(Math.max(0, used - 1))} aria-label={`${label} কমান`}>−</button>
          <b style={{ minWidth: 80, textAlign: "center" }}>{bn(used)} / {bn(total)} ভর্তি</b>
          <button onClick={() => set(Math.min(total, used + 1))} aria-label={`${label} বাড়ান`}>+</button>
        </div>
      </div>
      <div className="bar" style={{ marginTop: 6 }}>
        <b style={{ width: `${pct}%`, background: pct > 80 ? "linear-gradient(90deg,#FFB547,#FF4D61)" : "var(--g)" }} />
      </div>
    </div>
  );
}
