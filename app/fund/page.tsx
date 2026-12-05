"use client";

/* Donation & Financial Support (Sustho Fund): give once or monthly by bKash, Nagad or card; a fixed share of Sustho's
   commission goes in automatically (the Sustho pledge); people who cannot afford care apply with their NID and a short
   need form, a partner hospital or NGO verifies them, and the fund pays the hospital or pharmacy bill directly (never
   cash) or unlocks free services. A public dashboard shows money in, money out and people helped. Demo only: no money moves. */

import Link from "next/link";
import { useEffect, useState } from "react";
import { Disclaimer, Phone, TopBack } from "@/components/Phone";
import { I } from "@/components/Icon";
import { DemoNote, KV, PayPicker, Section, Sheet, Tabs, useFmtDate, useT, type L, type Pay } from "@/components/Dir";
import { Scene } from "@/components/Scene";
import { Guide } from "@/components/Guide";
import { daysSince, isoDay, useStored } from "@/lib/store";
import { readAccount } from "@/lib/account";
import { NET_HOSPS } from "@/lib/insurance";
import {
  AMOUNTS, CAUSES, FREE, HELPED, IMPACT, INCOME, MONTHS6, NEEDS, PAYOUTS, PLEDGE_PCT, SOURCES, SPENT, VERIFIERS, type Cause, type Need,
} from "@/lib/fund";

type Tab = "give" | "help" | "open";
type Gift = { no: string; amount: number; monthly: boolean; cause: Cause; pay: Pay; anon: boolean; date: string; demo?: boolean };
type Status = "submitted" | "verifying" | "approved" | "paid";
type App = { no: string; name: string; nid: string; need: Need; hosp: string; cost: number; income: string; verifier: string; date: string; status: Status; paid?: number; demo?: boolean };

const STEPS: { id: Status; l: L }[] = [
  { id: "submitted", l: ["আবেদন জমা হয়েছে", "Application sent"] },
  { id: "verifying", l: ["পার্টনার যাচাই করছে", "Partner is verifying"] },
  { id: "approved", l: ["অনুমোদিত", "Approved"] },
  { id: "paid", l: ["বিল সরাসরি পরিশোধ", "Bill paid directly"] },
];
const DEMO_GIFTS: Gift[] = [{ no: "SF-D-2026-10482", amount: 500, monthly: true, cause: "general", pay: "bKash", anon: false, date: isoDay(-34), demo: true }];
const DEMO_APP: App = { no: "SF-A-2026-0731", name: "", nid: "1990XXXXXXX42", need: "medicine", hosp: "h2", cost: 4200, income: "a", verifier: "v1", date: isoDay(-9), status: "approved", paid: 4200, demo: true };
const sum = (xs: { v: number }[]) => xs.reduce((a, x) => a + x.v, 0);
const RAISED = sum(SOURCES);
const SPENT_T = sum(SPENT);

export default function Fund() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t } = useT();
  const [tab, setTab] = useState<Tab>("give");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("tab");
    if (q === "help" || q === "open") setTab(q);
  }, []);
  return (
    <>
      <TopBack title={t("দান ও আর্থিক সহায়তা", "Donation & Financial Support")} back="/services/" />
      <Scene kind="fund" />
      <Guide id="fund" />
      <DemoNote what={["ডেমো: কোনো টাকা কাটা বা পাঠানো হবে না। সংখ্যা, নাম ও পার্টনার বানানো।", "Demo: no money is taken or sent. Numbers, names and partners are made up."]} />
      <Tabs items={[{ id: "give", l: ["দান করুন", "Donate"], icon: "gift" }, { id: "help", l: ["সহায়তা নিন", "Get help"], icon: "handcoins" }, { id: "open", l: ["হিসাব", "Open books"], icon: "receipt" }]} value={tab} onChange={setTab} />
      {tab === "give" && <GiveTab />}
      {tab === "help" && <HelpTab />}
      {tab === "open" && <OpenTab />}
      <Disclaimer source={["তহবিল রাখবে নিবন্ধিত ট্রাস্ট বা লাইসেন্সপ্রাপ্ত এনজিও পার্টনার, Sustho নিজে নয়। বিদেশি অনুদানে এনজিও বিষয়ক ব্যুরোর অনুমোদন লাগবে।", "The fund will be held by a registered trust or licensed NGO partner, not by Sustho itself. Foreign donations need NGO Affairs Bureau approval."]} />
    </>
  );
}

/* ---------------- Donate ---------------- */

