"use client";

/* Find Blood Donor: donors who listed themselves (anyone can add themselves), hospital blood banks with stock
   per group, and organs, which come only through approved hospitals. Demo data. */

import Link from "next/link";
import { useMemo, useState } from "react";
import { Disclaimer, Phone, TopBack, useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { DemoCall, DemoNote, Empty, KV, Pills, Section, Sheet, Tabs, useFmtDate, useT, type L, rowTap } from "@/components/Dir";
import { AREAS } from "@/lib/demo";
import { BLOOD_BANKS, CAN_GET, COMP_L, DONORS, DONOR_GAP, GROUPS, ORGANS, ORGAN_HOSPS, type BloodBank, type Donor, type Group, type Organ, type OrganHosp } from "@/lib/demo2";
import { daysSince, isoDay, useStored } from "@/lib/store";
import { readAccount, validBdPhone } from "@/lib/account";
import { Scene } from "@/components/Scene";
import { Guide } from "@/components/Guide";

type MyDonor = { id: string; name: string; phone: string; group: Group; area: number; lastIso: string | null; show: boolean; since: string };

export default function Blood() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t } = useT();
  const [tab, setTab] = useState<"blood" | "organ">("blood");
  return (
    <>
      <TopBack title={t("রক্ত ও অঙ্গদাতা", "Blood & organ donors")} back="/services/" />
      <Scene kind="blood" />
      <Guide id="blood" />
      <DemoNote />
      <Tabs items={[{ id: "blood", l: ["রক্ত", "Blood"], icon: "droplet" }, { id: "organ", l: ["অঙ্গ", "Organs"], icon: "bean" }]} value={tab} onChange={setTab} />
      {tab === "blood" ? <BloodTab /> : <OrganTab />}
    </>
  );
}

/* ---------------- Blood ---------------- */

