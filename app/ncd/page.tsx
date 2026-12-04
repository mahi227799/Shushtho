"use client";

/* Sugar & BP: enter blood sugar and blood pressure readings, keep them on this phone, and see at once whether
   each one is good, a bit high, or bad. Stricter ranges in pregnancy. Never a diagnosis. Demo readings included. */

import Link from "next/link";
import { useMemo, useState } from "react";
import { Disclaimer, Phone, TopBack, useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { DemoNote, Section, Tabs, useFmtDate, useT, type L } from "@/components/Dir";
import { isoDay, useStored } from "@/lib/store";

type Kind = "sugar" | "bp";
type When = "fasting" | "after" | "random";
type Reading = { id: string; kind: Kind; at: string; sugar?: number; when?: When; sys?: number; dia?: number; pulse?: number; demo?: boolean };
type Lv = "good" | "warn" | "bad";
type Verdict = { lv: Lv; l: L; tip: L; urgent?: boolean };

const WHEN: { id: When; l: L }[] = [
  { id: "fasting", l: ["খালি পেটে", "Fasting"] },
  { id: "after", l: ["খাওয়ার ২ ঘণ্টা পরে", "2 h after a meal"] },
  { id: "random", l: ["যেকোনো সময়", "Any time"] },
];

const at = (dayOff: number, hh: number, mm = 0) => `${isoDay(dayOff)}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
const DEMO: Reading[] = [
  { id: "s1", kind: "sugar", at: at(0, 7, 40), sugar: 7.6, when: "fasting", demo: true },
  { id: "s2", kind: "sugar", at: at(-1, 15, 10), sugar: 9.2, when: "after", demo: true },
  { id: "s3", kind: "sugar", at: at(-1, 7, 30), sugar: 6.4, when: "fasting", demo: true },
  { id: "s4", kind: "sugar", at: at(-2, 7, 35), sugar: 5.4, when: "fasting", demo: true },
  { id: "s5", kind: "sugar", at: at(-3, 14, 50), sugar: 7.1, when: "after", demo: true },
  { id: "s6", kind: "sugar", at: at(-4, 7, 45), sugar: 6.9, when: "fasting", demo: true },
  { id: "b1", kind: "bp", at: at(0, 8, 0), sys: 138, dia: 88, pulse: 78, demo: true },
  { id: "b2", kind: "bp", at: at(-1, 8, 10), sys: 128, dia: 82, pulse: 74, demo: true },
  { id: "b3", kind: "bp", at: at(-2, 20, 30), sys: 118, dia: 76, pulse: 72, demo: true },
  { id: "b4", kind: "bp", at: at(-3, 8, 0), sys: 145, dia: 94, pulse: 80, demo: true },
  { id: "b5", kind: "bp", at: at(-4, 8, 5), sys: 124, dia: 79, pulse: 70, demo: true },
];

function sugarVerdict(v: number, when: When, preg: boolean): Verdict {
  if (v < 3.0) return { lv: "bad", urgent: true, l: ["খুব কম", "Very low"], tip: ["এখনই চিনি, গ্লুকোজ বা মিষ্টি পানীয় খান। ১৫ মিনিট পরে আবার মাপুন। অজ্ঞান বা বিভ্রান্ত হলে ৯৯৯ এ কল করুন।", "Take sugar, glucose or a sweet drink now. Check again in 15 minutes. If fainting or confused, call 999."] };
  if (v < 3.9) return { lv: "bad", l: ["কম", "Low"], tip: ["কিছু মিষ্টি খান, ১৫ মিনিট পরে আবার মাপুন। বারবার কম হলে ডাক্তারকে জানান।", "Eat something sweet and check again in 15 minutes. Tell your doctor if it keeps happening."] };
  if (v >= 16.7) return { lv: "bad", urgent: true, l: ["খুব বেশি", "Very high"], tip: ["আজই ডাক্তার দেখান। বমি, দ্রুত শ্বাস বা ঘুম ঘুম ভাব থাকলে এখনই ৯৯৯ এ কল করুন।", "See a doctor today. If vomiting, breathing fast or very drowsy, call 999 now."] };
  if (preg) {
    const lim = when === "fasting" ? 5.3 : when === "after" ? 6.7 : 7.8;
    return v <= lim
      ? { lv: "good", l: ["ভালো", "Good"], tip: ["গর্ভাবস্থার লক্ষ্যের মধ্যে আছে।", "Within the pregnancy target."] }
      : { lv: "bad", l: ["গর্ভাবস্থায় বেশি", "High for pregnancy"], tip: ["গর্ভাবস্থায় লক্ষ্য কড়া। এই সপ্তাহেই গাইনি ডাক্তারকে রিডিং দেখান।", "Pregnancy targets are strict. Show these readings to your gynae doctor this week."] };
  }
  const [good, warn] = when === "fasting" ? [5.5, 6.9] : [7.7, 11.0];
  if (v <= good) return { lv: "good", l: ["ভালো", "Good"], tip: ["স্বাভাবিক সীমার মধ্যে। এভাবেই চালিয়ে যান।", "In the normal range. Keep it up."] };
  if (v <= warn) return { lv: "warn", l: ["একটু বেশি", "A bit high"], tip: ["খাবার, হাঁটা আর ওষুধ নিয়ম মেনে চলুন। বারবার এমন হলে ডাক্তার দেখান।", "Watch food, walk daily and take medicines on time. See a doctor if it keeps happening."] };
  return { lv: "bad", l: ["বেশি", "High"], tip: ["লক্ষণ ডায়াবেটিস অনিয়ন্ত্রিত থাকার সাথে মেলে। শিগগির ডাক্তার দেখান।", "This matches poorly controlled sugar. See a doctor soon."] };
}

function bpVerdict(s: number, d: number, preg: boolean): Verdict {
  if (s >= 180 || d >= 120 || (preg && (s >= 160 || d >= 110)))
    return { lv: "bad", urgent: true, l: ["খুব বেশি", "Very high"], tip: ["৫ মিনিট বসে আবার মাপুন। বুকে ব্যথা, শ্বাসকষ্ট, এক পাশ দুর্বল, কথা জড়ানো বা তীব্র মাথাব্যথা থাকলে এখনই ৯৯৯ এ কল করুন।", "Sit 5 minutes and measure again. With chest pain, breathlessness, one-sided weakness, slurred speech or a severe headache, call 999 now."] };
  if (preg && (s >= 140 || d >= 90))
    return { lv: "bad", l: ["গর্ভাবস্থায় বেশি", "High for pregnancy"], tip: ["গর্ভাবস্থায় উচ্চ রক্তচাপ বিপজ্জনক হতে পারে। আজই ডাক্তার দেখান, বিশেষ করে মাথাব্যথা, চোখে ঝাপসা বা পা-মুখ ফোলা থাকলে।", "High BP in pregnancy can be dangerous. See a doctor today, especially with headache, blurred vision or swelling."] };
  if (s < 90 || d < 60) return { lv: "warn", l: ["কম", "Low"], tip: ["মাথা ঘুরলে শুয়ে পা উঁচু করুন, পানি খান। অজ্ঞান হলে ডাক্তার দেখান।", "If dizzy, lie down with legs up and drink water. See a doctor if you faint."] };
  if (s < 120 && d < 80) return { lv: "good", l: ["ভালো", "Good"], tip: ["স্বাভাবিক রক্তচাপ।", "Normal blood pressure."] };
  if (s < 130 && d < 80) return { lv: "warn", l: ["একটু বেশি", "A bit high"], tip: ["লবণ কমান, রোজ হাঁটুন। নিয়মিত মাপুন।", "Cut salt and walk daily. Keep measuring."] };
  if (s < 140 && d < 90) return { lv: "bad", l: ["বেশি", "High"], tip: ["কয়েক দিন এমন থাকলে ডাক্তার দেখান।", "If it stays like this for a few days, see a doctor."] };
  return { lv: "bad", l: ["অনেক বেশি", "Very high range"], tip: ["উচ্চ রক্তচাপের সাথে মেলে। এই সপ্তাহেই ডাক্তার দেখান, ওষুধ বাদ দেবেন না।", "This matches high blood pressure. See a doctor this week and do not skip medicines."] };
}

const verdict = (r: Reading, preg: boolean) => (r.kind === "sugar" ? sugarVerdict(r.sugar!, r.when!, preg) : bpVerdict(r.sys!, r.dia!, preg));
const LV_COLOR: Record<Lv, string> = { good: "var(--g)", warn: "var(--a)", bad: "var(--r)" };
const LV_CHIP: Record<Lv, string> = { good: "chip", warn: "chip a", bad: "chip r" };
const LV_TONE: Record<Lv, string> = { good: "green", warn: "amber", bad: "red" };

export default function Ncd() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n, tt } = useT();
  const fmt = useFmtDate();
  const toast = useToast();
  const [kind, setKind] = useState<Kind>("sugar");
  const [list, setList] = useStored<Reading[]>("shushtho-ncd", DEMO);
  const [prefs, setPrefs] = useStored<{ unit: "mmol" | "mg"; preg: boolean }>("shushtho-ncd-prefs", { unit: "mmol", preg: false });
  const [val, setVal] = useState("");
  const [when, setWhen] = useState<When>("fasting");
  const [sys, setSys] = useState("");
  const [dia, setDia] = useState("");
  const [pulse, setPulse] = useState("");
  const [last, setLast] = useState<Reading | null>(null);

  const mg = prefs.unit === "mg";
  const toMmol = (x: number) => (mg ? x / 18 : x);
  const showSugar = (mmol: number) => (mg ? n(Math.round(mmol * 18)) + " mg/dL" : n(mmol.toFixed(1)) + " mmol/L");

  const draft: Reading | null = useMemo(() => {
    if (kind === "sugar") {
      const x = parseFloat(val);
      if (!x || x <= 0) return null;
      const m = toMmol(x);
      if (m < 1 || m > 35) return null;
      return { id: "", kind, at: "", sugar: Math.round(m * 10) / 10, when };
    }
    const s = parseInt(sys), d = parseInt(dia);
    if (!s || !d || s < 50 || s > 260 || d < 30 || d > 160 || d >= s) return null;
    return { id: "", kind, at: "", sys: s, dia: d, pulse: parseInt(pulse) || undefined };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, val, when, sys, dia, pulse, mg]);
  const dv = draft ? verdict(draft, prefs.preg) : null;

  const save = () => {
    if (!draft) return;
    const now = new Date();
    const r: Reading = { ...draft, id: "r" + now.getTime(), at: `${isoDay()}T${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}` };
    setList([r, ...list]);
    setLast(r);
    setVal(""); setSys(""); setDia(""); setPulse("");
    toast(t("রিডিং সেভ হয়েছে", "Reading saved"));
  };

  const mine = list.filter((r) => r.kind === kind).sort((a, b) => b.at.localeCompare(a.at));
  const week = mine.filter((r) => r.at >= isoDay(-6));
  const counts = { good: 0, warn: 0, bad: 0 } as Record<Lv, number>;
  week.forEach((r) => counts[verdict(r, prefs.preg).lv]++);
  const avg = week.length ? (kind === "sugar" ? showSugar(week.reduce((a, r) => a + r.sugar!, 0) / week.length) : `${n(Math.round(week.reduce((a, r) => a + r.sys!, 0) / week.length))}/${n(Math.round(week.reduce((a, r) => a + r.dia!, 0) / week.length))}`) : null;
  const hasDemo = list.some((r) => r.demo);
  const lv = last ? verdict(last, prefs.preg) : null;

  const timeL = (iso: string) => {
    const [d, tm] = iso.split("T");
    const [h, m] = tm.split(":").map(Number);
    const day = d === isoDay() ? t("আজ", "Today") : d === isoDay(-1) ? t("গতকাল", "Yesterday") : fmt(d, false);
    const h12 = ((h + 11) % 12) + 1;
    const part = t(h < 12 ? "সকাল" : h < 16 ? "দুপুর" : h < 18 ? "বিকাল" : "রাত", h < 12 ? "am" : "pm");
    return t(`${day}, ${part} ${n(h12)}:${n(String(m).padStart(2, "0"))}`, `${day}, ${h12}:${String(m).padStart(2, "0")} ${part}`);
  };

  return (
    <>
      <TopBack title={t("সুগার ও প্রেশার", "Sugar & BP")} back="/services/" />
      {hasDemo && <DemoNote what={["কিছু ডেমো রিডিং আগে থেকে দেওয়া আছে। আপনার রিডিং শুধু এই ফোনে থাকে।", "Some demo readings are filled in. Your readings stay on this phone only."]} />}
      <Tabs items={[{ id: "sugar", l: ["সুগার", "Sugar"], icon: "droplet" }, { id: "bp", l: ["প্রেশার", "Blood pressure"], icon: "heart" }]} value={kind} onChange={(k) => { setKind(k); setLast(null); }} />

      <div className="row" style={{ padding: "0 14px 10px", gap: 6, flexWrap: "wrap" }}>
        <button className={"pill" + (prefs.preg ? " on" : "")} onClick={() => setPrefs({ ...prefs, preg: !prefs.preg })} aria-pressed={prefs.preg}><I n="baby" size={14} /> {t("গর্ভবতী (কড়া সীমা)", "Pregnant (stricter ranges)")}</button>
        {kind === "sugar" && (
          <>
            <div className="sp" />
            <button className={"pill" + (!mg ? " on" : "")} onClick={() => setPrefs({ ...prefs, unit: "mmol" })} aria-pressed={!mg}>mmol/L</button>
            <button className={"pill" + (mg ? " on" : "")} onClick={() => setPrefs({ ...prefs, unit: "mg" })} aria-pressed={mg}>mg/dL</button>
          </>
        )}
      </div>

      {/* Entry */}
      <div className="card" style={{ marginTop: 0 }}>
        <b style={{ fontSize: 15 }}>{kind === "sugar" ? t("নতুন সুগার রিডিং", "New sugar reading") : t("নতুন প্রেশার রিডিং", "New blood pressure reading")}</b>
        {kind === "sugar" ? (
          <>
            <div className="row" style={{ gap: 8, marginTop: 10 }}>
              <input inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value.replace(/[^\d.]/g, "").slice(0, 5))} placeholder={mg ? "126" : "7.0"} aria-label={t("সুগার", "Sugar")} style={{ fontSize: 24, fontWeight: 800, textAlign: "center" }} />
              <span className="muted" style={{ minWidth: 64 }}>{mg ? "mg/dL" : "mmol/L"}</span>
            </div>
            <div className="slots" style={{ marginTop: 10, marginBottom: 0 }}>
              {WHEN.map((w) => <button key={w.id} className={"pill" + (when === w.id ? " on" : "")} onClick={() => setWhen(w.id)} aria-pressed={when === w.id}>{tt(w.l)}</button>)}
            </div>
          </>
        ) : (
          <div className="row" style={{ gap: 8, marginTop: 10, alignItems: "flex-end" }}>
            <label style={{ flex: 1 }}><span className="small muted">{t("উপরের (সিস্টোলিক)", "Top (systolic)")}</span><input inputMode="numeric" value={sys} onChange={(e) => setSys(e.target.value.replace(/\D/g, "").slice(0, 3))} placeholder="120" style={{ fontSize: 22, fontWeight: 800, textAlign: "center" }} /></label>
            <b style={{ fontSize: 24, paddingBottom: 10 }}>/</b>
            <label style={{ flex: 1 }}><span className="small muted">{t("নিচের (ডায়াস্টোলিক)", "Bottom (diastolic)")}</span><input inputMode="numeric" value={dia} onChange={(e) => setDia(e.target.value.replace(/\D/g, "").slice(0, 3))} placeholder="80" style={{ fontSize: 22, fontWeight: 800, textAlign: "center" }} /></label>
            <label style={{ width: 80 }}><span className="small muted">{t("পালস", "Pulse")}</span><input inputMode="numeric" value={pulse} onChange={(e) => setPulse(e.target.value.replace(/\D/g, "").slice(0, 3))} placeholder="72" style={{ fontSize: 18, textAlign: "center" }} /></label>
          </div>
        )}
        {dv && <div className="row" style={{ gap: 8, marginTop: 10 }}><span className={LV_CHIP[dv.lv]}>{dv.lv === "good" ? "✓ " : ""}{tt(dv.l)}</span><span className="small muted">{t("সেভ করলে যা দেখাবে", "What it will show")}</span></div>}
        <button className="btn g" style={{ marginTop: 12 }} disabled={!draft} onClick={save}><I n="check" /> {t("সেভ করুন", "Save reading")}</button>
        <div className="small muted" style={{ marginTop: 8 }}>{t("এই সীমা প্রাপ্তবয়স্কদের জন্য। শিশুর রিডিং ডাক্তারকে দেখান।", "These ranges are for adults. Show a child's readings to a doctor.")}</div>
      </div>

      {/* Result of the reading just saved */}
      {last && lv && (
        <div className={"card fade-in" + (lv.urgent ? " redcard" : "")} style={{ borderColor: LV_COLOR[lv.lv] }}>
          <div className="row" style={{ alignItems: "flex-start" }}>
            <span className={"ic tone-" + LV_TONE[lv.lv]}><I n={lv.lv === "good" ? "check" : "warn"} size={20} /></span>
            <div style={{ flex: 1 }}>
              <div className="small muted">{t("আপনার রিডিং", "Your reading")}</div>
              <b style={{ fontSize: 22, color: LV_COLOR[lv.lv] }}>{last.kind === "sugar" ? showSugar(last.sugar!) : `${n(last.sys!)}/${n(last.dia!)}`}</b>
              <div style={{ fontWeight: 700 }}>{tt(lv.l)}</div>
              <div className="small" style={{ marginTop: 4 }}>{tt(lv.tip)}</div>
            </div>
          </div>
          {lv.urgent && (
            <div className="row" style={{ gap: 8, marginTop: 10 }}>
              <a href="tel:999" className="btn r sm" style={{ flex: 1 }}><I n="phone" size={16} /> {t("৯৯৯", "999")}</a>
              <a href="tel:16263" className="btn o sm" style={{ flex: 1 }}><I n="phone" size={16} /> {t("১৬২৬৩", "16263")}</a>
            </div>
          )}
        </div>
      )}

      {/* Last 7 days */}
      <Section>{t("গত ৭ দিন", "Last 7 days")}</Section>
      <div className="card" style={{ marginTop: 0 }}>
        {week.length ? (
          <>
            <div className="row" style={{ gap: 10 }}>
              <div style={{ flex: 1 }}>
                <div className="small muted">{t("গড়", "Average")}</div>
                <b style={{ fontSize: 20 }}>{avg}</b>
              </div>
              <span className="chip">{t(`ভালো ${n(counts.good)}`, `Good ${counts.good}`)}</span>
              <span className="chip a">{t(`একটু বেশি ${n(counts.warn)}`, `A bit high ${counts.warn}`)}</span>
              <span className="chip r">{t(`খারাপ ${n(counts.bad)}`, `Bad ${counts.bad}`)}</span>
            </div>
            <Spark rows={[...mine].slice(0, 14).reverse()} kind={kind} preg={prefs.preg} />
          </>
        ) : <div className="muted small">{t("এই সপ্তাহে কোনো রিডিং নেই।", "No readings this week.")}</div>}
      </div>

      {/* History */}
      <Section>{t("সব রিডিং", "All readings")}</Section>
      <div className="dir-list">
        {mine.map((r) => {
          const v = verdict(r, prefs.preg);
          return (
            <div key={r.id} className={"dept-row dir-row tone-" + LV_TONE[v.lv]}>
              <span className="ic"><I n={v.lv === "good" ? "check" : "warn"} size={20} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row" style={{ gap: 6 }}>
                  <b style={{ flex: 1, fontSize: 16 }}>{r.kind === "sugar" ? showSugar(r.sugar!) : `${n(r.sys!)}/${n(r.dia!)}`}</b>
                  <span className={LV_CHIP[v.lv]} style={{ fontSize: 11 }}>{tt(v.l)}</span>
                </div>
                <div className="small" style={{ color: "var(--tc)" }}>
                  {r.kind === "sugar" ? tt(WHEN.find((w) => w.id === r.when)!.l) : r.pulse ? t(`পালস ${n(r.pulse)}`, `Pulse ${r.pulse}`) : t("প্রেশার", "BP")}
                  {" · "}{timeL(r.at)}{r.demo ? ` · ${t("ডেমো", "demo")}` : ""}
                </div>
              </div>
              <button className="call-ic" style={{ background: "var(--s2)", color: "var(--m)" }} onClick={() => setList(list.filter((x) => x.id !== r.id))} aria-label={t("মুছুন", "Delete")}><I n="trash" size={16} /></button>
            </div>
          );
        })}
      </div>
      {mine.length === 0 && <div className="muted" style={{ textAlign: "center", padding: 16 }}>{t("এখনো কোনো রিডিং নেই", "No readings yet")}</div>}
      {hasDemo && <div style={{ padding: "0 14px 12px" }}><button className="btn o sm" onClick={() => setList(list.filter((r) => !r.demo))}><I n="trash" size={16} /> {t("ডেমো রিডিং মুছুন", "Clear demo readings")}</button></div>}

      {/* Ranges */}
      <Section>{t("কোনটা ভালো, কোনটা খারাপ", "What counts as good or bad")}</Section>
      <div className="card" style={{ marginTop: 0 }}>
        {kind === "sugar" ? (
          <table className="tbl">
            <tbody>
              <tr><td>{t("খালি পেটে", "Fasting")}</td><td style={{ color: "var(--g)" }}>{prefs.preg ? `≤ ${showSugar(5.3)}` : `${showSugar(3.9)} ${t("থেকে", "to")} ${showSugar(5.5)}`}</td></tr>
              <tr><td>{t("খাওয়ার ২ ঘণ্টা পরে", "2 h after a meal")}</td><td style={{ color: "var(--g)" }}>{prefs.preg ? `≤ ${showSugar(6.7)}` : `< ${showSugar(7.8)}`}</td></tr>
              <tr><td>{t("কম (বিপদ)", "Low (danger)")}</td><td style={{ color: "var(--r)" }}>{`< ${showSugar(3.9)}`}</td></tr>
              <tr><td>{t("খুব বেশি (জরুরি)", "Very high (urgent)")}</td><td style={{ color: "var(--r)" }}>{`≥ ${showSugar(16.7)}`}</td></tr>
            </tbody>
          </table>
        ) : (
          <table className="tbl">
            <tbody>
              <tr><td>{t("ভালো", "Good")}</td><td style={{ color: "var(--g)" }}>{t("১২০/৮০ এর নিচে", "Below 120/80")}</td></tr>
              <tr><td>{t("একটু বেশি", "A bit high")}</td><td style={{ color: "var(--a)" }}>{t("১২০ থেকে ১২৯ / ৮০ এর নিচে", "120 to 129 / below 80")}</td></tr>
              <tr><td>{t("বেশি", "High")}</td><td style={{ color: "var(--r)" }}>{prefs.preg ? t("১৪০/৯০ বা বেশি", "140/90 or more") : t("১৩০/৮০ বা বেশি", "130/80 or more")}</td></tr>
              <tr><td>{t("খুব বেশি (জরুরি)", "Very high (urgent)")}</td><td style={{ color: "var(--r)" }}>{prefs.preg ? t("১৬০/১১০ বা বেশি", "160/110 or more") : t("১৮০/১২০ বা বেশি", "180/120 or more")}</td></tr>
            </tbody>
          </table>
        )}
        <div className="small muted" style={{ marginTop: 8 }}>{t("ডাক্তার আপনার জন্য আলাদা লক্ষ্য দিলে সেটাই আগে মানুন।", "If your doctor gave you a different target, follow that first.")}</div>
      </div>

      <div className="row" style={{ gap: 8, padding: "0 14px 12px" }}>
        <Link href={`/serial/?spec=${kind === "sugar" ? "diabetes" : "heart"}`} className="btn o sm" style={{ flex: 1 }}><I n="steth" size={16} /> {t("ডাক্তার দেখান", "See a doctor")}</Link>
        <Link href="/lab/" className="btn o sm" style={{ flex: 1 }}><I n="flask" size={16} /> {t("HbA1c টেস্ট", "HbA1c test")}</Link>
      </div>

      <Disclaimer source={["WHO, ADA (সুগার) ও ISH (প্রেশার) এর সাধারণ সীমা", "General ranges from WHO, ADA (sugar) and ISH (blood pressure)"]} />
    </>
  );
}

function Spark({ rows, kind, preg }: { rows: Reading[]; kind: Kind; preg: boolean }) {
  if (rows.length < 2) return null;
  const W = 300, H = 90, P = 8;
  const vals = kind === "sugar" ? rows.map((r) => r.sugar!) : rows.flatMap((r) => [r.sys!, r.dia!]);
  const lo = Math.min(...vals, kind === "sugar" ? 3.9 : 60) - (kind === "sugar" ? 0.5 : 5);
  const hi = Math.max(...vals, kind === "sugar" ? 7.8 : 140) + (kind === "sugar" ? 0.5 : 5);
  const x = (i: number) => P + (i * (W - 2 * P)) / (rows.length - 1);
  const y = (v: number) => H - P - ((v - lo) * (H - 2 * P)) / (hi - lo);
  const band = kind === "sugar" ? [3.9, preg ? 6.7 : 7.8] : [90, 120];
  const line = (f: (r: Reading) => number) => rows.map((r, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(f(r)).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: 90, marginTop: 10 }} aria-hidden>
      <rect x={0} y={y(band[1])} width={W} height={y(band[0]) - y(band[1])} fill="rgba(34,211,155,.10)" />
      <path d={line((r) => (kind === "sugar" ? r.sugar! : r.sys!))} fill="none" stroke="var(--t)" strokeOpacity={0.6} strokeWidth={1.6} />
      {kind === "bp" && <path d={line((r) => r.dia!)} fill="none" stroke="var(--t)" strokeOpacity={0.35} strokeWidth={1.4} strokeDasharray="3 3" />}
      {rows.map((r, i) => {
        const v = verdict(r, preg);
        return <circle key={r.id} cx={x(i)} cy={y(kind === "sugar" ? r.sugar! : r.sys!)} r={4} fill={LV_COLOR[v.lv]} />;
      })}
    </svg>
  );
}
