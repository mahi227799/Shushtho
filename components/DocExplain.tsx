"use client";

/* Plain-language explanation of a prescription or test report kept in the Health Vault.
   Mockup only: the "reading" is a short animation and the content is sample data, clearly labelled.
   The real app will read the person's own document on the phone. Never a diagnosis. */

import Link from "next/link";
import { useEffect, useState } from "react";
import { I, SlotIcon } from "@/components/Icon";
import { useToast } from "@/components/Phone";
import { useFmtDate, useT, type L } from "@/components/Dir";
import { useAlarms, useFmtTime } from "@/lib/alarms";
import { isoDay } from "@/lib/store";

type RxLine = { brand: string; generic: L; why: L; dose: [number, number, number]; food: L; days: number; note?: L; abx?: boolean };
const SLOT_TIME = ["08:00", "14:00", "21:00"];
const SLOT_L: L[] = [["সকাল", "Morning"], ["দুপুর", "Afternoon"], ["রাত", "Night"]];

const RX = {
  doctor: ["ডা. ফারহানা ইসলাম (মেডিসিন)", "Dr. Farhana Islam (Medicine)"] as L,
  doctorId: "d1",
  wrote: ["জ্বর, গলা ব্যথা", "Fever, sore throat"] as L,
  follow: 7,
  meds: [
    { brand: "Napa 500", generic: ["প্যারাসিটামল ৫০০ মিগ্রা", "Paracetamol 500 mg"], why: ["জ্বর আর ব্যথা কমাতে", "To bring down fever and ease pain"], dose: [1, 1, 1], food: ["খাবারের পরে", "After food"], days: 3,
      note: ["জ্বর বা ব্যথা না থাকলে বাদ দিতে পারেন। অন্য প্যারাসিটামল ওষুধের সাথে একসাথে খাবেন না।", "Skip it if there is no fever or pain. Do not take it with any other paracetamol medicine."] },
    { brand: "Cef-3 200", generic: ["সেফিক্সিম ২০০ মিগ্রা", "Cefixime 200 mg"], why: ["গলার জীবাণু সংক্রমণ সারাতে (অ্যান্টিবায়োটিক)", "To clear the germ infection in the throat (antibiotic)"], dose: [1, 0, 1], food: ["খাবারের পরে", "After food"], days: 7, abx: true,
      note: ["ভালো লাগলেও ৭ দিন পুরো খাবেন। মাঝপথে থামালে জীবাণু আবার ফিরতে পারে।", "Take all 7 days even if you feel better. Stopping early can let the germs come back."] },
    { brand: "Fexo 120", generic: ["ফেক্সোফেনাডিন ১২০ মিগ্রা", "Fexofenadine 120 mg"], why: ["নাক দিয়ে পানি পড়া আর হাঁচি কমাতে", "To ease a runny nose and sneezing"], dose: [0, 0, 1], food: ["খাবারের পরে", "After food"], days: 7,
      note: ["ফলের রসের সাথে খাবেন না, তাতে কাজ কমে যায়।", "Do not take it with fruit juice, which makes it work less."] },
  ] as RxLine[],
  advice: [
    ["বেশি করে পানি আর তরল খাবার খান", "Drink plenty of water and fluids"],
    ["দিনে ৩ বার কুসুম গরম লবণ পানিতে গার্গল করুন", "Gargle with warm salt water 3 times a day"],
    ["২ থেকে ৩ দিন বিশ্রাম নিন", "Rest for 2 to 3 days"],
  ] as L[],
  sooner: [
    ["শ্বাসকষ্ট বা বুকে ব্যথা হলে এখনই ৯৯৯ এ কল করুন", "Breathing trouble or chest pain: call 999 now"],
    ["ওষুধ খাওয়ার পরে র‍্যাশ, ঠোঁট বা মুখ ফুলে গেলে ওষুধ বন্ধ করে এখনই ডাক্তার দেখান", "Rash or swollen lips or face after a medicine: stop it and see a doctor at once"],
    ["৩ দিনের বেশি জ্বর থাকলে বা ১০৩°F এর বেশি হলে", "Fever for more than 3 days, or above 103°F"],
    ["পানি গিলতেও কষ্ট হলে", "Even water is hard to swallow"],
  ] as L[],
};

