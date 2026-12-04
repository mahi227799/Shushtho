"use client";

/* Mother & child tools: pregnancy week tracker and ANC check-up reminders (Mother tab), EPI vaccines and a growth
   chart (Child tab), plus the jump chips that organise each tab. Everything stays in this browser. Growth flags
   are a nudge to see a doctor, never a diagnosis (rules.md 2.1). */

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { Section, useFmtDate, useT, type L } from "@/components/Dir";
import { daysSince, isoDay, useStored } from "@/lib/store";
import { DEMO, schedule, status, type Person, type Remind, type Row } from "@/lib/vax";
import { ANC_VISITS, G_MONTHS, GROWTH, dateOfWeek, demoGrowth, monthsBetween, refAt, weekInfo, weeksFromDue, type GEntry } from "@/lib/mchtools";

/* ---------- Jump chips: a small table of contents for a tab ---------- */
export function JumpChips({ items }: { items: { id: string; l: L; icon: string }[] }) {
  const { tt, t } = useT();
  return (
    <div className="seg" role="navigation" aria-label={t("এই পাতায়", "On this page")}>
      {items.map((x) => (
        <button key={x.id} className="pill" style={{ minHeight: 40 }} onClick={() => document.getElementById(x.id)?.scrollIntoView({ behavior: "smooth", block: "start" })}>
          <I n={x.icon} size={14} /> {tt(x.l)}
        </button>
      ))}
    </div>
  );
}
export function Anchor({ id, children }: { id: string; children: React.ReactNode }) {
  return <div id={id} style={{ scrollMarginTop: 12 }}>{children}</div>;
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button className={"toggle" + (on ? "" : " off")} onClick={() => onChange(!on)} role="switch" aria-checked={on} aria-label={label} />;
}

const grams = (wt: string, n: (v: number | string) => string, t: (a: string, b: string) => string) =>
  wt.startsWith("<") ? t(`${n(1)} গ্রামের কম`, "under 1 g") : Number(wt) >= 1000 ? t(`${n((Number(wt) / 1000).toFixed(1))} কেজি`, `${(Number(wt) / 1000).toFixed(1)} kg`) : t(`${n(wt)} গ্রাম`, `${wt} g`);