function BloodTab() {
  const { t, n, tt, money } = useT();
  const toast = useToast();
  const [group, setGroup] = useState<Group>("B+");
  const [view, setView] = useState<"donors" | "banks">("donors");
  const [area, setArea] = useState(-1);
  const [compat, setCompat] = useState(false);
  const [mine, setMine] = useStored<MyDonor[]>("sustho-donors", []);
  const [open, setOpen] = useState<Donor | null>(null);
  const [bank, setBank] = useState<BloodBank | null>(null);
  const [join, setJoin] = useState(false);

  const allDonors: Donor[] = useMemo(() => [
    ...mine.filter((m) => m.show).map((m) => ({ id: m.id, name: [m.name, m.name] as L, group: m.group, area: m.area, last: m.lastIso ? daysSince(m.lastIso) : null, count: 0, phone: m.phone, mine: true })),
    ...DONORS,
  ], [mine]);

  const ok = CAN_GET[group];
  const donors = useMemo(() => allDonors
    .filter((d) => (compat ? ok.includes(d.group) : d.group === group) && (area < 0 || d.area === area))
    .sort((a, b) => Number(!!b.mine) - Number(!!a.mine) || Number(canGive(b)) - Number(canGive(a)) || Number(b.group === group) - Number(a.group === group)),
  [allDonors, group, compat, ok, area]);
  const ready = donors.filter(canGive).length;

  const banks = useMemo(() => BLOOD_BANKS.filter((b) => area < 0 || b.area === area).sort((a, b) => b.stock[group] - a.stock[group]), [group, area]);

  return (
    <>
      <div className="card redcard" style={{ marginTop: 0 }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <span className="ic tone-red"><I n="droplet" size={20} /></span>
          <div style={{ flex: 1, fontSize: 13.5 }}>
            <b style={{ fontSize: 15 }}>{t("রোগীর কোন গ্রুপের রক্ত লাগবে?", "Which blood group does the patient need?")}</b>
            <div className="muted">{t("দাতা আর হাসপাতালের ব্লাড ব্যাংক দুটোই দেখাবে।", "Shows both donors and hospital blood banks.")}</div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6, marginTop: 10 }}>
          {GROUPS.map((g) => <button key={g} className={"pill" + (group === g ? " on-r" : "")} style={{ justifyContent: "center", fontWeight: 800 }} onClick={() => setGroup(g)} aria-pressed={group === g}>{g}</button>)}
        </div>
        <div className="small" style={{ marginTop: 10 }}>
          <span className="muted">{t(`${group} রোগী যাদের রক্ত নিতে পারেন: `, `A ${group} patient can receive from: `)}</span>
          <b>{ok.join(", ")}</b>
        </div>
      </div>

      <Tabs items={[{ id: "donors", l: ["দাতা", "Donors"], icon: "users" }, { id: "banks", l: ["হাসপাতাল ব্লাড ব্যাংক", "Hospital blood banks"], icon: "hospital" }]} value={view} onChange={setView} />
      <Pills items={[{ id: -1, l: ["সব এলাকা", "All areas"], icon: "pin" }, ...AREAS.map((a, i) => ({ id: i, l: a }))]} value={area} onChange={setArea} label={t("এলাকা", "Area")} />

      {view === "donors" ? (
        <>
          <div className="row" style={{ padding: "0 18px 10px", gap: 6, flexWrap: "wrap" }}>
            <span className="small muted">{t(`${n(donors.length)} জন দাতা · ${n(ready)} জন এখন দিতে পারবেন`, `${donors.length} donors · ${ready} can give now`)}</span>
            <div className="sp" />
            <button className={"pill" + (compat ? " on" : "")} onClick={() => setCompat(!compat)} aria-pressed={compat}><I n="check" size={14} /> {t("মেলে এমন সব গ্রুপ", "All matching groups")}</button>
          </div>

          <div style={{ padding: "0 14px 12px", display: "flex", gap: 8 }}>
            <button className="btn r sm" style={{ flex: 1 }} disabled={ready === 0} onClick={() => toast(t(`${n(ready)} জন দাতার কাছে ${group} রক্তের অনুরোধ গেছে (ডেমো)`, `Request for ${group} blood sent to ${ready} donors (demo)`))}>
              <I n="send" size={16} /> {t("সবাইকে অনুরোধ পাঠান", "Ask them all")}
            </button>
            <button className="btn g sm" style={{ flex: 1 }} onClick={() => setJoin(true)}><I n="userplus" size={16} /> {t("আমি দাতা হব", "Become a donor")}</button>
          </div>

          <div className="dir-list stagger" key={group + area + String(compat) + mine.length}>
            {donors.map((d) => {
              const can = canGive(d);
              const wait = d.last === null ? 0 : DONOR_GAP - d.last;
              return (
                <div key={d.id} className={"dept-row dir-row tone-" + (d.mine ? "green" : "red")} {...rowTap(() => setOpen(d))}>
                  <span className="ic" style={{ fontWeight: 800, fontSize: 14 }}>{d.group}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="row" style={{ gap: 6, alignItems: "flex-start" }}>
                      <b style={{ flex: 1 }}>{tt(d.name)}</b>
                      {d.mine ? <span className="chip" style={{ fontSize: 10.5 }}>{t("আপনি", "You")}</span> : d.verified ? <span className="chip b" style={{ fontSize: 10.5 }}><I n="badge" size={12} /> {t("যাচাই", "Verified")}</span> : null}
                    </div>
                    <div className="small" style={{ color: "var(--tc)" }}>{tt(AREAS[d.area])}{d.group !== group && ` · ${t("মেলে", "Compatible")}`}</div>
                    <div className="dir-meta">
                      {can ? <span className="chip" style={{ fontSize: 11 }}>{t("এখন দিতে পারবেন", "Can give now")}</span> : <span className="chip a" style={{ fontSize: 11 }}>{t(`${n(wait)} দিন পরে`, `In ${wait} days`)}</span>}
                      <span>{d.last === null ? t("আগে দেননি", "First time") : t(`শেষ দান ${n(d.last)} দিন আগে`, `Last gave ${d.last} days ago`)}</span>
                      {d.count > 0 && <span>{t(`${n(d.count)} বার`, `${d.count} times`)}</span>}
                    </div>
                  </div>
                  <DemoCall num={d.phone} compact />
                </div>
              );
            })}
          </div>
          {donors.length === 0 && <Empty />}
          <div className="card" style={{ fontSize: 13 }}>
            <b>{t("রক্ত দেওয়ার নিয়ম", "Who can give blood")}</b>
            <ul className="info-list" style={{ marginTop: 6 }}>
              <li>{t("বয়স ১৮ থেকে ৬০, ওজন অন্তত ৪৫ কেজি, শরীর সুস্থ।", "Age 18 to 60, weight at least 45 kg, feeling well.")}</li>
              <li>{t("আগের দানের পর অন্তত ৪ মাস (১২০ দিন)।", "At least 4 months (120 days) since the last donation.")}</li>
              <li>{t("রক্ত কেনাবেচা নিষেধ। দাতাকে টাকা দেবেন না, যাতায়াত খরচ দিতে পারেন।", "Buying or selling blood is not allowed. Do not pay a donor; you may cover travel.")}</li>
            </ul>
          </div>
        </>
      ) : (
        <>
          <div className="small muted" style={{ padding: "0 18px 10px" }}>{t(`${group} রক্ত কোথায় আছে, বেশি থেকে কম`, `Where ${group} blood is in stock, most first`)}</div>
          <div className="dir-list stagger" key={group + area}>
            {banks.map((b) => {
              const s = b.stock[group];
              return (
                <div key={b.id} className={"dept-row dir-row tone-" + (b.kind === "govt" ? "green" : b.kind === "ngo" ? "teal" : "blue")} {...rowTap(() => setBank(b))}>
                  <span className="ic"><I n="hospital" size={22} /></span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <b style={{ display: "block" }}>{tt(b.name)}</b>
                    <div className="small" style={{ color: "var(--tc)" }}>{tt(AREAS[b.area])} · {tt(b.hours)} · {kindL(b.kind, t)}</div>
                    <div className="dir-meta">
                      <StockChip n={s} group={group} />
                      <span>{t("স্ক্রিনিং ও ব্যাগ", "Screening and bag")} ~{money(b.fee)}</span>
                    </div>
                  </div>
                  <DemoCall num={b.phone} compact />
                </div>
              );
            })}
          </div>
          {banks.length === 0 && <Empty />}
          <div className="demo-note" style={{ marginTop: 4 }}><I n="info" size={15} /><span>{t("স্টক প্রতি ঘণ্টায় বদলায়। যাওয়ার আগে ফোন করে নিশ্চিত হোন। (ডেমো সংখ্যা)", "Stock changes every hour. Call before you go. (Demo numbers)")}</span></div>
        </>
      )}

      <Disclaimer source={["নিরাপদ রক্ত সঞ্চালন কর্মসূচি, DGHS (বিল্ড ফেজে যাচাই)", "Safe Blood Transfusion Programme, DGHS (checked in build phase)"]} />
      {open && <DonorSheet d={open} onClose={() => setOpen(null)} onRemove={() => { setMine(mine.filter((m) => m.id !== open.id)); setOpen(null); toast(t("আপনার নাম তালিকা থেকে সরানো হয়েছে", "You were removed from the list")); }} />}
      {bank && <BankSheet b={bank} group={group} onClose={() => setBank(null)} />}
      {join && <JoinSheet onClose={() => setJoin(false)} onSave={(m) => { setMine([m, ...mine.filter((x) => x.phone !== m.phone)]); setJoin(false); setGroup(m.group); setView("donors"); toast(t("ধন্যবাদ! আপনি এখন রক্তদাতা তালিকায় আছেন", "Thank you! You are now on the donor list")); }} />}
    </>
  );
}

