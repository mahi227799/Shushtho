"use client";

/* Home Nurse: every nurse and physiotherapist with their phone number, services, areas and rates, and a
   booking sheet with shift, days, total and payment. Demo data. */

import { useMemo, useState } from "react";
import { Disclaimer, Phone, TopBack } from "@/components/Phone";
import { I } from "@/components/Icon";
import { DemoCall, DemoNote, Empty, KV, PAY_ALL, PayPicker, Pills, SearchBox, Sheet, Stars, useDayLabel, useT, type Pay, rowTap } from "@/components/Dir";
import { AREAS } from "@/lib/demo";
import { NURSES, NURSE_SVCS, SHIFTS, type Nurse, type NurseSvc, type Shift } from "@/lib/demo2";
import { Scene } from "@/components/Scene";
import { Guide } from "@/components/Guide";

const SERVICE_FEE = 100;

export default function NursePage() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n, money, tt } = useT();
  const [svc, setSvc] = useState<NurseSvc | "all">("all");
  const [shift, setShift] = useState<Shift | "any">("any");
  const [area, setArea] = useState(-1);
  const [female, setFemale] = useState(false);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Nurse | null>(null);

  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return NURSES.filter((x) =>
      (svc === "all" || x.svcs.includes(svc)) && (shift === "any" || x.rate[shift] !== undefined) && (area < 0 || x.areas.includes(area)) && (!female || x.female) &&
      (!k || (x.name.join(" ") + x.qual.join(" ")).toLowerCase().includes(k))
    ).sort((a, b) => b.rating - a.rating);
  }, [svc, shift, area, female, q]);

  return (
    <>
      <TopBack title={t("বাসায় নার্স", "Home nurse")} back="/services/" />
      <SearchBox value={q} onChange={setQ} placeholder={t("নার্সের নাম খুঁজুন", "Search a nurse by name")} />
      <Scene kind="nurse" />
      <Guide id="nurse" />
      <DemoNote />
      <Pills items={NURSE_SVCS} value={svc} onChange={setSvc} label={t("সেবা", "Service")} />
      <Pills items={[{ id: "any" as const, l: ["যেকোনো সময়", "Any shift"], icon: "clock" }, ...SHIFTS.map((s) => ({ id: s.id, l: s.l }))]} value={shift} onChange={setShift} label={t("শিফট", "Shift")} />
      <Pills items={[{ id: -1, l: ["সব এলাকা", "All areas"], icon: "pin" }, ...AREAS.map((a, i) => ({ id: i, l: a }))]} value={area} onChange={setArea} label={t("এলাকা", "Area")} />
      <div className="row" style={{ padding: "0 18px 10px" }}>
        <span className="small muted">{t(`${n(list.length)} জন`, `${list.length} nurses and physios`)}</span>
        <div className="sp" />
        <button className={"pill" + (female ? " on" : "")} onClick={() => setFemale(!female)} aria-pressed={female}><I n="userround" size={14} /> {t("মহিলা নার্স", "Female nurse")}</button>
      </div>

      <div className="dir-list stagger" key={svc + shift + area + String(female)}>
        {list.map((x) => {
          const show = shift === "any" ? (x.rate.visit !== undefined ? "visit" : "day") : shift;
          return (
            <div key={x.id} className="dept-row dir-row tone-amber" {...rowTap(() => setOpen(x))}>
              <span className="ic"><I n={x.svcs.includes("physio") ? "person" : "handheart"} size={22} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row" style={{ gap: 6, alignItems: "flex-start" }}>
                  <b style={{ flex: 1 }}>{tt(x.name)}</b>
                  {x.verified && <span className="chip b" style={{ fontSize: 10.5 }}><I n="badge" size={12} /> {t("যাচাই", "Verified")}</span>}
                </div>
                <div className="small muted">{tt(x.qual)} · {t(`${n(x.exp)} বছর`, `${x.exp} yrs`)}</div>
                <div className="small" style={{ color: "var(--tc)" }}>{x.svcs.slice(0, 3).map((s) => tt(NURSE_SVCS.find((y) => y.id === s)!.l)).join(", ")}</div>
                <div className="dir-meta">
                  <Stars v={x.rating} />
                  <span>{t(`${n(x.jobs)} বার সেবা`, `${x.jobs} jobs`)}</span>
                  {x.rate[show] !== undefined && <span><I n="wallet" size={13} /> <b style={{ color: "var(--t)" }}>{money(x.rate[show]!)}</b> / {tt(SHIFTS.find((s) => s.id === show)!.l)}</span>}
                </div>
                <div className="small muted" style={{ marginTop: 2 }}><I n="phone" size={12} /> {n(x.phone)} · <I n="pin" size={12} /> {x.areas.map((a) => tt(AREAS[a])).join(", ")}</div>
              </div>
              <DemoCall num={x.phone} compact />
            </div>
          );
        })}
      </div>
      {list.length === 0 && <Empty />}

      <div className="card" style={{ fontSize: 13 }}>
        <b>{t("জেনে রাখুন", "Good to know")}</b>
        <ul className="info-list" style={{ marginTop: 6 }}>
          <li>{t("নার্স ডাক্তারের লেখা চিকিৎসা দেন। ওষুধ বা ডোজ বদলাতে ডাক্তার লাগবে।", "Nurses give the care a doctor has prescribed. Changing a medicine or dose needs a doctor.")}</li>
          <li>{t("বুকে ব্যথা, শ্বাসকষ্ট বা অজ্ঞান হলে নার্সের অপেক্ষা নয়, এখনই হাসপাতালে যান।", "For chest pain, breathing trouble or fainting, do not wait for a nurse: go to hospital now.")}</li>
        </ul>
      </div>
      <Disclaimer source={["নার্সের নিবন্ধন BNMC দিয়ে যাচাই হবে (বিল্ড ফেজ)", "Nurses will be checked against BNMC registration (build phase)"]} />
      {open && <BookSheet x={open} initial={shift} onClose={() => setOpen(null)} />}
    </>
  );
}

