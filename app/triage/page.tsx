"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Phone } from "@/components/Phone";
import { MicIcon } from "@/components/MicIcon";
import { bn } from "@/lib/bn";

/* Demo only: a hard-coded lookup so the screen reacts to taps.
   The real red-flag rules engine is built after Dec 11, 12:00 PM. */
const CHIPS = [
  { id: "face", label: "মুখ বেঁকে যাওয়া" },
  { id: "arm", label: "হাত দুর্বল" },
  { id: "chest", label: "বুকে ব্যথা" },
  { id: "breath", label: "শ্বাসকষ্ট" },
  { id: "faint", label: "অজ্ঞান" },
  { id: "bleed", label: "রক্তপাত" },
  { id: "snake", label: "সাপে কামড়" },
  { id: "birth", label: "প্রসব জটিলতা" },
  { id: "accident", label: "দুর্ঘটনা" },
];

type Result = { level: string; tone: "r" | "a"; title: string; need: string; rule: string };

function decide(sel: Set<string>): Result | null {
  if (sel.size === 0) return null;
  if (sel.has("face") || sel.has("arm"))
    return { level: "জরুরি", tone: "r", title: "স্ট্রোকের লক্ষণ হতে পারে", need: "CT স্ক্যান + নিউরোলজিস্ট", rule: "FAST-স্ট্রোক · ২৪ ঘণ্টার কম" };
  if (sel.has("chest"))
    return { level: "জরুরি", tone: "r", title: "হার্ট অ্যাটাকের লক্ষণ হতে পারে", need: "ক্যাথ ল্যাব / কার্ডিওলজি + ICU", rule: "বুকে ব্যথা · কার্ডিয়াক" };
  if (sel.has("snake"))
    return { level: "জরুরি", tone: "r", title: "সাপের কামড়: দেরি করবেন না", need: "অ্যান্টিভেনম আছে এমন হাসপাতাল", rule: "সাপে কামড় · অ্যান্টিভেনম" };
  if (sel.has("birth") || sel.has("bleed"))
    return { level: "জরুরি", tone: "r", title: "দ্রুত চিকিৎসা দরকার", need: "রক্ত ব্যাংক + সার্জারি / সি-সেকশন", rule: "রক্তপাত · প্রসূতি" };
  if (sel.has("faint") || sel.has("breath"))
    return { level: "জরুরি", tone: "r", title: "শ্বাস ও জ্ঞান পরীক্ষা জরুরি", need: "ইমার্জেন্সি + অক্সিজেন", rule: "শ্বাসকষ্ট / অজ্ঞান" };
  return { level: "দ্রুত", tone: "a", title: "আজই ডাক্তার দেখান", need: "ইমার্জেন্সি বিভাগ", rule: "দুর্ঘটনা · আঘাত" };
}

const TRANSCRIPT = "ওর মুখ এক দিকে বেঁকে গেছে, ডান হাত তুলতে পারছে না, ২০ মিনিট আগে শুরু।";