const canGive = (d: Donor) => d.last === null || d.last >= DONOR_GAP;
const kindL = (k: BloodBank["kind"], t: (a: string, b: string) => string) => (k === "govt" ? t("সরকারি", "Govt") : k === "ngo" ? t("স্বেচ্ছাসেবী", "Voluntary") : t("প্রাইভেট", "Private"));

function StockChip({ n: v, group }: { n: number; group: string }) {
  const { t, n } = useT();
  if (v === 0) return <span className="chip r" style={{ fontSize: 11 }}>{group} {t("নেই", "out")}</span>;
  if (v < 3) return <span className="chip a" style={{ fontSize: 11 }}>{group} {t(`কম, ${n(v)} ব্যাগ`, `low, ${v} bags`)}</span>;
  return <span className="chip" style={{ fontSize: 11 }}>{group} {t(`${n(v)} ব্যাগ`, `${v} bags`)}</span>;
}

function DonorSheet({ d, onClose, onRemove }: { d: Donor; onClose: () => void; onRemove: () => void }) {
  const { t, n, tt } = useT();
  const can = canGive(d);
  return (
    <Sheet onClose={onClose} icon="droplet" tone={d.mine ? "green" : "red"} title={tt(d.name)} sub={`${d.group} · ${tt(AREAS[d.area])}`}>
      <KV rows={[
        [t("রক্তের গ্রুপ", "Blood group"), d.group],
        [t("এলাকা", "Area"), tt(AREAS[d.area])],
        [t("শেষ দান", "Last donation"), d.last === null ? t("আগে দেননি", "Never") : t(`${n(d.last)} দিন আগে`, `${d.last} days ago`)],
        [t("এখন দিতে পারবেন?", "Can give now?"), can ? <span key="c" style={{ color: "var(--g)" }}>{t("হ্যাঁ", "Yes")}</span> : <span key="c" style={{ color: "var(--a)" }}>{t(`${n(DONOR_GAP - (d.last ?? 0))} দিন পরে`, `In ${DONOR_GAP - (d.last ?? 0)} days`)}</span>],
        ...(d.count ? [[t("মোট দান", "Total donations"), t(`${n(d.count)} বার`, `${d.count} times`)] as [string, string]] : []),
        [t("নম্বর যাচাই", "Number checked"), d.verified ? t("হ্যাঁ, OTP দিয়ে (ডেমো)", "Yes, by OTP (demo)") : d.mine ? t("আপনার নিজের", "Your own") : t("এখনো না", "Not yet")],
      ]} />
      {!d.mine && (
        <div className="card" style={{ margin: "0 0 12px", background: "var(--s2)", fontSize: 13 }}>
          <b>{t("ফোন করার আগে", "Before you call")}</b>
          <ul className="info-list" style={{ marginTop: 6 }}>
            <li>{t("রোগীর নাম, হাসপাতাল, কত ব্যাগ আর কখন লাগবে বলুন।", "Say the patient's name, hospital, how many bags and when.")}</li>
            <li>{t("রাত ১০টার পরে শুধু জরুরি হলে ফোন করুন।", "After 10 pm, call only if urgent.")}</li>
          </ul>
        </div>
      )}
      {d.mine ? (
        <button className="btn o" onClick={onRemove}><I n="trash" size={16} /> {t("তালিকা থেকে আমাকে সরান", "Remove me from the list")}</button>
      ) : (
        <DemoCall num={d.phone} />
      )}
    </Sheet>
  );
}