/* ---------- Mother: pregnancy tracker + ANC ---------- */
export function MotherTools() {
  const { t, n, tt } = useT();
  const fmt = useFmtDate();
  const toast = useToast();
  const [due, setDue, ready] = useStored<string>("sustho-preg-due", "");
  const [done, setDone, doneReady] = useStored<Record<string, string>>("sustho-anc-done", {});
  const [remind, setRemind] = useStored<boolean>("sustho-anc-remind", true);
  const [view, setView] = useState<number | null>(null);
  const [edit, setEdit] = useState(false);

  // First visit: start a demo pregnancy at week 24 (or the week saved by the older tracker), with check-up 1 done.
  useEffect(() => {
    if (!ready || !doneReady || due) return;
    const old = Number(localStorage.getItem("sustho-preg-week"));
    const wk = old >= 4 && old <= 42 ? old : 24;
    const d = isoDay((40 - wk) * 7);
    setDue(d);
    if (wk > 16 && !Object.keys(done).length) setDone({ anc1: dateOfWeek(d, 14) });
  }, [ready, doneReady, due]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready || !due) return <div className="card" style={{ height: 260 }} aria-busy />;

  const { week, daysLeft } = weeksFromDue(due);
  const vw = Math.max(4, Math.min(40, view ?? week));
  const info = weekInfo(vw);
  const tri = vw <= 12 ? 1 : vw <= 27 ? 2 : 3;
  const nextVisit = ANC_VISITS.find((v) => !done[v.id] && week <= v.to) ?? ANC_VISITS.find((v) => !done[v.id]);

  return (
    <>
      <Anchor id="m-track">
        <Section>{t("গর্ভাবস্থা ট্র্যাকার", "Pregnancy tracker")}</Section>
        <div className="card tone-pink" style={{ background: "linear-gradient(160deg, var(--tb), rgba(var(--fade-rgb),.9) 75%)", borderColor: "var(--tl)" }}>
          <div className="row" style={{ alignItems: "flex-start" }}>
            <span className="ic"><I n="baby" size={22} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="small muted">{t("এখন", "Now")}</div>
              <b style={{ fontSize: 24, lineHeight: 1.1 }}>{t(`${n(week)} সপ্তাহ`, `Week ${week}`)}</b>
              <div className="small" style={{ color: "var(--tc)" }}>
                {t(`${["১ম", "২য়", "৩য়"][(week <= 12 ? 1 : week <= 27 ? 2 : 3) - 1]} ত্রৈমাসিক`, `Trimester ${week <= 12 ? 1 : week <= 27 ? 2 : 3}`)} · {t("সম্ভাব্য তারিখ", "Due")} {fmt(due)}
              </div>
              <div className="small muted">{daysLeft >= 0 ? t(`আর ${n(daysLeft)} দিন`, `${daysLeft} days to go`) : t("তারিখ পেরিয়ে গেছে, ডাক্তার দেখান", "Past the due date, see your doctor")}</div>
            </div>
            <button className="btn o sm" style={{ width: "auto", minHeight: 44, paddingInline: 12 }} onClick={() => setEdit(!edit)} aria-expanded={edit}><I n="pencil" size={14} /> {t("তারিখ", "Date")}</button>
          </div>
          {edit && (
            <div className="field fade-in" style={{ margin: "12px 0 0" }}>
              <label htmlFor="due">{t("সম্ভাব্য প্রসবের তারিখ (ডাক্তার বা আলট্রাসনো থেকে)", "Due date (from your doctor or ultrasound)")}</label>
              <input id="due" type="date" value={due} min={isoDay(-14)} max={isoDay(300)} onChange={(e) => { if (e.target.value) { setDue(e.target.value); setView(null); } }} />
            </div>
          )}
          <div style={{ height: 6, borderRadius: 9, background: "var(--s3)", margin: "12px 0", overflow: "hidden" }}>
            <div style={{ width: `${Math.min(100, (week / 40) * 100)}%`, height: "100%", background: "var(--tc)", transition: "width .3s" }} />
          </div>

          {/* week by week */}
          <div className="row" style={{ gap: 8, marginBottom: 10 }}>
            <button className="back" onClick={() => setView(vw - 1)} disabled={vw <= 4} aria-label={t("আগের সপ্তাহ", "Previous week")}><I n="chevl" size={18} /></button>
            <div style={{ flex: 1, textAlign: "center" }}>
              <b>{t(`${n(vw)} সপ্তাহে`, `At week ${vw}`)}</b>
              <div className="small muted">{t(`${["১ম", "২য়", "৩য়"][tri - 1]} ত্রৈমাসিক`, `Trimester ${tri}`)}{vw !== week && <> · <button className="small" style={{ color: "var(--g)", fontWeight: 600, minHeight: 32 }} onClick={() => setView(null)}>{t("এই সপ্তাহে ফিরুন", "Back to this week")}</button></>}</div>
            </div>
            <button className="back" onClick={() => setView(vw + 1)} disabled={vw >= 40} aria-label={t("পরের সপ্তাহ", "Next week")}><I n="chevron" size={18} /></button>
          </div>
          <div key={info.w} className="fade-in" style={{ display: "grid", gap: 8 }}>
            <div className="row" style={{ background: "var(--s2)", borderRadius: 14, padding: 10, gap: 10 }}>
              <span className="ic tone-pink" style={{ width: 40, height: 40 }}><I n="sparkles" size={18} /></span>
              <div style={{ flex: 1, fontSize: 13.5 }}>
                <b>{t(`শিশুর আকার: প্রায় ${tt(info.size)}`, `Baby is about the size of ${tt(info.size)}`)}</b>
                <div className="small muted">{t(`প্রায় ${n(info.len)} সেমি · ${grams(info.wt, n, t)}`, `About ${info.len} cm · ${grams(info.wt, n, t)}`)}</div>
              </div>
            </div>
            <div style={{ fontSize: 13.5 }}><b>{t("শিশু: ", "Baby: ")}</b>{tt(info.baby)}</div>
            <div style={{ fontSize: 13.5 }}><b>{t("আপনি: ", "You: ")}</b>{tt(info.mum)}</div>
          </div>
        </div>
      </Anchor>

      <Anchor id="m-anc">
        <Section>{t("গর্ভকালীন চেকআপ (ANC)", "Pregnancy check-ups (ANC)")}</Section>
        <div className="card">
          {ANC_VISITS.map((v) => {
            const isDone = !!done[v.id];
            const missed = !isDone && week > v.to;
            const now = !isDone && week >= v.from && week <= v.to;
            const isNext = !isDone && nextVisit?.id === v.id;
            const d1 = dateOfWeek(due, v.from), d2 = dateOfWeek(due, v.to);
            return (
              <div key={v.id} className="row" style={{ padding: "10px 0", borderBottom: "1px solid var(--line)", alignItems: "flex-start", gap: 10 }}>
                <button className={"box" + (isDone ? " on" : "")} style={{ width: 28, height: 28, marginTop: 2 }} onClick={() => { const nd = { ...done }; if (isDone) delete nd[v.id]; else nd[v.id] = isoDay(); setDone(nd); }} aria-pressed={isDone} aria-label={t("হয়ে গেছে", "Done")}>
                  {isDone && <I n="check" size={16} stroke={3} />}
                </button>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
                    <b style={{ fontSize: 14 }}>{tt(v.l)}</b>
                    {isDone ? <span className="chip" style={{ fontSize: 10.5, padding: "1px 8px" }}>{t("হয়ে গেছে", "Done")}</span>
                      : missed ? <span className="chip a" style={{ fontSize: 10.5, padding: "1px 8px" }}>{t("এখনো হয়নি, দ্রুত করান", "Not done yet, go soon")}</span>
                      : now ? <span className="chip a" style={{ fontSize: 10.5, padding: "1px 8px" }}>{t("এখন করানোর সময়", "Due now")}</span>
                      : isNext ? <span className="chip b" style={{ fontSize: 10.5, padding: "1px 8px" }}>{t("পরেরটা", "Next")}</span> : null}
                  </div>
                  <div className="small" style={{ color: "var(--tc, var(--g))", marginTop: 2 }}>
                    {t(`${n(v.from)}${v.to !== v.from ? ` থেকে ${n(v.to)}` : ""} সপ্তাহ`, `Week ${v.from}${v.to !== v.from ? ` to ${v.to}` : ""}`)} · {v.to !== v.from ? `${fmt(d1, false)} ${t("থেকে", "to")} ${fmt(d2, false)}` : fmt(d1, false)}
                  </div>
                  <div className="small muted">{tt(v.what)}</div>
                </div>
              </div>
            );
          })}
          <div className="row" style={{ padding: "10px 0 2px", gap: 10 }}>
            <I n="bell" size={18} style={{ color: "var(--a)" }} />
            <div style={{ flex: 1, fontSize: 13.5 }}>
              {t("প্রতিটি চেকআপের ৩ দিন আগে মনে করিয়ে দিন", "Remind me 3 days before each check-up")}
              {remind && nextVisit && <div className="small muted">{t("পরের রিমাইন্ডার ", "Next reminder ")}{fmt(isoDay(-3, dateOfWeek(due, nextVisit.from)) < isoDay() ? isoDay() : isoDay(-3, dateOfWeek(due, nextVisit.from)), false)}</div>}
            </div>
            <Toggle on={remind} onChange={(v) => { setRemind(v); toast(v ? t("চেকআপের রিমাইন্ডার চালু (ডেমো)", "Check-up reminders on (demo)") : t("রিমাইন্ডার বন্ধ", "Reminders off")); }} label={t("চেকআপ রিমাইন্ডার", "Check-up reminders")} />
          </div>
          <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
            <Link href="/clinics/" className="btn g sm" style={{ minHeight: 48 }}><I n="landmark" size={16} /> {t("কাছের কমিউনিটি ক্লিনিকে চেকআপ (ফ্রি)", "Check-up at a nearby community clinic (free)")}</Link>
            <Link href="/serial/?spec=gynae" className="btn o sm" style={{ minHeight: 48 }}><I n="calendar" size={16} /> {t("গাইনি ডাক্তারের সিরিয়াল নিন", "Book a gynae doctor")}</Link>
          </div>
          <div className="small muted" style={{ marginTop: 8 }}>{t("অন্তত ৪ বার চেকআপ। WHO আরও বেশি (৮ বার) যোগাযোগের পরামর্শ দেয়।", "At least 4 check-ups. WHO advises more contacts (8).")}</div>
        </div>
      </Anchor>
    </>
  );
}

