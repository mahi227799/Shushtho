"use client";

/* Period tracker (Gynae): log period days, flow and symptoms; see the next period and the fertile window on a
   calendar; get reminders; and a cycle check that points irregular cycles to a gynae doctor. Danger signs and 999
   come first. Data stays on this phone. Never a diagnosis, and the fertile window is not birth control. Demo cycles included. */

import Link from "next/link";
import { useMemo, useState } from "react";
import { Disclaimer, Phone, TopBack, useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { DAYS, DemoNote, Section, Sheet, useFmtDate, useT } from "@/components/Dir";
import { isoDay, useStored } from "@/lib/store";
import {
  DEF_PREFS, DEF_REMIND, FLOWS, MONTHS_FULL, PERIOD_KEY, PREFS_KEY, REMIND_KEY, SYMPTOMS, addDays, analyse, dayKind, demoData, diffDays,
  periodDaySet, togglePeriodDay, type Analysis, type Check, type DayLog, type Flow, type PeriodData, type PeriodPrefs, type Remind, type Stage,
} from "@/lib/period";

export default function PeriodPage() {
  return (
    <Phone tab="home">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t } = useT();
  const [stored, setStored, r1] = useStored<PeriodData | null>(PERIOD_KEY, null);
  const [prefs, setPrefs, r2] = useStored<PeriodPrefs>(PREFS_KEY, DEF_PREFS);
  const [remind, setRemind, r3] = useStored<Remind>(REMIND_KEY, DEF_REMIND);
  // Demo cycles are dated from today, so they are made on the phone after it opens, never during the build.
  const data = useMemo(() => (r1 && r2 && r3 ? stored ?? demoData() : null), [r1, r2, r3, stored]);
  return (
    <>
      <TopBack title={t("মাসিক ট্র্যাকার", "Period tracker")} back="/care/?c=gynae" />
      {data ? <Tracker data={data} setData={setStored} prefs={prefs} setPrefs={setPrefs} remind={remind} setRemind={setRemind} /> : <div style={{ height: 480 }} />}
    </>
  );
}

const STAGES: { id: Stage; l: [string, string] }[] = [
  { id: "teen", l: ["কিশোরী (প্রথম ২ বছর)", "Teen (first 2 years)"] },
  { id: "adult", l: ["প্রাপ্তবয়স্ক", "Adult"] },
  { id: "meno", l: ["৪৫+ (মেনোপজের কাছাকাছি)", "45+ (near menopause)"] },
];

function Tracker({ data, setData, prefs, setPrefs, remind, setRemind }: {
  data: PeriodData; setData: (d: PeriodData) => void; prefs: PeriodPrefs; setPrefs: (p: PeriodPrefs) => void; remind: Remind; setRemind: (r: Remind) => void;
}) {
  const { t, n, tt } = useT();
  const fmt = useFmtDate();
  const toast = useToast();
  const today = isoDay();
  const a = useMemo(() => analyse(data, prefs, today), [data, prefs, today]);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [sel, setSel] = useState<string | null>(null);
  const [danger, setDanger] = useState(false);
  const [wipe, setWipe] = useState(false);
  const hasDemo = data.periods.some((p) => p.demo) || Object.values(data.days).some((d) => d.demo);
  const daysL = (d: number) => t(`${n(d)} দিন`, `${d} day${d === 1 ? "" : "s"}`);
  const fill = (s: string, c: Check) => s.replace(/\{n\}/g, n(c.n ?? 0)).replace(/\{m\}/g, n(c.m ?? 0));
  const maxCycle = prefs.stage === "teen" ? 45 : 35;

  const startToday = () => {
    setData({ periods: [...data.periods, { start: today }], days: { ...data.days, [today]: { ...data.days[today], flow: data.days[today]?.flow ?? "medium" } } });
    toast(t("আজ মাসিক শুরু লেখা হয়েছে", "Period start saved for today"));
  };
  const endToday = () => {
    setData({ ...data, periods: a.periods.map((p) => (p === a.last ? { ...p, end: today } : p)) });
    toast(t("মাসিক শেষ লেখা হয়েছে", "Period end saved"));
  };
  const saveDay = (day: string, on: boolean, log: DayLog) => {
    const wasOn = periodDaySet(a.periods, today, a.avgLen).has(day);
    const periods = wasOn === on ? data.periods : togglePeriodDay(data, day, on, today, a.avgLen);
    const clean: DayLog = { ...(on && log.flow ? { flow: log.flow } : {}), ...(log.sym?.length ? { sym: log.sym } : {}), ...(log.note?.trim() ? { note: log.note.trim() } : {}) };
    const days = { ...data.days };
    if (Object.keys(clean).length) days[day] = clean; else delete days[day];
    setData({ periods, days });
    setSel(null);
    toast(t("সেভ হয়েছে", "Saved"));
  };
  const clearDemo = () => {
    setData({ periods: data.periods.filter((p) => !p.demo), days: Object.fromEntries(Object.entries(data.days).filter(([, d]) => !d.demo)) });
    toast(t("ডেমো তথ্য মুছে ফেলা হয়েছে", "Demo data cleared"));
  };

  // Reminders: a set number of days before the next period, and on the first day of the next fertile window.
  const remindOn = a.nextStart && !a.late && !a.onPeriod ? (diffDays(today, a.nextStart) <= remind.before ? today : addDays(a.nextStart, -remind.before)) : null;
  const fertileNext = a.preds.find((p) => p.fStart >= today)?.fStart ?? null;
  const testReminder = async () => {
    // Discreet wording: the notification never says "period" on a lock screen.
    const body = a.nextStart && !a.late ? t(`ক্যালেন্ডার রিমাইন্ডার: ${n(Math.max(0, a.daysToNext))} দিন পরে`, `Calendar reminder: in ${Math.max(0, a.daysToNext)} days`) : t("ক্যালেন্ডার রিমাইন্ডার", "Calendar reminder");
    try {
      if ("Notification" in window) {
        const perm = Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
        if (perm === "granted") { new Notification("Sustho", { body, icon: "/icon-192.png" }); return; }
      }
    } catch {}
    toast(body);
  };

  return (
    <div className="fade-in">
      {hasDemo && <DemoNote what={["ডেমো: আগের ৪টি মাসিক আগে থেকে দেওয়া আছে। আপনার তথ্য শুধু এই ফোনে থাকে, কোথাও পাঠানো হয় না।", "Demo: four past periods are filled in. What you log stays on this phone only and is never sent anywhere."]} />}

      {/* Danger signs and 999 first */}
      <div className="card redcard" style={{ padding: 12 }}>
        <div className="row" style={{ gap: 10 }}>
          <span className="ic tone-red" style={{ width: 38, height: 38 }}><I n="warn" size={18} /></span>
          <b style={{ flex: 1, fontSize: 13.5, lineHeight: 1.3 }}>{t("খুব বেশি রক্তপাত, অজ্ঞান ভাব বা তীব্র পেটব্যথা?", "Very heavy bleeding, fainting or severe belly pain?")}</b>
          <button className="pill" onClick={() => setDanger(!danger)} aria-expanded={danger}>{danger ? t("লুকান", "Hide") : t("লক্ষণ দেখুন", "See signs")}</button>
        </div>
        {danger && (
          <div className="fade-in">
            <div className="small" style={{ fontWeight: 700, margin: "10px 0 4px", color: "var(--warm-t)" }}>{t("এসব হলে এখনই হাসপাতালে যান বা ৯৯৯ এ কল করুন", "Go to hospital now or call 999 if")}</div>
            <ul className="info-list">
              <li>{t("২ ঘণ্টার বেশি ধরে প্রতি ঘণ্টায় প্যাড বা কাপড় ভিজে যাচ্ছে", "A pad or cloth is soaked every hour for more than 2 hours")}</li>
              <li>{t("রক্তপাতের সাথে অজ্ঞান ভাব, খুব মাথা ঘোরা বা বুক ধড়ফড়", "Fainting, feeling very dizzy or a racing heart with bleeding")}</li>
              <li>{t("তলপেটের এক পাশে তীব্র ব্যথা, বিশেষ করে মাসিক দেরিতে হলে বা গর্ভধারণের সম্ভাবনা থাকলে", "Severe pain low on one side of the belly, especially with a late period or a chance of pregnancy")}</li>
              <li>{t("গর্ভাবস্থায় যেকোনো রক্তপাত", "Any bleeding during pregnancy")}</li>
            </ul>
          </div>
        )}
        <div className="row" style={{ gap: 8, marginTop: 10 }}>
          <a href="tel:999" className="btn r sm" style={{ flex: 1 }}><I n="phone" size={16} /> {t("৯৯৯ জরুরি", "999 Emergency")}</a>
          <a href="tel:16263" className="btn o sm" style={{ flex: 1 }}><I n="phone" size={16} /> {t("১৬২৬৩ স্বাস্থ্য বাতায়ন", "16263 Health line")}</a>
        </div>
      </div>

      {/* Where you are in the cycle */}
      <div className="card pt-hero">
        <div className="row" style={{ gap: 14 }}>
          <Ring a={a} />
          <div style={{ flex: 1, minWidth: 0 }}>
            {a.onPeriod ? (
              <>
                <div className="small muted">{t("মাসিক চলছে", "On your period")}</div>
                <b style={{ fontSize: 22, display: "block", lineHeight: 1.2 }}>{t(`দিন ${n(a.periodDay)}`, `Day ${a.periodDay}`)}</b>
                <div className="small">{t(`সাধারণত ${n(a.avgLen)} দিন থাকে`, `Usually lasts ${a.avgLen} days`)}</div>
              </>
            ) : a.late ? (
              <>
                <div className="small muted">{t("পরের মাসিক", "Next period")}</div>
                <b style={{ fontSize: 22, display: "block", lineHeight: 1.2, color: "var(--a)" }}>{t(`${n(a.late)} দিন দেরি`, `${a.late} day${a.late === 1 ? "" : "s"} late`)}</b>
                <div className="small">{t("আশা ছিল ", "Expected ")}{fmt(a.nextStart!)}</div>
              </>
            ) : a.nextStart ? (
              <>
                <div className="small muted">{t("পরের মাসিক (আনুমানিক)", "Next period (estimate)")}</div>
                <b style={{ fontSize: 22, display: "block", lineHeight: 1.2 }}>{a.daysToNext === 0 ? t("আজ", "Today") : t(`${n(a.daysToNext)} দিন পরে`, `In ${a.daysToNext} day${a.daysToNext === 1 ? "" : "s"}`)}</b>
                <div className="small">{fmt(a.nextStart)}</div>
              </>
            ) : (
              <>
                <b style={{ fontSize: 17, display: "block", lineHeight: 1.3 }}>{t("শেষ মাসিক কবে শুরু হয়েছিল?", "When did your last period start?")}</b>
                <div className="small muted">{t("আজ শুরু হলে নিচে চাপ দিন, না হলে ক্যালেন্ডারে তারিখটি বেছে নিন।", "Tap below if it started today, or pick the date on the calendar.")}</div>
              </>
            )}
            {a.fertileNow && <span className="chip b" style={{ marginTop: 6 }}>{t("উর্বর সময় (আনুমানিক)", "Fertile window (estimate)")}</span>}
          </div>
        </div>
        <div style={{ marginTop: 12 }}>
          {a.onPeriod && a.open ? (
            <button className="btn g" onClick={endToday}><I n="check" /> {t("আজ মাসিক শেষ হয়েছে", "My period ended today")}</button>
          ) : !a.onPeriod ? (
            <button className="btn pk" onClick={startToday}><I n="droplets" /> {t("আজ মাসিক শুরু হয়েছে", "My period started today")}</button>
          ) : null}
          <div className="small muted" style={{ marginTop: 8, textAlign: "center" }}>{t("অন্য দিনের কথা লিখতে ক্যালেন্ডারে সেই তারিখে চাপ দিন", "To log another day, tap that date on the calendar")}</div>
        </div>
      </div>

      {a.late >= 7 && prefs.stage !== "meno" && (
        <div className="card" style={{ borderColor: "var(--a)" }}>
          <div className="row" style={{ alignItems: "flex-start" }}>
            <span className="ic tone-amber"><I n="info" size={20} /></span>
            <div style={{ flex: 1 }}>
              <b>{t(`মাসিক ${n(a.late)} দিন দেরি`, `Your period is ${a.late} days late`)}</b>
              <div className="small" style={{ marginTop: 4 }}>{t("গর্ভধারণের সম্ভাবনা থাকলে প্রস্রাবের প্রেগন্যান্সি টেস্ট করুন, ফার্মেসিতে পাওয়া যায়। দুশ্চিন্তা, অসুখ, ভ্রমণ বা ওজন বদলেও মাসিক দেরি হতে পারে।", "If you could be pregnant, take a urine pregnancy test; pharmacies sell them. Stress, illness, travel or weight change can also delay a period.")}</div>
            </div>
          </div>
          <div className="row" style={{ gap: 8, marginTop: 10 }}>
            <Link href="/pregnancy/" className="btn o sm" style={{ flex: 1 }}><I n="baby" size={16} /> {t("মা ও শিশুর যত্ন", "Pregnancy care")}</Link>
            <Link href="/pharmacy/" className="btn o sm" style={{ flex: 1 }}><I n="bike" size={16} /> {t("ওষুধ বাসায়", "Medicine delivery")}</Link>
          </div>
        </div>
      )}

      {/* Calendar */}
      <Calendar a={a} data={data} month={month} setMonth={setMonth} today={today} onPick={setSel} />

      {/* Cycle summary and checks */}
      <Section>{t("আপনার চক্র", "Your cycle")}</Section>
      <div className="card" style={{ marginTop: 0 }}>
        <div className="pt-stats">
          <div><div className="small muted">{t("গড় চক্র", "Average cycle")}</div><b>{daysL(a.avgCycle)}</b></div>
          <div><div className="small muted">{t("গড় মাসিক", "Average period")}</div><b>{daysL(a.avgLen)}</b></div>
          <div><div className="small muted">{t("লেখা চক্র", "Cycles logged")}</div><b>{n(a.cycles.length)}</b></div>
        </div>
        {a.cycles.length >= 2 && <Bars cycles={a.cycles.slice(-6)} max={maxCycle} />}
        {!a.enough && <div className="small muted" style={{ marginTop: 10 }}>{t(`২ থেকে ৩টি মাসিক লিখলে হিসাব আরও ঠিক হবে। এখন সাধারণ চক্র ${n(prefs.cycle)} দিন ধরা হয়েছে।`, `Log 2 or 3 periods for better estimates. For now a ${prefs.cycle}-day cycle is used.`)}</div>}
      </div>

      {a.enough && a.checks.length === 0 && (
        <div className="card" style={{ borderColor: "rgba(34,211,155,.35)" }}>
          <div className="row" style={{ alignItems: "flex-start" }}>
            <span className="ic tone-green"><I n="check" size={20} /></span>
            <div style={{ flex: 1 }}>
              <b>{t("চক্র নিয়মিত দেখাচ্ছে", "Your cycles look regular")}</b>
              <div className="small muted">{prefs.stage === "teen" ? t("কিশোরীদের সাধারণ চক্র ২১ থেকে ৪৫ দিন।", "A usual cycle for teens is 21 to 45 days.") : t("সাধারণ চক্র ২১ থেকে ৩৫ দিন, মাসিক ২ থেকে ৭ দিন।", "A usual cycle is 21 to 35 days, with 2 to 7 days of bleeding.")}</div>
            </div>
          </div>
        </div>
      )}

      {a.checks.length > 0 && (
        <div className="card" style={{ borderColor: "var(--a)" }}>
          <div className="row" style={{ marginBottom: 8 }}>
            <span className="ic tone-amber"><I n="warn" size={20} /></span>
            <b style={{ flex: 1 }}>{t("কিছু বিষয় গাইনি ডাক্তারকে দেখানো ভালো", "A few things worth showing a gynae doctor")}</b>
          </div>
          {a.checks.map((c) => (
            <div key={c.id} style={{ padding: "8px 0", borderTop: "1px solid var(--line)" }}>
              <b style={{ fontSize: 14 }}>{fill(tt(c.l), c)}</b>
              <div className="small" style={{ color: "var(--tc, var(--m))" }}>{fill(tt(c.tip), c)}</div>
            </div>
          ))}
          <div className="small muted" style={{ marginTop: 6 }}>{t("অনিয়মিত মাসিকের অনেক কারণ থাকে: দুশ্চিন্তা, ওজন বাড়া বা কমা, থাইরয়েড, PCOS বা বুকের দুধ খাওয়ানো। এটা রোগ নির্ণয় নয়।", "Irregular periods have many causes: stress, weight change, thyroid problems, PCOS or breastfeeding. This is not a diagnosis.")}</div>
          <div className="row" style={{ gap: 8, marginTop: 10 }}>
            <Link href="/serial/?spec=gynae" className="btn o sm" style={{ flex: 1 }}><I n="steth" size={16} /> {t("গাইনি ডাক্তার", "Gynae doctor")}</Link>
            <Link href="/lab/" className="btn o sm" style={{ flex: 1 }}><I n="flask" size={16} /> {t("বাসায় টেস্ট", "Home lab test")}</Link>
          </div>
        </div>
      )}

      {a.pcos && (
        <div className="card tone-purple" style={{ borderColor: "var(--tl)" }}>
          <div className="row" style={{ alignItems: "flex-start" }}>
            <span className="ic tone-purple"><I n="info" size={20} /></span>
            <div style={{ flex: 1 }}>
              <b>{t("PCOS সম্পর্কে জানুন", "About PCOS")}</b>
              <div className="small" style={{ marginTop: 4 }}>{t("লম্বা বা অনিয়মিত চক্র, বিশেষ করে ব্রণ বা মুখে-শরীরে বাড়তি লোমের সাথে, PCOS এর লক্ষণের সাথে মেলে। PCOS নারীদের খুব সাধারণ একটি হরমোনের সমস্যা, চিকিৎসায় ভালো থাকা যায়। আছে কিনা তা শুধু ডাক্তার পরীক্ষা ও টেস্ট করে বলতে পারবেন।", "Long or irregular cycles, especially with acne or extra hair on the face or body, match the signs of PCOS. PCOS is a common hormone condition in women and it can be managed. Only a doctor can tell if you have it, with a check-up and tests.")}</div>
            </div>
          </div>
          <Link href="/serial/?spec=gynae" className="btn o sm" style={{ marginTop: 10 }}><I n="calendar" size={16} /> {t("গাইনি ডাক্তারের সিরিয়াল নিন", "Book a gynae doctor")}</Link>
        </div>
      )}

      {/* Reminders */}
      <Section>{t("রিমাইন্ডার", "Reminders")}</Section>
      <div className="card" style={{ marginTop: 0 }}>
        <div className="row">
          <span className="ic tone-pink"><I n="bellring" size={20} /></span>
          <b style={{ flex: 1, fontSize: 14 }}>{t("মাসিকের আগে মনে করাবে", "Remind me before my period")}</b>
          <button className={"toggle" + (remind.on ? "" : " off")} onClick={() => setRemind({ ...remind, on: !remind.on })} aria-pressed={remind.on} aria-label={t("মাসিকের রিমাইন্ডার", "Period reminder")} />
        </div>
        {remind.on && (
          <>
            <div className="row" style={{ gap: 6, marginTop: 10, flexWrap: "wrap" }}>
              {[1, 2, 3].map((d) => <button key={d} className={"pill" + (remind.before === d ? " on" : "")} onClick={() => setRemind({ ...remind, before: d })} aria-pressed={remind.before === d}>{t(`${n(d)} দিন আগে`, `${d} day${d > 1 ? "s" : ""} before`)}</button>)}
            </div>
            <div className="small" style={{ marginTop: 8 }}>{t("পরের রিমাইন্ডার: ", "Next reminder: ")}<b>{remindOn ? `${fmt(remindOn)}, ${t("সকাল ৯টা", "9 am")}` : t("পরের মাসিকের তারিখ জানা গেলে", "once the next period can be estimated")}</b></div>
          </>
        )}
        <div className="row" style={{ marginTop: 12, paddingTop: 10, borderTop: "1px solid var(--line)" }}>
          <span className="ic tone-blue"><I n="calendar" size={20} /></span>
          <b style={{ flex: 1, fontSize: 14 }}>{t("উর্বর সময় শুরুর দিন মনে করাবে", "Remind me when the fertile window starts")}</b>
          <button className={"toggle" + (remind.fertile ? "" : " off")} onClick={() => setRemind({ ...remind, fertile: !remind.fertile })} aria-pressed={remind.fertile} aria-label={t("উর্বর সময়ের রিমাইন্ডার", "Fertile window reminder")} />
        </div>
        {remind.fertile && fertileNext && <div className="small" style={{ marginTop: 8 }}>{t("পরের রিমাইন্ডার: ", "Next reminder: ")}<b>{fmt(fertileNext)}, {t("সকাল ৯টা", "9 am")}</b></div>}
        <button className="btn o sm" style={{ marginTop: 12 }} onClick={testReminder}><I n="bell" size={16} /> {t("এখন একটা পরীক্ষামূলক রিমাইন্ডার দেখুন", "Show a test reminder now")}</button>
        <div className="small muted" style={{ marginTop: 8 }}><I n="lock" size={13} /> {t("লক স্ক্রিনে শুধু “ক্যালেন্ডার রিমাইন্ডার” দেখাবে, মাসিক শব্দটি নয়।", "The lock screen shows only “Calendar reminder”, never the word period.")}</div>
      </div>

      {/* About you */}
      <Section>{t("আপনার তথ্য", "About you")}</Section>
      <div className="card" style={{ marginTop: 0 }}>
        <div className="small muted" style={{ marginBottom: 6 }}>{t("জীবনের কোন সময়ে আছেন", "Stage of life")}</div>
        <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
          {STAGES.map((s) => <button key={s.id} className={"pill" + (prefs.stage === s.id ? " on" : "")} onClick={() => setPrefs({ ...prefs, stage: s.id })} aria-pressed={prefs.stage === s.id}>{tt(s.l)}</button>)}
        </div>
        {prefs.stage === "teen" && <div className="small" style={{ marginTop: 8 }}>{t("মাসিক শুরুর প্রথম ২ বছর চক্র অনিয়মিত হওয়া সাধারণ। তবে ৭ দিনের বেশি রক্তপাত, খুব বেশি রক্ত বা ৩ মাস মাসিক বন্ধ থাকলে ডাক্তার দেখান।", "In the first 2 years of periods, irregular cycles are common. Still see a doctor for bleeding over 7 days, very heavy bleeding or no period for 3 months.")}</div>}
        {prefs.stage === "meno" && <div className="small" style={{ marginTop: 8 }}>{t("মেনোপজের কাছাকাছি সময়ে চক্র বদলানো সাধারণ। খুব বেশি রক্তপাত, দুই মাসিকের মাঝে রক্তপাত, বা ১২ মাস মাসিক বন্ধ থাকার পর যেকোনো রক্তপাত হলে ডাক্তার দেখান।", "Cycles often change near menopause. See a doctor for very heavy bleeding, bleeding between periods, or any bleeding after 12 months without a period.")}</div>}
        <div className="row" style={{ marginTop: 12 }}>
          <span style={{ flex: 1, fontSize: 14 }}>{t("সাধারণ চক্র", "Usual cycle")}</span>
          <Step value={prefs.cycle} min={20} max={45} onChange={(v) => setPrefs({ ...prefs, cycle: v })} label={daysL(prefs.cycle)} />
        </div>
        <div className="row" style={{ marginTop: 10 }}>
          <span style={{ flex: 1, fontSize: 14 }}>{t("সাধারণ মাসিক", "Usual period")}</span>
          <Step value={prefs.len} min={2} max={10} onChange={(v) => setPrefs({ ...prefs, len: v })} label={daysL(prefs.len)} />
        </div>
        <div className="small muted" style={{ marginTop: 8 }}>{t("২টি চক্র লেখা হলে অ্যাপ নিজেই আপনার গড় ব্যবহার করবে।", "Once 2 cycles are logged, the app uses your own average.")}</div>
      </div>

      {/* Self-care and when to see a doctor */}
      <Section>{t("ব্যথা কমাতে যা করতে পারেন", "What helps with period pain")}</Section>
      <div className="card" style={{ marginTop: 0 }}>
        <ul className="info-list">
          <li>{t("তলপেটে গরম পানির ব্যাগ বা গরম সেঁক দিন", "Put a hot water bottle or a warm cloth on your lower belly")}</li>
          <li>{t("হালকা হাঁটা বা স্ট্রেচিং করুন, বিশ্রাম নিন", "Walk gently or stretch, and rest")}</li>
          <li>{t("পানি বেশি খান। আয়রনসমৃদ্ধ খাবার খান: শাক, ডাল, ডিম, কলিজা", "Drink plenty of water. Eat iron-rich food: leafy greens, lentils, eggs, liver")}</li>
          <li>{t("প্যারাসিটামল প্যাকেটের নিয়ম মেনে খাওয়া যায়। অন্য ব্যথার ওষুধের আগে ডাক্তার বা ফার্মাসিস্টকে জিজ্ঞেস করুন, বিশেষ করে গ্যাস্ট্রিক, অ্যাজমা থাকলে বা ডেঙ্গুর মৌসুমে।", "Paracetamol can help, taken as the pack says. Ask a doctor or pharmacist before other painkillers, especially with gastric problems, asthma or in dengue season.")}</li>
          <li>{t("কাপড় ব্যবহার করলে প্রতিবার সাবান দিয়ে ধুয়ে রোদে শুকান। প্যাড ৪ থেকে ৬ ঘণ্টা পরপর বদলান।", "If you use cloth, wash it with soap and dry it in the sun every time. Change pads every 4 to 6 hours.")}</li>
        </ul>
      </div>

      <Section>{t("কখন গাইনি ডাক্তার দেখাবেন", "When to see a gynae doctor")}</Section>
      <div className="card" style={{ marginTop: 0 }}>
        <ul className="info-list">
          <li>{t("চক্র ২১ দিনের কম বা ৩৫ দিনের বেশি", "Cycles shorter than 21 days or longer than 35 days")}</li>
          <li>{t("মাসিক ৭ দিনের বেশি থাকে বা খুব বেশি রক্ত যায়", "Periods last more than 7 days or are very heavy")}</li>
          <li>{t("দুই মাসিকের মাঝে বা সহবাসের পরে রক্তপাত", "Bleeding between periods or after sex")}</li>
          <li>{t("ব্যথায় স্কুল, কাজ বা ঘরের কাজ বন্ধ হয়ে যায়", "Pain that stops school, work or housework")}</li>
          <li>{t("গর্ভধারণ ছাড়াই ৩ মাস মাসিক বন্ধ", "No period for 3 months without pregnancy")}</li>
          <li>{t("মেনোপজের পরে (১২ মাস মাসিক বন্ধ থাকার পর) যেকোনো রক্তপাত", "Any bleeding after menopause (after 12 months without a period)")}</li>
          <li>{t("১৫ বছর বয়সেও মাসিক শুরু না হলে", "Periods have not started by age 15")}</li>
        </ul>
        <Link href="/serial/?spec=gynae" className="btn o sm" style={{ marginTop: 10 }}><I n="steth" size={16} /> {t("গাইনি ডাক্তারের সিরিয়াল", "Gynae doctor serial")}</Link>
      </div>

      {/* Data on this phone */}
      <div style={{ padding: "0 14px 12px", display: "grid", gap: 8 }}>
        {hasDemo && <button className="btn o sm" onClick={clearDemo}><I n="trash" size={16} /> {t("ডেমো তথ্য মুছুন", "Clear demo data")}</button>}
        <button className="btn o sm" onClick={() => { if (wipe) { setData({ periods: [], days: {} }); setWipe(false); toast(t("সব মাসিকের তথ্য মুছে ফেলা হয়েছে", "All period data deleted")); } else setWipe(true); }}>
          <I n="trash" size={16} /> {wipe ? t("নিশ্চিত? আবার চাপ দিন", "Sure? Tap again to delete") : t("আমার সব মাসিকের তথ্য মুছুন", "Delete all my period data")}
        </button>
        <div className="small muted" style={{ textAlign: "center" }}><I n="lock" size={13} /> {t("সব তথ্য শুধু এই ফোনে থাকে, কোথাও পাঠানো হয় না।", "Everything stays on this phone and is never sent anywhere.")}</div>
      </div>

      <Disclaimer source={["NHS ও ACOG এর মাসিক চক্র নির্দেশিকা, WHO", "NHS and ACOG guidance on menstrual cycles, WHO"]} />

      {sel && <DaySheet day={sel} a={a} data={data} today={today} onClose={() => setSel(null)} onSave={saveDay} />}
    </div>
  );
}

function Ring({ a }: { a: Analysis }) {
  const { t, n } = useT();
  const R = 40, C = 2 * Math.PI * R;
  const frac = a.last ? Math.min(1, a.cycleDay / a.avgCycle) : 0;
  return (
    <div className="pt-ring">
      <svg viewBox="0 0 100 100" width="96" height="96" aria-hidden>
        <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(255,120,190,.18)" strokeWidth="9" />
        <circle cx="50" cy="50" r={R} fill="none" stroke={a.late ? "var(--a)" : "#ff7eb6"} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(C * frac).toFixed(1)} ${C.toFixed(1)}`} transform="rotate(-90 50 50)" />
      </svg>
      <div className="pt-ring-in">{a.last ? <><small>{t("চক্রের দিন", "Cycle day")}</small><b>{n(a.cycleDay)}</b></> : <I n="calheart" size={28} />}</div>
    </div>
  );
}

function Calendar({ a, data, month, setMonth, today, onPick }: { a: Analysis; data: PeriodData; month: string; setMonth: (m: string) => void; today: string; onPick: (d: string) => void }) {
  const { t, n, tt } = useT();
  const fmt = useFmtDate();
  const [y, m] = month.split("-").map(Number);
  const lead = (new Date(y, m - 1, 1).getDay() + 1) % 7; // weeks start on Saturday
  const dim = new Date(y, m, 0).getDate();
  const cells: (string | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length: dim }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`)];
  const shift = (k: number) => { const d = new Date(y, m - 1 + k, 1); setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); };
  const KIND_L = { period: t("মাসিক", "period"), pred: t("সম্ভাব্য মাসিক", "predicted period"), ov: t("সম্ভাব্য ডিম্বস্ফোটন", "likely ovulation"), fertile: t("উর্বর সময়", "fertile window") };
  return (
    <div className="card pt-cal">
      <div className="pt-cal-head">
        <button className="back" onClick={() => shift(-1)} aria-label={t("আগের মাস", "Previous month")}><I n="chevl" size={18} /></button>
        <b style={{ flex: 1, textAlign: "center", fontSize: 16 }}>{tt(MONTHS_FULL[m - 1])} {n(y)}</b>
        {month !== today.slice(0, 7) && <button className="pill" onClick={() => setMonth(today.slice(0, 7))}>{t("আজ", "Today")}</button>}
        <button className="back" onClick={() => shift(1)} aria-label={t("পরের মাস", "Next month")}><I n="chevron" size={18} /></button>
      </div>
      <div className="pt-grid" role="grid">
        {DAYS.map((d) => <div key={d[1]} className="pt-wd">{tt(d)}</div>)}
        {cells.map((d, i) => {
          if (!d) return <div key={"b" + i} />;
          const k = dayKind(a, d, today);
          const log = data.days[d];
          const hasLog = !!(log?.sym?.length || log?.note);
          return (
            <button key={d} className={"pt-day" + (k ? " " + k : "") + (d === today ? " today" : "") + (hasLog ? " log" : "")} onClick={() => onPick(d)}
              aria-label={`${fmt(d)}${k ? ", " + KIND_L[k] : ""}${d === today ? ", " + t("আজ", "today") : ""}`}>
              {n(Number(d.slice(8)))}
            </button>
          );
        })}
      </div>
      <div className="pt-legend">
        <span><i style={{ background: "#e2508f" }} />{t("মাসিক", "Period")}</span>
        <span><i style={{ border: "1.5px dashed #ff7eb6" }} />{t("সম্ভাব্য মাসিক", "Predicted period")}</span>
        <span><i style={{ background: "rgba(90,184,255,.3)" }} />{t("উর্বর সময়", "Fertile window")}</span>
        <span><i style={{ background: "rgba(90,184,255,.3)", border: "1.5px solid var(--b)" }} />{t("সম্ভাব্য ডিম্বস্ফোটন", "Likely ovulation")}</span>
        <span><i style={{ background: "var(--a)", borderRadius: "50%", width: 7, height: 7 }} />{t("লক্ষণ লেখা", "Symptoms logged")}</span>
      </div>
      <div className="small muted" style={{ marginTop: 8 }}>{t("সব হিসাব আনুমানিক। উর্বর সময় দেখে জন্মনিয়ন্ত্রণ করবেন না।", "All dates are estimates. Do not rely on the fertile window for birth control.")}</div>
    </div>
  );
}

