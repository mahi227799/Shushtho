/* Period tracker: data types, demo cycles and the maths for predictions and cycle checks.
   Everything stays on this phone (localStorage). Predictions are estimates, never a diagnosis
   and never a method of birth control. Ranges follow NHS and ACOG guidance on menstrual cycles. */

import { isoDay } from "./store";

type L = [string, string];

export type Flow = "spot" | "light" | "medium" | "heavy";
export type Period = { start: string; end?: string; demo?: boolean };
export type DayLog = { flow?: Flow; sym?: string[]; note?: string; demo?: boolean };
export type PeriodData = { periods: Period[]; days: Record<string, DayLog> };
export type Stage = "teen" | "adult" | "meno";
export type PeriodPrefs = { cycle: number; len: number; stage: Stage };
export type Remind = { on: boolean; before: number; fertile: boolean };

export const PERIOD_KEY = "sustho-period";
export const PREFS_KEY = "sustho-period-prefs";
export const REMIND_KEY = "sustho-period-remind";
export const DEF_PREFS: PeriodPrefs = { cycle: 28, len: 5, stage: "adult" };
export const DEF_REMIND: Remind = { on: true, before: 2, fertile: false };

export const FLOWS: { id: Flow; l: L }[] = [
  { id: "spot", l: ["ছিটেফোঁটা", "Spotting"] },
  { id: "light", l: ["কম", "Light"] },
  { id: "medium", l: ["মাঝারি", "Medium"] },
  { id: "heavy", l: ["বেশি", "Heavy"] },
];

export const SYMPTOMS: { id: string; l: L }[] = [
  { id: "cramps", l: ["তলপেটে ব্যথা", "Cramps"] },
  { id: "back", l: ["কোমর ব্যথা", "Back pain"] },
  { id: "headache", l: ["মাথাব্যথা", "Headache"] },
  { id: "bloating", l: ["পেট ফাঁপা", "Bloating"] },
  { id: "breast", l: ["স্তনে ব্যথা", "Tender breasts"] },
  { id: "tired", l: ["ক্লান্তি", "Tiredness"] },
  { id: "mood", l: ["মন খারাপ বা খিটখিটে", "Low or irritable mood"] },
  { id: "nausea", l: ["বমি ভাব", "Nausea"] },
  { id: "acne", l: ["ব্রণ", "Acne"] },
  { id: "hair", l: ["মুখে বা শরীরে বাড়তি লোম", "Extra hair on face or body"] },
  { id: "dizzy", l: ["মাথা ঘোরা", "Dizziness"] },
  { id: "clots", l: ["বড় রক্তের চাকা", "Large clots"] },
];

export const MONTHS_FULL: L[] = [["জানুয়ারি", "January"], ["ফেব্রুয়ারি", "February"], ["মার্চ", "March"], ["এপ্রিল", "April"], ["মে", "May"], ["জুন", "June"], ["জুলাই", "July"], ["আগস্ট", "August"], ["সেপ্টেম্বর", "September"], ["অক্টোবর", "October"], ["নভেম্বর", "November"], ["ডিসেম্বর", "December"]];

export const addDays = (iso: string, n: number) => isoDay(n, iso);
/** Whole days from a to b (positive when b is later). */
export const diffDays = (a: string, b: string) => Math.round((new Date(b + "T00:00:00").getTime() - new Date(a + "T00:00:00").getTime()) / 86400000);
const avg = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

/** Four made-up past periods ending 11 days ago, so the screen has something to show. Built on the phone, never at build time. */
export function demoData(): PeriodData {
  const starts = [-100, -69, -41, -11];
  const lens = [5, 6, 5, 5];
  const periods: Period[] = starts.map((o, i) => ({ start: isoDay(o), end: isoDay(o + lens[i] - 1), demo: true }));
  const days: Record<string, DayLog> = {};
  const pattern: DayLog[] = [
    { flow: "medium", sym: ["cramps", "back"] },
    { flow: "heavy", sym: ["cramps", "tired"] },
    { flow: "medium", sym: ["tired"] },
    { flow: "light" },
    { flow: "spot" },
    { flow: "spot" },
  ];
  starts.forEach((o, i) => {
    for (let d = 0; d < lens[i]; d++) days[isoDay(o + d)] = { ...pattern[d], demo: true };
  });
  days[isoDay(-13)] = { sym: ["breast", "mood", "bloating"], demo: true };
  return { periods, days };
}