function BankSheet({ b, group, onClose }: { b: BloodBank; group: Group; onClose: () => void }) {
  const { t, n, tt, money } = useT();
  return (
    <Sheet onClose={onClose} icon="hospital" tone={b.kind === "govt" ? "green" : "blue"} title={tt(b.name)} sub={`${tt(AREAS[b.area])} · ${tt(b.hours)}`}>
      <div className="small muted" style={{ marginBottom: 6 }}>{t("এখনকার স্টক (ব্যাগ, ডেমো)", "Stock now (bags, demo)")}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6, marginBottom: 12 }}>
        {GROUPS.map((g) => {
          const s = b.stock[g];
          const c = s === 0 ? "var(--r)" : s < 3 ? "var(--a)" : "var(--g)";
          return (
            <div key={g} style={{ textAlign: "center", padding: "8px 0", borderRadius: 12, background: "var(--s2)", border: `1.5px solid ${g === group ? c : "var(--line)"}` }}>
              <b style={{ display: "block" }}>{g}</b>
              <span style={{ color: c, fontWeight: 800 }}>{n(s)}</span>
            </div>
          );
        })}
      </div>
      <KV rows={[
        [t("ধরন", "Type"), kindL(b.kind, t)],
        [t("যা পাওয়া যায়", "Available"), b.comps.map((c) => tt(COMP_L[c])).join(", ")],
        [t("স্ক্রিনিং ও ব্যাগ খরচ", "Screening and bag"), t("আনুমানিক ", "About ") + money(b.fee)],
        [t("যা পরীক্ষা হয়", "Screened for"), t("এইচআইভি, হেপাটাইটিস বি ও সি, সিফিলিস, ম্যালেরিয়া", "HIV, hepatitis B and C, syphilis, malaria")],
      ]} />
      {b.note && <div className="demo-note" style={{ margin: "0 0 12px" }}><I n="info" size={15} /><span>{tt(b.note)}</span></div>}
      <div className="card" style={{ margin: "0 0 12px", background: "var(--s2)", fontSize: 13 }}>
        <b>{t("যা নিয়ে যাবেন", "What to bring")}</b>
        <ul className="info-list" style={{ marginTop: 6 }}>
          <li>{t("ডাক্তারের লেখা রক্তের রিকুইজিশন ফর্ম", "The doctor's blood requisition form")}</li>
          <li>{t("রোগীর রক্তের নমুনা (ক্রস ম্যাচের জন্য)", "A sample of the patient's blood (for cross-match)")}</li>
          <li>{t("সম্ভব হলে একজন বদলি দাতা", "A replacement donor if you can")}</li>
        </ul>
      </div>
      <DemoCall num={b.phone} />
    </Sheet>
  );
}