function Bars({ cycles, max }: { cycles: { start: string; len: number }[]; max: number }) {
  const { n } = useT();
  const fmt = useFmtDate();
  const top = Math.max(45, ...cycles.map((c) => c.len));
  return (
    <div className="pt-bars" aria-hidden>
      {cycles.map((c) => {
        const ok = c.len >= 21 && c.len <= max;
        return (
          <div key={c.start} className="pt-bar">
            <b style={{ color: ok ? "var(--t)" : "var(--a)" }}>{n(c.len)}</b>
            <i style={{ height: Math.round((c.len / top) * 70), background: ok ? "#ff7eb6" : "var(--a)" }} />
            <span>{fmt(c.start, false)}</span>
          </div>
        );
      })}
    </div>
  );
}

function Step({ value, min, max, onChange, label }: { value: number; min: number; max: number; onChange: (v: number) => void; label: string }) {
  const { t } = useT();
  return (
    <span className="stepper">
      <button onClick={() => onChange(Math.max(min, value - 1))} aria-label={t("কমান", "Less")}><I n="minus" size={14} /></button>
      <b style={{ minWidth: 64, textAlign: "center" }}>{label}</b>
      <button onClick={() => onChange(Math.min(max, value + 1))} aria-label={t("বাড়ান", "More")}><I n="plus" size={14} /></button>
    </span>
  );
}

