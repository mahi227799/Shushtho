"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LangSwitch, Phone } from "@/components/Phone";
import { MicIcon } from "@/components/MicIcon";
import { Tilt } from "@/components/Fx";
import { useLang } from "@/lib/i18n";

/* Demo only: a hard-coded lookup so the screen reacts to taps.
   The real red-flag rules engine is built after Dec 11, 12:00 PM. */
const CHIPS = [
  { id: "face", bn: "মুখ বেঁকে যাওয়া", en: "Face drooping" },
  { id: "arm", bn: "হাত দুর্বল", en: "Arm weakness" },
  { id: "chest", bn: "বুকে ব্যথা", en: "Chest pain" },
  { id: "breath", bn: "শ্বাসকষ্ট", en: "Breathing trouble" },
  { id: "faint", bn: "অজ্ঞান", en: "Unconscious" },
  { id: "bleed", bn: "রক্তপাত", en: "Bleeding" },
  { id: "snake", bn: "সাপে কামড়", en: "Snakebite" },
  { id: "birth", bn: "প্রসব জটিলতা", en: "Childbirth problem" },
  { id: "accident", bn: "দুর্ঘটনা", en: "Accident" },
];

type Txt = [string, string];
type Result = { level: Txt; tone: "r" | "a"; title: Txt; need: Txt; rule: Txt };

function decide(sel: Set<string>): Result | null {
  if (sel.size === 0) return null;
  if (sel.has("face") || sel.has("arm"))
    return { level: ["জরুরি", "Emergency"], tone: "r", title: ["স্ট্রোকের লক্ষণ হতে পারে", "Could be signs of a stroke"], need: ["CT স্ক্যান + নিউরোলজিস্ট", "CT scan + neurologist"], rule: ["FAST-স্ট্রোক · ২৪ ঘণ্টার কম", "FAST stroke · under 24 h"] };
  if (sel.has("chest"))
    return { level: ["জরুরি", "Emergency"], tone: "r", title: ["হার্ট অ্যাটাকের লক্ষণ হতে পারে", "Could be signs of a heart attack"], need: ["ক্যাথ ল্যাব / কার্ডিওলজি + ICU", "Cath lab / cardiology + ICU"], rule: ["বুকে ব্যথা · কার্ডিয়াক", "Chest pain · cardiac"] };
  if (sel.has("snake"))
    return { level: ["জরুরি", "Emergency"], tone: "r", title: ["সাপের কামড়: দেরি করবেন না", "Snakebite: do not wait"], need: ["অ্যান্টিভেনম আছে এমন হাসপাতাল", "A hospital with antivenom"], rule: ["সাপে কামড় · অ্যান্টিভেনম", "Snakebite · antivenom"] };
  if (sel.has("birth") || sel.has("bleed"))
    return { level: ["জরুরি", "Emergency"], tone: "r", title: ["দ্রুত চিকিৎসা দরকার", "Needs urgent treatment"], need: ["রক্ত ব্যাংক + সার্জারি / সি-সেকশন", "Blood bank + surgery / C-section"], rule: ["রক্তপাত · প্রসূতি", "Bleeding · maternal"] };
  if (sel.has("faint") || sel.has("breath"))
    return { level: ["জরুরি", "Emergency"], tone: "r", title: ["শ্বাস ও জ্ঞান পরীক্ষা জরুরি", "Breathing and consciousness need checking now"], need: ["ইমার্জেন্সি + অক্সিজেন", "Emergency room + oxygen"], rule: ["শ্বাসকষ্ট / অজ্ঞান", "Breathing / unconscious"] };
  return { level: ["দ্রুত", "Urgent"], tone: "a", title: ["আজই ডাক্তার দেখান", "See a doctor today"], need: ["ইমার্জেন্সি বিভাগ", "Emergency department"], rule: ["দুর্ঘটনা · আঘাত", "Accident · injury"] };
}

const TRANSCRIPT: Txt = [
  "ওর মুখ এক দিকে বেঁকে গেছে, ডান হাত তুলতে পারছে না, ২০ মিনিট আগে শুরু।",
  "His face is drooping on one side, he can't lift his right arm, it started 20 minutes ago.",
];