export default function Triage() {
  const [phase, setPhase] = useState<"idle" | "listening" | "done">("idle");
  const [text, setText] = useState("");
  const [secs, setSecs] = useState(0);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const timers = useRef<ReturnType<typeof setInterval>[]>([]);

  const clear = () => { timers.current.forEach(clearInterval); timers.current = []; };
  useEffect(() => clear, []);

  const startListening = () => {
    if (phase === "listening") return;
    clear();
    setPhase("listening"); setText(""); setSecs(0); setSel(new Set());
    let i = 0;
    const tick = setInterval(() => setSecs((s) => s + 1), 1000);
    const type = setInterval(() => {
      i += 2;
      setText(TRANSCRIPT.slice(0, i));
      if (i >= TRANSCRIPT.length) {
        clear();
        setPhase("done");
        setSel(new Set(["face", "arm"]));
      }
    }, 70);
    timers.current.push(tick, type);
  };

  const toggle = (id: string) => {
    const n = new Set(sel);
    n.has(id) ? n.delete(id) : n.add(id);
    setSel(n);
    if (phase === "idle") setPhase("done");
  };

  const res = decide(sel);
  const live = phase === "listening";

  return (
    <Phone tab="sos" nav={false}>
      <div style={{ minHeight: "100%", background: "radial-gradient(90% 40% at 50% 22%,#3A0D16 0%,#08110F 70%)" }}>
        <div className="top">
          <Link href="/" className="back" aria-label="ফিরে যান">‹</Link>
          <span className="chip r">● জরুরি মোড</span>
        </div>
        <div style={{ textAlign: "center", padding: "6px 20px 0" }}>
          <div style={{ fontSize: 20, fontWeight: 700 }}>কি হয়েছে বলুন</div>
          <div className="muted" style={{ fontSize: 14 }}>বাংলায় বলুন, টাইপ করতে হবে না</div>
        </div>

        <div className={"mic-wrap" + (live ? " live" : "")}>
          <div className="ring r1" style={{ width: 150, height: 150 }} />
          <div className="ring r2" style={{ width: 150, height: 150 }} />
          <div className="ring r3" style={{ width: 150, height: 150 }} />
          <button className="mic" onClick={startListening} aria-label="কথা বলতে চাপুন">
            <MicIcon size={44} />
          </button>
        </div>

        <div className={"wave" + (live ? " live" : "")}>
          {[0, 0.2, 0.1, 0.35, 0.15, 0.3, 0.05, 0.25, 0.4].map((d, i) => (
            <i key={i} style={{ animationDelay: `${d}s` }} />
          ))}
          <span className="muted" style={{ marginLeft: 8, fontSize: 12 }}>
            {live ? `শুনছি… ০:${bn(String(secs).padStart(2, "0"))}` : phase === "done" ? "আবার বলতে মাইকে চাপুন" : "মাইকে চাপুন"}
          </span>
        </div>

        {text && (
          <div className="card fade-in" style={{ fontSize: 15, lineHeight: 1.5 }}>
            <span className={live ? "caret" : ""}>“{text}{!live && "”"}</span>
          </div>
        )}

        <div style={{ padding: "0 14px 6px" }} className="small muted">অথবা লক্ষণ বেছে নিন:</div>
        <div style={{ padding: "0 14px 12px", display: "flex", flexWrap: "wrap", gap: 7 }}>
          {CHIPS.map((c) => (
            <button key={c.id} className={"chip " + (sel.has(c.id) ? "r" : "n")} onClick={() => toggle(c.id)} aria-pressed={sel.has(c.id)}>
              {sel.has(c.id) && "✓ "}{c.label}
            </button>
          ))}
        </div>

        {res && (
          <div key={res.title} className="card fade-in" style={{ background: res.tone === "r" ? "linear-gradient(135deg,#3A1219,#1A0D10)" : "linear-gradient(135deg,#3A2A10,#1C170E)", borderColor: res.tone === "r" ? "#6A1E2A" : "#6A4E1C" }}>
            <div className="row">
              <span className={"chip " + (res.tone === "r" ? "solid-r" : "a")}>{res.level}</span>
              <div className="sp" />
              <span className="muted" style={{ fontSize: 11 }}>রুল: {res.rule}</span>
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, margin: "8px 0 4px" }}>{res.title}</div>
            <div className="muted" style={{ fontSize: 13 }}>
              দরকার: <b style={{ color: "var(--t)" }}>{res.need}</b>। প্রতি মিনিট গুরুত্বপূর্ণ।
            </div>
          </div>
        )}

        <div style={{ padding: "0 14px" }}>
          {res && (
            <Link href="/hospital/" className="btn g fade-in" style={{ marginBottom: 10 }}>ঠিক হাসপাতাল খুঁজুন →</Link>
          )}
          <div className="row" style={{ gap: 10 }}>
            <a href="tel:999" className="btn r" style={{ flex: 1 }}>📞 ৯৯৯</a>
            <a href="tel:16263" className="btn o" style={{ flex: 1 }}>📞 ১৬২৬৩</a>
          </div>
        </div>
        <div className="disclaimer" style={{ paddingTop: 12 }}>এটি তথ্যের জন্য, ডাক্তারের পরামর্শের বিকল্প নয়</div>
      </div>
    </Phone>
  );
}