function Hero() {
  const { t, money, n } = useT();
  return (
    <div className="card" style={{ marginTop: 0, background: "linear-gradient(135deg, rgba(34,211,155,.14), rgba(var(--fade-rgb),.92))", borderColor: "rgba(34,211,155,.35)" }}>
      <div className="row" style={{ alignItems: "flex-start" }}>
        <span className="ic tone-green"><I n="handcoins" size={20} /></span>
        <div style={{ flex: 1, fontSize: 13.5 }}>
          <b style={{ fontSize: 15 }}>{t("টাকার জন্য কেউ চিকিৎসা থেকে বাদ যাবে না", "No one should miss care for lack of money")}</b>
          <div className="muted">{t("ব্যবহারকারী, বাইরের দাতা আর Sustho নিজে মিলে একটা তহবিল। যাচাই করা রোগীর বিল সরাসরি হাসপাতাল বা ফার্মেসিতে যায়।", "Users, outside donors and Sustho itself fill one fund. Verified patients' bills are paid straight to the hospital or pharmacy.")}</div>
        </div>
      </div>
      <div className="row" style={{ gap: 8, marginTop: 10 }}>
        <Stat v={money(RAISED)} l={t("মোট উঠেছে", "Raised")} />
        <Stat v={n(HELPED.toLocaleString("en-US"))} l={t("জন সাহায্য পেয়েছেন", "people helped")} />
      </div>
    </div>
  );
}
function Stat({ v, l }: { v: string; l: string }) {
  return (
    <div style={{ flex: 1, background: "var(--s2)", borderRadius: 12, padding: "8px 10px" }}>
      <b style={{ fontSize: 16, display: "block", color: "var(--g)" }}>{v}</b>
      <span className="small muted">{l}</span>
    </div>
  );
}