export default function Triage() {
  const { t, n, lang } = useLang();
  const [phase, setPhase] = useState<"idle" | "listening" | "done">("idle");
  const [chars, setChars] = useState(0);
  const [secs, setSecs] = useState(0);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const timers = useRef<ReturnType<typeof setInterval>[]>([]);
  const full = lang === "bn" ? TRANSCRIPT[0] : TRANSCRIPT[1];

  const clear = () => { timers.current.forEach(clearInterval); timers.current = []; };
  useEffect(() => clear, []);

  const startListening = () => {
    if (phase === "listening") return;
    clear();
    setPhase("listening"); setChars(0); setSecs(0); setSel(new Set());
    navigator.vibrate?.(40);
    let i = 0;
    const total = Math.max(TRANSCRIPT[0].length, TRANSCRIPT[1].length);
    const tick = setInterval(() => setSecs((s) => s + 1), 1000);
    const type = setInterval(() => {
      i += 2;
      setChars(i);
      if (i >= total) {
        clear();
        setPhase("done");
        setSel(new Set(["face", "arm"]));
      }
    }, 60);
    timers.current.push(tick, type);
  };

  const toggle = (id: string) => {
    const s = new Set(sel);
    s.has(id) ? s.delete(id) : s.add(id);
    setSel(s);
    if (phase === "idle") setPhase("done");
  };

  const res = decide(sel);
  const live = phase === "listening";
  const text = phase === "idle" ? "" : full.slice(0, Math.round((chars / Math.max(TRANSCRIPT[0].length, TRANSCRIPT[1].length)) * full.length));

  return (
    <Phone tab="sos" nav={false}>
      <div style={{ minHeight: "100%", background: "radial-gradient(90% 40% at 50% 22%,#3A0D16 0%,#08110F 70%)" }}>
        <div className="top">
          <Link href="/" className="back" aria-label={t("ফিরে যান", "Go back")}>‹</Link>
          <span className="chip r">● {t("জরুরি মোড", "Emergency mode")}</span>
          <div className="sp" />
          <LangSwitch compact />
        </div>
        <div style={{ textAlign: "center", padding: "6px 20px 0" }}>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{t("কি হয়েছে বলুন", "Tell us what happened")}</div>
          <div className="muted" style={{ fontSize: 14 }}>{t("বাংলায় বলুন, টাইপ করতে হবে না", "Just speak, no typing needed")}</div>
        </div>

        <div className={"mic-wrap" + (live ? " live" : "")}>
          <div className="ring r1" style={{ width: 150, height: 150 }} />
          <div className="ring r2" style={{ width: 150, height: 150 }} />
          <div className="ring r3" style={{ width: 150, height: 150 }} />
          <button className="mic" onClick={startListening} aria-label={t("কথা বলতে চাপুন", "Tap to speak")} style={{ animation: phase === "idle" ? "corePulse 1.8s ease-in-out infinite" : undefined }}>
            <MicIcon size={44} />
          </button>
        </div>

        <div className={"wave" + (live ? " live" : "")}>
          {[0, 0.2, 0.1, 0.35, 0.15, 0.3, 0.05, 0.25, 0.4].map((d, i) => (
            <i key={i} style={{ animationDelay: `${d}s` }} />
          ))}
          <span className="muted" style={{ marginLeft: 8, fontSize: 12 }}>
            {live ? `${t("শুনছি…", "Listening…")} ${n("0:" + String(secs).padStart(2, "0"))}` : phase === "done" ? t("আবার বলতে মাইকে চাপুন", "Tap the mic to speak again") : t("মাইকে চাপুন", "Tap the mic")}
          </span>
        </div>

        {text && (
          <div className="card fade-in glass" style={{ fontSize: 15, lineHeight: 1.5 }}>
            <span className={live ? "caret" : ""}>“{text}{!live && "”"}</span>
          </div>
        )}

        <div style={{ padding: "0 14px 6px" }} className="small muted">{t("অথবা লক্ষণ বেছে নিন:", "Or pick the symptoms:")}</div>
        <div style={{ padding: "0 14px 12px", display: "flex", flexWrap: "wrap", gap: 7 }}>
          {CHIPS.map((c) => (
            <button key={c.id} className={"chip " + (sel.has(c.id) ? "r" : "n")} onClick={() => toggle(c.id)} aria-pressed={sel.has(c.id)}>
              {sel.has(c.id) && "✓ "}{t(c.bn, c.en)}
            </button>
          ))}
        </div>

        {res && (
          <div style={{ margin: "0 14px 12px" }}>
            <Tilt key={res.title[0]} max={8} className="card fade-in" style={{ margin: 0, background: res.tone === "r" ? "linear-gradient(135deg,#3A1219,#1A0D10)" : "linear-gradient(135deg,#3A2A10,#1C170E)", borderColor: res.tone === "r" ? "#6A1E2A" : "#6A4E1C" }}>
              <div className="row z1">
                <span className={"chip " + (res.tone === "r" ? "solid-r" : "a")}>{t(...res.level)}</span>
                <div className="sp" />
                <span className="muted" style={{ fontSize: 11 }}>{t("রুল: ", "Rule: ")}{t(...res.rule)}</span>
              </div>
              <div className="z1" style={{ fontSize: 19, fontWeight: 700, margin: "8px 0 4px" }}>{t(...res.title)}</div>
              <div className="muted z1" style={{ fontSize: 13 }}>
                {t("দরকার: ", "Needs: ")}<b style={{ color: "var(--t)" }}>{t(...res.need)}</b>{t("। প্রতি মিনিট গুরুত্বপূর্ণ।", ". Every minute counts.")}
              </div>
            </Tilt>
          </div>
        )}

        <div style={{ padding: "0 14px" }}>
          {res && <Link href="/hospital/" className="btn g fade-in" style={{ marginBottom: 10 }}>{t("ঠিক হাসপাতাল খুঁজুন →", "Find the right hospital →")}</Link>}
          <div className="row" style={{ gap: 10 }}>
            <a href="tel:999" className="btn r" style={{ flex: 1 }}>📞 {t("৯৯৯", "999")}</a>
            <a href="tel:16263" className="btn o" style={{ flex: 1 }}>📞 {t("১৬২৬৩", "16263")}</a>
          </div>
        </div>
        <div className="disclaimer" style={{ paddingTop: 12 }}>{t("এটি তথ্যের জন্য, ডাক্তারের পরামর্শের বিকল্প নয়", "For information only, not a substitute for a doctor")}</div>
      </div>
    </Phone>
  );
}
