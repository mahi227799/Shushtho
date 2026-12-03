"use client";

/* Prescription camera (demo): capture a prescription, "read" it, let the user confirm unclear lines,
   then hand the medicines back so the page can list them and set alarms.
   The reading is hard-coded demo data; real handwriting reading comes in the build phase. */

import Link from "next/link";
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { CameraCapture } from "./CameraCapture";
import { I } from "@/components/Icon";

export type Level = "easy" | "normal" | "detail";
export type RxMed = {
  id: string; brand: string; generic: string; use: string; useEn: string;
  dose: number[]; food: string; foodEn: string; days: number;
  cheaper?: { brand: string; save: number }; abx?: boolean;
  text: Record<Level, string>; textEn: Record<Level, string>;
  isNew?: boolean;
};

type Parsed = RxMed & { conf: number; options?: string[] };

const PARSED: Parsed[] = [
  { id: "p1", brand: "Fexo 120", generic: "Fexofenadine", use: "অ্যালার্জি ও হাঁচির জন্য", useEn: "For allergy and sneezing", dose: [0, 0, 1], food: "খাবারের পরে", foodEn: "After food", days: 10, conf: 95,
    text: { easy: "অ্যালার্জি কমায়। রাতে ১টা।", normal: "হাঁচি, চুলকানি কমায়। রাতে খাবারের পরে ১টা, ১০ দিন।", detail: "Fexofenadine একটি অ্যান্টিহিস্টামিন। ঘুম কম আসে। ফলের জুসের সাথে খাবেন না, এতে কাজ কমে যায়।" },
    textEn: { easy: "Eases allergy. One at night.", normal: "Reduces sneezing and itching. One at night after food, 10 days.", detail: "Fexofenadine is an antihistamine that causes little drowsiness. Do not take it with fruit juice, which makes it work less." } },
  { id: "p2", brand: "Calbo-D", generic: "Calcium + Vitamin D3", use: "হাড় শক্ত রাখার জন্য", useEn: "For strong bones", dose: [1, 0, 1], food: "খাবারের পরে", foodEn: "After food", days: 30, conf: 91,
    text: { easy: "হাড় শক্ত রাখে। সকালে আর রাতে ১টা করে।", normal: "ক্যালসিয়াম ও ভিটামিন ডি। দিনে ২ বার খাবারের পরে, ৩০ দিন।", detail: "ক্যালসিয়াম আর ভিটামিন ডি৩ হাড় ক্ষয় কমায়। কোষ্ঠকাঠিন্য হতে পারে, বেশি পানি খান।" },
    textEn: { easy: "Keeps bones strong. One in the morning and one at night.", normal: "Calcium and vitamin D. Twice a day after food, 30 days.", detail: "Calcium and vitamin D3 slow bone loss. It can cause constipation, so drink more water." } },
  { id: "p3", brand: "Cef-3 200", generic: "Cefixime", use: "জীবাণু সংক্রমণের জন্য (অ্যান্টিবায়োটিক)", useEn: "For bacterial infection (antibiotic)", dose: [1, 0, 1], food: "খাবারের পরে", foodEn: "After food", days: 7, abx: true, conf: 64, options: ["Cef-3 200", "Ceftid 200", "Triocim 200"],
    text: { easy: "জীবাণু মারে। দিনে ২ বার। ভালো লাগলেও ৭ দিন পুরো খাবেন।", normal: "অ্যান্টিবায়োটিক। দিনে ২ বার খাবারের পরে, ৭ দিন। মাঝপথে বন্ধ করবেন না।", detail: "Cefixime একটি সেফালোস্পোরিন অ্যান্টিবায়োটিক (WHO AWaRe: Watch)। পাতলা পায়খানা হতে পারে। পুরো কোর্স শেষ করুন।" },
    textEn: { easy: "Kills germs. Twice a day. Take all 7 days even if you feel better.", normal: "Antibiotic. Twice a day after food for 7 days. Do not stop halfway.", detail: "Cefixime is a cephalosporin antibiotic (WHO AWaRe: Watch). It can cause loose stools. Finish the full course." } },
];

type Phase = "idle" | "camera" | "reading" | "review" | "done";