function BookSheet({ x, initial, onClose }: { x: Nurse; initial: Shift | "any"; onClose: () => void }) {
  const { t, n, money, tt } = useT();
  const dayLabel = useDayLabel();
  const offered = SHIFTS.filter((s) => x.rate[s.id] !== undefined);
  const [shift, setShift] = useState<Shift>(initial !== "any" && x.rate[initial] !== undefined ? initial : offered[0].id);
  const [day, setDay] = useState(1);
  const [time, setTime] = useState(0);
  const [days, setDays] = useState(1);
  const [area, setArea] = useState(x.areas[0]);
  const [note, setNote] = useState("");
  const [pay, setPay] = useState<Pay>("COD");
  const [done, setDone] = useState<string | null>(null);

  const rate = x.rate[shift]!;
  const count = days;
  const total = rate * count + SERVICE_FEE;
  const dates = Array.from({ length: 6 }, (_, i) => ({ idx: (new Date().getDay() + 1 + i) % 7, off: i }));
  const times = [["সকাল ৯টা", "9 am"], ["দুপুর ১টা", "1 pm"], ["বিকাল ৫টা", "5 pm"]] as [string, string][];

  const book = () => setDone("SN-" + (4100 + ((x.id.length * 37 + day * 11 + days * 7) % 900)));

  return (
    <Sheet onClose={onClose} icon={x.svcs.includes("physio") ? "person" : "handheart"} tone="amber" title={tt(x.name)} sub={`${tt(x.qual)} · ${t(`${n(x.exp)} বছর`, `${x.exp} years`)}`}>
      <KV rows={[
        [t("সেবা", "Services"), x.svcs.map((s) => tt(NURSE_SVCS.find((y) => y.id === s)!.l)).join(", ")],
        [t("এলাকা", "Areas"), x.areas.map((a) => tt(AREAS[a])).join(", ")],
        [t("ভাষা", "Languages"), tt(x.langs)],
        [t("নিবন্ধন", "Registration"), x.verified ? <span key="v" className="row" style={{ gap: 4, color: "var(--g)" }}><I n="shieldok" size={15} />{t("BNMC যাচাই (ডেমো)", "BNMC checked (demo)")}</span> : t("যাচাই চলছে", "Being checked")],
        ...offered.map((s) => [tt(s.l), money(x.rate[s.id]!)] as [string, string]),
      ]} />
      <div style={{ marginBottom: 12 }}><DemoCall num={x.phone} /></div>

      {done ? (
        <div className="card fade-in" style={{ margin: "0 0 12px", textAlign: "center", background: "var(--gd)", borderColor: "rgba(34,211,155,.4)" }}>
          <div className="small muted">{t("বুকিং নম্বর (ডেমো)", "Booking number (demo)")}</div>
          <div style={{ fontSize: 30, fontWeight: 800, color: "var(--g)" }}>{done}</div>
          <div style={{ fontSize: 14 }}>{dayLabel(dates[day])}{shift === "visit" ? `, ${tt(times[time])}` : `, ${tt(SHIFTS.find((s) => s.id === shift)!.sub)}`}</div>
          <div className="small muted" style={{ marginTop: 6 }}>{t(`${tt(x.name)} ১ ঘণ্টার মধ্যে ফোন করে ঠিকানা নিশ্চিত করবেন। মোট ${money(total)}।`, `${tt(x.name)} will call within 1 hour to confirm the address. Total ${money(total)}.`)}</div>
        </div>
      ) : (
        <>
          <div className="small muted" style={{ marginBottom: 6 }}>{t("কোন ধরনের সেবা", "Type of booking")}</div>
          <div className="slots">
            {offered.map((s) => <button key={s.id} className={"pill" + (shift === s.id ? " on" : "")} onClick={() => setShift(s.id)} aria-pressed={shift === s.id}>{tt(s.l)}</button>)}
          </div>
          <div className="small muted" style={{ marginBottom: 6 }}>{t("কবে থেকে", "Starting")}</div>
          <div className="slots">
            {dates.map((d, i) => <button key={i} className={"pill" + (day === i ? " on" : "")} onClick={() => setDay(i)} aria-pressed={day === i}>{dayLabel(d)}</button>)}
          </div>
          {shift === "visit" && (
            <>
              <div className="small muted" style={{ marginBottom: 6 }}>{t("কোন সময়", "What time")}</div>
              <div className="slots">{times.map((tm, i) => <button key={i} className={"pill" + (time === i ? " on" : "")} onClick={() => setTime(i)} aria-pressed={time === i}>{tt(tm)}</button>)}</div>
            </>
          )}
          <div className="row" style={{ marginBottom: 12 }}>
            <span className="small muted" style={{ flex: 1 }}>{shift === "visit" ? t("কত ভিজিট", "How many visits") : t("কত দিন", "How many days")}</span>
            <div className="stepper">
              <button onClick={() => setDays(Math.max(1, days - 1))} aria-label={t("কমান", "Less")}>−</button>
              <b style={{ minWidth: 28, textAlign: "center" }}>{n(days)}</b>
              <button onClick={() => setDays(Math.min(30, days + 1))} aria-label={t("বাড়ান", "More")}>+</button>
            </div>
          </div>
          <div className="field">
            <label htmlFor="na">{t("এলাকা", "Area")}</label>
            <select id="na" value={area} onChange={(e) => setArea(Number(e.target.value))}>
              {x.areas.map((a) => <option key={a} value={a}>{tt(AREAS[a])}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="nn">{t("রোগীর কথা (ঐচ্ছিক)", "About the patient (optional)")}</label>
            <textarea id="nn" value={note} onChange={(e) => setNote(e.target.value)} style={{ minHeight: 70 }} placeholder={t("যেমন: ৭৫ বছর, অপারেশনের পরে ড্রেসিং লাগবে", "For example: 75 years old, needs dressing after surgery")} />
          </div>
          <KV rows={[
            [`${money(rate)} × ${n(count)}`, money(rate * count)],
            [t("সার্ভিস চার্জ", "Service charge"), money(SERVICE_FEE)],
            [t("মোট", "Total"), <span key="t" style={{ color: "var(--g)", fontSize: 16 }}>{money(total)}</span>],
          ]} />
          <PayPicker methods={PAY_ALL} value={pay} onChange={setPay} />
          <button className="btn g" onClick={book}><I n="calendar" /> {t("নার্স বুক করুন", "Book the nurse")}</button>
          <div className="small muted" style={{ marginTop: 8, textAlign: "center" }}>{pay === "COD" ? t("প্রথম ভিজিটের পরে টাকা দেবেন", "Pay after the first visit") : t("টাকা সুস্থে জমা থাকবে, সেবা শেষে নার্স পাবেন (ডেমো)", "Payment is held by Sustho and released after the care (demo)")}</div>
        </>
      )}
    </Sheet>
  );
}