type Lv = "ok" | "low" | "high" | "danger";
type Res = { name: L; v: string; unit: string; range: string; lv: Lv; what: L; mean: L };
const REPORT = {
  test: ["CBC (রক্তের সাধারণ পরীক্ষা)", "CBC (complete blood count)"] as L,
  results: [
    { name: ["হিমোগ্লোবিন", "Haemoglobin"], v: "10.8", unit: "g/dL", range: "12.0 to 15.5", lv: "low", what: ["রক্তে অক্সিজেন বহন করে", "Carries oxygen in the blood"], mean: ["একটু কম। হালকা রক্তস্বল্পতার সাথে মেলে, তাই ক্লান্ত লাগতে পারে। কচু শাক, ডাল, ডিম, কলিজা খান। কারণ খুঁজতে ডাক্তার আরও টেস্ট দিতে পারেন।", "A little low. This matches mild anaemia, which can make you tired. Eat leafy greens, lentils, eggs and liver. The doctor may test for the cause."] },
    { name: ["শ্বেত রক্তকণিকা (WBC)", "White cells (WBC)"], v: "11,800", unit: "/µL", range: "4,000 to 11,000", lv: "high", what: ["জীবাণুর সাথে লড়ে", "Fight germs"], mean: ["একটু বেশি। কোনো সংক্রমণ চললে, যেমন গলা ব্যথায়, এমন হয়।", "A little high. This often happens during an infection, such as a sore throat."] },
    { name: ["নিউট্রোফিল", "Neutrophils"], v: "78", unit: "%", range: "40 to 75", lv: "high", what: ["এক ধরনের শ্বেত কণিকা", "A kind of white cell"], mean: ["একটু বেশি, জীবাণু সংক্রমণে সাধারণত বাড়ে।", "A little high; it usually rises with a germ infection."] },
    { name: ["প্লাটিলেট", "Platelets"], v: "1,45,000", unit: "/µL", range: "1,50,000 to 4,50,000", lv: "low", what: ["রক্ত জমাট বাঁধতে সাহায্য করে", "Help blood to clot"], mean: ["সামান্য কম। জ্বর থাকলে ডাক্তারকে ডেঙ্গু টেস্টের কথা জিজ্ঞেস করুন। ১,০০,০০০ এর নিচে নামলে দ্রুত ডাক্তার দেখান।", "Slightly low. If you have fever, ask the doctor about a dengue test. Below 1,00,000 needs a doctor quickly."] },
    { name: ["ESR", "ESR"], v: "32", unit: "mm/hr", range: "0 to 20", lv: "high", what: ["শরীরে প্রদাহের সাধারণ চিহ্ন", "A general sign of inflammation"], mean: ["বেশি। শরীরে কোথাও প্রদাহ বা সংক্রমণ আছে বোঝায়, কিন্তু কোথায় তা বলে না।", "High. It shows inflammation or infection somewhere, but not where."] },
    { name: ["লোহিত রক্তকণিকা (RBC)", "Red cells (RBC)"], v: "4.3", unit: "million/µL", range: "3.8 to 5.2", lv: "ok", what: ["অক্সিজেন বহনকারী কণিকা", "The cells that carry oxygen"], mean: ["স্বাভাবিক।", "Normal."] },
  ] as Res[],
  danger: [
    ["মাড়ি বা নাক দিয়ে রক্ত পড়া, কালো পায়খানা", "Bleeding from gums or nose, or black stools"],
    ["খুব দুর্বল লাগা আর অল্পতেই শ্বাসকষ্ট", "Feeling very weak and breathless with little effort"],
  ] as L[],
};