/** Last day of a period. A period still marked as going on counts up to today, for at most 10 days. */
export function effEnd(p: Period, today: string, len: number) {
  if (p.end) return p.end;
  if (today < p.start) return p.start;
  return today <= addDays(p.start, 9) ? today : addDays(p.start, len - 1);
}

export function periodDaySet(periods: Period[], today: string, len: number) {
  const s = new Set<string>();
  periods.forEach((p) => {
    const e = effEnd(p, today, len);
    for (let d = p.start; d <= e; d = addDays(d, 1)) s.add(d);
  });
  return s;
}

/** Turn one day on or off as a period day, then regroup the days into periods. */
export function togglePeriodDay(data: PeriodData, day: string, on: boolean, today: string, len: number): Period[] {
  const sorted = [...data.periods].sort((a, b) => a.start.localeCompare(b.start));
  const set = periodDaySet(sorted, today, len);
  const demoDays = periodDaySet(sorted.filter((p) => p.demo), today, len);
  const open = sorted.length && !sorted[sorted.length - 1].end ? sorted[sorted.length - 1] : null;
  if (on) set.add(day); else set.delete(day);
  const days = [...set].sort();
  const out: Period[] = [];
  days.forEach((d) => {
    const cur = out[out.length - 1];
    if (cur && addDays(cur.end!, 1) === d) cur.end = d;
    else out.push({ start: d, end: d });
  });
  out.forEach((p) => {
    for (let d = p.start; d <= p.end!; d = addDays(d, 1)) if (demoDays.has(d)) { p.demo = true; break; }
    if (open && p.start <= open.start && open.start <= p.end! && p.end === today) delete p.end;
  });
  return out;
}

/** {n} and {m} in the text are filled in by the screen, in Bangla or English digits. */
export type Check = { id: string; l: L; tip: L; n?: number; m?: number };

export type Analysis = {
  periods: Period[]; last: Period | null; lastEnd: string | null;
  avgCycle: number; avgLen: number; cycles: { start: string; len: number }[]; usable: number[];
  enough: boolean; onPeriod: boolean; open: boolean; periodDay: number; cycleDay: number;
  nextStart: string | null; daysToNext: number; late: number;
  preds: { start: string; end: string; ov: string; fStart: string; fEnd: string }[];
  fertileNow: boolean; checks: Check[]; pcos: boolean; gap: number;
};