export function RxScanner({ onAdd }: { onAdd: (meds: RxMed[]) => void }) {
  const { t, n } = useLang();
  const [phase, setPhase] = useState<Phase>("idle");
  const [shot, setShot] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [pick, setPick] = useState<Record<string, boolean>>({ p1: true, p2: true, p3: false });
  const [chosen, setChosen] = useState<string | null>(null);
  const [added, setAdded] = useState(0);

  const read = (img: string | null) => {
    setShot(img);
    setPhase("reading");
    setProgress(0);
    let p = 0;
    const iv = setInterval(() => {
      p += 6;
      setProgress(Math.min(100, p));
      if (p >= 100) { clearInterval(iv); setPhase("review"); }
    }, 90);
  };

  const addAll = () => {
    const meds = PARSED.filter((m) => pick[m.id] && (!m.options || chosen)).map((m) => ({ ...m, brand: m.options && chosen ? chosen : m.brand, isNew: true }));
    setAdded(meds.length);
    onAdd(meds);
    setPhase("done");
  };

  const unclear = PARSED.find((m) => m.options)!;
  const count = PARSED.filter((m) => pick[m.id] && (!m.options || chosen)).length;

  if (phase === "camera")
    return (
      <div className="fade-in">
        <CameraCapture onCapture={read} onCancel={() => setPhase("idle")} hint={t("পুরো প্রেসক্রিপশন ফ্রেমে ধরুন", "Fit the whole prescription in the frame")} demo={<DemoRx />} />
      </div>
    );

  if (phase === "reading")
    return (
      <div className="cam fade-in" style={{ aspectRatio: "4 / 3" }}>
        {shot ? <img className="shot" src={shot} alt="" /> : <div className="cam-placeholder"><DemoRx /></div>}
        <div className="cam-placeholder" style={{ background: "rgba(0,0,0,.6)" }}>
          <div style={{ width: "72%" }}>
            <b>{t("প্রেসক্রিপশন পড়া হচ্ছে…", "Reading the prescription…")}</b>
            <div className="bar" style={{ marginTop: 10 }}><b style={{ width: `${progress}%`, background: "var(--g)" }} /></div>
            <div className="small muted" style={{ marginTop: 6 }}>
              {progress < 35 ? t("হাতের লেখা খোঁজা হচ্ছে", "Finding handwriting") : progress < 70 ? t("ওষুধের নাম মেলানো হচ্ছে", "Matching medicine names") : t("১+০+১ ডোজ বোঝা হচ্ছে", "Understanding 1+0+1 doses")}
            </div>
          </div>
        </div>
      </div>
    );

  if (phase === "review")
    return (
      <div className="card fade-in" style={{ borderColor: "#1e6b52" }}>
        <div className="row" style={{ marginBottom: 8 }}>
          <span className="ic tone-green"><I n="file" /></span>
          <div style={{ flex: 1 }}>
            <b style={{ fontSize: 15 }}>{t(`${n(PARSED.length)}টি ওষুধ পড়া গেছে`, `${PARSED.length} medicines read`)}</b>
            <div className="small muted">{t("ডা. করিম · আজ · যোগ করার আগে মিলিয়ে নিন", "Dr. Karim · today · check before adding")}</div>
          </div>
          <span className="demo">{t("ডেমো ডেটা", "Demo data")}</span>
        </div>

        {PARSED.filter((m) => !m.options).map((m) => (
          <label key={m.id} className="row" style={{ padding: "9px 0", borderTop: "1px solid var(--line)", cursor: "pointer" }}>
            <input type="checkbox" checked={!!pick[m.id]} onChange={() => setPick({ ...pick, [m.id]: !pick[m.id] })} style={{ width: 22, height: 22, accentColor: "#22D39B", flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <b style={{ fontSize: 14 }}>{m.brand}</b> <span className="muted small">{m.generic}</span>
              <div className="small muted">{n(m.dose.join("+"))} · {t(m.food, m.foodEn)} · {n(m.days)} {t("দিন", "days")}</div>
            </div>
            <span className="chip">{n(m.conf)}%</span>
          </label>
        ))}

        <div style={{ marginTop: 6, background: "linear-gradient(135deg,#3A2A10,#1C170E)", border: "1px solid #6A4E1C", borderRadius: 14, padding: 10 }}>
          <div className="row">
            <span style={{ fontSize: 18 }}><I n="warn" /></span>
            <div style={{ flex: 1 }}>
              <b style={{ color: "var(--a)", fontSize: 14 }}>{t("এই লাইনটা অস্পষ্ট, কোনটা লেখা?", "This line is unclear. Which one is it?")}</b>
              <div className="small muted">{n(unclear.dose.join("+"))} · {n(unclear.days)} {t("দিন", "days")} · {t("অ্যান্টিবায়োটিক", "antibiotic")} · {n(unclear.conf)}% {t("নিশ্চিত", "sure")}</div>
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 8 }}>
            {unclear.options!.map((o) => (
              <button key={o} className={"chip " + (chosen === o ? "" : "a")} onClick={() => { setChosen(o); setPick({ ...pick, p3: true }); }} aria-pressed={chosen === o}>{chosen === o && "✓ "}{o}</button>
            ))}
            <button className={"chip " + (chosen === null && pick.p3 === false ? "n" : "n")} onClick={() => { setChosen(null); setPick({ ...pick, p3: false }); }}>{t("জানি না, বাদ দিন", "Not sure, skip")}</button>
          </div>
          {!chosen && <div className="small" style={{ color: "var(--a)", marginTop: 6 }}>{t("নিশ্চিত না হলে ফার্মাসিস্টকে প্রেসক্রিপশন দেখান", "If unsure, show the prescription to a pharmacist")}</div>}
        </div>

        <button className="btn g" style={{ marginTop: 12 }} disabled={count === 0} onClick={addAll}>
          <I n="alarm" /> {t(`${n(count)}টি ওষুধ যোগ করুন ও অ্যালার্ম দিন`, `Add ${count} medicines and set alarms`)}
        </button>
        <button className="btn o sm" style={{ marginTop: 8 }} onClick={() => setPhase("camera")}><I n="camera" /> {t("আবার ছবি তুলুন", "Retake photo")}</button>
      </div>
    );

  return (
    <div style={{ margin: "0 14px 12px" }}>
      {phase === "done" && (
        <div className="card fade-in" style={{ margin: "0 0 10px", background: "var(--gd)", borderColor: "#1e6b52" }}>
          <div className="row">
            <span className="ic tone-green">✓</span>
            <div style={{ flex: 1 }}>
              <b style={{ color: "var(--g)" }}>{t(`${n(added)}টি ওষুধ যোগ হয়েছে`, `${added} medicines added`)}</b>
              <div className="small muted">{t("নিচের তালিকায় আর ওষুধ ট্যাবে অ্যালার্ম সেট হয়েছে", "Listed below, with alarms set in the Meds tab")}</div>
            </div>
            <Link href="/reminders/" className="chip"><I n="alarm" /> {t("দেখুন", "View")}</Link>
          </div>
        </div>
      )}
      <button className="btn g" onClick={() => setPhase("camera")} style={{ minHeight: 64, fontSize: 16, borderRadius: 20 }}>
        <I n="camera" /> {t("নতুন প্রেসক্রিপশনের ছবি তুলুন", "Photograph a new prescription")}
      </button>
      <div className="small muted" style={{ textAlign: "center", marginTop: 6 }}>{t("ওষুধগুলো নিজে থেকেই তালিকায় আর অ্যালার্মে যোগ হবে", "Medicines are added to the list and alarms automatically")}</div>
    </div>
  );
}

function DemoRx() {
  return (
    <svg viewBox="0 0 240 170" width="76%" aria-hidden>
      <rect x="10" y="6" width="220" height="158" rx="8" fill="#F3EEDF" />
      <rect x="10" y="6" width="220" height="26" rx="8" fill="#1A8F6A" />
      <text x="20" y="24" fill="#fff" fontSize="11" fontWeight="700">Dr. Karim · MBBS</text>
      <text x="20" y="50" fill="#2a2a2a" fontSize="16" fontStyle="italic">Rx</text>
      {["Tab. Fexo 120   0+0+1", "Tab. Calbo-D   1+0+1", "Cap. Cef~3 200  1+0+1"].map((l, i) => (
        <text key={i} x="34" y={76 + i * 26} fill="#24324a" fontSize="12" fontStyle="italic" fontFamily="cursive">{l}</text>
      ))}
      <path d="M150 150 q10 -10 20 0 t20 0" stroke="#24324a" fill="none" />
    </svg>
  );
}