function JoinSheet({ onClose, onSave }: { onClose: () => void; onSave: (m: MyDonor) => void }) {
  const { t, tt } = useT();
  const fmt = useFmtDate();
  const [acc] = useState(() => (typeof window === "undefined" ? null : readAccount()));
  const [name, setName] = useState(acc?.name ?? "");
  const [phone, setPhone] = useState(acc?.phone ?? "");
  const [group, setGroup] = useState<Group | null>((acc?.blood as Group) ?? null);
  const [area, setArea] = useState(0);
  const [never, setNever] = useState(false);
  const [last, setLast] = useState("");
  const [age, setAge] = useState(false);
  const [weight, setWeight] = useState(false);
  const [show, setShow] = useState(true);
  const [tried, setTried] = useState(false);

  const okPhone = validBdPhone(phone);
  const okLast = never || (last && daysSince(last) >= 0);
  const valid = name.trim().length > 1 && okPhone && group && okLast && age && weight;
  const wait = last && !never ? DONOR_GAP - daysSince(last) : 0;

  const save = () => {
    setTried(true);
    if (!valid || !group) return;
    onSave({ id: "me-" + phone, name: name.trim(), phone: "0" + phone.slice(0, 4) + "-" + phone.slice(4), group, area, lastIso: never ? null : last, show, since: isoDay() });
  };

  return (
    <Sheet onClose={onClose} icon="userplus" tone="green" title={t("রক্তদাতা হিসেবে নাম দিন", "Add yourself as a donor")} sub={t("যাদের রক্ত দরকার তারা দেখে ফোন করতে পারবেন", "People who need blood can see you and call")}>
      <div className="field">
        <label htmlFor="dn">{t("নাম", "Name")}</label>
        <input id="dn" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("আপনার নাম", "Your name")} />
        {tried && name.trim().length < 2 && <div className="err">{t("নাম লিখুন", "Enter your name")}</div>}
      </div>
      <div className="field">
        <label htmlFor="dp">{t("মোবাইল নম্বর", "Mobile number")}</label>
        <div className="prefix"><span>+880</span><input id="dp" inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").replace(/^0/, "").slice(0, 10))} placeholder="1XXXXXXXXX" /></div>
        {tried && !okPhone && <div className="err">{t("১০ সংখ্যার নম্বর দিন, ১ দিয়ে শুরু", "Enter 10 digits starting with 1")}</div>}
      </div>
      <div className="field">
        <label>{t("রক্তের গ্রুপ", "Blood group")}</label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6 }}>
          {GROUPS.map((g) => <button key={g} className={"pill" + (group === g ? " on-r" : "")} style={{ justifyContent: "center", fontWeight: 800 }} onClick={() => setGroup(g)} aria-pressed={group === g}>{g}</button>)}
        </div>
        {tried && !group && <div className="err">{t("গ্রুপ বেছে নিন", "Pick your group")}</div>}
      </div>
      <div className="field">
        <label htmlFor="da">{t("এলাকা", "Area")}</label>
        <select id="da" value={area} onChange={(e) => setArea(Number(e.target.value))}>
          {AREAS.map((a, i) => <option key={i} value={i}>{tt(a)}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="dl">{t("শেষ কবে রক্ত দিয়েছেন", "When did you last give blood")}</label>
        {!never && <input id="dl" type="date" value={last} max={isoDay()} onChange={(e) => setLast(e.target.value)} />}
        <button className="check-row" onClick={() => setNever(!never)} aria-pressed={never}>
          <span className={"box" + (never ? " on" : "")}>{never && <I n="check" size={14} />}</span>{t("আগে কখনো দিইনি", "I have never given blood")}
        </button>
        {tried && !okLast && <div className="err">{t("তারিখ দিন অথবা 'আগে কখনো দিইনি' বাছুন", "Pick a date or tick 'never given'")}</div>}
        {wait > 0 && <div className="small" style={{ color: "var(--a)" }}>{t(`শেষ দান ${fmt(last)}। আবার দিতে পারবেন ${fmt(isoDay(DONOR_GAP, last))} থেকে। তালিকায় তা দেখানো হবে।`, `Last gave ${fmt(last)}. You can give again from ${fmt(isoDay(DONOR_GAP, last))}. The list will show this.`)}</div>}
      </div>
      <button className="check-row" onClick={() => setAge(!age)} aria-pressed={age}>
        <span className={"box" + (age ? " on" : "")}>{age && <I n="check" size={14} />}</span>{t("আমার বয়স ১৮ থেকে ৬০ বছর", "I am 18 to 60 years old")}
      </button>
      <button className="check-row" onClick={() => setWeight(!weight)} aria-pressed={weight}>
        <span className={"box" + (weight ? " on" : "")}>{weight && <I n="check" size={14} />}</span>{t("আমার ওজন ৪৫ কেজি বা বেশি, এখন সুস্থ আছি", "I weigh 45 kg or more and feel well")}
      </button>
      <button className="check-row" onClick={() => setShow(!show)} aria-pressed={show} style={{ marginBottom: 6 }}>
        <span className={"toggle" + (show ? "" : " off")} />{t("আমার নাম ও নম্বর তালিকায় দেখাও", "Show my name and number on the list")}
      </button>
      {tried && (!age || !weight) && <div className="err small" style={{ color: "var(--r)", marginBottom: 8 }}>{t("রক্ত দিতে এই দুটো শর্ত মানতে হবে", "Both of these are needed to give blood")}</div>}
      <div className="small muted" style={{ marginBottom: 12 }}>{t("মকআপে তথ্য শুধু এই ফোনে থাকে। আসল অ্যাপে নম্বর OTP দিয়ে যাচাই হবে, আর যেকোনো সময় নাম সরাতে পারবেন।", "In the mockup this stays on this phone only. The real app checks the number by OTP, and you can remove yourself any time.")}</div>
      <button className="btn g" onClick={save}><I n="check" /> {t("দাতা তালিকায় যোগ করুন", "Add me to the donor list")}</button>
    </Sheet>
  );
}