export function analyse(data: PeriodData, prefs: PeriodPrefs, today: string): Analysis {
  const periods = [...data.periods].sort((a, b) => a.start.localeCompare(b.start));
  const closedLens = periods.filter((p) => p.end && p.end < today).map((p) => diffDays(p.start, p.end!) + 1);
  const cycles = periods.slice(1).map((p, i) => ({ start: periods[i].start, len: diffDays(periods[i].start, p.start) }));
  const usable = cycles.slice(-6).map((c) => c.len).filter((x) => x >= 15 && x <= 90);
  const enough = usable.length >= 2;
  const avgCycle = usable.length ? Math.round(avg(usable)) : prefs.cycle;
  const avgLen = closedLens.length ? Math.round(avg(closedLens.slice(-6))) : prefs.len;
  const last = periods.length ? periods[periods.length - 1] : null;
  const lastEnd = last ? effEnd(last, today, avgLen) : null;
  const onPeriod = !!last && today >= last.start && today <= lastEnd!;
  const open = !!last && !last.end && today <= addDays(last.start, 9);
  const periodDay = onPeriod ? diffDays(last!.start, today) + 1 : 0;
  const cycleDay = last ? diffDays(last.start, today) + 1 : 0;
  const nextStart = last ? addDays(last.start, avgCycle) : null;
  const daysToNext = nextStart ? diffDays(today, nextStart) : 0;
  const late = nextStart && !onPeriod && daysToNext < 0 ? -daysToNext : 0;
  const gap = last && !onPeriod ? diffDays(last.start, today) : 0;

  const preds: Analysis["preds"] = [];
  if (last && !late) {
    for (let k = 1; k <= 3; k++) {
      const s = addDays(last.start, avgCycle * k);
      const ov = addDays(s, -14);
      preds.push({ start: s, end: addDays(s, avgLen - 1), ov, fStart: addDays(ov, -5), fEnd: addDays(ov, 1) });
    }
  }
  const fertileNow = !!preds[0] && today >= preds[0].fStart && today <= preds[0].fEnd;

  // Cycle checks: patterns worth showing a doctor. Never a diagnosis.
  const checks: Check[] = [];
  const maxCycle = prefs.stage === "teen" ? 45 : 35;
  const short = usable.filter((x) => x < 21).length;
  const long = usable.filter((x) => x > maxCycle).length;
  if (short) checks.push({ id: "short", n: short, l: ["২১ দিনের কম চক্র", "Cycles shorter than 21 days"], tip: ["{n}টি চক্র ২১ দিনের কম ছিল। বারবার এমন হলে গাইনি ডাক্তার দেখান।", `{n} cycle${short > 1 ? "s were" : " was"} shorter than 21 days. If this keeps happening, see a gynae doctor.`] });
  if (long) checks.push({ id: "long", n: long, m: maxCycle, l: ["{m} দিনের বেশি লম্বা চক্র", "Cycles longer than {m} days"], tip: ["{n}টি চক্র {m} দিনের বেশি লম্বা ছিল।", `{n} cycle${long > 1 ? "s were" : " was"} longer than {m} days.`] });
  const spread = usable.length ? Math.max(...usable) - Math.min(...usable) : 0;
  if (prefs.stage !== "teen" && usable.length >= 3 && spread > 9)
    checks.push({ id: "vary", m: spread, l: ["চক্রের দৈর্ঘ্য অনেক ওঠানামা করছে", "Cycle length changes a lot"], tip: ["সবচেয়ে ছোট ও সবচেয়ে লম্বা চক্রে {m} দিনের পার্থক্য।", "Your shortest and longest cycles differ by {m} days."] });
  const longPeriod = closedLens.slice(-6).filter((x) => x > 7).length;
  if (longPeriod) checks.push({ id: "longperiod", l: ["৭ দিনের বেশি মাসিক", "Periods lasting more than 7 days"], tip: ["৭ দিনের বেশি রক্তপাত হলে ডাক্তার দেখানো ভালো, রক্তস্বল্পতা হতে পারে।", "Bleeding for more than 7 days is worth a doctor visit; it can lead to anaemia."] });
  const heavyRun = periods.slice(-3).some((p) => {
    let c = 0;
    for (let d = p.start; d <= effEnd(p, today, avgLen); d = addDays(d, 1)) if (data.days[d]?.flow === "heavy") c++;
    return c >= 3;
  });
  if (heavyRun) checks.push({ id: "heavy", l: ["৩ দিন বা তার বেশি অতিরিক্ত রক্তপাত", "Heavy flow on 3 or more days"], tip: ["অতিরিক্ত রক্তপাতে রক্তস্বল্পতা হতে পারে। গাইনি ডাক্তার দেখান, রক্তের টেস্ট (CBC) লাগতে পারে।", "Heavy bleeding can cause anaemia. See a gynae doctor; a blood test (CBC) may be needed."] });
  if (gap >= 90 && prefs.stage !== "meno") checks.push({ id: "gap", l: ["৩ মাস ধরে মাসিক হয়নি", "No period for 3 months"], tip: ["গর্ভধারণের সম্ভাবনা থাকলে আগে প্রেগন্যান্সি টেস্ট করুন। না হলে গাইনি ডাক্তার দেখান।", "If you could be pregnant, take a pregnancy test first. Otherwise see a gynae doctor."] });

  const logged = new Set(Object.values(data.days).flatMap((d) => d.sym ?? []));
  const pcos = prefs.stage !== "meno" && (long >= 2 || (gap >= 90 && long >= 1) || ((long >= 1 || gap >= 60) && (logged.has("acne") || logged.has("hair"))));

  return { periods, last, lastEnd, avgCycle, avgLen, cycles, usable, enough, onPeriod, open, periodDay, cycleDay, nextStart, daysToNext, late, preds, fertileNow, checks, pcos, gap };
}

/** What a calendar day shows: logged period, predicted period, fertile window or likely ovulation. */
export function dayKind(a: Analysis, day: string, today: string): "period" | "pred" | "ov" | "fertile" | null {
  if (periodDaySet(a.periods, today, a.avgLen).has(day)) return "period";
  for (const p of a.preds) {
    if (day >= p.start && day <= p.end && day >= today) return "pred";
    if (day === p.ov) return "ov";
    if (day >= p.fStart && day <= p.fEnd) return "fertile";
  }
  return null;
}
