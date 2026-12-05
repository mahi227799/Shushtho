"use client";

/* Doctor Serial: the one place for doctors. Full list, the days and hours each sits, every fee, and the
   choice of video call, audio call or a chamber visit with a serial number. Demo data. */

import { useEffect, useMemo, useState } from "react";
import { Disclaimer, Phone, TopBack, useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { DemoCall, DemoNote, Empty, KV, PAY_ALL, PayPicker, Pills, SearchBox, Sheet, Stars, WeekStrip, nextDays, todayIdx, useDayLabel, useT, type L, type Pay } from "@/components/Dir";
import { AREAS, DOCTORS, SPECS, SPEC_TONE, type Doctor, type Spec } from "@/lib/demo";
import { Scene } from "@/components/Scene";
import { Guide } from "@/components/Guide";

type Mode = "video" | "audio" | "chamber";
const MODES: { id: Mode; l: L; icon: string; tone: string; sub: L }[] = [
  { id: "video", l: ["ভিডিও কল", "Video call"], icon: "video", tone: "teal", sub: ["মুখ দেখে কথা", "Face to face"] },
  { id: "audio", l: ["অডিও কল", "Audio call"], icon: "phone", tone: "blue", sub: ["কম ইন্টারনেটে", "Low data"] },
  { id: "chamber", l: ["চেম্বারে", "At chamber"], icon: "hospital", tone: "purple", sub: ["সিরিয়াল নিন", "Take a serial"] },
];
const fee = (d: Doctor, m: Mode) => (m === "chamber" ? d.chamber : d[m]);

export default function Serial() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n, money, tt, days } = useT();
  const [mode, setMode] = useState<Mode | null>(null);
  const [spec, setSpec] = useState<Spec | "all">("all");
  const [area, setArea] = useState<number>(-1);
  const [today, setToday] = useState(false);
  const [female, setFemale] = useState(false);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Doctor | null>(null);
  const tIdx = todayIdx();

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const m = p.get("m");
    if (m === "video" || m === "audio" || m === "chamber") setMode(m);
    const sp = p.get("spec");
    if (sp && SPECS.some((x) => x.id === sp)) setSpec(sp as Spec);
    const d = DOCTORS.find((x) => x.id === p.get("d"));
    if (d) setOpen(d);
  }, []);

  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return DOCTORS.filter((d) =>
      (spec === "all" || d.spec === spec) && (area < 0 || d.area === area) && (!today || d.days.includes(tIdx)) && (!female || d.female) &&
      (!mode || fee(d, mode) !== undefined) &&
      (!k || (d.name.join(" ") + d.hosp.join(" ") + d.deg + SPECS.find((s) => s.id === d.spec)!.l.join(" ") + AREAS[d.area].join(" ")).toLowerCase().includes(k))
    ).sort((a, b) => Number(!!b.online) - Number(!!a.online));
  }, [q, spec, area, today, female, mode, tIdx]);

  return (
    <>
      <TopBack title={t("ডাক্তার ও সিরিয়াল", "Doctors & serial")} back="/services/" />
      <SearchBox value={q} onChange={setQ} placeholder={t("নাম, রোগ বা হাসপাতাল খুঁজুন", "Search name, specialty or hospital")} />
      <Scene kind="doctors" />
      <Guide id="serial" />
      <DemoNote />

      <div style={{ padding: "0 18px 8px", fontWeight: 700 }}>{t("কীভাবে ডাক্তার দেখাতে চান?", "How do you want to see the doctor?")}</div>
      <div className="modes">
        {MODES.map((m) => (
          <button key={m.id} className={"mode tone-" + m.tone + (mode === m.id ? " on" : "")} onClick={() => setMode(mode === m.id ? null : m.id)} aria-pressed={mode === m.id}>
            <span className={"ic tone-" + m.tone}><I n={m.icon} size={20} /></span>
            {tt(m.l)}
            <small>{tt(m.sub)}</small>
          </button>
        ))}
      </div>

      <Pills items={SPECS} value={spec} onChange={setSpec} label={t("বিশেষজ্ঞ", "Specialty")} />
      <Pills items={[{ id: -1, l: ["সব এলাকা", "All areas"], icon: "pin" }, ...AREAS.map((a, i) => ({ id: i, l: a }))]} value={area} onChange={setArea} label={t("এলাকা", "Area")} />
      <div className="row" style={{ padding: "0 18px 10px", gap: 6, flexWrap: "wrap" }}>
        <span className="small muted">{t(`${n(list.length)} জন ডাক্তার`, `${list.length} doctors`)}{mode && ` · ${tt(MODES.find((m) => m.id === mode)!.l)}`}</span>
        <div className="sp" />
        <button className={"pill" + (today ? " on" : "")} onClick={() => setToday(!today)} aria-pressed={today}><I n="calendar" size={14} /> {t("আজ বসেন", "Sits today")}</button>
        <button className={"pill" + (female ? " on" : "")} onClick={() => setFemale(!female)} aria-pressed={female}><I n="userround" size={14} /> {t("মহিলা", "Female")}</button>
      </div>

      <div className="dir-list stagger" key={spec + area + String(today) + female + mode}>
        {list.map((d) => {
          const sp = SPECS.find((s) => s.id === d.spec)!;
          const sitsToday = d.days.includes(tIdx);
          return (
            <button key={d.id} className={"dept-row dir-row tone-" + SPEC_TONE[d.spec]} onClick={() => setOpen(d)}>
              <span className="ic"><I n={sp.icon} size={22} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row" style={{ gap: 6, alignItems: "flex-start" }}>
                  <b style={{ flex: 1 }}>{tt(d.name)}</b>
                  {d.online ? <span className="chip" style={{ fontSize: 10.5 }}>● {t("অনলাইন", "Online")}</span> : sitsToday ? <span className="chip a" style={{ fontSize: 10.5 }}>{t("আজ বসেন", "Today")}</span> : null}
                </div>
                <div className="small muted">{d.deg}</div>
                <div className="small" style={{ color: "var(--tc)" }}>{tt(sp.l)} · {tt(d.hosp)}, {tt(AREAS[d.area])}</div>
                <div className="dir-meta">
                  <Stars v={d.rating} />
                  <span>{t(`${n(d.exp)} বছর`, `${d.exp} yrs`)}</span>
                  <span><I n="calendar" size={13} /> {days(d.days)}</span>
                  <span><I n="clock" size={13} /> {tt(d.time)}</span>
                </div>
                <div className="dir-meta">
                  {MODES.map((m) => fee(d, m.id) !== undefined && (
                    <span key={m.id} className="row" style={{ gap: 3, color: mode === m.id ? "var(--t)" : undefined }}><I n={m.icon} size={13} />{money(fee(d, m.id)!)}</span>
                  ))}
                  <span>{t("ফলো-আপ", "Follow-up")} {money(d.follow)}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
      {list.length === 0 && <Empty />}

      <Disclaimer source={["ডাক্তারের তথ্য BMDC নিবন্ধন দিয়ে যাচাই করা হবে (বিল্ড ফেজ)", "Doctors will be checked against BMDC registration (build phase)"]} />
      {open && <DoctorSheet d={open} initial={mode} onClose={() => setOpen(null)} />}
    </>
  );
}

function DoctorSheet({ d, initial, onClose }: { d: Doctor; initial: Mode | null; onClose: () => void }) {
  const { t, n, money, tt, days } = useT();
  const toast = useToast();
  const dayLabel = useDayLabel();
  const firstMode: Mode = initial && fee(d, initial) !== undefined ? initial : "chamber";
  const [mode, setMode] = useState<Mode>(firstMode);
  const [slot, setSlot] = useState(0);
  const [pay, setPay] = useState<Pay>("bKash");
  const [serial, setSerial] = useState<{ no: number; day: string; time: string } | null>(null);
  const sp = SPECS.find((s) => s.id === d.spec)!;

  const callSlots: L[] = [d.next, ["কাল সন্ধ্যা ৬:০০", "Tomorrow 6:00 pm"], ["কাল রাত ৮:০০", "Tomorrow 8:00 pm"]];
  const chamberDays = nextDays(d.days, 4);
  const slots: string[] = mode === "chamber" ? chamberDays.map((x) => dayLabel(x)) : callSlots.map(tt);
  const payMethods: readonly Pay[] = mode === "chamber" ? ["COD", "bKash", "Nagad"] : PAY_ALL.filter((p) => p !== "COD");

  const pickMode = (m: Mode) => { setMode(m); setSlot(0); setSerial(null); setPay(m === "chamber" ? "COD" : "bKash"); };

  const book = () => {
    if (mode === "chamber") {
      const o = chamberDays[slot];
      const no = 6 + ((d.id.length * 7 + o.off * 5 + slot * 3) % 15);
      setSerial({ no, day: dayLabel(o), time: tt(d.time).split(/ থেকে | to /)[0] });
      return;
    }
    const how = tt(MODES.find((m) => m.id === mode)!.l);
    toast(t(`বুক হয়েছে (ডেমো): ${tt(d.name)}, ${how}, ${slots[slot]}`, `Booked (demo): ${tt(d.name)}, ${how}, ${slots[slot]}`));
    onClose();
  };

  return (
    <Sheet onClose={onClose} icon={sp.icon} tone={SPEC_TONE[d.spec]} title={tt(d.name)} sub={`${d.deg} · ${tt(sp.l)}`}>
      <div className="small muted" style={{ marginBottom: 6 }}>{t("চেম্বারে বসেন", "Sits at the chamber")}</div>
      <WeekStrip days={d.days} />
      <KV rows={[
        [t("দিন ও সময়", "Days and hours"), `${days(d.days)} · ${tt(d.time)}`],
        [t("চেম্বার", "Chamber"), `${tt(d.hosp)}, ${tt(AREAS[d.area])}`],
        [t("অভিজ্ঞতা", "Experience"), t(`${n(d.exp)} বছর`, `${d.exp} years`)],
        [t("নিবন্ধন", "Registration"), <span key="r" className="row" style={{ gap: 4, color: "var(--g)" }}><I n="shieldok" size={15} />{t("BMDC যাচাই (ডেমো)", "BMDC checked (demo)")}</span>],
      ]} />

      <div className="small muted" style={{ marginBottom: 6 }}>{t("কীভাবে দেখাবেন", "How you will see the doctor")}</div>
      <div className="modes" style={{ padding: 0, marginBottom: 12 }}>
        {MODES.map((m) => {
          const f = fee(d, m.id);
          return (
            <button key={m.id} className={"mode tone-" + m.tone + (mode === m.id ? " on" : "")} disabled={f === undefined} onClick={() => pickMode(m.id)} aria-pressed={mode === m.id}>
              <I n={m.icon} size={20} style={{ color: "var(--tc)" }} />
              {tt(m.l)}
              <small>{f === undefined ? t("নেই", "Not offered") : money(f)}</small>
            </button>
          );
        })}
      </div>

      <KV rows={[
        [mode === "chamber" ? t("নতুন রোগীর ফি", "New patient fee") : t("কলের ফি", "Call fee"), money(fee(d, mode)!)],
        [t("ফলো-আপ (১ মাসের মধ্যে)", "Follow-up (within 1 month)"), money(d.follow)],
        mode === "chamber"
          ? [t("রিপোর্ট দেখানো", "Showing reports"), t("সাধারণত ফ্রি (১ সপ্তাহের মধ্যে)", "Usually free (within 1 week)")]
          : [t("প্রেসক্রিপশন", "Prescription"), t("কলের পর অ্যাপে", "In the app after the call")],
      ]} />

      {serial ? (
        <div className="card fade-in" style={{ margin: "0 0 12px", textAlign: "center", background: "var(--gd)", borderColor: "rgba(34,211,155,.4)" }}>
          <div className="small muted">{t("আপনার সিরিয়াল নম্বর (ডেমো)", "Your serial number (demo)")}</div>
          <div style={{ fontSize: 44, fontWeight: 800, color: "var(--g)", lineHeight: 1.1 }}>{n(serial.no)}</div>
          <div style={{ fontSize: 14 }}>{serial.day} · {t("ডাক্তার বসবেন", "Doctor arrives")} {serial.time}</div>
          <div className="small muted" style={{ marginTop: 6 }}>{t("১৫ মিনিট আগে পৌঁছান। আপনার নম্বর আসার আগে SMS যাবে।", "Arrive 15 minutes early. You will get an SMS before your turn.")}</div>
        </div>
      ) : (
        <>
          <div className="small muted" style={{ marginBottom: 6 }}>{mode === "chamber" ? t("কোন দিন যাবেন", "Which day") : t("কখন কল", "When to call")}</div>
          <div className="slots">
            {slots.map((s, i) => <button key={i} className={"pill" + (slot === i ? " on" : "")} onClick={() => setSlot(i)} aria-pressed={slot === i}>{s}</button>)}
          </div>
          <PayPicker methods={payMethods} value={pay} onChange={setPay} />
          <button className="btn g" onClick={book}><I n={mode === "chamber" ? "calendar" : MODES.find((m) => m.id === mode)!.icon} /> {mode === "chamber" ? t("সিরিয়াল নিন", "Take a serial") : t("কল বুক করুন", "Book the call")}</button>
        </>
      )}
      <div style={{ marginTop: 8 }}><DemoCall num={d.phone} /></div>
      <div className="small muted" style={{ marginTop: 10, textAlign: "center" }}>{t("জরুরি হলে অপেক্ষা নয়, এখনই হাসপাতালে যান", "In an emergency do not wait, go to hospital now")}</div>
    </Sheet>
  );
}
