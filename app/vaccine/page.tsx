"use client";

/* Vaccine Schedule: the EPI schedule from a child's birth date (and Td for women), dates entered by hand or
   filled from a photo of the vaccine card, and reminders before each due date. Demo data on this phone only. */

import Link from "next/link";
import { useMemo, useState } from "react";
import { Disclaimer, Phone, TopBack, useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { CameraCapture } from "@/components/CameraCapture";
import { DemoNote, Section, Sheet, Tabs, useFmtDate, useT, type L } from "@/components/Dir";
import { EPI, TD } from "@/lib/demo2";
import { daysSince, isoDay, useStored } from "@/lib/store";

type Person = { id: string; name: string; kind: "child" | "woman"; dob: string; girl?: boolean; given: Record<string, string>; demo?: boolean };
type Remind = { on: boolean; before: 1 | 3 | 7 };
type Row = { id: string; l: L; what: L; due: string; visit: string; visitL: L };

const DEMO_DOB = isoDay(-235);
const DEMO: Person = {
  id: "demo", name: "আয়ান (ডেমো)", kind: "child", dob: DEMO_DOB, demo: true,
  given: { bcg: isoDay(1, DEMO_DOB), penta1: isoDay(43, DEMO_DOB), opv1: isoDay(43, DEMO_DOB), pcv1: isoDay(43, DEMO_DOB), ipv1: isoDay(43, DEMO_DOB), penta2: isoDay(72, DEMO_DOB), opv2: isoDay(72, DEMO_DOB), pcv2: isoDay(72, DEMO_DOB), penta3: isoDay(101, DEMO_DOB), opv3: isoDay(101, DEMO_DOB), ipv2: isoDay(101, DEMO_DOB) },
};

function addAt(iso: string, at: { w?: number; m?: number; y?: number }) {
  const d = new Date(iso + "T00:00:00");
  if (at.w) d.setDate(d.getDate() + at.w * 7);
  if (at.m) d.setMonth(d.getMonth() + at.m);
  if (at.y) d.setFullYear(d.getFullYear() + at.y);
  return isoDay(0, `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
}

/** Every dose for a person with its due date. Td doses count from the date the previous one was given. */
function schedule(p: Person): Row[] {
  if (p.kind === "woman") {
    let prev = p.dob;
    return TD.map((d, i) => {
      const due = i === 0 ? p.dob : addAt(prev, d.after);
      prev = p.given[d.id] ?? due;
      return { id: d.id, l: d.l, what: d.note, due, visit: d.id, visitL: d.l };
    });
  }
  return EPI.filter((v) => !v.girls || p.girl).flatMap((v) => v.doses.map((d) => ({ id: d.id, l: d.l, what: d.what, due: addAt(p.dob, v.at), visit: v.id, visitL: v.l })));
}

type Status = "given" | "late" | "soon" | "later";
const status = (p: Person, r: Row): Status => (p.given[r.id] ? "given" : daysSince(r.due) > 0 ? "late" : daysSince(r.due) >= -14 ? "soon" : "later");

export default function Vaccine() {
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
  const [people, setPeople] = useStored<Person[]>("shushtho-vax", [DEMO]);
  const [selId, setSel] = useState<string>("demo");
  const [remind, setRemind] = useStored<Remind>("shushtho-vax-remind", { on: true, before: 3 });
  const [visit, setVisit] = useState<string | null>(null);
  const [add, setAdd] = useState(false);
  const [scan, setScan] = useState<null | "cam" | "reading" | "review">(null);
  const [photo, setPhoto] = useState<string | null>(null);

  const p = people.find((x) => x.id === selId) ?? people[0];
  const rows = useMemo(() => (p ? schedule(p) : []), [p]);
  const visits = useMemo(() => {
    const out: { id: string; l: L; due: string; rows: Row[] }[] = [];
    rows.forEach((r) => {
      const v = out.find((x) => x.id === r.visit);
      if (v) v.rows.push(r);
      else out.push({ id: r.visit, l: r.visitL, due: r.due, rows: [r] });
    });
    return out;
  }, [rows]);

  const update = (np: Person) => setPeople(people.map((x) => (x.id === np.id ? np : x)));

  if (!p)
    return (
      <>
        <TopBack title={t("টিকার সময়সূচি", "Vaccine schedule")} back="/services/" />
        <div style={{ padding: 14 }}><button className="btn g" onClick={() => setAdd(true)}><I n="plus" /> {t("শিশু বা নিজেকে যোগ করুন", "Add a child or yourself")}</button></div>
        {add && <AddSheet onClose={() => setAdd(false)} onSave={(np) => { setPeople([np]); setSel(np.id); setAdd(false); }} />}
      </>
    );

  const given = rows.filter((r) => p.given[r.id]).length;
  const late = rows.filter((r) => status(p, r) === "late");
  const next = rows.filter((r) => !p.given[r.id]).sort((a, b) => a.due.localeCompare(b.due))[0];
  const remindOn = next ? (daysSince(next.due) > -remind.before ? isoDay() : isoDay(-remind.before, next.due)) : null;

  if (scan === "cam")
    return (
      <>
        <TopBack title={t("টিকা কার্ডের ছবি তুলুন", "Photograph the vaccine card")} back="/vaccine/" />
        <CameraCapture hint={t("কার্ডের তারিখের পাতা ফ্রেমে রাখুন", "Fit the page with the dates in the frame")}
          onCapture={(img) => { setPhoto(img); setScan("reading"); setTimeout(() => setScan("review"), 1600); }} onCancel={() => setScan(null)}
          demo={<div style={{ display: "grid", placeItems: "center", height: "100%", color: "var(--m)" }}><I n="syringe" size={64} /></div>} />
      </>
    );

  const testReminder = async () => {
    if (!next) return;
    const body = t(`${p.name}: ${tt(next.l)}, তারিখ ${fmt(next.due)}। কাছের EPI কেন্দ্রে যান।`, `${p.name}: ${tt(next.l)} on ${fmt(next.due)}. Go to your nearest EPI centre.`);
    try {
      if ("Notification" in window) {
        const perm = Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
        if (perm === "granted") { new Notification(t("টিকার রিমাইন্ডার", "Vaccine reminder"), { body, icon: "/icon-192.png" }); return; }
      }
    } catch {}
    toast(t("রিমাইন্ডার: ", "Reminder: ") + body);
  };

  return (
    <>
      <TopBack title={t("টিকার সময়সূচি", "Vaccine schedule")} back="/services/" />
      <DemoNote what={["ডেমো: আয়ানের তথ্য বানানো। আপনার যোগ করা তথ্য শুধু এই ফোনে থাকে।", "Demo: Ayaan's record is made up. What you add stays on this phone only."]} />

      <div className="seg" role="group" aria-label={t("কার টিকা", "Whose vaccines")}>
        {people.map((x) => (
          <button key={x.id} className={"pill" + (x.id === p.id ? " on" : "")} onClick={() => setSel(x.id)} aria-pressed={x.id === p.id}>
            <I n={x.kind === "child" ? "baby" : "userround"} size={14} /> {x.demo ? t("আয়ান (ডেমো)", "Ayaan (demo)") : x.name}
          </button>
        ))}
        <button className="pill" onClick={() => setAdd(true)}><I n="plus" size={14} /> {t("যোগ করুন", "Add")}</button>
      </div>

      {/* Summary */}
      <div className="card" style={{ marginTop: 0 }}>
        <div className="row">
          <span className={"ic tone-" + (p.kind === "child" ? "blue" : "pink")}><I n={p.kind === "child" ? "baby" : "userround"} size={20} /></span>
          <div style={{ flex: 1 }}>
            <b style={{ fontSize: 16 }}>{p.demo ? t("আয়ান (ডেমো)", "Ayaan (demo)") : p.name}</b>
            <div className="small muted">{p.kind === "child" ? `${t("জন্ম", "Born")} ${fmt(p.dob)} · ${ageL(p.dob, t, n)}` : t("টিডি টিকা (১৫ থেকে ৪৯ বছর)", "Td vaccine (age 15 to 49)")}</div>
          </div>
          {!p.demo && <button className="call-ic" style={{ background: "var(--s2)", color: "var(--m)" }} aria-label={t("মুছুন", "Remove")} onClick={() => { const rest = people.filter((x) => x.id !== p.id); setPeople(rest); setSel(rest[0]?.id ?? ""); }}><I n="trash" size={16} /></button>}
        </div>
        <div style={{ height: 8, borderRadius: 9, background: "var(--s3)", marginTop: 12, overflow: "hidden" }}>
          <div style={{ width: `${(given / rows.length) * 100}%`, height: "100%", background: "var(--g)", borderRadius: 9, transition: "width .4s" }} />
        </div>
        <div className="small muted" style={{ marginTop: 6 }}>{t(`${n(rows.length)}টির মধ্যে ${n(given)}টি ডোজ দেওয়া হয়েছে`, `${given} of ${rows.length} doses given`)}</div>
        <div className="row" style={{ gap: 8, marginTop: 12 }}>
          <button className="btn g sm" style={{ flex: 1 }} onClick={() => setScan("cam")}><I n="scantext" size={16} /> {t("কার্ড স্ক্যান করুন", "Scan the card")}</button>
          <button className="btn o sm" style={{ flex: 1 }} onClick={() => setVisit(next?.visit ?? visits[0].id)}><I n="pencil" size={16} /> {t("নিজে তারিখ দিন", "Enter dates")}</button>
        </div>
      </div>

      {late.length > 0 && (
        <div className="card redcard">
          <div className="row" style={{ alignItems: "flex-start" }}>
            <span className="ic tone-red"><I n="warn" size={20} /></span>
            <div style={{ flex: 1, fontSize: 13.5 }}>
              <b style={{ fontSize: 15 }}>{t(`${n(late.length)}টি ডোজ বাকি পড়ে আছে`, `${late.length} dose${late.length > 1 ? "s are" : " is"} overdue`)}</b>
              <div>{late.slice(0, 3).map((r) => `${tt(r.l)} (${fmt(r.due, false)})`).join(", ")}</div>
              <div className="muted" style={{ marginTop: 4 }}>{t("দেরি হলেও ডোজ কাজ করে, আবার শুরু করতে হয় না। কাছের EPI কেন্দ্রে যান।", "A late dose still counts; you do not need to start again. Go to your nearest EPI centre.")}</div>
            </div>
          </div>
          <Link href="/clinics/" className="btn o sm" style={{ marginTop: 10 }}><I n="pin" size={16} /> {t("কাছের টিকা কেন্দ্র", "Nearest vaccine centre")}</Link>
        </div>
      )}

      {/* Reminder */}
      {next && (
        <div className="card">
          <div className="row" style={{ alignItems: "flex-start" }}>
            <span className="ic tone-amber"><I n="bellring" size={20} /></span>
            <div style={{ flex: 1 }}>
              <div className="small muted">{t("পরের টিকা", "Next vaccine")}</div>
              <b style={{ fontSize: 16 }}>{tt(next.l)}</b>
              <div className="small">{fmt(next.due)} · {dueL(next.due, t, n)}</div>
            </div>
            <button className={"toggle" + (remind.on ? "" : " off")} onClick={() => setRemind({ ...remind, on: !remind.on })} aria-pressed={remind.on} aria-label={t("রিমাইন্ডার", "Reminder")} />
          </div>
          {remind.on && (
            <>
              <div className="row" style={{ gap: 6, marginTop: 10, flexWrap: "wrap" }}>
                <span className="small muted">{t("কত আগে মনে করাবে:", "Remind me:")}</span>
                {([1, 3, 7] as const).map((d) => <button key={d} className={"pill" + (remind.before === d ? " on" : "")} onClick={() => setRemind({ ...remind, before: d })} aria-pressed={remind.before === d}>{t(`${n(d)} দিন আগে`, `${d} day${d > 1 ? "s" : ""} before`)}</button>)}
              </div>
              <div className="small" style={{ marginTop: 8 }}>{t("পরের রিমাইন্ডার: ", "Next reminder: ")}<b>{fmt(remindOn!)}, {t("সকাল ৯টা", "9 am")}</b></div>
              <button className="btn o sm" style={{ marginTop: 10 }} onClick={testReminder}><I n="bell" size={16} /> {t("এখন একটা পরীক্ষামূলক রিমাইন্ডার দেখুন", "Show a test reminder now")}</button>
            </>
          )}
        </div>
      )}

      <Section>{t("পুরো সময়সূচি", "Full schedule")}</Section>
      <div className="dir-list">
        {visits.map((v) => {
          const st = v.rows.map((r) => status(p, r));
          const all = st.every((s) => s === "given");
          const tone = all ? "green" : st.includes("late") ? "red" : st.includes("soon") ? "amber" : "slate";
          const givenOn = v.rows.map((r) => p.given[r.id]).find(Boolean);
          return (
            <button key={v.id} className={"dept-row dir-row tone-" + tone} onClick={() => setVisit(v.id)}>
              <span className="ic"><I n={all ? "check" : st.includes("late") ? "warn" : "syringe"} size={20} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row" style={{ gap: 6 }}>
                  <b style={{ flex: 1 }}>{tt(v.l)}</b>
                  <span className={"chip" + (all ? "" : st.includes("late") ? " r" : st.includes("soon") ? " a" : " n")} style={{ fontSize: 10.5 }}>
                    {all ? t("দেওয়া হয়েছে", "Given") : st.includes("late") ? t("বাকি", "Overdue") : st.includes("soon") ? t("শিগগির", "Due soon") : t("পরে", "Later")}
                  </span>
                </div>
                <div className="small" style={{ color: "var(--tc)" }}>{v.rows.map((r) => tt(r.l)).join(", ")}</div>
                <div className="dir-meta">
                  <span><I n="calendar" size={13} /> {t("তারিখ", "Due")} {fmt(v.due)}</span>
                  {givenOn && <span><I n="check" size={13} /> {t("দেওয়া", "Given")} {fmt(givenOn)}</span>}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="card" style={{ fontSize: 13 }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <span className="ic tone-green"><I n="landmark" size={18} /></span>
          <div style={{ flex: 1 }}>
            <b>{t("সরকারি টিকা বিনামূল্যে", "Government vaccines are free")}</b>
            <div className="muted">{t("EPI কেন্দ্র, কমিউনিটি ক্লিনিক আর আউটরিচ সেশনে। টিকা কার্ড সাথে নিন।", "At EPI centres, community clinics and outreach sessions. Take the vaccine card.")}</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ fontSize: 13 }}>
        <b>{t("টিকার পরে এখনই হাসপাতালে যান যদি", "Go to hospital at once after a vaccine if")}</b>
        <ul className="info-list" style={{ marginTop: 6 }}>
          <li>{t("খিঁচুনি হয়", "There are fits")}</li>
          <li>{t("শ্বাস নিতে কষ্ট, বা মুখ ও ঠোঁট ফুলে যায়", "Breathing is hard, or the face and lips swell")}</li>
          <li>{t("শিশু খুব নেতিয়ে পড়ে বা খেতে পারে না", "The child is very drowsy or cannot feed")}</li>
          <li>{t("৩ ঘণ্টার বেশি একটানা কাঁদে", "Nonstop crying for more than 3 hours")}</li>
        </ul>
        <div className="muted" style={{ marginTop: 4 }}>{t("হালকা জ্বর আর ইনজেকশনের জায়গায় ব্যথা ১ থেকে ২ দিন থাকা স্বাভাবিক।", "Mild fever and a sore spot for 1 to 2 days is common.")}</div>
        <div className="row" style={{ gap: 8, marginTop: 10 }}>
          <a href="tel:999" className="btn r sm" style={{ flex: 1 }}><I n="phone" size={16} /> {t("৯৯৯", "999")}</a>
          <a href="tel:16263" className="btn o sm" style={{ flex: 1 }}><I n="phone" size={16} /> {t("১৬২৬৩", "16263")}</a>
        </div>
      </div>

      <Disclaimer source={["EPI, DGHS (ডেমো সময়সূচি, বিল্ড ফেজে যাচাই)", "EPI, DGHS (demo schedule, checked in build phase)"]} />

      {visit && <VisitSheet p={p} rows={rows.filter((r) => r.visit === visit)} title={visits.find((v) => v.id === visit)!.l} onClose={() => setVisit(null)} onSave={(g) => { update({ ...p, given: g }); setVisit(null); toast(t("তারিখ সেভ হয়েছে", "Dates saved")); }} />}
      {add && <AddSheet onClose={() => setAdd(false)} onSave={(np) => { setPeople([...people, np]); setSel(np.id); setAdd(false); }} />}
      {(scan === "reading" || scan === "review") && <ScanSheet p={p} rows={rows} photo={photo} reading={scan === "reading"} onClose={() => setScan(null)} onSave={(g) => { update({ ...p, given: { ...p.given, ...g } }); setScan(null); toast(t(`${n(Object.keys(g).length)}টি তারিখ বসানো হয়েছে`, `${Object.keys(g).length} dates filled in`)); }} />}
    </>
  );
}

function ageL(dob: string, t: (a: string, b: string) => string, n: (v: number | string) => string) {
  const d = daysSince(dob);
  if (d < 0) return t("এখনো জন্ম হয়নি", "Not born yet");
  if (d < 60) return t(`${n(Math.floor(d / 7))} সপ্তাহ`, `${Math.floor(d / 7)} weeks`);
  const m = Math.floor(d / 30.44);
  if (m < 24) return t(`${n(m)} মাস`, `${m} months`);
  return t(`${n(Math.floor(m / 12))} বছর ${n(m % 12)} মাস`, `${Math.floor(m / 12)} years ${m % 12} months`);
}
function dueL(iso: string, t: (a: string, b: string) => string, n: (v: number | string) => string) {
  const d = -daysSince(iso);
  if (d === 0) return t("আজ", "Today");
  if (d > 0) return t(`${n(d)} দিন বাকি`, `in ${d} days`);
  return t(`${n(-d)} দিন পেরিয়ে গেছে`, `${-d} days late`);
}

function VisitSheet({ p, rows, title, onClose, onSave }: { p: Person; rows: Row[]; title: L; onClose: () => void; onSave: (g: Record<string, string>) => void }) {
  const { t, tt } = useT();
  const fmt = useFmtDate();
  const first = rows.map((r) => p.given[r.id]).find(Boolean);
  const due = rows[0].due;
  const [date, setDate] = useState(first ?? (daysSince(due) >= 0 ? due : isoDay()));
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(rows.map((r) => [r.id, first ? !!p.given[r.id] : true])));
  const future = daysSince(date) < 0;
  const save = () => {
    const g = { ...p.given };
    rows.forEach((r) => { if (on[r.id]) g[r.id] = date; else delete g[r.id]; });
    onSave(g);
  };
  return (
    <Sheet onClose={onClose} icon="syringe" tone="blue" title={tt(title)} sub={`${t("তারিখ", "Due")} ${fmt(due)}`}>
      <div className="small muted" style={{ marginBottom: 4 }}>{t("কোন টিকা দেওয়া হয়েছে", "Which vaccines were given")}</div>
      <div className="card" style={{ margin: "0 0 12px", background: "var(--s2)", padding: "0 12px" }}>
        {rows.map((r) => (
          <button key={r.id} className="check-row" onClick={() => setOn({ ...on, [r.id]: !on[r.id] })} aria-pressed={on[r.id]}>
            <span className={"box" + (on[r.id] ? " on" : "")}>{on[r.id] && <I n="check" size={14} />}</span>
            <span style={{ flex: 1 }}><b style={{ display: "block" }}>{tt(r.l)}</b><span className="small muted">{tt(r.what)}</span></span>
          </button>
        ))}
      </div>
      <div className="field">
        <label htmlFor="vd">{t("কবে দেওয়া হয়েছে", "Date given")}</label>
        <input id="vd" type="date" value={date} max={isoDay()} onChange={(e) => setDate(e.target.value)} />
        {future && <div className="err">{t("ভবিষ্যতের তারিখ দেওয়া যাবে না", "The date cannot be in the future")}</div>}
      </div>
      <button className="btn g" disabled={future || !date} onClick={save}><I n="check" /> {t("সেভ করুন", "Save")}</button>
    </Sheet>
  );
}

function AddSheet({ onClose, onSave }: { onClose: () => void; onSave: (p: Person) => void }) {
  const { t } = useT();
  const [kind, setKind] = useState<"child" | "woman">("child");
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [girl, setGirl] = useState(false);
  const [notYet, setNotYet] = useState(false);
  const [tried, setTried] = useState(false);
  const td0 = kind === "woman" && notYet;
  const valid = name.trim().length > 0 && (!!dob || td0);
  const save = () => {
    setTried(true);
    if (!valid) return;
    const start = td0 ? isoDay() : dob;
    onSave({ id: "p" + Date.now(), name: name.trim(), kind, dob: start, girl: kind === "child" ? girl : undefined, given: kind === "woman" && !td0 ? { td1: dob } : {} });
  };
  return (
    <Sheet onClose={onClose} icon="plus" tone="blue" title={t("টিকার হিসাব যোগ করুন", "Add a vaccine record")}>
      <Tabs items={[{ id: "child", l: ["শিশু (EPI)", "Child (EPI)"], icon: "baby" }, { id: "woman", l: ["নারী (টিডি)", "Woman (Td)"], icon: "userround" }]} value={kind} onChange={setKind} />
      <div className="field">
        <label htmlFor="an">{t("নাম", "Name")}</label>
        <input id="an" value={name} onChange={(e) => setName(e.target.value)} placeholder={kind === "child" ? t("শিশুর নাম", "Child's name") : t("নাম", "Name")} />
        {tried && !name.trim() && <div className="err">{t("নাম লিখুন", "Enter a name")}</div>}
      </div>
      <div className="field">
        <label htmlFor="ad">{kind === "child" ? t("জন্মতারিখ", "Date of birth") : t("১ম টিডি ডোজ কবে নিয়েছেন", "When was the first Td dose given")}</label>
        {!td0 && <input id="ad" type="date" value={dob} max={isoDay()} onChange={(e) => setDob(e.target.value)} />}
        {kind === "woman" && (
          <button className="check-row" onClick={() => setNotYet(!notYet)} aria-pressed={notYet}>
            <span className={"box" + (notYet ? " on" : "")}>{notYet && <I n="check" size={14} />}</span>{t("এখনো নিইনি (আজ থেকে হিসাব হবে)", "Not taken yet (count from today)")}
          </button>
        )}
        {tried && !valid && name.trim() && <div className="err">{t("তারিখ দিন", "Pick a date")}</div>}
      </div>
      {kind === "child" && (
        <button className="check-row" onClick={() => setGirl(!girl)} aria-pressed={girl} style={{ marginBottom: 8 }}>
          <span className={"box" + (girl ? " on" : "")}>{girl && <I n="check" size={14} />}</span>{t("মেয়ে শিশু (১০ বছরে HPV টিকা দেখাবে)", "Girl (shows the HPV vaccine at 10)")}
        </button>
      )}
      <div className="small muted" style={{ marginBottom: 12 }}>{t("সব তারিখ নিজে থেকে হিসাব হবে। পরে কার্ড স্ক্যান করে বা নিজে দেওয়া টিকার তারিখ বসাতে পারবেন।", "All due dates are worked out for you. Then scan the card or enter the dates already given.")}</div>
      <button className="btn g" onClick={save}><I n="check" /> {t("যোগ করুন", "Add")}</button>
    </Sheet>
  );
}

function ScanSheet({ p, rows, photo, reading, onClose, onSave }: { p: Person; rows: Row[]; photo: string | null; reading: boolean; onClose: () => void; onSave: (g: Record<string, string>) => void }) {
  const { t, n, tt } = useT();
  const fmt = useFmtDate();
  // Demo "read": every dose already due gets a date a few days after it was due, like a real card would show.
  const found = rows.filter((r) => daysSince(r.due) >= 0 && !p.given[r.id]).map((r, i) => {
    const d = isoDay((i * 2) % 5, r.due);
    return { r, date: daysSince(d) < 0 ? isoDay() : d };
  });
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(found.map((f) => [f.r.id, true])));
  const count = found.filter((f) => on[f.r.id]).length;
  return (
    <Sheet onClose={onClose} icon="scantext" tone="green" title={reading ? t("কার্ড পড়া হচ্ছে…", "Reading the card…") : t("কার্ড থেকে পাওয়া তারিখ", "Dates found on the card")} sub={t("ডেমো স্ক্যান: নমুনা তারিখ বসায়", "Demo scan: fills sample dates")}>
      {photo && <img src={photo} alt="" style={{ width: "100%", maxHeight: 140, objectFit: "cover", borderRadius: 14, marginBottom: 10, opacity: reading ? 0.6 : 1 }} />}
      {reading ? (
        <div style={{ textAlign: "center", padding: "20px 0" }}>
          <div className="live-dot" style={{ background: "var(--g)" }} />
          <div className="small muted" style={{ marginTop: 10 }}>{t("লেখা খুঁজছে, তারিখ মেলাচ্ছে…", "Finding text, matching dates…")}</div>
        </div>
      ) : found.length === 0 ? (
        <div className="muted" style={{ textAlign: "center", padding: 16 }}>{t("নতুন কোনো তারিখ পাওয়া যায়নি। সব দেওয়া টিকা আগেই বসানো আছে।", "No new dates found. Every given dose is already filled in.")}</div>
      ) : (
        <>
          <div className="small muted" style={{ marginBottom: 4 }}>{t("কার্ডের সাথে মিলিয়ে দেখুন, ভুল হলে টিক তুলে দিন", "Check each against the card and untick any that are wrong")}</div>
          <div className="card" style={{ margin: "0 0 12px", background: "var(--s2)", padding: "0 12px", maxHeight: 300, overflowY: "auto" }}>
            {found.map((f) => (
              <button key={f.r.id} className="check-row" onClick={() => setOn({ ...on, [f.r.id]: !on[f.r.id] })} aria-pressed={on[f.r.id]}>
                <span className={"box" + (on[f.r.id] ? " on" : "")}>{on[f.r.id] && <I n="check" size={14} />}</span>
                <span style={{ flex: 1 }}>{tt(f.r.l)}</span>
                <b>{fmt(f.date)}</b>
              </button>
            ))}
          </div>
          <button className="btn g" disabled={count === 0} onClick={() => onSave(Object.fromEntries(found.filter((f) => on[f.r.id]).map((f) => [f.r.id, f.date])))}>
            <I n="check" /> {t(`${n(count)}টি তারিখ বসান`, `Fill in ${count} dates`)}
          </button>
        </>
      )}
      <div className="small muted" style={{ marginTop: 10 }}>{t("আসল অ্যাপে কার্ডের লেখা ফোনেই পড়া হবে, ছবি কোথাও যাবে না।", "In the real app the card is read on the phone; the photo is not sent anywhere.")}</div>
    </Sheet>
  );
}