function DaySheet({ day, a, data, today, onClose, onSave }: { day: string; a: Analysis; data: PeriodData; today: string; onClose: () => void; onSave: (d: string, on: boolean, log: DayLog) => void }) {
  const { t, n, tt } = useT();
  const fmt = useFmtDate();
  const log = data.days[day] ?? {};
  const wasOn = periodDaySet(a.periods, today, a.avgLen).has(day);
  const [on, setOn] = useState(wasOn);
  const [flow, setFlow] = useState<Flow>(log.flow ?? "medium");
  const [sym, setSym] = useState<string[]>(log.sym ?? []);
  const [note, setNote] = useState(log.note ?? "");
  const future = day > today;
  const k = dayKind(a, day, today);
  const cycDay = a.last && day >= a.last.start ? diffDays(a.last.start, day) + 1 : 0;
  const sub = k === "period" ? t("মাসিকের দিন", "Period day") : k === "pred" ? t("সম্ভাব্য মাসিক (আনুমানিক)", "Predicted period (estimate)") : k === "ov" ? t("সম্ভাব্য ডিম্বস্ফোটনের দিন (আনুমানিক)", "Likely ovulation day (estimate)") : k === "fertile" ? t("উর্বর সময় (আনুমানিক)", "Fertile window (estimate)") : cycDay ? t(`চক্রের দিন ${n(cycDay)}`, `Cycle day ${cycDay}`) : undefined;
  const warn = on && flow === "heavy" && (sym.includes("dizzy") || sym.includes("clots"));
  const flip = (id: string) => setSym(sym.includes(id) ? sym.filter((x) => x !== id) : [...sym, id]);

  return (
    <Sheet onClose={onClose} icon="calheart" tone="pink" title={fmt(day) + (day === today ? ` · ${t("আজ", "Today")}` : "")} sub={sub}>
      {future ? (
        <>
          <div className="small" style={{ marginBottom: 12 }}>{t("এই দিনটি এলে লিখতে পারবেন।", "You can log this day when it comes.")}{k === "fertile" || k === "ov" ? " " + t("উর্বর সময় আনুমানিক, জন্মনিয়ন্ত্রণের জন্য এর উপর ভরসা করবেন না।", "The fertile window is an estimate; do not rely on it for birth control.") : ""}</div>
          <button className="btn o" onClick={onClose}>{t("ঠিক আছে", "OK")}</button>
        </>
      ) : (
        <>
          <div className="row" style={{ padding: "6px 0 10px" }}>
            <span className="ic tone-pink"><I n="droplets" size={20} /></span>
            <b style={{ flex: 1 }}>{t("এই দিনে মাসিক হয়েছে", "I had my period this day")}</b>
            <button className={"toggle" + (on ? "" : " off")} onClick={() => setOn(!on)} aria-pressed={on} aria-label={t("মাসিকের দিন", "Period day")} />
          </div>
          {on && (
            <>
              <div className="small muted" style={{ marginBottom: 6 }}>{t("রক্তের পরিমাণ", "Flow")}</div>
              <div className="row" style={{ gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
                {FLOWS.map((f) => <button key={f.id} className={"pill" + (flow === f.id ? " on" : "")} onClick={() => setFlow(f.id)} aria-pressed={flow === f.id}>{tt(f.l)}</button>)}
              </div>
            </>
          )}
          <div className="small muted" style={{ marginBottom: 6 }}>{t("লক্ষণ (যতগুলো খাটে)", "Symptoms (pick any)")}</div>
          <div className="row" style={{ gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
            {SYMPTOMS.map((s) => <button key={s.id} className={"pill" + (sym.includes(s.id) ? " on" : "")} onClick={() => flip(s.id)} aria-pressed={sym.includes(s.id)}>{tt(s.l)}</button>)}
          </div>
          <input value={note} onChange={(e) => setNote(e.target.value.slice(0, 120))} placeholder={t("নোট (ইচ্ছা হলে)", "Note (optional)")} aria-label={t("নোট", "Note")} />
          {warn && (
            <div className="card redcard" style={{ margin: "12px 0 0", padding: 12 }}>
              <b style={{ fontSize: 14 }}>{t("বেশি রক্তপাতের সাথে মাথা ঘোরা বা বড় চাকা", "Heavy bleeding with dizziness or large clots")}</b>
              <div className="small" style={{ marginTop: 4 }}>{t("আজই ডাক্তার দেখান। অজ্ঞান হলে বা খুব দুর্বল লাগলে এখনই ৯৯৯ এ কল করুন।", "See a doctor today. If fainting or very weak, call 999 now.")}</div>
              <a href="tel:999" className="btn r sm" style={{ marginTop: 8 }}><I n="phone" size={16} /> {t("৯৯৯ জরুরি", "999 Emergency")}</a>
            </div>
          )}
          <button className="btn g" style={{ marginTop: 12 }} onClick={() => onSave(day, on, { flow, sym, note })}><I n="check" /> {t("সেভ করুন", "Save")}</button>
        </>
      )}
    </Sheet>
  );
}
