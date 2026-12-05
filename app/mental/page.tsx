"use client";

/* Mental Health: psychologists and psychiatrists with phone numbers and when they sit. Demo data. */

import { useMemo, useState } from "react";
import { Disclaimer, Phone, TopBack, useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { DemoCall, DemoNote, Empty, KV, Pills, Sheet, WeekStrip, nextDays, todayIdx, useDayLabel, useT, type L } from "@/components/Dir";
import { AREAS, PSYCHS, PSYCH_ROLE, type Psych } from "@/lib/demo";
import { Scene } from "@/components/Scene";
import { Guide } from "@/components/Guide";

type Mode = "video" | "audio" | "chamber";
const MODES: { id: Mode; l: L; icon: string }[] = [
  { id: "video", l: ["ভিডিও", "Video"], icon: "video" },
  { id: "audio", l: ["অডিও", "Audio"], icon: "phone" },
  { id: "chamber", l: ["চেম্বারে", "In person"], icon: "hospital" },
];
const ROLES: { id: Psych["role"] | "all"; l: L }[] = [{ id: "all", l: ["সব", "All"] }, ...(Object.keys(PSYCH_ROLE) as Psych["role"][]).map((k) => ({ id: k, l: PSYCH_ROLE[k] }))];

export default function MentalPage() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n, money, tt, days } = useT();
  const [role, setRole] = useState<Psych["role"] | "all">("all");
  const [today, setToday] = useState(false);
  const [female, setFemale] = useState(false);
  const [open, setOpen] = useState<Psych | null>(null);
  const tIdx = todayIdx();
  const list = useMemo(() => PSYCHS.filter((p) => (role === "all" || p.role === role) && (!today || p.days.includes(tIdx)) && (!female || p.female)), [role, today, female, tIdx]);

  return (
    <>
      <TopBack title={t("মানসিক স্বাস্থ্য", "Mental health")} back="/services/" />
      <Scene kind="mental" />
      <Guide id="mental" />
      <div className="card" style={{ background: "linear-gradient(135deg, rgba(179,140,255,.16), rgba(var(--fade-rgb),.9))", borderColor: "rgba(179,140,255,.3)" }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <span className="ic tone-purple"><I n="care" size={20} /></span>
          <div style={{ flex: 1, fontSize: 13.5 }}>
            <b style={{ fontSize: 15 }}>{t("মন খারাপ হওয়া দুর্বলতা নয়", "Feeling low is not a weakness")}</b>
            <div className="muted" style={{ marginTop: 2 }}>{t("কথা বললে হালকা লাগে। আপনার কথা গোপন থাকবে।", "Talking helps. What you share stays private.")}</div>
          </div>
        </div>
        <div className="small" style={{ marginTop: 10, color: "var(--rose-t)" }}>{t("নিজের বা অন্যের ক্ষতি করার চিন্তা এলে এখনই কাছের হাসপাতালে যান বা কাছের কাউকে পাশে ডাকুন।", "If you have thoughts of harming yourself or someone else, go to the nearest hospital now or ask someone near you to stay with you.")}</div>
      </div>
      <DemoNote />

      <Pills items={ROLES} value={role} onChange={setRole} label={t("ধরন", "Type")} />
      <div className="row" style={{ padding: "0 18px 10px", gap: 6 }}>
        <span className="small muted">{t(`${n(list.length)} জন`, `${list.length} people`)}</span>
        <div className="sp" />
        <button className={"pill" + (today ? " on" : "")} onClick={() => setToday(!today)} aria-pressed={today}>{t("আজ বসেন", "Today")}</button>
        <button className={"pill" + (female ? " on" : "")} onClick={() => setFemale(!female)} aria-pressed={female}>{t("মহিলা", "Female")}</button>
      </div>

      <div className="dir-list stagger" key={role + String(today) + String(female)}>
        {list.map((p) => (
          <div key={p.id} className="dept-row dir-row tone-purple">
            <button className="row" style={{ flex: 1, minWidth: 0, textAlign: "left", alignItems: "flex-start", gap: 12 }} onClick={() => setOpen(p)}>
              <span className="ic"><I n={p.role === "psychiatrist" ? "steth" : "brain"} size={22} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <b>{tt(p.name)}</b>
                <div className="small" style={{ color: "var(--tc)" }}>{tt(PSYCH_ROLE[p.role])}</div>
                <div className="small muted">{tt(p.org)}, {tt(AREAS[p.area])}</div>
                <div className="row" style={{ gap: 4, flexWrap: "wrap", marginTop: 5 }}>
                  {p.focus.map((f) => <span key={f[1]} className="chip n" style={{ fontSize: 10.5, padding: "2px 7px" }}>{tt(f)}</span>)}
                </div>
                <div className="dir-meta">
                  <span><I n="calendar" size={13} /> {days(p.days)}</span>
                  <span><I n="clock" size={13} /> {tt(p.time)}</span>
                </div>
                <div className="dir-meta">
                  <span><I n="phone" size={13} /> {n(p.phone)}</span>
                  {MODES.map((m) => p[m.id] !== undefined && <span key={m.id}><I n={m.icon} size={13} /> {money(p[m.id]!)}</span>)}
                </div>
              </div>
            </button>
            <DemoCall num={p.phone} compact />
          </div>
        ))}
      </div>
      {list.length === 0 && <Empty />}

      <div className="card" style={{ fontSize: 13 }}>
        <b>{t("কার কাছে যাবেন?", "Who should you see?")}</b>
        <ul className="info-list" style={{ marginTop: 6 }}>
          <li>{t("সাইকোলজিস্ট: কথা বলে (কাউন্সেলিং, থেরাপি) সাহায্য করেন, ওষুধ দেন না।", "Psychologist: helps through talking (counselling, therapy), does not prescribe medicine.")}</li>
          <li>{t("সাইকিয়াট্রিস্ট: ডাক্তার, দরকার হলে ওষুধ দিতে পারেন।", "Psychiatrist: a doctor who can prescribe medicine if needed.")}</li>
        </ul>
      </div>
      <Disclaimer source={["WHO মানসিক স্বাস্থ্য নির্দেশিকা", "WHO mental health guidance"]} />
      {open && <PsychSheet p={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function PsychSheet({ p, onClose }: { p: Psych; onClose: () => void }) {
  const { t, money, tt, days } = useT();
  const toast = useToast();
  const dayLabel = useDayLabel();
  const offered = MODES.filter((m) => p[m.id] !== undefined);
  const [mode, setMode] = useState<Mode>(offered[0].id);
  const opts = nextDays(p.days, 3);
  const [pick, setPick] = useState(0);
  return (
    <Sheet onClose={onClose} icon={p.role === "psychiatrist" ? "steth" : "brain"} tone="purple" title={tt(p.name)} sub={tt(PSYCH_ROLE[p.role])}>
      <WeekStrip days={p.days} />
      <KV rows={[
        [t("কোথায়", "Where"), `${tt(p.org)}, ${tt(AREAS[p.area])}`],
        [t("বসেন", "Sits"), `${days(p.days)} · ${tt(p.time)}`],
        [t("ভাষা", "Languages"), tt(p.langs)],
        [t("যেসব বিষয়ে", "Focus"), p.focus.map(tt).join(", ")],
      ]} />
      <div className="small muted" style={{ marginBottom: 6 }}>{t("কীভাবে কথা বলবেন", "How you will talk")}</div>
      <div className="slots">
        {offered.map((m) => <button key={m.id} className={"pill" + (mode === m.id ? " on" : "")} onClick={() => setMode(m.id)} aria-pressed={mode === m.id}><I n={m.icon} size={14} /> {tt(m.l)} · {money(p[m.id]!)}</button>)}
      </div>
      <div className="small muted" style={{ marginBottom: 6 }}>{t("কোন দিন", "Which day")}</div>
      <div className="slots">
        {opts.map((o, i) => <button key={i} className={"pill" + (pick === i ? " on" : "")} onClick={() => setPick(i)} aria-pressed={pick === i}>{dayLabel(o)}</button>)}
      </div>
      <button className="btn g" onClick={() => { toast(t(`সেশন বুক হয়েছে (ডেমো): ${dayLabel(opts[pick])}`, `Session booked (demo): ${dayLabel(opts[pick])}`)); onClose(); }}><I n="calendar" /> {t("সেশন বুক করুন", "Book a session")}</button>
      <div style={{ marginTop: 8 }}><DemoCall num={p.phone} /></div>
      <div className="small muted" style={{ textAlign: "center", marginTop: 8 }}><I n="lock" size={13} /> {t("আপনার নাম ও কথা গোপন থাকবে", "Your name and what you say stay private")}</div>
    </Sheet>
  );
}