/* ---------- Child: vaccines + growth ---------- */
const ageText = (dob: string, t: (a: string, b: string) => string, n: (v: number | string) => string, at = isoDay()) => {
  const m = Math.floor(monthsBetween(dob, at));
  if (m < 1) { const dd = Math.max(0, Math.round((Date.parse(at) - Date.parse(dob)) / 864e5)); return t(`${n(dd)} দিন`, `${dd} days`); }
  if (m < 24) return t(`${n(m)} মাস`, `${m} months`);
  return t(`${n(Math.floor(m / 12))} বছর ${n(m % 12)} মাস`, `${Math.floor(m / 12)} y ${m % 12} m`);
};

export function ChildTools() {
  const { t, n } = useT();
  const [people, setPeople, ready] = useStored<Person[]>("sustho-vax", [DEMO]);
  const kids = people.filter((p) => p.kind === "child");
  const [sel, setSel] = useState<string | null>(null);
  const p = kids.find((x) => x.id === sel) ?? kids[0];
  if (!ready) return <div className="card" style={{ height: 260 }} aria-busy />;
  if (!p)
    return (
      <div className="card">
        <b>{t("শিশুর তথ্য যোগ করুন", "Add your child")}</b>
        <div className="small muted" style={{ margin: "4px 0 10px" }}>{t("জন্মতারিখ দিলে টিকা ও বৃদ্ধির হিসাব দেখাবে", "Add the date of birth to see vaccines and growth")}</div>
        <Link href="/vaccine/" className="btn g sm" style={{ minHeight: 48 }}><I n="plus" size={16} /> {t("শিশু যোগ করুন", "Add a child")}</Link>
      </div>
    );
  const name = (x: Person) => (x.demo ? t("আয়ান (ডেমো)", "Ayaan (demo)") : x.name);
  return (
    <>
      <div className="row" style={{ padding: "0 18px 8px", gap: 8, flexWrap: "wrap" }}>
        {kids.length > 1 ? kids.map((x) => (
          <button key={x.id} className={"pill" + (x.id === p.id ? " on" : "")} style={{ minHeight: 40 }} onClick={() => setSel(x.id)} aria-pressed={x.id === p.id}><I n="baby" size={14} /> {name(x)}</button>
        )) : (
          <span className="row" style={{ gap: 8 }}><span className="ic tone-blue" style={{ width: 34, height: 34 }}><I n="baby" size={16} /></span><b>{name(p)}</b></span>
        )}
        <span className="small muted">· {ageText(p.dob, t, n)} · {p.girl ? t("মেয়ে", "girl") : t("ছেলে", "boy")}</span>
      </div>
      <Anchor id="c-vax"><VaxCard p={p} onUpdate={(np) => setPeople(people.map((x) => (x.id === np.id ? np : x)))} /></Anchor>
      <Anchor id="c-growth"><GrowthCard p={p} /></Anchor>
    </>
  );
}