const LV: Record<Lv, { c: string; l: L; tone: string }> = {
  ok: { c: "chip", l: ["স্বাভাবিক", "Normal"], tone: "green" },
  low: { c: "chip a", l: ["একটু কম", "A bit low"], tone: "amber" },
  high: { c: "chip a", l: ["একটু বেশি", "A bit high"], tone: "amber" },
  danger: { c: "chip r", l: ["বিপদ সীমায়", "In the danger range"], tone: "red" },
};

export function DocExplain({ kind, date, child, mine }: { kind: "rx" | "report"; date: string; child: boolean; mine: boolean }) {
  const { t } = useT();
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => setPct((p) => { if (p >= 100) { clearInterval(iv); return 100; } return p + 8; }), 80);
    return () => clearInterval(iv);
  }, []);

  if (pct < 100)
    return (
      <div className="card" style={{ margin: "0 0 12px", background: "var(--s2)", textAlign: "center" }}>
        <I n="sparkles" size={22} style={{ color: "var(--g)" }} />
        <div className="small" style={{ margin: "6px 0 8px" }}>{kind === "rx" ? t("প্রেসক্রিপশন পড়া হচ্ছে…", "Reading the prescription…") : t("রিপোর্ট পড়া হচ্ছে…", "Reading the report…")}</div>
        <div style={{ height: 6, borderRadius: 9, background: "var(--s3)", overflow: "hidden" }}><div style={{ width: pct + "%", height: "100%", background: "var(--g)", transition: "width .08s" }} /></div>
      </div>
    );

  return (
    <div className="fade-in">
      <div className="demo-note" style={{ margin: "0 0 10px" }}>
        <I n="info" size={15} />
        <span>{mine
          ? t("ডেমো ব্যাখ্যা: মকআপে আপনার ছবি পড়া হয় না, নমুনা দেখানো হচ্ছে। আসল অ্যাপে আপনার নিজের কাগজ ফোনেই পড়া হবে।", "Demo explanation: the mockup does not read your photo, so this is a sample. The real app will read your own paper on the phone.")
          : t("ডেমো ব্যাখ্যা, নমুনা কাগজের জন্য।", "Demo explanation for a sample document.")}</span>
      </div>
      {kind === "rx" ? <RxExplain date={date} child={child} /> : <ReportExplain date={date} child={child} />}
      <div className="small muted" style={{ textAlign: "center", marginTop: 8 }}>এটি তথ্যের জন্য, ডাক্তারের পরামর্শের বিকল্প নয়</div>
      <div className="small muted" style={{ textAlign: "center" }}>{t("কিছু না বুঝলে বা সন্দেহ হলে ডাক্তার বা ফার্মাসিস্টকে জিজ্ঞেস করুন।", "Not a substitute for your doctor. If anything is unclear, ask your doctor or pharmacist.")}</div>
    </div>
  );
}

