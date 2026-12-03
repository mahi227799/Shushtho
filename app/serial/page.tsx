"use client";

/* Doctor Serial: the full list of doctors with the days and hours each sits at the chamber, and their fees. Demo data. */

import { useEffect, useMemo, useState } from "react";
import { Disclaimer, Phone, TopBack } from "@/components/Phone";
import { I } from "@/components/Icon";
import { DemoCall, DemoNote, Empty, KV, Pills, SearchBox, Sheet, WeekStrip, nextDays, todayIdx, useDayLabel, useT } from "@/components/Dir";
import { AREAS, DOCTORS, SPECS, SPEC_TONE, type Doctor, type Spec } from "@/lib/demo";

export default function Serial() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n, money, tt, days } = useT();
  const [spec, setSpec] = useState<Spec | "all">("all");
  const [area, setArea] = useState<number>(-1);
  const [today, setToday] = useState(false);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Doctor | null>(null);
  const tIdx = todayIdx();

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("d");
    const d = DOCTORS.find((x) => x.id === id);
    if (d) setOpen(d);
    const sp = new URLSearchParams(window.location.search).get("spec");
    if (sp && SPECS.some((x) => x.id === sp)) setSpec(sp as Spec);
  }, []);

  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return DOCTORS.filter((d) => (spec === "all" || d.spec === spec) && (area < 0 || d.area === area) && (!today || d.days.includes(tIdx)) &&
      (!k || (d.name.join(" ") + d.hosp.join(" ") + d.deg).toLowerCase().includes(k)));
  }, [spec, area, today, q, tIdx]);

  return (
    <>
      <TopBack title={t("ডাক্তারের সিরিয়াল", "Doctor serial")} back="/services/" />
      <DemoNote />
      <SearchBox value={q} onChange={setQ} placeholder={t("ডাক্তার বা হাসপাতাল খুঁজুন", "Search doctor or hospital")} />
      <Pills items={SPECS} value={spec} onChange={setSpec} label={t("বিশেষজ্ঞ", "Specialty")} />
      <Pills items={[{ id: -1, l: ["সব এলাকা", "All areas"], icon: "pin" }, ...AREAS.map((a, i) => ({ id: i, l: a }))]} value={area} onChange={setArea} label={t("এলাকা", "Area")} />
      <div className="row" style={{ padding: "0 18px 10px" }}>
        <span className="small muted">{t(`${n(list.length)} জন ডাক্তার`, `${list.length} doctors`)}</span>
        <div className="sp" />
        <button className={"pill" + (today ? " on" : "")} onClick={() => setToday(!today)} aria-pressed={today}><I n="calendar" size={14} /> {t("আজ বসেন", "Sits today")}</button>
      </div>

      <div className="dir-list stagger" key={spec + area + String(today)}>
        {list.map((d) => {
          const sp = SPECS.find((s) => s.id === d.spec)!;
          const sitsToday = d.days.includes(tIdx);
          return (
            <button key={d.id} className={"dept-row dir-row tone-" + SPEC_TONE[d.spec]} onClick={() => setOpen(d)}>
              <span className="ic"><I n={sp.icon} size={22} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row" style={{ gap: 6, alignItems: "flex-start" }}>
                  <b style={{ flex: 1 }}>{tt(d.name)}</b>
                  {sitsToday && <span className="chip a" style={{ fontSize: 10.5 }}>{t("আজ বসেন", "Today")}</span>}
                </div>
                <div className="small" style={{ color: "var(--tc)" }}>{tt(sp.l)} · {tt(d.hosp)}, {tt(AREAS[d.area])}</div>
                <div className="dir-meta">
                  <span><I n="calendar" size={13} /> {days(d.days)}</span>
                  <span><I n="clock" size={13} /> {tt(d.time)}</span>
                </div>
                <div className="dir-meta">
                  <span><I n="wallet" size={13} /> {t("নতুন", "New")} <b style={{ color: "var(--t)" }}>{money(d.chamber)}</b></span>
                  <span>{t("ফলো-আপ", "Follow-up")} <b style={{ color: "var(--t)" }}>{money(d.follow)}</b></span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
      {list.length === 0 && <Empty />}
      <Disclaimer />
      {open && <SerialSheet d={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function SerialSheet({ d, onClose }: { d: Doctor; onClose: () => void }) {
  const { t, n, money, tt, days } = useT();
  const dayLabel = useDayLabel();
  const sp = SPECS.find((s) => s.id === d.spec)!;
  const opts = nextDays(d.days, 4);
  const [pick, setPick] = useState(0);
  const [done, setDone] = useState<{ no: number; time: string } | null>(null);

  const take = () => {
    const no = 6 + ((d.id.length * 7 + opts[pick].off * 5 + pick * 3) % 15);
    const start = tt(d.time).split(/ থেকে | to /)[0];
    setDone({ no, time: start });
  };

  return (
    <Sheet onClose={onClose} icon={sp.icon} tone={SPEC_TONE[d.spec]} title={tt(d.name)} sub={`${d.deg} · ${tt(sp.l)}`}>
      <div className="small muted" style={{ marginBottom: 6 }}>{t("চেম্বারে বসেন", "Sits at the chamber")}</div>
      <WeekStrip days={d.days} />
      <KV rows={[
        [t("দিন", "Days"), days(d.days)],
        [t("সময়", "Hours"), tt(d.time)],
        [t("চেম্বার", "Chamber"), `${tt(d.hosp)}, ${tt(AREAS[d.area])}`],
        [t("নতুন রোগীর ফি", "New patient fee"), money(d.chamber)],
        [t("ফলো-আপ ফি", "Follow-up fee"), money(d.follow)],
        [t("রিপোর্ট দেখানো", "Showing reports"), t("সাধারণত ফ্রি (১ সপ্তাহের মধ্যে)", "Usually free (within 1 week)")],
      ]} />

      {done ? (
        <div className="card fade-in" style={{ margin: "0 0 12px", textAlign: "center", background: "var(--gd)", borderColor: "rgba(34,211,155,.4)" }}>
          <div className="small muted">{t("আপনার সিরিয়াল নম্বর (ডেমো)", "Your serial number (demo)")}</div>
          <div style={{ fontSize: 44, fontWeight: 800, color: "var(--g)", lineHeight: 1.1 }}>{n(done.no)}</div>
          <div style={{ fontSize: 14 }}>{dayLabel(opts[pick])} · {t("ডাক্তার বসবেন", "Doctor arrives")} {done.time}</div>
          <div className="small muted" style={{ marginTop: 6 }}>{t("১৫ মিনিট আগে পৌঁছান। ফি চেম্বারে দেবেন। আপনার নম্বর আসার আগে SMS যাবে।", "Arrive 15 minutes early. Pay the fee at the chamber. You will get an SMS before your turn.")}</div>
        </div>
      ) : (
        <>
          <div className="small muted" style={{ marginBottom: 6 }}>{t("কোন দিন যাবেন", "Which day")}</div>
          <div className="slots">
            {opts.map((o, i) => <button key={i} className={"pill" + (pick === i ? " on" : "")} onClick={() => setPick(i)} aria-pressed={pick === i}>{dayLabel(o)}</button>)}
          </div>
          <button className="btn g" onClick={take}><I n="calendar" /> {t("সিরিয়াল নিন", "Take a serial")}</button>
        </>
      )}
      <div style={{ marginTop: 8 }}><DemoCall num={d.phone} /></div>
    </Sheet>
  );
}