function VaxCard({ p, onUpdate }: { p: Person; onUpdate: (p: Person) => void }) {
  const { t, n, tt } = useT();
  const fmt = useFmtDate();
  const toast = useToast();
  const [remind, setRemind] = useStored<Remind>("sustho-vax-remind", { on: true, before: 3 });
  const rows = useMemo(() => schedule(p), [p]);
  const visits = useMemo(() => {
    const out: { id: string; l: L; due: string; rows: Row[] }[] = [];
    rows.forEach((r) => { const v = out.find((x) => x.id === r.visit); if (v) v.rows.push(r); else out.push({ id: r.visit, l: r.visitL, due: r.due, rows: [r] }); });
    return out;
  }, [rows]);
  const nextRow = rows.filter((r) => !p.given[r.id]).sort((a, b) => a.due.localeCompare(b.due))[0];
  const nextVisit = nextRow ? visits.find((v) => v.id === nextRow.visit) : undefined;
  const pending = nextVisit ? nextVisit.rows.filter((r) => !p.given[r.id]) : [];
  const days = nextRow ? -daysSince(nextRow.due) : 0;
  const late = rows.filter((r) => status(p, r) === "late").length;
  const givenCount = rows.filter((r) => p.given[r.id]).length;
  const upcoming = visits.filter((v) => v.rows.some((r) => !p.given[r.id])).slice(0, 3);

  return (
    <>
      <Section>{t("টিকা (EPI)", "Vaccines (EPI)")}</Section>
      <div className="card">
        {nextVisit ? (
          <div style={{ background: days < 0 ? "rgba(255,181,71,.08)" : "var(--s2)", border: "1px solid " + (days < 0 ? "rgba(255,181,71,.35)" : "var(--line)"), borderRadius: 14, padding: 12 }}>
            <div className="small muted">{t("পরের টিকা", "Next vaccine")} · {tt(nextVisit.l)}</div>
            <b style={{ fontSize: 16 }}>{pending.map((r) => tt(r.l)).join(", ")}</b>
            <div className="small" style={{ color: days < 0 ? "var(--a)" : "var(--g)", fontWeight: 600, marginTop: 2 }}>
              {fmt(nextRow!.due)} · {days > 0 ? t(`আর ${n(days)} দিন`, `in ${days} days`) : days === 0 ? t("আজ", "today") : t(`${n(-days)} দিন দেরি, দ্রুত দিন`, `${-days} days late, give it soon`)}
            </div>
            <button className="btn g sm" style={{ marginTop: 10, minHeight: 48 }} onClick={() => { const g = { ...p.given }; pending.forEach((r) => (g[r.id] = isoDay())); onUpdate({ ...p, given: g }); toast(t("টিকা দেওয়া হয়েছে বলে লেখা হলো", "Marked as given")); }}>
              <I n="check" size={16} /> {t("আজ দেওয়া হয়েছে", "Given today")}
            </button>
          </div>
        ) : (
          <div className="small" style={{ color: "var(--g)", fontWeight: 600 }}>{t("সব টিকা দেওয়া হয়েছে", "All vaccines given")}</div>
        )}
        <div className="row small" style={{ gap: 8, margin: "10px 0 4px" }}>
          <span className="chip">{t(`${n(givenCount)}/${n(rows.length)} দেওয়া`, `${givenCount}/${rows.length} given`)}</span>
          {late > 0 && <span className="chip a">{t(`${n(late)}টি বাকি পড়েছে`, `${late} overdue`)}</span>}
        </div>
        {upcoming.map((v) => {
          const st = v.rows.some((r) => status(p, r) === "late") ? "late" : v.rows.some((r) => status(p, r) === "soon") ? "soon" : "later";
          return (
            <div key={v.id} className="row" style={{ padding: "8px 0", borderTop: "1px solid var(--line)", fontSize: 13.5, gap: 10 }}>
              <span className={"ic tone-" + (st === "late" ? "amber" : st === "soon" ? "green" : "slate")} style={{ width: 32, height: 32 }}><I n="syringe" size={15} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <b>{tt(v.l)}</b>
                <div className="small muted" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v.rows.map((r) => tt(r.l)).join(", ")}</div>
              </div>
              <span className="small muted">{fmt(v.due, false)}</span>
            </div>
          );
        })}
        <div className="row" style={{ padding: "10px 0 2px", gap: 10, borderTop: "1px solid var(--line)" }}>
          <I n="bell" size={18} style={{ color: "var(--a)" }} />
          <div style={{ flex: 1, fontSize: 13.5 }}>{t(`টিকার ${n(remind.before)} দিন আগে মনে করিয়ে দিন`, `Remind me ${remind.before} days before each vaccine`)}</div>
          <Toggle on={remind.on} onChange={(v) => { setRemind({ ...remind, on: v }); toast(v ? t("টিকার রিমাইন্ডার চালু", "Vaccine reminders on") : t("রিমাইন্ডার বন্ধ", "Reminders off")); }} label={t("টিকার রিমাইন্ডার", "Vaccine reminders")} />
        </div>
        <Link href="/vaccine/" className="btn o sm" style={{ marginTop: 10, minHeight: 48 }}><I n="syringe" size={16} /> {t("পুরো টিকা কার্ড খুলুন", "Open the full vaccine card")}</Link>
      </div>
    </>
  );
}

