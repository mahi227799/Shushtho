"use client";

/* Doctor: every doctor in one directory. The person picks how to see them: video, audio or at the chamber. Demo data. */

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Disclaimer, Phone, TopBack, useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { DemoCall, DemoNote, Empty, KV, PAY_ALL, PayPicker, Pills, SearchBox, Sheet, Stars, WeekStrip, nextDays, useDayLabel, useT, type L, type Pay } from "@/components/Dir";
import { AREAS, DOCTORS, SPECS, SPEC_TONE, type Doctor, type Spec } from "@/lib/demo";

type Mode = "video" | "audio" | "chamber";
const MODES: { id: Mode; l: L; icon: string; tone: string; sub: L }[] = [
  { id: "video", l: ["ভিডিও কল", "Video call"], icon: "video", tone: "teal", sub: ["মুখ দেখে কথা", "Face to face"] },
  { id: "audio", l: ["অডিও কল", "Audio call"], icon: "phone", tone: "blue", sub: ["কম ইন্টারনেটে", "Low data"] },
  { id: "chamber", l: ["চেম্বারে", "At chamber"], icon: "hospital", tone: "purple", sub: ["সামনাসামনি", "In person"] },
];
const fee = (d: Doctor, m: Mode) => (m === "chamber" ? d.chamber : d[m]);