function RxExplain({ date, child }: { date: string; child: boolean }) {
  const { t, n, tt } = useT();
  const fmt = useFmtDate();
  const fmtTime = useFmtTime();
  const toast = useToast();
  const { meds: alarms, addMed } = useAlarms();
  const next = isoDay(RX.follow, date);
  const late = next < isoDay();

  const setAlarms = () => {
    let added = 0;
    RX.meds.forEach((m) => m.dose.forEach((d, i) => {
      if (!d || alarms.some((a) => a.bn === m.brand && a.time === SLOT_TIME[i])) return;
      addMed({ bn: m.brand, forBn: m.why[0], forEn: m.why[1], time: SLOT_TIME[i], dose: String(d), foodBn: m.food[0], foodEn: m.food[1], abx: m.abx });
      added++;
    }));
    toast(added ? t(`${n(added)}টি অ্যালার্ম সেট হয়েছে`, `${added} alarms set`) : t("অ্যালার্ম আগেই সেট আছে", "Alarms are already set"));
  };

  return (
    <>
      <div className="card" style={{ margin: "0 0 12px", background: "var(--s2)" }}>
        <div className="small muted">{t("ডাক্তার", "Doctor")}</div>
        <b>{tt(RX.doctor)}</b>
        <div className="small" style={{ marginTop: 4 }}>{t("ডাক্তার যা লিখেছেন: ", "What the doctor wrote: ")}<b>{tt(RX.wrote)}</b></div>
      </div>

      <div className="card redcard" style={{ margin: "0 0 12px", fontSize: 13 }}>
        <b><I n="warn" size={15} /> {t("এগুলো হলে তারিখের আগেই যান", "Go sooner if")}</b>
        <ul className="info-list" style={{ marginTop: 6 }}>{RX.sooner.map((s, i) => <li key={i}>{tt(s)}</li>)}</ul>
        <div className="row" style={{ gap: 8, marginTop: 8 }}>
          <a href="tel:999" className="btn r sm" style={{ flex: 1 }}><I n="phone" size={16} /> {t("৯৯৯", "999")}</a>
          <a href="tel:16263" className="btn o sm" style={{ flex: 1 }}><I n="phone" size={16} /> {t("১৬২৬৩", "16263")}</a>
        </div>
      </div>

      <div style={{ fontWeight: 700, margin: "4px 0 6px" }}>{t("কোন ওষুধ কীসের জন্য", "Which medicine is for what")}</div>
      {RX.meds.map((m) => (
        <div key={m.brand} className={"card tone-" + (m.abx ? "amber" : "green")} style={{ margin: "0 0 8px", background: "linear-gradient(90deg, var(--tb), rgba(var(--fade-rgb),.6))", borderColor: "var(--tl)" }}>
          <div className="row" style={{ alignItems: "flex-start" }}>
            <span className="ic"><I n="pill" size={18} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <b style={{ fontSize: 15 }}>{m.brand}</b> <span className="small muted">{tt(m.generic)}</span>
              <div style={{ fontSize: 13.5, color: "var(--tc)" }}>{tt(m.why)}</div>
            </div>
          </div>
          <div className="row" style={{ gap: 6, marginTop: 8, flexWrap: "wrap" }}>
            {m.dose.map((d, i) => (
              <span key={i} className={"chip" + (d ? "" : " n")} style={{ fontSize: 11.5, opacity: d ? 1 : 0.5 }}>
                <SlotIcon time={SLOT_TIME[i]} size={13} /> {tt(SLOT_L[i])} {n(d)}
              </span>
            ))}
            <span className="chip n" style={{ fontSize: 11.5 }}>{tt(m.food)}</span>
            <span className="chip n" style={{ fontSize: 11.5 }}>{t(`${n(m.days)} দিন`, `${m.days} days`)}</span>
          </div>
          {m.note && <div className="small" style={{ marginTop: 6, color: m.abx ? "var(--a)" : "var(--m)" }}>{tt(m.note)}</div>}
        </div>
      ))}

      <div style={{ fontWeight: 700, margin: "10px 0 6px" }}>{t("কখন কী খাবেন", "When to take what")}</div>
      <div className="card" style={{ margin: "0 0 12px", background: "var(--s2)", padding: "4px 12px" }}>
        {SLOT_TIME.map((tm, i) => {
          const list = RX.meds.filter((m) => m.dose[i]);
          return (
            <div key={tm} className="row" style={{ padding: "8px 0", borderBottom: i < 2 ? "1px solid var(--line)" : "none", alignItems: "flex-start" }}>
              <SlotIcon time={tm} />
              <span style={{ width: 92, fontSize: 13 }}><b>{tt(SLOT_L[i])}</b><span className="small muted" style={{ display: "block" }}>{fmtTime(tm)}</span></span>
              <span style={{ flex: 1, fontSize: 13.5 }}>{list.length ? list.map((m) => m.brand).join(", ") : <span className="muted">{t("কিছু নেই", "Nothing")}</span>}</span>
            </div>
          );
        })}
      </div>
      <button className="btn g sm" style={{ marginBottom: 12 }} onClick={setAlarms}><I n="alarm" size={16} /> {t("এই ওষুধগুলোর অ্যালার্ম সেট করুন", "Set alarms for these medicines")}</button>
      {child && <div className="demo-note" style={{ margin: "0 0 12px" }}><I n="baby" size={15} /><span>{t("শিশুর ওষুধের মাত্রা ওজন অনুযায়ী হয়। খাওয়ানোর আগে ডাক্তার বা ফার্মাসিস্টকে দিয়ে মাত্রা মিলিয়ে নিন।", "Children's doses depend on weight. Check the dose with the doctor or pharmacist before giving it.")}</span></div>}

      <div className="card" style={{ margin: "0 0 12px", borderColor: late ? "var(--a)" : "rgba(34,211,155,.4)", background: late ? "var(--ad)" : "var(--gd)" }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <span className="ic tone-teal"><I n="calendar" size={18} /></span>
          <div style={{ flex: 1 }}>
            <div className="small muted">{t("আবার কবে ডাক্তার দেখাবেন", "When to see the doctor again")}</div>
            <b style={{ fontSize: 16 }}>{t(`${n(RX.follow)} দিন পরে, ${fmt(next)}`, `After ${RX.follow} days, on ${fmt(next)}`)}</b>
            <div className="small">{late ? t("তারিখ পেরিয়ে গেছে। সমস্যা থাকলে এখনই দেখান।", "This date has passed. If you still have problems, go now.") : t("১ মাসের মধ্যে গেলে ফলো-আপ ফি কম।", "Follow-up within 1 month costs less.")}</div>
          </div>
        </div>
        <Link href={`/serial/?d=${RX.doctorId}&m=chamber`} className="btn o sm" style={{ marginTop: 10 }}><I n="calendar" size={16} /> {t("ফলো-আপ সিরিয়াল নিন", "Book the follow-up")}</Link>
      </div>

      <div className="card" style={{ margin: "0 0 4px", background: "var(--s2)", fontSize: 13 }}>
        <b>{t("ডাক্তারের অন্য পরামর্শ", "The doctor's other advice")}</b>
        <ul className="info-list" style={{ marginTop: 6 }}>{RX.advice.map((s, i) => <li key={i}>{tt(s)}</li>)}</ul>
      </div>
    </>
  );
}

function ReportExplain({ date, child }: { date: string; child: boolean }) {
  const { t, n, tt } = useT();
  const fmt = useFmtDate();
  const out = REPORT.results.filter((r) => r.lv !== "ok");
  const danger = REPORT.results.filter((r) => r.lv === "danger");
  const by = isoDay(7, date) < isoDay() ? isoDay(7) : isoDay(7, date);
  return (
    <>
      {danger.length ? (
        <div className="card redcard" style={{ margin: "0 0 12px" }}><b>{t("বিপদ সীমায় আছে, আজই ডাক্তার দেখান", "In the danger range: see a doctor today")}</b></div>
      ) : (
        <div className="card" style={{ margin: "0 0 12px", background: "var(--gd)", borderColor: "rgba(34,211,155,.4)" }}>
          <div className="row" style={{ alignItems: "flex-start" }}>
            <span className="ic tone-green"><I n="shieldok" size={18} /></span>
            <div style={{ flex: 1, fontSize: 13.5 }}>
              <b style={{ fontSize: 15 }}>{t("কোনো ফল বিপদ সীমায় নেই", "No result is in the danger range")}</b>
              <div>{t(`${n(REPORT.results.length)}টির মধ্যে ${n(out.length)}টি স্বাভাবিকের বাইরে, তবে সবই অল্প।`, `${out.length} of ${REPORT.results.length} results are outside normal, all only a little.`)}</div>
            </div>
          </div>
        </div>
      )}

      <div className="card redcard" style={{ margin: "0 0 12px", fontSize: 13 }}>
        <b><I n="warn" size={15} /> {t("এগুলো হলে এখনই হাসপাতালে যান", "Go to hospital now if")}</b>
        <ul className="info-list" style={{ marginTop: 6 }}>{REPORT.danger.map((s, i) => <li key={i}>{tt(s)}</li>)}</ul>
        <div className="row" style={{ gap: 8, marginTop: 8 }}>
          <a href="tel:999" className="btn r sm" style={{ flex: 1 }}><I n="phone" size={16} /> {t("৯৯৯", "999")}</a>
          <a href="tel:16263" className="btn o sm" style={{ flex: 1 }}><I n="phone" size={16} /> {t("১৬২৬৩", "16263")}</a>
        </div>
      </div>

      <div style={{ fontWeight: 700, margin: "4px 0 6px" }}>{tt(REPORT.test)}</div>
      {[...REPORT.results].sort((a, b) => Number(a.lv === "ok") - Number(b.lv === "ok")).map((r) => (
        <div key={r.name[1]} className={"card tone-" + LV[r.lv].tone} style={{ margin: "0 0 8px", background: "linear-gradient(90deg, var(--tb), rgba(var(--fade-rgb),.6))", borderColor: "var(--tl)" }}>
          <div className="row" style={{ gap: 6, alignItems: "flex-start" }}>
            <div style={{ flex: 1 }}>
              <b>{tt(r.name)}</b>
              <div className="small muted">{tt(r.what)}</div>
            </div>
            <span className={LV[r.lv].c} style={{ fontSize: 11 }}>{r.lv === "low" ? "↓ " : r.lv === "high" ? "↑ " : ""}{tt(LV[r.lv].l)}</span>
          </div>
          <div className="row" style={{ gap: 8, marginTop: 4 }}>
            <b style={{ fontSize: 18, color: "var(--tc)" }}>{n(r.v)}</b><span className="small muted">{r.unit}</span>
            <div className="sp" /><span className="small muted">{t("স্বাভাবিক ", "Normal ")}{n(r.range.replace(" to ", t(" থেকে ", " to ")))}</span>
          </div>
          <div style={{ fontSize: 13, marginTop: 4 }}>{tt(r.mean)}</div>
        </div>
      ))}
      <div className="small muted" style={{ margin: "2px 0 12px" }}>{child ? t("শিশুদের স্বাভাবিক সীমা বয়স অনুযায়ী আলাদা। ডাক্তারকে দিয়ে মিলিয়ে নিন।", "Children's normal ranges differ by age. Check them with the doctor.") : t("সীমাগুলো প্রাপ্তবয়স্ক নারীর জন্য। রিপোর্টে ল্যাবের নিজের সীমা লেখা থাকলে সেটাই আগে।", "Ranges shown are for adult women. If the report prints the lab's own range, that comes first.")}</div>

      <div className="card" style={{ margin: "0 0 12px", background: "var(--gd)", borderColor: "rgba(34,211,155,.4)" }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <span className="ic tone-teal"><I n="calendar" size={18} /></span>
          <div style={{ flex: 1 }}>
            <div className="small muted">{t("কবে ডাক্তার দেখাবেন", "When to see the doctor")}</div>
            <b style={{ fontSize: 16 }}>{t(`১ সপ্তাহের মধ্যে, ${fmt(by)} এর আগে`, `Within a week, before ${fmt(by)}`)}</b>
            <div className="small">{t("জ্বর থাকলে আরও আগে। রিপোর্টটা সাথে নিন বা ভল্ট থেকে দেখান।", "Sooner if you have a fever. Take the report or show it from the vault.")}</div>
          </div>
        </div>
        <Link href="/serial/?spec=medicine" className="btn o sm" style={{ marginTop: 10 }}><I n="steth" size={16} /> {t("ডাক্তার দেখান", "See a doctor")}</Link>
      </div>

    </>
  );
}