function GrowthCard({ p }: { p: Person }) {
  const { t, n } = useT();
  const fmt = useFmtDate();
  const toast = useToast();
  const [store, setStore, ready] = useStored<Record<string, GEntry[]>>("sustho-growth", {});
  const [kind, setKind] = useState<"wt" | "ht">("ht");
  const [d, setD] = useState("");
  const [wt, setWt] = useState("");
  const [ht, setHt] = useState("");
  useEffect(() => setD(isoDay()), []);
  if (!ready) return null;
  const entries = (store[p.id] ?? (p.demo ? demoGrowth(p.dob) : [])).slice().sort((a, b) => a.d.localeCompare(b.d));
  const sex = p.girl ? "girl" : "boy";
  const ref = GROWTH[sex][kind];
  const ageNow = Math.max(0, monthsBetween(p.dob, isoDay()));
  const xMax = Math.min(60, Math.max(12, Math.ceil((ageNow + 2) / 6) * 6));
  const yMin = kind === "wt" ? 0 : Math.floor(refAt(ref.low, 0) - 4);
  const yMax = Math.ceil(kind === "wt" ? refAt(ref.med, xMax) * 1.35 : refAt(ref.med, xMax) + 2 * (refAt(ref.med, xMax) - refAt(ref.low, xMax)) / 2 + 4);
  const W = 320, H = 190, pl = 30, pr = 8, pt = 8, pb = 22;
  const X = (m: number) => pl + (m / xMax) * (W - pl - pr);
  const Y = (v: number) => H - pb - ((v - yMin) / (yMax - yMin)) * (H - pb - pt);
  const steps = Array.from({ length: 49 }, (_, i) => (i * xMax) / 48);
  const med = steps.map((m) => [X(m), Y(refAt(ref.med, m))]);
  const low = steps.map((m) => [X(m), Y(refAt(ref.low, m))]);
  const high = steps.map((m) => [X(m), Y(2 * refAt(ref.med, m) - refAt(ref.low, m))]);
  const path = (pts: number[][]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const band = path(low) + " " + high.slice().reverse().map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(" ") + " Z";
  const pts = entries.filter((e) => e[kind] !== undefined).map((e) => ({ m: monthsBetween(p.dob, e.d), v: e[kind]! })).filter((e) => e.m >= 0 && e.m <= xMax);
  const xTicks = G_MONTHS.filter((m) => m <= xMax && m % (xMax <= 24 ? 3 : 12) === 0);
  const yTicks = Array.from({ length: 4 }, (_, i) => Math.round(yMin + ((yMax - yMin) * (i + 1)) / 4));

  // Latest reading against the low line
  const last = entries[entries.length - 1];
  const lm = last ? monthsBetween(p.dob, last.d) : 0;
  const lowWt = last?.wt !== undefined && last.wt < refAt(GROWTH[sex].wt.low, lm);
  const lowHt = last?.ht !== undefined && last.ht < refAt(GROWTH[sex].ht.low, lm);

  const add = () => {
    const w = Number(wt), h = Number(ht);
    const okW = wt === "" || (w >= 1 && w <= 40), okH = ht === "" || (h >= 40 && h <= 130);
    if ((!wt && !ht) || !okW || !okH || !d || d > isoDay() || d < p.dob) { toast(t("তারিখ, ওজন (কেজি) বা উচ্চতা (সেমি) ঠিক করে লিখুন", "Check the date, weight (kg) or height (cm)")); return; }
    const e: GEntry = { d, ...(wt ? { wt: w } : {}), ...(ht ? { ht: h } : {}) };
    setStore({ ...store, [p.id]: [...entries.filter((x) => x.d !== d), e] });
    setWt(""); setHt("");
    toast(t("মাপ যোগ হয়েছে", "Measurement added"));
  };
  const remove = (date: string) => setStore({ ...store, [p.id]: entries.filter((x) => x.d !== date) });

  return (
    <>
      <Section>{t("বৃদ্ধির চার্ট", "Growth chart")}</Section>
      <div className="card">
        <div className="auth-tabs" role="tablist" style={{ gridTemplateColumns: "1fr 1fr", marginBottom: 8 }}>
          <button role="tab" aria-selected={kind === "ht"} className={kind === "ht" ? "on" : ""} onClick={() => setKind("ht")}>{t("উচ্চতা", "Height")}</button>
          <button role="tab" aria-selected={kind === "wt"} className={kind === "wt" ? "on" : ""} onClick={() => setKind("wt")}>{t("ওজন", "Weight")}</button>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={t("বৃদ্ধির চার্ট", "Growth chart")} style={{ display: "block" }}>
          {yTicks.map((v) => <g key={v}><line x1={pl} x2={W - pr} y1={Y(v)} y2={Y(v)} stroke="var(--chart-grid)" /><text x={pl - 4} y={Y(v) + 3} fontSize="9" fill="var(--chart-t)" textAnchor="end">{n(v)}</text></g>)}
          {xTicks.map((m) => <text key={m} x={X(m)} y={H - 6} fontSize="9" fill="var(--chart-t)" textAnchor="middle">{n(m)}</text>)}
          <path d={band} fill="rgba(34,211,155,.12)" />
          <path d={path(med)} stroke="var(--g)" strokeWidth="1.5" strokeDasharray="4 3" fill="none" />
          <path d={path(low)} stroke="var(--r)" strokeWidth="1.5" strokeDasharray="4 3" fill="none" />
          {pts.length > 1 && <path d={path(pts.map((e) => [X(e.m), Y(e.v)]))} stroke="var(--b)" strokeWidth="2.5" fill="none" strokeLinejoin="round" />}
          {pts.map((e, i) => <circle key={i} cx={X(e.m)} cy={Y(e.v)} r={i === pts.length - 1 ? 5 : 3.5} fill="var(--b)" stroke="var(--s1)" strokeWidth="2" />)}
        </svg>
        <div className="row small muted" style={{ gap: 12, flexWrap: "wrap", margin: "4px 0 8px" }}>
          <span><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 3, background: "rgba(34,211,155,.35)", marginRight: 4 }} />{t("সুস্থ সীমা", "Healthy range")}</span>
          <span style={{ color: "var(--low-t)" }}>- - {t("নিচের সীমা", "Low line")}</span>
          <span style={{ color: "var(--b)" }}>● {p.demo ? t("আয়ান", "Ayaan") : p.name}</span>
          <span>{kind === "wt" ? t("নিচে বয়স (মাস), পাশে ওজন (কেজি)", "Age in months along the bottom, kg up the side") : t("নিচে বয়স (মাস), পাশে উচ্চতা (সেমি)", "Age in months along the bottom, cm up the side")}</span>
        </div>

        {last && (lowWt || lowHt ? (
          <div style={{ background: "rgba(255,181,71,.08)", border: "1px solid rgba(255,181,71,.35)", borderRadius: 14, padding: 12, marginBottom: 10 }}>
            <b style={{ fontSize: 14 }}>{lowHt && lowWt ? t("উচ্চতা ও ওজন বয়সের তুলনায় কম", "Height and weight are low for age") : lowHt ? t("উচ্চতা বয়সের তুলনায় কম", "Height is low for age") : t("ওজন বয়সের তুলনায় কম", "Weight is low for age")}</b>
            <div className="small" style={{ margin: "4px 0 10px" }}>{lowHt ? t("এটা খর্বতার (স্টান্টিং) প্রথম লক্ষণ হতে পারে। শিশু ডাক্তার দেখান, খাবার নিয়ে জিজ্ঞেস করুন। তাড়াতাড়ি ধরা পড়লে ঠিক করা সহজ।", "This can be an early sign of stunting. Show a child doctor and ask about feeding. It is easier to fix when caught early.") : t("শিশু ডাক্তার দেখান, খাবার নিয়ে জিজ্ঞেস করুন।", "Show a child doctor and ask about feeding.")}</div>
            <Link href="/serial/?spec=child" className="btn g sm" style={{ minHeight: 48 }}><I n="calendar" size={16} /> {t("শিশু ডাক্তারের সিরিয়াল নিন", "Book a child doctor")}</Link>
          </div>
        ) : (
          <div style={{ background: "rgba(34,211,155,.07)", border: "1px solid rgba(34,211,155,.3)", borderRadius: 14, padding: 12, marginBottom: 10 }}>
            <b style={{ fontSize: 14 }}>{t("সুস্থ সীমার মধ্যে বাড়ছে", "Growing within the healthy range")}</b>
            <div className="small" style={{ marginTop: 4 }}>{t("প্রতি মাসে মাপ নিন।", "Keep measuring every month.")}</div>
          </div>
        ))}

        <b style={{ fontSize: 13.5 }}>{t("নতুন মাপ যোগ করুন", "Add a measurement")}</b>
        <input type="date" value={d} min={p.dob} max={isoDay()} onChange={(e) => setD(e.target.value)} aria-label={t("মাপের তারিখ", "Date measured")} style={{ width: "100%", marginTop: 6 }} />
        <div className="row" style={{ gap: 8, marginTop: 8 }}>
          <input inputMode="decimal" value={wt} onChange={(e) => setWt(e.target.value.replace(/[^\d.]/g, "").slice(0, 5))} placeholder={t("কেজি", "kg")} aria-label={t("ওজন কেজি", "Weight kg")} style={{ flex: 1, minWidth: 0 }} />
          <input inputMode="decimal" value={ht} onChange={(e) => setHt(e.target.value.replace(/[^\d.]/g, "").slice(0, 5))} placeholder={t("সেমি", "cm")} aria-label={t("উচ্চতা সেমি", "Height cm")} style={{ flex: 1, minWidth: 0 }} />
        </div>
        <button className="btn o sm" style={{ marginTop: 8, minHeight: 48 }} onClick={add}><I n="plus" size={16} /> {t("যোগ করুন", "Add")}</button>

        {entries.length > 0 && (
          <div style={{ marginTop: 10 }}>
            {entries.slice(-3).reverse().map((e) => (
              <div key={e.d} className="row small" style={{ padding: "6px 0", borderTop: "1px solid var(--line)", gap: 8 }}>
                <span style={{ flex: 1 }}>{fmt(e.d)} · {t("বয়স ", "age ")}{ageText(p.dob, t, n, e.d)}</span>
                {e.wt !== undefined && <b>{n(e.wt)} {t("কেজি", "kg")}</b>}
                {e.ht !== undefined && <b>{n(e.ht)} {t("সেমি", "cm")}</b>}
                <button className="call-ic" style={{ width: 44, height: 44, color: "var(--m)", background: "var(--s2)", borderColor: "var(--line)" }} onClick={() => remove(e.d)} aria-label={t("মুছুন", "Delete")}><I n="x" size={14} /></button>
              </div>
            ))}
          </div>
        )}
        <div className="small muted" style={{ marginTop: 8 }}>{t("সূত্র: WHO শিশু বৃদ্ধির মান (আনুমানিক)। কম মাপ মানে ডাক্তার দেখানোর কারণ, রোগ নির্ণয় নয়।", "Source: WHO Child Growth Standards (approximate). A low reading is a reason to see a doctor, not a diagnosis.")}</div>
      </div>
    </>
  );
}