export default function Doctors() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n, money, tt } = useT();
  const [mode, setMode] = useState<Mode | null>(null);
  const [spec, setSpec] = useState<Spec | "all">("all");
  const [q, setQ] = useState("");
  const [female, setFemale] = useState(false);
  const [open, setOpen] = useState<Doctor | null>(null);

  useEffect(() => {
    const m = new URLSearchParams(window.location.search).get("m");
    if (m === "video" || m === "audio" || m === "chamber") setMode(m);
    const sp = new URLSearchParams(window.location.search).get("spec");
    if (sp && SPECS.some((x) => x.id === sp)) setSpec(sp as Spec);
  }, []);

  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return DOCTORS.filter((d) =>
      (spec === "all" || d.spec === spec) && (!female || d.female) && (!mode || fee(d, mode) !== undefined) &&
      (!k || (d.name.join(" ") + d.hosp.join(" ") + d.deg + SPECS.find((s) => s.id === d.spec)!.l.join(" ") + AREAS[d.area].join(" ")).toLowerCase().includes(k))
    ).sort((a, b) => Number(!!b.online) - Number(!!a.online));
  }, [q, spec, female, mode]);

  return (
    <>
      <TopBack title={t("ডাক্তার", "Doctor")} back="/services/" />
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

      <SearchBox value={q} onChange={setQ} placeholder={t("নাম, রোগ বা হাসপাতাল খুঁজুন", "Search name, specialty or hospital")} />
      <Pills items={SPECS} value={spec} onChange={setSpec} label={t("বিশেষজ্ঞ", "Specialty")} />
      <div className="row" style={{ padding: "0 18px 10px" }}>
        <span className="small muted">{t(`${n(list.length)} জন ডাক্তার`, `${list.length} doctors`)}{mode && ` · ${tt(MODES.find((m) => m.id === mode)!.l)}`}</span>
        <div className="sp" />
        <button className={"pill" + (female ? " on" : "")} onClick={() => setFemale(!female)} aria-pressed={female}><I n="userround" size={14} /> {t("মহিলা ডাক্তার", "Female doctor")}</button>
      </div>

      <div className="dir-list stagger" key={spec + mode + female}>
        {list.map((d) => {
          const sp = SPECS.find((s) => s.id === d.spec)!;
          return (
            <button key={d.id} className={"dept-row dir-row tone-" + SPEC_TONE[d.spec]} onClick={() => setOpen(d)}>
              <span className="ic"><I n={sp.icon} size={22} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row" style={{ gap: 6, alignItems: "flex-start" }}>
                  <b style={{ flex: 1 }}>{tt(d.name)}</b>
                  {d.online ? <span className="chip" style={{ fontSize: 10.5 }}>● {t("অনলাইন", "Online")}</span> : null}
                </div>
                <div className="small muted">{d.deg}</div>
                <div className="small" style={{ color: "var(--tc)" }}>{tt(sp.l)} · {tt(d.hosp)}, {tt(AREAS[d.area])}</div>
                <div className="dir-meta">
                  <Stars v={d.rating} />
                  <span>{t(`${n(d.exp)} বছর`, `${d.exp} yrs`)}</span>
                  {MODES.map((m) => fee(d, m.id) !== undefined && (
                    <span key={m.id} className="row" style={{ gap: 3, color: mode === m.id ? "var(--t)" : undefined }}><I n={m.icon} size={13} />{money(fee(d, m.id)!)}</span>
                  ))}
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
  const firstMode: Mode = initial && fee(d, initial) !== undefined ? initial : d.video ? "video" : d.audio ? "audio" : "chamber";
  const [mode, setMode] = useState<Mode>(firstMode);
  const [slot, setSlot] = useState(0);
  const [pay, setPay] = useState<Pay>("bKash");
  const sp = SPECS.find((s) => s.id === d.spec)!;

  const callSlots: L[] = [d.next, ["কাল সন্ধ্যা ৬:০০", "Tomorrow 6:00 pm"], ["কাল রাত ৮:০০", "Tomorrow 8:00 pm"]];
  const chamberDays = nextDays(d.days, 3);
  const slots: string[] = mode === "chamber" ? chamberDays.map((x) => `${dayLabel(x)} · ${tt(d.time)}`) : callSlots.map(tt);
  const payMethods: readonly Pay[] = mode === "chamber" ? ["COD", "bKash", "Nagad"] : PAY_ALL.filter((p) => p !== "COD");

  const book = () => {
    const how = tt(MODES.find((m) => m.id === mode)!.l);
    toast(t(`বুক হয়েছে (ডেমো): ${tt(d.name)}, ${how}, ${slots[slot]}`, `Booked (demo): ${tt(d.name)}, ${how}, ${slots[slot]}`));
    onClose();
  };

  return (
    <Sheet onClose={onClose} icon={sp.icon} tone={SPEC_TONE[d.spec]} title={tt(d.name)} sub={`${d.deg} · ${tt(sp.l)}`}>
      <KV rows={[
        [t("হাসপাতাল / চেম্বার", "Hospital / chamber"), `${tt(d.hosp)}, ${tt(AREAS[d.area])}`],
        [t("অভিজ্ঞতা", "Experience"), t(`${n(d.exp)} বছর`, `${d.exp} years`)],
        [t("চেম্বারে বসেন", "Chamber days"), `${days(d.days)} · ${tt(d.time)}`],
        [t("নিবন্ধন", "Registration"), <span key="r" className="row" style={{ gap: 4, color: "var(--g)" }}><I n="shieldok" size={15} />{t("BMDC যাচাই (ডেমো)", "BMDC checked (demo)")}</span>],
      ]} />

      <div className="small muted" style={{ marginBottom: 6 }}>{t("কীভাবে কথা বলবেন", "How you will talk")}</div>
      <div className="modes" style={{ padding: 0, marginBottom: 12 }}>
        {MODES.map((m) => {
          const f = fee(d, m.id);
          return (
            <button key={m.id} className={"mode tone-" + m.tone + (mode === m.id ? " on" : "")} disabled={f === undefined} onClick={() => { setMode(m.id); setSlot(0); }} aria-pressed={mode === m.id}>
              <I n={m.icon} size={20} style={{ color: "var(--tc)" }} />
              {tt(m.l)}
              <small>{f === undefined ? t("নেই", "Not offered") : money(f)}</small>
            </button>
          );
        })}
      </div>

      {mode === "chamber" && <WeekStrip days={d.days} />}
      <div className="small muted" style={{ marginBottom: 6 }}>{mode === "chamber" ? t("কোন দিন যাবেন", "Which day") : t("কখন কল", "When to call")}</div>
      <div className="slots">
        {slots.map((s, i) => <button key={i} className={"pill" + (slot === i ? " on" : "")} onClick={() => setSlot(i)} aria-pressed={slot === i}>{s}</button>)}
      </div>

      <KV rows={[
        [t("ফি", "Fee"), money(fee(d, mode)!)],
        [t("ফলো-আপ (১ মাসের মধ্যে)", "Follow-up (within 1 month)"), money(d.follow)],
        ...(mode !== "chamber" ? [[t("প্রেসক্রিপশন", "Prescription"), t("কলের পর অ্যাপে", "In the app after the call")] as [string, string]] : []),
      ]} />
      <PayPicker methods={payMethods} value={pay} onChange={setPay} />

      <button className="btn g" onClick={book}><I n={mode === "chamber" ? "calendar" : MODES.find((m) => m.id === mode)!.icon} /> {mode === "chamber" ? t("সিরিয়াল নিন", "Book a serial") : t("কল বুক করুন", "Book the call")}</button>
      <div className="row" style={{ gap: 8, marginTop: 8 }}>
        <div style={{ flex: 1 }}><DemoCall num={d.phone} /></div>
        <Link href={`/serial/?d=${d.id}`} className="btn o sm" style={{ flex: 1 }}><I n="calendar" size={16} /> {t("সিরিয়াল তালিকা", "Serial list")}</Link>
      </div>
      <div className="small muted" style={{ marginTop: 10, textAlign: "center" }}>{t("জরুরি হলে অপেক্ষা নয়, ৯৯৯ এ কল করুন", "In an emergency do not wait, call 999")}</div>
    </Sheet>
  );
}