/* ---------------- Organs ---------------- */

function OrganTab() {
  const { t, tt } = useT();
  const [organ, setOrgan] = useState<Organ | "all">("all");
  const [open, setOpen] = useState<OrganHosp | null>(null);
  const list = ORGAN_HOSPS.filter((h) => organ === "all" || h.organs.includes(organ));
  return (
    <>
      <div className="card" style={{ marginTop: 0, background: "linear-gradient(135deg, rgba(107,165,255,.14), rgba(var(--fade-rgb),.9))", borderColor: "rgba(107,165,255,.35)" }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <span className="ic tone-blue"><I n="shieldok" size={20} /></span>
          <div style={{ flex: 1, fontSize: 13.5 }}>
            <b style={{ fontSize: 15 }}>{t("অঙ্গ শুধু হাসপাতালের মাধ্যমে", "Organs only through hospitals")}</b>
            <div className="muted" style={{ marginTop: 2 }}>{t("জীবিত দাতা সাধারণত নিকট আত্মীয় হতে হয়, আর হাসপাতালের মেডিকেল বোর্ড অনুমতি দেয়। অঙ্গ কেনাবেচা অপরাধ। তাই সুস্থ এখানে কোনো ব্যক্তি দাতা দেখায় না।", "A living donor usually has to be a close relative, approved by the hospital's medical board. Buying or selling organs is a crime, so Sustho shows no individual organ donors.")}</div>
          </div>
        </div>
      </div>
      <Pills items={ORGANS} value={organ} onChange={setOrgan} label={t("অঙ্গ", "Organ")} />
      <Section>{t("ট্রান্সপ্লান্ট করে এমন হাসপাতাল", "Hospitals that do transplants")}</Section>
      <div className="dir-list stagger" key={organ}>
        {list.map((h) => (
          <div key={h.id} className={"dept-row dir-row tone-" + (h.govt ? "green" : "blue")} {...rowTap(() => setOpen(h))}>
            <span className="ic"><I n={h.eyeBank ? "eye" : "hospital"} size={22} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <b style={{ display: "block" }}>{tt(h.name)}</b>
              <div className="small" style={{ color: "var(--tc)" }}>{tt(h.city)} · {h.govt ? t("সরকারি", "Govt") : t("প্রাইভেট", "Private")}</div>
              <div className="dir-meta" style={{ flexWrap: "wrap" }}>
                {h.organs.map((o) => <span key={o} className="chip n" style={{ fontSize: 11 }}>{tt(ORGANS.find((x) => x.id === o)!.l)}</span>)}
              </div>
              <div className="dir-meta">
                <span><I n="clock" size={13} /> {t("অপেক্ষা", "Wait")} {tt(h.wait)}</span>
                {organ !== "all" && h.cost[organ] && <span><I n="wallet" size={13} /> {tt(h.cost[organ]!)}</span>}
              </div>
            </div>
            <DemoCall num={h.phone} compact />
          </div>
        ))}
      </div>
      {list.length === 0 && <Empty />}
      <div className="card" style={{ fontSize: 13 }}>
        <b>{t("মৃত্যুর পরে চোখ দান করতে চান?", "Want to pledge your eyes after death?")}</b>
        <div className="muted" style={{ marginTop: 4 }}>{t("আই ব্যাংক আছে এমন হাসপাতালে নাম লেখান, আর পরিবারকে জানিয়ে রাখুন। মৃত্যুর ৬ ঘণ্টার মধ্যে কর্নিয়া নিতে হয়।", "Register at a hospital with an eye bank and tell your family. Corneas must be collected within 6 hours of death.")}</div>
      </div>
      <Disclaimer source={["মানবদেহে অঙ্গ-প্রত্যঙ্গ সংযোজন আইন (বিল্ড ফেজে আইনজীবী দিয়ে যাচাই)", "Human organ transplantation law of Bangladesh (to be checked by a lawyer in build phase)"]} />
      {open && <OrganSheet h={open} organ={organ} onClose={() => setOpen(null)} />}
    </>
  );
}

function OrganSheet({ h, organ, onClose }: { h: OrganHosp; organ: Organ | "all"; onClose: () => void }) {
  const { t, tt } = useT();
  const steps: L[] = [
    ["বিশেষজ্ঞ ডাক্তার দেখান (কিডনি, লিভার, চোখ বা রক্তরোগ)", "See the specialist (kidney, liver, eye or blood disease)"],
    ["পরিবারের সম্ভাব্য দাতার রক্ত ও টিস্যু ম্যাচ পরীক্ষা", "Blood and tissue match tests for a family donor"],
    ["হাসপাতালের মেডিকেল বোর্ডের অনুমতি ও কাগজপত্র", "Approval and papers from the hospital medical board"],
    ["অপারেশন আর পরে নিয়মিত ফলো-আপ", "Surgery, then regular follow-up"],
  ];
  return (
    <Sheet onClose={onClose} icon={h.eyeBank ? "eye" : "hospital"} tone={h.govt ? "green" : "blue"} title={tt(h.name)} sub={`${tt(h.city)} · ${h.govt ? t("সরকারি", "Govt") : t("প্রাইভেট", "Private")}`}>
      <KV rows={[
        ...h.organs.map((o) => [tt(ORGANS.find((x) => x.id === o)!.l), <span key={o} style={{ color: organ === o ? "var(--g)" : undefined }}>{tt(h.cost[o]!)}</span>] as [string, React.ReactNode]),
        [t("সাধারণ অপেক্ষা", "Usual wait"), tt(h.wait)],
      ]} />
      <div className="small muted" style={{ marginBottom: 6 }}>{t("ধাপগুলো", "The steps")}</div>
      <ol className="info-list" style={{ marginBottom: 12 }}>{steps.map((s, i) => <li key={i}>{tt(s)}</li>)}</ol>
      <div className="small muted" style={{ marginBottom: 8 }}>{t("খরচ আনুমানিক, ডেমো। ওষুধ ও পরে চিকিৎসার খরচ আলাদা।", "Costs are rough demo figures. Medicines and aftercare cost extra.")}</div>
      <DemoCall num={h.phone} />
      <Link href="/serial/" className="btn o sm" style={{ marginTop: 8 }}><I n="steth" size={16} /> {t("আগে বিশেষজ্ঞ ডাক্তার দেখান", "See a specialist first")}</Link>
    </Sheet>
  );
}