function GiveTab() {
  const { t, n, money, tt } = useT();
  const fmt = useFmtDate();
  const [gifts, setGifts] = useStored<Gift[]>("sustho-fund-gifts", DEMO_GIFTS);
  const [amount, setAmount] = useState(500);
  const [custom, setCustom] = useState("");
  const [monthly, setMonthly] = useState(false);
  const [cause, setCause] = useState<Cause>("general");
  const [pay, setPay] = useState<Pay>("bKash");
  const [anon, setAnon] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [receipt, setReceipt] = useState<Gift | null>(null);
  const value = custom ? Number(custom) : amount;
  const impact = [...IMPACT].reverse().find((x) => value >= x.at);

  const give = () => {
    const g: Gift = { no: "SF-D-" + new Date().getFullYear() + "-" + String(Math.floor(10000 + Math.random() * 89999)), amount: value, monthly, cause, pay, anon, date: isoDay() };
    setGifts([g, ...gifts.filter((x) => !x.demo)]);
    setConfirm(false);
    setReceipt(g);
  };

  return (
    <>
      <Hero />

      <Section>{t("কত দিতে চান", "How much")}</Section>
      <div className="card" style={{ marginTop: 0 }}>
        <div className="auth-tabs" role="tablist" style={{ gridTemplateColumns: "1fr 1fr", margin: "0 0 10px" }}>
          <button role="tab" aria-selected={!monthly} className={!monthly ? "on" : ""} onClick={() => setMonthly(false)}><I n="gift" size={16} /> {t("একবার", "Once")}</button>
          <button role="tab" aria-selected={monthly} className={monthly ? "on" : ""} onClick={() => setMonthly(true)}><I n="repeat" size={16} /> {t("প্রতি মাসে", "Monthly")}</button>
        </div>
        <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
          {AMOUNTS.map((a) => (
            <button key={a} className={"pill" + (!custom && amount === a ? " on" : "")} onClick={() => { setAmount(a); setCustom(""); }} aria-pressed={!custom && amount === a}>{money(a)}</button>
          ))}
        </div>
        <div className="field" style={{ margin: "10px 0 0" }}>
          <label htmlFor="fa">{t("অন্য পরিমাণ (৳)", "Other amount (Tk)")}</label>
          <input id="fa" inputMode="numeric" value={custom} placeholder={t("যেমন ২৫০", "e.g. 250")} onChange={(e) => setCustom(e.target.value.replace(/\D/g, "").slice(0, 7))} />
        </div>
        {impact && (
          <div className="row small" style={{ gap: 8, marginTop: 8, color: "var(--g)" }}>
            <I n="heart" size={15} /><span>{t(`${money(value)} দিয়ে হতে পারে: `, `${money(value)} can pay for: `)}<b>{tt(impact.l)}</b></span>
          </div>
        )}
      </div>

      <Section>{t("কোন কাজে যাবে", "What it goes to")}</Section>
      <div className="dir-list" style={{ paddingTop: 0 }}>
        {CAUSES.map((c) => (
          <button key={c.id} className={"dept-row dir-row tone-" + c.tone} onClick={() => setCause(c.id)} aria-pressed={cause === c.id} style={{ width: "100%", textAlign: "left", outline: cause === c.id ? "2px solid var(--g)" : undefined }}>
            <span className="ic"><I n={c.icon} size={20} /></span>
            <div style={{ flex: 1 }}><b style={{ display: "block" }}>{tt(c.l)}</b><span className="small muted">{tt(c.what)}</span></div>
            <span className={"box" + (cause === c.id ? " on" : "")}>{cause === c.id && <I n="check" size={14} />}</span>
          </button>
        ))}
      </div>

      <div className="card">
        <PayPicker methods={["bKash", "Nagad", "Card"]} value={pay} onChange={setPay} />
        <button className="check-row" style={{ borderBottom: "none", paddingTop: 0 }} onClick={() => setAnon(!anon)} aria-pressed={anon}>
          <span className={"box" + (anon ? " on" : "")}>{anon && <I n="check" size={14} />}</span>{t("নাম না দেখিয়ে দান করুন", "Give without showing my name")}
        </button>
        <button className="btn g" disabled={!(value >= 10)} onClick={() => setConfirm(true)}>
          <I n="gift" /> {monthly ? t(`প্রতি মাসে ${money(value || 0)} দিন`, `Give ${money(value || 0)} a month`) : t(`${money(value || 0)} দান করুন`, `Donate ${money(value || 0)}`)}
        </button>
        <div className="small muted" style={{ marginTop: 6, textAlign: "center" }}>{t("প্রতিটি দানের রসিদ পাবেন। মাসিক দান যেকোনো সময় বন্ধ করা যায়।", "You get a receipt for every gift. Monthly giving can be stopped any time.")}</div>
      </div>

      <div className="card" style={{ borderColor: "var(--a)", background: "var(--ad)" }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <span className="ic tone-amber"><I n="badge" size={20} /></span>
          <div style={{ flex: 1, fontSize: 13.5 }}>
            <b style={{ fontSize: 15 }}>{t("সুস্থ অঙ্গীকার", "Sustho pledge")}</b>
            <div>{t(`হাসপাতাল, ল্যাব, ফার্মেসি আর বিমা থেকে Sustho যে কমিশন পায়, তার ${n(PLEDGE_PCT)}% নিজে থেকেই এই তহবিলে যায়।`, `${PLEDGE_PCT}% of every commission Sustho earns from hospitals, labs, pharmacies and insurers goes into this fund automatically.`)}</div>
            <div className="small" style={{ marginTop: 4 }}>{t("এ পর্যন্ত: ", "So far: ")}<b>{money(SOURCES.find((s) => s.id === "pledge")!.v)}</b></div>
          </div>
        </div>
      </div>

      {gifts.length > 0 && (
        <>
          <Section>{t("আমার দান", "My giving")}</Section>
          <div className="card" style={{ marginTop: 0, padding: "0 14px" }}>
            {gifts.map((g, i) => (
              <button key={g.no} className="check-row" style={{ borderBottom: i < gifts.length - 1 ? undefined : "none" }} onClick={() => setReceipt(g)}>
                <span className="ic tone-green" style={{ width: 34, height: 34 }}><I n={g.monthly ? "repeat" : "gift"} size={16} /></span>
                <span style={{ flex: 1 }}>
                  <b>{money(g.amount)}{g.monthly ? t(" / মাস", " / month") : ""}</b>
                  <span className="small muted" style={{ display: "block" }}>{tt(CAUSES.find((c) => c.id === g.cause)!.l)} · {fmt(g.date)}{g.demo ? t(" · নমুনা", " · sample") : ""}</span>
                </span>
                <span className="chip" style={{ fontSize: 10.5 }}><I n="receipt" size={11} /> {t("রসিদ", "Receipt")}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {confirm && (
        <Sheet onClose={() => setConfirm(false)} icon="gift" tone="green" title={t("দান নিশ্চিত করুন", "Confirm your gift")} sub={t("ডেমো: কোনো টাকা কাটা হবে না", "Demo: no money will be taken")}>
          <KV rows={[
            [t("পরিমাণ", "Amount"), money(value) + (monthly ? t(" / মাস", " / month") : "")],
            [t("কোন কাজে", "Goes to"), tt(CAUSES.find((c) => c.id === cause)!.l)],
            [t("পেমেন্ট", "Payment"), pay === "Card" ? t("কার্ড", "Card") : pay],
            [t("নাম", "Name"), anon ? t("গোপন", "Hidden") : readAccount()?.name || t("অতিথি", "Guest")],
          ]} />
          <button className="btn g" onClick={give}><I n="check" /> {t(`${pay === "Card" ? "কার্ডে" : pay + " এ"} পেমেন্ট করুন`, `Pay with ${pay === "Card" ? "card" : pay}`)}</button>
        </Sheet>
      )}
      {receipt && <ReceiptSheet g={receipt} onClose={() => setReceipt(null)} />}
    </>
  );
}

function ReceiptSheet({ g, onClose }: { g: Gift; onClose: () => void }) {
  const { t, money, tt } = useT();
  const fmt = useFmtDate();
  return (
    <Sheet onClose={onClose} icon="receipt" tone="green" title={t("ধন্যবাদ! আপনার রসিদ", "Thank you! Your receipt")} sub={g.no}>
      <KV rows={[
        [t("তারিখ", "Date"), fmt(g.date)],
        [t("পরিমাণ", "Amount"), money(g.amount) + (g.monthly ? t(" / মাস", " / month") : "")],
        [t("কোন কাজে", "Goes to"), tt(CAUSES.find((c) => c.id === g.cause)!.l)],
        [t("পেমেন্ট", "Payment"), g.pay === "Card" ? t("কার্ড", "Card") : g.pay],
        [t("তহবিল রাখে", "Held by"), t("নিবন্ধিত ট্রাস্ট / এনজিও পার্টনার", "Registered trust / NGO partner")],
      ]} />
      <div className="small muted" style={{ marginBottom: 10 }}>{t("আপনার টাকা কোন রোগীর বিলে গেল, তা নাম গোপন রেখে \"হিসাব\" ট্যাবে দেখা যাবে।", "You can see which patients' bills your money paid, with names kept private, in the \"Open books\" tab.")}</div>
      <button className="btn o" onClick={onClose}>{t("ঠিক আছে", "Done")}</button>
    </Sheet>
  );
}

/* ---------------- Get help ---------------- */

function HelpTab() {
  const { t, tt, money } = useT();
  const fmt = useFmtDate();
  const [apps, setApps] = useStored<App[]>("sustho-fund-apps", [DEMO_APP]);
  const [form, setForm] = useState(false);
  const [open, setOpen] = useState<App | null>(null);
  const approved = apps.some((a) => a.status === "approved" || a.status === "paid");

  return (
    <>
      <div className="card" style={{ marginTop: 0 }}>
        <b style={{ fontSize: 15 }}>{t("কারা আবেদন করতে পারেন", "Who can apply")}</b>
        <ul style={{ margin: "6px 0 0", paddingLeft: 18, fontSize: 13.5 }}>
          <li>{t("যাদের চিকিৎসার খরচ দেওয়ার সামর্থ্য নেই", "People who cannot afford their treatment")}</li>
          <li>{t("বন্যা, আগুন, দুর্ঘটনা বা কাজ হারানোর মতো বিপদে পড়া পরিবার", "Families hit by floods, fire, accidents or a lost job")}</li>
          <li>{t("গর্ভবতী মা, শিশু, বয়স্ক ও প্রতিবন্ধী ব্যক্তিরা আগে বিবেচিত হন", "Pregnant mothers, children, older and disabled people come first")}</li>
        </ul>
      </div>

      <div className="card">
        <b style={{ fontSize: 15 }}>{t("কীভাবে কাজ করে", "How it works")}</b>
        <ol style={{ margin: "8px 0 0", padding: 0, listStyle: "none" }}>
          {([
            ["NID আর ছোট একটা প্রয়োজনের ফর্ম দিয়ে আবেদন", "Apply with your NID and a short need form"],
            ["পার্টনার হাসপাতাল বা এনজিও ২–৩ দিনে যাচাই করে", "A partner hospital or NGO verifies you in 2–3 days"],
            ["টাকা সরাসরি হাসপাতাল বা ফার্মেসির বিলে যায়, নগদ নয়", "Money goes straight to the hospital or pharmacy bill, never as cash"],
            ["সাথে খুলে যায় ফ্রি সেবা: ডাক্তার কল, ওষুধ ডেলিভারি", "Free services unlock too: doctor calls, medicine delivery"],
          ] as L[]).map((s, i) => (
            <li key={i} className="row" style={{ alignItems: "flex-start", gap: 10, padding: "5px 0", fontSize: 13.5 }}>
              <span style={{ width: 24, height: 24, borderRadius: 12, display: "grid", placeItems: "center", background: "var(--gd)", color: "var(--g)", fontWeight: 800, fontSize: 12, flexShrink: 0 }}>{i + 1}</span>
              <span>{tt(s)}</span>
            </li>
          ))}
        </ol>
        <button className="btn g" style={{ marginTop: 10 }} onClick={() => setForm(true)}><I n="handcoins" /> {t("সহায়তার আবেদন করুন", "Apply for support")}</button>
      </div>

      {apps.length > 0 && (
        <>
          <Section>{t("আমার আবেদন", "My applications")}</Section>
          <div className="card" style={{ marginTop: 0, padding: "0 14px" }}>
            {apps.map((a, i) => {
              const done = a.status === "approved" || a.status === "paid";
              return (
                <button key={a.no} className="check-row" style={{ borderBottom: i < apps.length - 1 ? undefined : "none" }} onClick={() => setOpen(a)}>
                  <span className={"ic tone-" + (done ? "green" : "amber")} style={{ width: 34, height: 34 }}><I n={NEEDS.find((x) => x.id === a.need)!.icon} size={16} /></span>
                  <span style={{ flex: 1 }}>
                    <b>{tt(NEEDS.find((x) => x.id === a.need)!.l)} · {money(a.cost)}</b>
                    <span className="small muted" style={{ display: "block" }}>{a.no} · {fmt(a.date)}{a.demo ? t(" · নমুনা", " · sample") : ""}</span>
                  </span>
                  <span className={"chip" + (done ? "" : " a")} style={{ fontSize: 10.5 }}>{tt(STEPS.find((s) => s.id === a.status)!.l)}</span>
                </button>
              );
            })}
          </div>
        </>
      )}

      <Section>{approved ? t("আপনার সুস্থ কেয়ার পাস: ফ্রি সেবা", "Your Sustho Care Pass: free services") : t("অনুমোদন পেলে যা ফ্রি", "Free once you are approved")}</Section>
      <div className="svc-grid" style={{ paddingTop: 0, gridTemplateColumns: "1fr 1fr" }}>
        {FREE.map((f, i) => (
          <div key={i} className="svc tinted tone-green" style={{ opacity: approved || i === 0 ? 1 : 0.6 }}>
            <span className="ic z1 tone-green"><I n={f.icon} size={22} /></span>
            <b className="z1" style={{ display: "block", marginTop: 6 }}>{tt(f.l)}</b>
            <small className="z1 muted">{tt(f.sub)}</small>
          </div>
        ))}
      </div>
      <div className="row" style={{ gap: 8, padding: "0 14px 12px" }}>
        <Link href="/serial/" className="btn o sm" style={{ flex: 1 }}><I n="steth" size={15} /> {t("ডাক্তার", "Doctor")}</Link>
        <Link href="/pharmacy/" className="btn o sm" style={{ flex: 1 }}><I n="bike" size={15} /> {t("ওষুধ", "Medicine")}</Link>
      </div>

      {form && <ApplyForm onClose={() => setForm(false)} onSave={(a) => { setApps([a, ...apps.filter((x) => !x.demo)]); setForm(false); setOpen(a); }} />}
      {open && <AppStatus a={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function ApplyForm({ onClose, onSave }: { onClose: () => void; onSave: (a: App) => void }) {
  const { t, tt } = useT();
  const acc = readAccount();
  const [name, setName] = useState(acc?.name ?? "");
  const [nid, setNid] = useState("");
  const [phone, setPhone] = useState(acc?.phone ?? "");
  const [need, setNeed] = useState<Need>("bill");
  const [hosp, setHosp] = useState("h1");
  const [cost, setCost] = useState("");
  const [income, setIncome] = useState("a");
  const [why, setWhy] = useState("");
  const [docs, setDocs] = useState<Record<number, boolean>>({});
  const [agree, setAgree] = useState(false);
  const [tried, setTried] = useState(false);
  const nidOk = [10, 13, 17].includes(nid.length);
  const ok = name.trim().length >= 2 && nidOk && phone.length >= 10 && Number(cost) > 0 && agree;
  const DOCS: L[] = [
    ["NID-এর ছবি (দুই পাশ)", "Photo of NID (both sides)"],
    ["প্রেসক্রিপশন বা হাসপাতালের খরচের হিসাব", "Prescription or hospital cost estimate"],
    ["আয়ের প্রমাণ বা চেয়ারম্যান/কাউন্সিলরের সনদ (থাকলে)", "Income proof or chairman/councillor letter (if you have one)"],
  ];

  const save = () => {
    setTried(true);
    if (!ok) return;
    const v = VERIFIERS[["bill", "childbirth"].includes(need) ? 0 : need === "medicine" ? 2 : 1];
    onSave({ no: "SF-A-" + new Date().getFullYear() + "-" + String(Math.floor(1000 + Math.random() * 8999)), name: name.trim(), nid: nid.slice(0, 4) + "X".repeat(nid.length - 6) + nid.slice(-2), need, hosp, cost: Number(cost), income, verifier: v.id, date: isoDay(), status: "submitted" });
  };

  return (
    <Sheet onClose={onClose} icon="handcoins" tone="green" title={t("সহায়তার আবেদন", "Apply for support")} sub={t("তথ্য শুধু যাচাইকারী পার্টনার দেখবে", "Only the verifying partner sees your details")}>
      <div className="field"><label htmlFor="an">{t("রোগীর নাম", "Patient's name")}</label><input id="an" value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div className="row" style={{ gap: 8 }}>
        <div className="field" style={{ flex: 1.3 }}><label htmlFor="ad">{t("NID নম্বর", "NID number")}</label><input id="ad" inputMode="numeric" value={nid} onChange={(e) => setNid(e.target.value.replace(/\D/g, "").slice(0, 17))} placeholder={t("১০, ১৩ বা ১৭ সংখ্যা", "10, 13 or 17 digits")} style={{ fontFamily: "ui-monospace, monospace" }} /></div>
        <div className="field" style={{ flex: 1 }}><label htmlFor="ap">{t("ফোন", "Phone")}</label><input id="ap" inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))} placeholder="01XXXXXXXXX" /></div>
      </div>
      <div className="small muted" style={{ marginBottom: 6 }}>{t("কী দরকার", "What do you need")}</div>
      <div className="row" style={{ gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
        {NEEDS.map((x) => <button key={x.id} className={"pill" + (need === x.id ? " on" : "")} onClick={() => setNeed(x.id)} aria-pressed={need === x.id}><I n={x.icon} size={14} /> {tt(x.l)}</button>)}
      </div>
      <div className="row" style={{ gap: 8 }}>
        <div className="field" style={{ flex: 1.4 }}>
          <label htmlFor="ah">{t("কোথায় বিল দেওয়া হবে", "Where the bill is paid")}</label>
          <select id="ah" value={hosp} onChange={(e) => setHosp(e.target.value)}>
            {NET_HOSPS.map((h) => <option key={h.id} value={h.id}>{tt(h.name)}</option>)}
            <option value="ph">{t("কাছের পার্টনার ফার্মেসি", "Nearest partner pharmacy")}</option>
          </select>
        </div>
        <div className="field" style={{ flex: 1 }}><label htmlFor="ac">{t("আনুমানিক খরচ (৳)", "Estimated cost (Tk)")}</label><input id="ac" inputMode="numeric" value={cost} onChange={(e) => setCost(e.target.value.replace(/\D/g, "").slice(0, 7))} /></div>
      </div>
      <div className="field">
        <label htmlFor="ai">{t("পরিবারের মাসিক আয়", "Household income a month")}</label>
        <select id="ai" value={income} onChange={(e) => setIncome(e.target.value)}>{INCOME.map((x) => <option key={x.id} value={x.id}>{tt(x.l)}</option>)}</select>
      </div>
      <div className="field"><label htmlFor="aw">{t("সংক্ষেপে আপনার অবস্থা (ঐচ্ছিক)", "Your situation in a few words (optional)")}</label><textarea id="aw" rows={2} value={why} onChange={(e) => setWhy(e.target.value)} /></div>
      <div className="small muted">{t("কাগজ (ডেমো: ট্যাপ করে টিক দিন)", "Papers (demo: tap to tick)")}</div>
      {DOCS.map((d, i) => (
        <button key={i} className="check-row" onClick={() => setDocs({ ...docs, [i]: !docs[i] })} aria-pressed={!!docs[i]}>
          <span className={"box" + (docs[i] ? " on" : "")}>{docs[i] && <I n="check" size={14} />}</span><span style={{ flex: 1 }}>{tt(d)}</span><I n="camera" size={16} style={{ color: "var(--m)" }} />
        </button>
      ))}
      <button className="check-row" style={{ borderBottom: "none" }} onClick={() => setAgree(!agree)} aria-pressed={agree}>
        <span className={"box" + (agree ? " on" : "")}>{agree && <I n="check" size={14} />}</span>
        <span>{t("আমি সম্মতি দিচ্ছি যে পার্টনার আমার তথ্য যাচাই করবে আর টাকা সরাসরি হাসপাতাল বা ফার্মেসিতে যাবে।", "I agree that a partner may verify my details and the money goes straight to the hospital or pharmacy.")}</span>
      </button>
      {tried && !ok && <div className="small" style={{ color: "var(--r)", marginBottom: 8 }}>{!nidOk ? t("NID ১০, ১৩ বা ১৭ সংখ্যার হতে হবে। ", "NID must be 10, 13 or 17 digits. ") : ""}{t("নাম, ফোন, খরচ আর সম্মতি দিন", "Fill in name, phone, cost and agree")}</div>}
      <button className="btn g" onClick={save}><I n="send" /> {t("আবেদন পাঠান", "Send application")}</button>
    </Sheet>
  );
}

function AppStatus({ a, onClose }: { a: App; onClose: () => void }) {
  const { t, tt, money } = useT();
  const fmt = useFmtDate();
  const at = STEPS.findIndex((s) => s.id === a.status);
  const when = [0, 1, 3, 4];
  const v = VERIFIERS.find((x) => x.id === a.verifier)!;
  const to = a.hosp === "ph" ? t("কাছের পার্টনার ফার্মেসি", "Nearest partner pharmacy") : tt(NET_HOSPS.find((h) => h.id === a.hosp)?.name ?? ["", ""]);
  const late = a.status === "submitted" && daysSince(a.date) > 3;
  return (
    <Sheet onClose={onClose} icon="handcoins" tone={at >= 2 ? "green" : "amber"} title={a.no} sub={tt(NEEDS.find((x) => x.id === a.need)!.l) + " · " + money(a.cost)}>
      <div className="card" style={{ margin: "0 0 12px", background: "var(--s2)", padding: "4px 14px" }}>
        {STEPS.map((s, i) => (
          <div key={s.id} className="row" style={{ padding: "10px 0", borderBottom: i < 3 ? "1px solid var(--line)" : "none" }}>
            <span className={"box" + (i <= at ? " on" : "")}>{i <= at && <I n="check" size={14} />}</span>
            <span style={{ flex: 1, fontWeight: i === at ? 700 : 500, color: i > at ? "var(--m)" : undefined }}>{tt(s.l)}</span>
            <span className="small muted">{(i <= at ? "" : t("আনুমানিক ", "Expected ")) + fmt(isoDay(when[i], a.date), false)}</span>
          </div>
        ))}
      </div>
      <KV rows={[
        [t("যাচাই করছে", "Verified by"), `${tt(v.l)} (${tt(v.kind)})`],
        [t("টাকা যাবে", "Paid to"), to],
        [t("NID", "NID"), a.nid],
        ...(a.paid ? [[t("তহবিল দিয়েছে", "Fund paid"), money(a.paid)] as [string, string]] : []),
      ]} />
      <div className="small muted">{late ? t("যাচাইয়ে দেরি হচ্ছে। হেল্পলাইনে জানাতে পারেন।", "Verification is running late. You can tell the helpline.") : t("রোগীর হাতে নগদ টাকা দেওয়া হয় না, তাই অপব্যবহারের সুযোগ নেই। অনুমোদন পেলে ফ্রি সেবাগুলোও চালু হয়।", "No cash is handed to the patient, so the money cannot be misused. Approval also turns on the free services.")}</div>
    </Sheet>
  );
}

/* ---------------- Open books (transparency) ---------------- */

function OpenTab() {
  const { t, n, money, tt } = useT();
  const max = Math.max(...MONTHS6.map((m) => Math.max(m.in, m.out)));
  const left = RAISED - SPENT_T;
  return (
    <>
      <div className="svc-grid" style={{ paddingTop: 0, gridTemplateColumns: "1fr 1fr" }}>
        {([
          [money(RAISED), t("মোট উঠেছে", "Raised in total"), "green"],
          [money(SPENT_T), t("রোগীর বিলে খরচ", "Spent on patients' bills"), "blue"],
          [n(HELPED.toLocaleString("en-US")), t("জন সাহায্য পেয়েছেন", "People helped"), "pink"],
          [money(left), t("তহবিলে এখন আছে", "In the fund now"), "amber"],
        ] as [string, string, string][]).map(([v, l, tone]) => (
          <div key={l} className={"svc tinted tone-" + tone}>
            <b className="z1" style={{ fontSize: 18, color: "var(--tc)", display: "block" }}>{v}</b>
            <small className="z1 muted">{l}</small>
          </div>
        ))}
      </div>

      <Section>{t("টাকা কোথা থেকে আসে", "Where the money comes from")}</Section>
      <div className="card" style={{ marginTop: 0 }}>
        <div className="bar" style={{ display: "flex", height: 12, marginBottom: 10 }} aria-hidden>
          {SOURCES.map((s) => <b key={s.id} style={{ width: (s.v / RAISED) * 100 + "%", background: s.color, borderRadius: 0 }} />)}
        </div>
        {SOURCES.map((s) => (
          <div key={s.id} className="row small" style={{ padding: "4px 0" }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: s.color, flexShrink: 0 }} />
            <span style={{ flex: 1 }}>{tt(s.l)}</span>
            <b>{money(s.v)}</b><span className="muted" style={{ width: 38, textAlign: "right" }}>{n(Math.round((s.v / RAISED) * 100))}%</span>
          </div>
        ))}
      </div>

      <Section>{t("টাকা কোথায় গেছে", "Where the money went")}</Section>
      <div className="card" style={{ marginTop: 0 }}>
        {SPENT.map((s, i) => (
          <div key={i} style={{ padding: "5px 0" }}>
            <div className="row small"><span style={{ flex: 1 }}>{tt(s.l)}</span><b>{money(s.v)}</b></div>
            <div className="bar" style={{ marginTop: 4 }}><b style={{ width: (s.v / SPENT[0].v) * 100 + "%", background: s.color }} /></div>
          </div>
        ))}
        <div className="small muted" style={{ marginTop: 8 }}>{t("পরিচালনা খরচ শূন্য: অফিস ও কর্মীর খরচ Sustho নিজে দেয়, তহবিল থেকে নয়।", "Zero running cost: Sustho pays for staff and office itself, not from the fund.")}</div>
      </div>

      <Section>{t("গত ৬ মাস", "Last 6 months")}</Section>
      <div className="card" style={{ marginTop: 0 }}>
        <div className="row" style={{ alignItems: "flex-end", gap: 8, height: 110 }} role="img" aria-label={t("প্রতি মাসে আসা ও খরচ", "Money in and out each month")}>
          {MONTHS6.map((m, i) => (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, height: "100%", justifyContent: "flex-end" }}>
              <div className="row" style={{ alignItems: "flex-end", gap: 2, height: 86, width: "100%", justifyContent: "center" }}>
                <span style={{ width: "40%", height: (m.in / max) * 86, background: "var(--g)", borderRadius: "4px 4px 0 0" }} />
                <span style={{ width: "40%", height: (m.out / max) * 86, background: "var(--b)", borderRadius: "4px 4px 0 0" }} />
              </div>
              <span className="small muted" style={{ fontSize: 10.5 }}>{tt(m.m)}</span>
            </div>
          ))}
        </div>
        <div className="row small" style={{ gap: 14, marginTop: 6, justifyContent: "center" }}>
          <span className="row" style={{ gap: 5 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: "var(--g)" }} />{t("এসেছে", "In")}</span>
          <span className="row" style={{ gap: 5 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: "var(--b)" }} />{t("রোগীর বিলে গেছে", "Paid out")}</span>
        </div>
      </div>

      <Section>{t("সাম্প্রতিক সহায়তা (নাম গোপন)", "Recent support (names hidden)")}</Section>
      <div className="card" style={{ marginTop: 0, padding: "0 14px" }}>
        {PAYOUTS.map((p, i) => (
          <div key={i} className="row" style={{ padding: "10px 0", borderBottom: i < PAYOUTS.length - 1 ? "1px solid var(--line)" : "none", alignItems: "flex-start", fontSize: 13.5 }}>
            <span className="ic tone-green" style={{ width: 34, height: 34 }}><I n="check" size={16} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <b>{tt(p.need)}</b> <span className="muted">· {tt(p.who)}</span>
              <div className="small muted">{t("পরিশোধ: ", "Paid to: ")}{tt(p.to)} · {t("যাচাই: ", "Verified by: ")}{tt(VERIFIERS.find((v) => v.id === p.by)!.l)}</div>
            </div>
            <div style={{ textAlign: "right" }}><b>{money(p.v)}</b><div className="small muted">{t(`${n(p.ago)} দিন আগে`, `${p.ago}d ago`)}</div></div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="row" style={{ alignItems: "flex-start" }}>
          <span className="ic tone-purple"><I n="landmark" size={20} /></span>
          <div style={{ flex: 1, fontSize: 13.5 }}>
            <b style={{ fontSize: 15 }}>{t("তহবিল কে রাখে", "Who holds the fund")}</b>
            <div className="muted">{t("টাকা থাকে নিবন্ধিত ট্রাস্ট বা লাইসেন্সপ্রাপ্ত এনজিও পার্টনারের আলাদা ব্যাংক হিসাবে। প্রতি বছর বাইরের অডিট হয় আর রিপোর্ট এখানে প্রকাশ হয়। বিদেশি অনুদান নেওয়া হয় এনজিও বিষয়ক ব্যুরোর অনুমোদন নিয়ে।", "The money sits in a separate bank account of a registered trust or licensed NGO partner. An outside audit runs every year and the report is published here. Foreign donations are taken only with NGO Affairs Bureau approval.")}</div>
          </div>
        </div>
      </div>
    </>
  );
}
