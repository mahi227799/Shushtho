"use client";

/* Insurance Hub: health insurance plans in one place (cover, premium, network hospitals, what is and is not
   covered), side-by-side comparison, my policy as a digital card, and how to claim with a tracker. Demo data. */

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Disclaimer, Phone, TopBack, useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { CameraCapture } from "@/components/CameraCapture";
import { DemoCall, DemoNote, Empty, KV, Pills, Section, Sheet, Stars, Tabs, rowTap, useFmtDate, useT, type L } from "@/components/Dir";
import { CLAIM_DOCS, GLOSSARY, NET_HOSPS, PLANS, PLAN_KINDS, estimate, type Plan, type PlanKind } from "@/lib/insurance";
import { daysSince, isoDay, useStored } from "@/lib/store";
import { readAccount } from "@/lib/account";
import { Scene } from "@/components/Scene";
import { Guide } from "@/components/Guide";

type Tab = "plans" | "mine" | "claims";
type Status = "submitted" | "review" | "approved" | "paid";
type Claim = { no: string; hosp: string; what: string; date: string; amount: number; paid?: number; status: Status; cashless: boolean; days: number; demo?: boolean };
type Policy = { planId?: string; insurer: string; plan: string; no: string; member: string; valid: string; cover: number; used: number; people: number; demo?: boolean; claims: Claim[] };

const DEMO_POLICY: Policy = {
  planId: "p1", insurer: "", plan: "", no: "DI-FC-2026-018734", member: "", valid: isoDay(21), cover: 500000, used: 23400, people: 4, demo: true,
  claims: [{ no: "CLM-2026-0412", hosp: "h2", what: "dengue", date: isoDay(-62), amount: 26000, paid: 23400, status: "paid", cashless: true, days: 7, demo: true }],
};
const STEPS: { id: Status; l: L }[] = [
  { id: "submitted", l: ["জমা হয়েছে", "Submitted"] },
  { id: "review", l: ["কাগজ দেখা হচ্ছে", "Papers being checked"] },
  { id: "approved", l: ["অনুমোদিত", "Approved"] },
  { id: "paid", l: ["টাকা পাঠানো হয়েছে", "Paid"] },
];
const planOf = (p: Policy) => PLANS.find((x) => x.id === p.planId);
const hospL = (id: string): L => NET_HOSPS.find((h) => h.id === id)?.name ?? [id, id];

export default function Insurance() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t } = useT();
  const [tab, setTab] = useState<Tab>("plans");
  const [policy, setPolicy] = useStored<Policy | null>("sustho-insurance", DEMO_POLICY);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("tab");
    if (q === "mine" || q === "claims") setTab(q);
  }, []);
  return (
    <>
      <TopBack title={t("ইন্স্যুরেন্স হাব", "Insurance Hub")} back="/services/" />
      <Scene kind="insurance" />
      <Guide id="insurance" />
      <DemoNote what={["ডেমো ডেটা: বিমা কোম্পানি, প্ল্যান ও দাম বানানো। আসল তথ্য আসবে নিবন্ধিত বিমা কোম্পানি থেকে।", "Demo data: insurers, plans and prices are made up. Real details will come from registered insurers."]} />
      <Tabs items={[{ id: "plans", l: ["প্ল্যান", "Plans"], icon: "shieldok" }, { id: "mine", l: ["আমার পলিসি", "My policy"], icon: "wallet" }, { id: "claims", l: ["ক্লেইম", "Claims"], icon: "file" }]} value={tab} onChange={setTab} />
      {tab === "plans" && <PlansTab onUse={(p) => { setPolicy({ planId: p.id, insurer: "", plan: "", no: "", member: readAccount()?.name ?? "", valid: isoDay(365), cover: p.cover, used: 0, people: 1, claims: [] }); setTab("mine"); }} />}
      {tab === "mine" && <MineTab policy={policy} setPolicy={setPolicy} goClaims={() => setTab("claims")} />}
      {tab === "claims" && <ClaimsTab policy={policy} setPolicy={setPolicy} goMine={() => setTab("mine")} />}
      <Disclaimer source={["ডেমো প্ল্যান। বিল্ড ফেজে IDRA নিবন্ধিত বিমা কোম্পানির তথ্য যাচাই করা হবে", "Demo plans. Insurers will be checked against IDRA registration in the build phase"]} />
    </>
  );
}

/* ---------------- Plans ---------------- */

function PlansTab({ onUse }: { onUse: (p: Plan) => void }) {
  const { t, n, money, tt } = useT();
  const [kind, setKind] = useState<PlanKind | "all">("all");
  const [opd, setOpd] = useState(false);
  const [mat, setMat] = useState(false);
  const [tak, setTak] = useState(false);
  const [sort, setSort] = useState<"price" | "cover" | "value">("price");
  const [pick, setPick] = useState<string[]>([]);
  const [open, setOpen] = useState<Plan | null>(null);
  const [cmp, setCmp] = useState(false);

  const list = useMemo(() => PLANS.filter((p) => (kind === "all" || p.kind === kind) && (!opd || p.opd > 0) && (!mat || p.maternity > 0) && (!tak || p.takaful))
    .sort((a, b) => (sort === "price" ? a.premium - b.premium : sort === "cover" ? b.cover - a.cover : b.cover / b.premium - a.cover / a.premium)), [kind, opd, mat, tak, sort]);
  const toggle = (id: string) => setPick(pick.includes(id) ? pick.filter((x) => x !== id) : pick.length >= 3 ? [...pick.slice(1), id] : [...pick, id]);

  return (
    <>
      <div className="card" style={{ marginTop: 0, background: "linear-gradient(135deg, rgba(34,211,155,.14), rgba(var(--fade-rgb),.92))", borderColor: "rgba(34,211,155,.35)" }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <span className="ic tone-green"><I n="shieldok" size={20} /></span>
          <div style={{ flex: 1, fontSize: 13.5 }}>
            <b style={{ fontSize: 15 }}>{t("হাসপাতালের বড় বিল থেকে সুরক্ষা", "Protection from big hospital bills")}</b>
            <div className="muted">{t("প্ল্যান তুলনা করুন, কোন হাসপাতালে ক্যাশলেস দেখুন, আর ক্লেইম কীভাবে করবেন জানুন। দুটো বা তিনটে প্ল্যান বেছে পাশাপাশি তুলনা করুন।", "Compare plans, see which hospitals are cashless, and learn how to claim. Pick two or three plans to compare side by side.")}</div>
          </div>
        </div>
      </div>

      <Pills items={PLAN_KINDS} value={kind} onChange={setKind} label={t("কার জন্য", "Who it is for")} />
      <div className="row" style={{ padding: "0 14px 8px", gap: 6, flexWrap: "wrap" }}>
        <button className={"pill" + (opd ? " on" : "")} onClick={() => setOpd(!opd)} aria-pressed={opd}><I n="steth" size={14} /> {t("ডাক্তার দেখানো কভার", "Covers doctor visits")}</button>
        <button className={"pill" + (mat ? " on" : "")} onClick={() => setMat(!mat)} aria-pressed={mat}><I n="baby" size={14} /> {t("প্রসব কভার", "Covers childbirth")}</button>
        <button className={"pill" + (tak ? " on" : "")} onClick={() => setTak(!tak)} aria-pressed={tak}><I n="moon" size={14} /> {t("তাকাফুল", "Takaful")}</button>
      </div>
      <div className="row" style={{ padding: "0 18px 10px", gap: 6, flexWrap: "wrap" }}>
        <span className="small muted">{t(`${n(list.length)}টি প্ল্যান · সাজান:`, `${list.length} plans · Sort:`)}</span>
        {([["price", ["কম দাম", "Lowest price"]], ["cover", ["বেশি কভার", "Highest cover"]], ["value", ["টাকার সেরা মূল্য", "Best value"]]] as [typeof sort, L][]).map(([k, l]) => (
          <button key={k} className={"pill" + (sort === k ? " on" : "")} onClick={() => setSort(k)} aria-pressed={sort === k}>{tt(l)}</button>
        ))}
      </div>

      <div className="dir-list stagger" key={kind + String(opd) + mat + tak + sort}>
        {list.map((p) => {
          const on = pick.includes(p.id);
          return (
            <div key={p.id} className={"dept-row dir-row tone-" + (p.takaful ? "teal" : p.kind === "micro" ? "amber" : p.kind === "senior" ? "purple" : p.kind === "maternity" ? "pink" : "blue")} {...rowTap(() => setOpen(p))}>
              <span className="ic"><I n={PLAN_KINDS.find((k) => k.id === p.kind)!.icon} size={20} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="small muted">{tt(p.insurer)}</div>
                <b style={{ display: "block" }}>{tt(p.name)}</b>
                <div className="row" style={{ gap: 8, marginTop: 4, alignItems: "baseline", flexWrap: "wrap" }}>
                  <b style={{ fontSize: 16, color: "var(--tc)" }}>{money(p.premium)}</b><span className="small muted">{t("/বছর", "/year")} · {t("মাসে প্রায় ", "about ")}{money(Math.round(p.premium / 12))}{t("", "/month")}</span>
                </div>
                <div className="small">{t("কভার ", "Cover ")}<b>{money(p.cover)}</b> · {tt(p.members)}</div>
                <div className="dir-meta" style={{ flexWrap: "wrap" }}>
                  <span className="chip" style={{ fontSize: 10.5 }}><I n="hospital" size={11} /> {t(`${n(p.net.length)}টি ক্যাশলেস হাসপাতাল`, `${p.net.length} cashless hospitals`)}</span>
                  {p.opd > 0 && <span className="chip b" style={{ fontSize: 10.5 }}>{t("ডাক্তার ও টেস্ট", "Doctor & tests")}</span>}
                  {p.maternity > 0 && <span className="chip b" style={{ fontSize: 10.5 }}>{t("প্রসব", "Childbirth")}</span>}
                  {p.takaful && <span className="chip n" style={{ fontSize: 10.5 }}>{t("তাকাফুল", "Takaful")}</span>}
                </div>
                <div className="dir-meta"><Stars v={p.rating} /><span>{t(`ক্লেইম ${n(p.claimDays)} দিনে`, `Claims in ${p.claimDays} days`)}</span></div>
              </div>
              <button className={"call-ic"} style={on ? undefined : { background: "var(--s2)", color: "var(--m)" }} onClick={(e) => { e.stopPropagation(); toggle(p.id); }} aria-pressed={on} aria-label={t("তুলনায় যোগ করুন", "Add to compare")}>
                <I n={on ? "check" : "scale"} size={17} />
              </button>
            </div>
          );
        })}
      </div>
      {list.length === 0 && <Empty />}

      {pick.length > 0 && (
        <div className="cartbar">
          <I n="scale" size={18} style={{ color: "var(--g)" }} />
          <span style={{ flex: 1, fontSize: 13.5 }}>{t(`${n(pick.length)}টি প্ল্যান বাছা হয়েছে`, `${pick.length} plan${pick.length > 1 ? "s" : ""} picked`)}{pick.length < 2 && <span className="small muted" style={{ display: "block" }}>{t("আরও একটা বাছুন", "Pick one more")}</span>}</span>
          <button className="btn o sm" style={{ width: "auto", paddingInline: 12 }} onClick={() => setPick([])}>{t("মুছুন", "Clear")}</button>
          <button className="btn g sm" style={{ width: "auto", paddingInline: 14 }} disabled={pick.length < 2} onClick={() => setCmp(true)}>{t("তুলনা", "Compare")}</button>
        </div>
      )}

      <Section>{t("বিমার শব্দের সহজ মানে", "Insurance words in simple terms")}</Section>
      <div className="card" style={{ marginTop: 0, padding: "4px 14px" }}>
        {GLOSSARY.map((g, i) => (
          <div key={i} style={{ padding: "9px 0", borderBottom: i < GLOSSARY.length - 1 ? "1px solid var(--line)" : "none", fontSize: 13.5 }}>
            <b>{tt(g.w)}</b><div className="muted">{tt(g.m)}</div>
          </div>
        ))}
      </div>
      <div className="card" style={{ fontSize: 13 }}>
        <b>{t("কেনার আগে", "Before you buy")}</b>
        <ul className="info-list" style={{ marginTop: 6 }}>
          <li>{t("বিমা কোম্পানি নিয়ন্ত্রক সংস্থা IDRA তে নিবন্ধিত কি না দেখুন।", "Check that the insurer is registered with the regulator, IDRA.")}</li>
          <li>{t("আগের অসুখ (ডায়াবেটিস, প্রেশার) সত্যি করে লিখুন, না হলে ক্লেইম বাতিল হতে পারে।", "Declare existing illness (diabetes, BP) honestly, or a claim may be refused.")}</li>
          <li>{t("অফিস থেকে আগেই বিমা থাকতে পারে, HR কে জিজ্ঞেস করুন।", "Your employer may already insure you, ask HR.")}</li>
        </ul>
      </div>

      {open && <PlanSheet p={open} onClose={() => setOpen(null)} onUse={() => { onUse(open); setOpen(null); }} picked={pick.includes(open.id)} onPick={() => toggle(open.id)} />}
      {cmp && <CompareSheet plans={pick.map((id) => PLANS.find((p) => p.id === id)!)} onClose={() => setCmp(false)} onOpen={(p) => { setCmp(false); setOpen(p); }} />}
    </>
  );
}

function PlanSheet({ p, onClose, onUse, picked, onPick }: { p: Plan; onClose: () => void; onUse: () => void; picked: boolean; onPick: () => void }) {
  const { t, n, money, tt } = useT();
  const toast = useToast();
  const [age, setAge] = useState(p.kind === "senior" ? 62 : 32);
  const [people, setPeople] = useState(p.kind === "individual" || p.kind === "maternity" ? 1 : p.kind === "senior" ? 2 : 4);
  const est = estimate(p, age, people);
  const stepper = (v: number, set: (x: number) => void, lo: number, hi: number, label: string) => (
    <div className="stepper">
      <button onClick={() => set(Math.max(lo, v - 1))} aria-label={t("কমান ", "Less ") + label}>−</button>
      <b style={{ minWidth: 28, textAlign: "center" }}>{n(v)}</b>
      <button onClick={() => set(Math.min(hi, v + 1))} aria-label={t("বাড়ান ", "More ") + label}>+</button>
    </div>
  );
  return (
    <Sheet onClose={onClose} icon="shieldok" tone="green" title={tt(p.name)} sub={tt(p.insurer)}>
      <KV rows={[
        [t("প্রিমিয়াম", "Premium"), `${money(p.premium)} ${t("/বছর", "/year")}`],
        [t("কভার (বছরে সর্বোচ্চ)", "Cover (most a year)"), money(p.cover)],
        [t("কারা", "Who"), tt(p.members)],
        [t("বয়স", "Age"), tt(p.age)],
        [t("ভর্তিতে রুম", "Room in hospital"), tt(p.room)],
        [t("ডাক্তার ও টেস্ট (ভর্তি ছাড়া)", "Doctor and tests (no stay)"), p.opd ? t(`বছরে ${money(p.opd)}`, `${money(p.opd)} a year`) : t("নেই", "Not covered")],
        [t("প্রসব", "Childbirth"), p.maternity ? money(p.maternity) : t("নেই", "Not covered")],
        [t("কো-পে", "Co-pay"), p.copay ? t(`বিলের ${n(p.copay)}% নিজে`, `You pay ${p.copay}% of each bill`) : t("নেই", "None")],
        [t("অপেক্ষার সময়", "Waiting period"), tt(p.wait)],
        [t("ক্লেইম নিষ্পত্তি", "Claims settled"), t(`সাধারণত ${n(p.claimDays)} দিনে, ১০০টির মধ্যে প্রায় ${n(p.ratio)}টি পরিশোধ`, `Usually in ${p.claimDays} days, about ${p.ratio} of 100 paid`)],
      ]} />
      {p.extra && <div className="demo-note" style={{ margin: "0 0 12px" }}><I n="info" size={15} /><span>{tt(p.extra)}</span></div>}

      <div className="row" style={{ gap: 8, alignItems: "stretch", marginBottom: 12 }}>
        <div className="card" style={{ margin: 0, flex: 1, background: "var(--gd)", borderColor: "rgba(34,211,155,.35)", fontSize: 12.5 }}>
          <b style={{ color: "var(--g)" }}><I n="check" size={14} /> {t("যা দেয়", "Covered")}</b>
          <ul className="info-list" style={{ marginTop: 4, fontSize: 12.5 }}>{p.covers.map((c, i) => <li key={i}>{tt(c)}</li>)}</ul>
        </div>
        <div className="card" style={{ margin: 0, flex: 1, background: "var(--rd)", borderColor: "rgba(255,90,90,.3)", fontSize: 12.5 }}>
          <b style={{ color: "var(--r)" }}><I n="x" size={14} /> {t("যা দেয় না", "Not covered")}</b>
          <ul className="info-list" style={{ marginTop: 4, fontSize: 12.5 }}>{p.not.slice(0, 5).map((c, i) => <li key={i}>{tt(c)}</li>)}</ul>
        </div>
      </div>

      <div className="small muted" style={{ marginBottom: 6 }}>{t("ক্যাশলেস নেটওয়ার্ক হাসপাতাল", "Cashless network hospitals")}</div>
      <div className="row" style={{ gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
        {p.net.map((id) => { const h = NET_HOSPS.find((x) => x.id === id)!; return <span key={id} className="chip n" style={{ fontSize: 11.5 }}><I n="hospital" size={12} /> {tt(h.name)}, {tt(h.city)}</span>; })}
      </div>

      <div className="card" style={{ margin: "0 0 12px", background: "var(--s2)" }}>
        <b>{t("আপনার জন্য আনুমানিক প্রিমিয়াম", "Rough premium for you")}</b>
        <div className="row" style={{ marginTop: 8 }}><span className="small" style={{ flex: 1 }}>{t("সবচেয়ে বড় সদস্যের বয়স", "Age of the oldest member")}</span>{stepper(age, setAge, 18, 80, t("বয়স", "age"))}</div>
        <div className="row" style={{ marginTop: 8 }}><span className="small" style={{ flex: 1 }}>{t("কতজন", "How many people")}</span>{stepper(people, setPeople, 1, 8, t("জন", "people"))}</div>
        <div className="row" style={{ marginTop: 10, alignItems: "baseline" }}>
          <b style={{ fontSize: 22, color: "var(--g)" }}>{money(est)}</b><span className="small muted">{t("/বছর", "/year")}</span>
          <div className="sp" /><span className="small">{t("মাসে প্রায় ", "About ")}{money(Math.round(est / 12))}{t("", " a month")}</span>
        </div>
        <div className="small muted">{t("আসল দাম বিমা কোম্পানি স্বাস্থ্য তথ্য দেখে ঠিক করবে।", "The insurer sets the real price after a health declaration.")}</div>
      </div>

      <div className="small muted" style={{ marginBottom: 4 }}>{t("কিনতে যা লাগবে: NID, ছবি, নমিনির তথ্য, স্বাস্থ্য ঘোষণা", "To buy you need: NID, a photo, nominee details, a health declaration")}</div>
      <button className="btn g" onClick={() => { toast(t("বিমা কোম্পানি আপনাকে ফোন করবে (ডেমো)", "The insurer will call you back (demo)")); onClose(); }}><I n="phonecall" /> {t("কল ব্যাক চান", "Ask for a call back")}</button>
      <div className="row" style={{ gap: 8, marginTop: 8 }}>
        <button className="btn o sm" style={{ flex: 1 }} onClick={onPick}><I n={picked ? "check" : "scale"} size={16} /> {picked ? t("তুলনায় আছে", "In compare") : t("তুলনায় যোগ", "Add to compare")}</button>
        <button className="btn o sm" style={{ flex: 1 }} onClick={onUse}><I n="wallet" size={16} /> {t("এটা আমার পলিসি", "This is my policy")}</button>
      </div>
      <div style={{ marginTop: 8 }}><DemoCall num={p.phone} /></div>
    </Sheet>
  );
}

function CompareSheet({ plans, onClose, onOpen }: { plans: Plan[]; onClose: () => void; onOpen: (p: Plan) => void }) {
  const { t, n, money, tt } = useT();
  type R = { l: L; v: (p: Plan) => number; show: (p: Plan) => string; best: "low" | "high" };
  const rows: R[] = [
    { l: ["প্রিমিয়াম / বছর", "Premium / year"], v: (p) => p.premium, show: (p) => money(p.premium), best: "low" },
    { l: ["কভার", "Cover"], v: (p) => p.cover, show: (p) => money(p.cover), best: "high" },
    { l: ["৳১ এ কত কভার", "Cover per Tk 1"], v: (p) => p.cover / p.premium, show: (p) => n(Math.round(p.cover / p.premium)), best: "high" },
    { l: ["ডাক্তার ও টেস্ট", "Doctor & tests"], v: (p) => p.opd, show: (p) => (p.opd ? money(p.opd) : t("নেই", "None")), best: "high" },
    { l: ["প্রসব", "Childbirth"], v: (p) => p.maternity, show: (p) => (p.maternity ? money(p.maternity) : t("নেই", "None")), best: "high" },
    { l: ["অপেক্ষা (মাস)", "Waiting (months)"], v: (p) => p.waitMonths, show: (p) => n(p.waitMonths), best: "low" },
    { l: ["কো-পে", "Co-pay"], v: (p) => p.copay, show: (p) => n(p.copay) + "%", best: "low" },
    { l: ["ক্যাশলেস হাসপাতাল", "Cashless hospitals"], v: (p) => p.net.length, show: (p) => n(p.net.length), best: "high" },
    { l: ["ক্লেইম কত দিনে", "Claim in days"], v: (p) => p.claimDays, show: (p) => n(p.claimDays), best: "low" },
    { l: ["১০০ ক্লেইমে পরিশোধ", "Paid per 100 claims"], v: (p) => p.ratio, show: (p) => n(p.ratio), best: "high" },
  ];
  const wins = plans.map((p) => rows.filter((r) => { const vals = plans.map(r.v); const b = r.best === "low" ? Math.min(...vals) : Math.max(...vals); return r.v(p) === b && new Set(vals).size > 1; }).length);
  const top = plans[wins.indexOf(Math.max(...wins))];
  return (
    <Sheet onClose={onClose} icon="scale" tone="blue" title={t("প্ল্যান তুলনা", "Compare plans")} sub={t("সবুজ = এই সারিতে সবচেয়ে ভালো, লাল = সবচেয়ে খারাপ", "Green = best in the row, red = worst")}>
      <div style={{ overflowX: "auto", marginBottom: 12 }}>
        <table className="cmp">
          <thead>
            <tr>
              <td />
              {plans.map((p) => <td key={p.id}><button onClick={() => onOpen(p)}>{tt(p.name)}</button></td>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const vals = plans.map(r.v);
              const best = r.best === "low" ? Math.min(...vals) : Math.max(...vals);
              const worst = r.best === "low" ? Math.max(...vals) : Math.min(...vals);
              const same = new Set(vals).size === 1;
              return (
                <tr key={i}>
                  <td>{tt(r.l)}</td>
                  {plans.map((p) => {
                    const v = r.v(p);
                    return <td key={p.id} style={{ color: same ? undefined : v === best ? "var(--g)" : v === worst ? "var(--r)" : undefined }}>{r.show(p)}</td>;
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="card" style={{ margin: "0 0 12px", background: "var(--gd)", borderColor: "rgba(34,211,155,.35)", fontSize: 13.5 }}>
        <b>{t("সবচেয়ে বেশি সারিতে এগিয়ে: ", "Ahead in the most rows: ")}{tt(top.name)}</b>
        <div className="muted small" style={{ marginTop: 2 }}>{t("তবে আপনার দরকার আগে দেখুন: প্রসব, বয়স্ক বাবা-মা, বা কাছের ক্যাশলেস হাসপাতাল।", "Still check what you need first: childbirth, older parents, or a cashless hospital near you.")}</div>
      </div>
      <button className="btn o" onClick={onClose}>{t("বন্ধ করুন", "Close")}</button>
    </Sheet>
  );
}

/* ---------------- My policy ---------------- */

function MineTab({ policy, setPolicy, goClaims }: { policy: Policy | null; setPolicy: (p: Policy | null) => void; goClaims: () => void }) {
  const { t, n, money, tt } = useT();
  const fmt = useFmtDate();
  const toast = useToast();
  const [edit, setEdit] = useState(false);
  const [desk, setDesk] = useState(false);
  const [claim, setClaim] = useState<Claim | null>(null);

  if (!policy)
    return (
      <>
        <div className="card" style={{ marginTop: 0, textAlign: "center" }}>
          <I n="wallet" size={36} style={{ color: "var(--m)" }} />
          <div style={{ fontWeight: 700, marginTop: 6 }}>{t("এখনো কোনো পলিসি যোগ করেননি", "No policy added yet")}</div>
          <div className="small muted">{t("পলিসি যোগ করলে কার্ড, বাকি কভার, রিনিউয়ের তারিখ আর ক্যাশলেস হাসপাতাল এক জায়গায় দেখবেন।", "Add it to see your card, cover left, renewal date and cashless hospitals in one place.")}</div>
          <button className="btn g" style={{ marginTop: 12 }} onClick={() => setEdit(true)}><I n="plus" /> {t("আমার পলিসি যোগ করুন", "Add my policy")}</button>
          <button className="btn o sm" style={{ marginTop: 8 }} onClick={() => setPolicy(DEMO_POLICY)}>{t("ডেমো পলিসি দেখুন", "Show a demo policy")}</button>
        </div>
        {edit && <PolicySheet initial={null} onClose={() => setEdit(false)} onSave={(p) => { setPolicy(p); setEdit(false); toast(t("পলিসি সেভ হয়েছে, শুধু এই ফোনে", "Policy saved, on this phone only")); }} />}
      </>
    );

  const plan = planOf(policy);
  const insurer = plan ? tt(plan.insurer) : policy.insurer;
  const name = plan ? tt(plan.name) : policy.plan;
  const member = policy.member || (policy.demo ? t("ডেমো সদস্য", "Demo member") : readAccount()?.name ?? t("সদস্য", "Member"));
  const left = Math.max(0, policy.cover - policy.used);
  const daysLeft = -daysSince(policy.valid);
  const net = plan ? plan.net : [];

  return (
    <>
      <div className="card on-dark" style={{ marginTop: 0, background: "linear-gradient(135deg, #0f5a46, #0b2c3d 70%)", borderColor: "rgba(34,211,155,.45)", boxShadow: "0 14px 34px rgba(0,0,0,.35)" }}>
        <div className="row">
          <span style={{ flex: 1 }}><span className="small" style={{ opacity: 0.8 }}>{insurer}</span><b style={{ display: "block", fontSize: 18 }}>{name}</b></span>
          {plan && <span className="chip" style={{ background: "rgba(255,255,255,.14)", color: "#fff" }}><I n="shieldok" size={12} /> {t("ক্যাশলেস", "Cashless")}</span>}
        </div>
        <div style={{ fontFamily: "ui-monospace, monospace", fontSize: 18, letterSpacing: ".06em", margin: "14px 0 8px" }}>{policy.no || "····"}</div>
        <div className="row" style={{ fontSize: 12.5 }}>
          <span style={{ flex: 1 }}><span style={{ opacity: 0.7 }}>{t("সদস্য", "Member")}</span><b style={{ display: "block" }}>{member}{policy.people > 1 ? t(` + ${n(policy.people - 1)} জন`, ` + ${policy.people - 1}`) : ""}</b></span>
          <span style={{ textAlign: "right" }}><span style={{ opacity: 0.7 }}>{t("মেয়াদ", "Valid till")}</span><b style={{ display: "block" }}>{fmt(policy.valid)}</b></span>
        </div>
        {policy.demo && <div style={{ marginTop: 8 }}><span className="demo">{t("ডেমো পলিসি", "Demo policy")}</span></div>}
      </div>
      <div className="row" style={{ gap: 8, padding: "0 14px 12px" }}>
        <button className="btn g sm" style={{ flex: 1 }} onClick={() => setDesk(true)}><I n="qr" size={16} /> {t("হাসপাতালে দেখান", "Show at hospital")}</button>
        <button className="btn o sm" style={{ flex: 1 }} onClick={() => setEdit(true)}><I n="pencil" size={16} /> {t("বদলান", "Edit")}</button>
      </div>

      {daysLeft <= 30 && (
        <div className="card" style={{ borderColor: daysLeft < 0 ? "var(--r)" : "var(--a)", background: daysLeft < 0 ? "var(--rd)" : "var(--ad)" }}>
          <div className="row" style={{ alignItems: "flex-start" }}>
            <span className="ic tone-amber"><I n="bellring" size={18} /></span>
            <div style={{ flex: 1, fontSize: 13.5 }}>
              <b>{daysLeft < 0 ? t("পলিসির মেয়াদ শেষ", "Policy has expired") : t(`${n(daysLeft)} দিন পরে রিনিউ করতে হবে`, `Renew in ${daysLeft} days`)}</b>
              <div className="muted">{t("মেয়াদ পেরোলে অপেক্ষার সময় আবার শুরু হতে পারে। সময়মতো রিনিউ করুন।", "If it lapses, waiting periods can start again. Renew on time.")}</div>
            </div>
          </div>
          <button className="btn o sm" style={{ marginTop: 10 }} onClick={() => toast(t("bKash, Nagad বা কার্ডে রিনিউ (ডেমো)", "Renew by bKash, Nagad or card (demo)"))}><I n="wallet" size={16} /> {t("রিনিউ করুন", "Renew now")}</button>
        </div>
      )}

      <div className="card">
        <div className="row"><b style={{ flex: 1 }}>{t("এই বছরের কভার", "This year's cover")}</b><span className="small muted">{money(policy.cover)}</span></div>
        <div style={{ height: 10, borderRadius: 9, background: "var(--s3)", margin: "10px 0 6px", overflow: "hidden" }}>
          <div style={{ width: `${Math.min(100, (policy.used / Math.max(policy.cover, 1)) * 100)}%`, height: "100%", background: "var(--a)", borderRadius: 9 }} />
        </div>
        <div className="row small"><span style={{ flex: 1 }}>{t("খরচ হয়েছে ", "Used ")}<b>{money(policy.used)}</b></span><span>{t("বাকি ", "Left ")}<b style={{ color: "var(--g)" }}>{money(left)}</b></span></div>
        {plan && plan.copay > 0 && <div className="small muted" style={{ marginTop: 6 }}>{t(`প্রতিটা বিলের ${n(plan.copay)}% আপনাকে দিতে হবে (কো-পে)।`, `You pay ${plan.copay}% of each bill yourself (co-pay).`)}</div>}
      </div>

      {net.length > 0 && (
        <>
          <Section>{t("আপনার ক্যাশলেস হাসপাতাল", "Your cashless hospitals")}</Section>
          <div className="card" style={{ marginTop: 0, padding: "4px 14px" }}>
            {net.map((id, i) => { const h = NET_HOSPS.find((x) => x.id === id)!; return (
              <div key={id} className="row" style={{ padding: "9px 0", borderBottom: i < net.length - 1 ? "1px solid var(--line)" : "none" }}>
                <I n="hospital" size={16} style={{ color: "var(--g)" }} />
                <span style={{ flex: 1, fontSize: 13.5 }}>{tt(h.name)}<span className="small muted" style={{ display: "block" }}>{tt(h.city)}</span></span>
                <span className="chip" style={{ fontSize: 10.5 }}>{t("ক্যাশলেস", "Cashless")}</span>
              </div>
            ); })}
          </div>
        </>
      )}

      <Section>{t("ক্লেইমের হিসাব", "Claims")}</Section>
      <div className="dir-list">
        {policy.claims.map((c) => (
          <button key={c.no} className={"dept-row dir-row tone-" + (c.status === "paid" ? "green" : "amber")} onClick={() => setClaim(c)}>
            <span className="ic"><I n="file" size={18} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="row" style={{ gap: 6 }}><b style={{ flex: 1 }}>{c.what === "dengue" ? t("ডেঙ্গুতে ভর্তি, ৩ দিন", "Dengue admission, 3 days") : c.what}</b><span className={c.status === "paid" ? "chip" : "chip a"} style={{ fontSize: 10.5 }}>{tt(STEPS.find((s) => s.id === c.status)!.l)}</span></div>
              <div className="small" style={{ color: "var(--tc)" }}>{tt(hospL(c.hosp))} · {fmt(c.date)}</div>
              <div className="dir-meta"><span>{t("বিল ", "Bill ")}{money(c.amount)}</span>{c.paid !== undefined && <span>{t("পেয়েছেন ", "Paid ")}<b style={{ color: "var(--g)" }}>{money(c.paid)}</b></span>}<span>{c.no}</span></div>
            </div>
          </button>
        ))}
      </div>
      {policy.claims.length === 0 && <div className="muted small" style={{ textAlign: "center", padding: 10 }}>{t("এখনো কোনো ক্লেইম নেই", "No claims yet")}</div>}
      <div style={{ padding: "0 14px 12px" }}><button className="btn o sm" onClick={goClaims}><I n="plus" size={16} /> {t("নতুন ক্লেইম", "New claim")}</button></div>
      {plan && <div style={{ padding: "0 14px 12px" }}><DemoCall num={plan.phone} /></div>}
      <div style={{ padding: "0 14px 12px" }}><button className="btn o sm" onClick={() => setPolicy(null)}><I n="trash" size={16} /> {t("এই ফোন থেকে পলিসি সরান", "Remove the policy from this phone")}</button></div>

      {edit && <PolicySheet initial={policy} onClose={() => setEdit(false)} onSave={(p) => { setPolicy(p); setEdit(false); toast(t("পলিসি সেভ হয়েছে, শুধু এই ফোনে", "Policy saved, on this phone only")); }} />}
      {desk && (
        <Sheet onClose={() => setDesk(false)} icon="qr" tone="green" title={t("বিমা ডেস্কে দেখান", "Show at the insurance desk")} sub={name}>
          <div style={{ display: "grid", placeItems: "center", padding: 18, borderRadius: 18, background: "#fff", color: "#0b1512", marginBottom: 12 }}>
            <I n="qr" size={150} stroke={1.4} />
            <div style={{ fontFamily: "ui-monospace, monospace", fontSize: 20, fontWeight: 800, letterSpacing: ".06em", marginTop: 6 }}>{policy.no || "····"}</div>
            <div style={{ fontSize: 13 }}>{member} · {t("মেয়াদ", "Valid till")} {fmt(policy.valid)}</div>
          </div>
          <ol className="info-list" style={{ marginBottom: 12 }}>
            <li>{t("হাসপাতালের ইন্স্যুরেন্স ডেস্কে এই কার্ড আর NID দেখান।", "Show this card and your NID at the hospital's insurance desk.")}</li>
            <li>{t("হাসপাতাল বিমা কোম্পানির কাছে অনুমোদন চাইবে (সাধারণত কয়েক ঘণ্টা)।", "The hospital asks the insurer for approval (usually a few hours).")}</li>
            <li>{t("ছুটির সময় শুধু কভারের বাইরের অংশ দেবেন।", "At discharge you pay only what is not covered.")}</li>
          </ol>
          <div className="small muted" style={{ textAlign: "center" }}>{t("জরুরি হলে আগে চিকিৎসা, কাগজ পরে।", "In an emergency, treatment first, papers later.")}</div>
        </Sheet>
      )}
      {claim && <ClaimStatus c={claim} onClose={() => setClaim(null)} />}
    </>
  );
}

function PolicySheet({ initial, onClose, onSave }: { initial: Policy | null; onClose: () => void; onSave: (p: Policy) => void }) {
  const { t, n, tt } = useT();
  const [cam, setCam] = useState(false);
  const [planId, setPlanId] = useState(initial?.demo ? "" : initial?.planId ?? "");
  const [insurer, setInsurer] = useState(initial && !initial.demo ? initial.insurer : "");
  const [plan, setPlan] = useState(initial && !initial.demo ? initial.plan : "");
  const [no, setNo] = useState(initial && !initial.demo ? initial.no : "");
  const [valid, setValid] = useState(initial && !initial.demo ? initial.valid : isoDay(365));
  const [cover, setCover] = useState(initial && !initial.demo ? String(initial.cover) : "");
  const [people, setPeople] = useState(initial && !initial.demo ? initial.people : 1);
  const [scanned, setScanned] = useState(false);
  const [tried, setTried] = useState(false);
  const chosen = PLANS.find((p) => p.id === planId);
  const ok = no.trim().length >= 4 && !!valid && (chosen || (insurer.trim() && plan.trim())) && Number(cover) > 0;

  if (cam)
    return (
      <div className="sheet" role="dialog" style={{ maxHeight: "92%", overflowY: "auto", padding: 0 }}>
        <CameraCapture hint={t("বিমা কার্ড ফ্রেমে রাখুন", "Fit the insurance card in the frame")} onCancel={() => setCam(false)}
          onCapture={() => { setCam(false); setScanned(true); setPlanId("p3"); setNo("KT-HT-2026-552190"); setValid(isoDay(240)); setCover("400000"); setPeople(3); }}
          demo={<div style={{ display: "grid", placeItems: "center", height: "100%", color: "var(--m)" }}><I n="wallet" size={64} /></div>} />
      </div>
    );

  const save = () => {
    setTried(true);
    if (!ok) return;
    onSave({ planId: chosen?.id, insurer: chosen ? "" : insurer.trim(), plan: chosen ? "" : plan.trim(), no: no.trim().toUpperCase(), member: readAccount()?.name ?? "", valid, cover: Number(cover), used: initial && !initial.demo ? initial.used : 0, people, claims: initial && !initial.demo ? initial.claims : [] });
  };

  return (
    <Sheet onClose={onClose} icon="wallet" tone="green" title={t("আমার পলিসি", "My policy")} sub={t("শুধু এই ফোনে থাকবে", "Kept on this phone only")}>
      <button className="btn o sm" style={{ marginBottom: 8 }} onClick={() => setCam(true)}><I n="scantext" size={16} /> {t("কার্ডের ছবি থেকে পূরণ করুন", "Fill from a photo of the card")}</button>
      {scanned && <div className="demo-note" style={{ margin: "0 0 10px" }}><I n="info" size={15} /><span>{t("ডেমো স্ক্যান: নমুনা তথ্য বসানো হয়েছে, মিলিয়ে দেখুন।", "Demo scan: sample details filled in, please check them.")}</span></div>}
      <div className="field">
        <label htmlFor="ip">{t("প্ল্যান", "Plan")}</label>
        <select id="ip" value={planId} onChange={(e) => { setPlanId(e.target.value); const p = PLANS.find((x) => x.id === e.target.value); if (p) setCover(String(p.cover)); }}>
          <option value="">{t("তালিকায় নেই, নিজে লিখব", "Not listed, I will type it")}</option>
          {PLANS.map((p) => <option key={p.id} value={p.id}>{tt(p.insurer)}: {tt(p.name)}</option>)}
        </select>
      </div>
      {!chosen && (
        <>
          <div className="field"><label htmlFor="ii">{t("বিমা কোম্পানি", "Insurer")}</label><input id="ii" value={insurer} onChange={(e) => setInsurer(e.target.value)} /></div>
          <div className="field"><label htmlFor="in">{t("প্ল্যানের নাম", "Plan name")}</label><input id="in" value={plan} onChange={(e) => setPlan(e.target.value)} /></div>
        </>
      )}
      <div className="field">
        <label htmlFor="ino">{t("পলিসি নম্বর", "Policy number")}</label>
        <input id="ino" value={no} onChange={(e) => setNo(e.target.value)} style={{ fontFamily: "ui-monospace, monospace" }} />
      </div>
      <div className="row" style={{ gap: 8 }}>
        <div className="field" style={{ flex: 1 }}><label htmlFor="iv">{t("মেয়াদ শেষ", "Valid till")}</label><input id="iv" type="date" value={valid} onChange={(e) => setValid(e.target.value)} /></div>
        <div className="field" style={{ flex: 1 }}><label htmlFor="ic">{t("কভার (৳)", "Cover (Tk)")}</label><input id="ic" inputMode="numeric" value={cover} onChange={(e) => setCover(e.target.value.replace(/\D/g, "").slice(0, 8))} /></div>
      </div>
      <div className="row" style={{ marginBottom: 12 }}>
        <span className="small muted" style={{ flex: 1 }}>{t("কতজন কভারে", "People covered")}</span>
        <div className="stepper"><button onClick={() => setPeople(Math.max(1, people - 1))} aria-label={t("কমান", "Less")}>−</button><b style={{ minWidth: 28, textAlign: "center" }}>{n(people)}</b><button onClick={() => setPeople(Math.min(8, people + 1))} aria-label={t("বাড়ান", "More")}>+</button></div>
      </div>
      {tried && !ok && <div className="err small" style={{ color: "var(--r)", marginBottom: 8 }}>{t("প্ল্যান, পলিসি নম্বর, মেয়াদ আর কভার দিন", "Fill in the plan, policy number, valid date and cover")}</div>}
      <button className="btn g" onClick={save}><I n="check" /> {t("সেভ করুন", "Save")}</button>
    </Sheet>
  );
}

function ClaimStatus({ c, onClose }: { c: Claim; onClose: () => void }) {
  const { t, money, tt } = useT();
  const fmt = useFmtDate();
  const at = STEPS.findIndex((s) => s.id === c.status);
  const when = [0, 2, Math.max(3, c.days - 2), c.days];
  return (
    <Sheet onClose={onClose} icon="file" tone={c.status === "paid" ? "green" : "amber"} title={c.no} sub={`${tt(hospL(c.hosp))} · ${c.cashless ? t("ক্যাশলেস", "Cashless") : t("রিইমবার্সমেন্ট", "Reimbursement")}`}>
      <div className="card" style={{ margin: "0 0 12px", background: "var(--s2)", padding: "4px 14px" }}>
        {STEPS.map((s, i) => (
          <div key={s.id} className="row" style={{ padding: "10px 0", borderBottom: i < 3 ? "1px solid var(--line)" : "none" }}>
            <span className={"box" + (i <= at ? " on" : "")}>{i <= at && <I n="check" size={14} />}</span>
            <span style={{ flex: 1, fontWeight: i === at ? 700 : 500, color: i > at ? "var(--m)" : undefined }}>{tt(s.l)}</span>
            <span className="small muted">{i <= at ? fmt(isoDay(when[i], c.date), false) : t("আনুমানিক ", "Expected ") + fmt(isoDay(when[i], c.date), false)}</span>
          </div>
        ))}
      </div>
      <KV rows={[
        [t("বিল", "Bill"), money(c.amount)],
        ...(c.paid !== undefined ? [[t("পেয়েছেন", "Paid to you"), money(c.paid)] as [string, string], [t("নিজে দিয়েছেন (কো-পে)", "You paid (co-pay)"), money(c.amount - c.paid)] as [string, string]] : []),
      ]} />
      <div className="small muted">{t("ক্লেইম বাতিল হলে কারণ লিখিত চান। বিমা কোম্পানিতে অভিযোগ করুন, তারপর নিয়ন্ত্রক সংস্থা IDRA তে।", "If a claim is refused, ask for the reason in writing. Complain to the insurer, then to the regulator, IDRA.")}</div>
    </Sheet>
  );
}

/* ---------------- Claims ---------------- */

function ClaimsTab({ policy, setPolicy, goMine }: { policy: Policy | null; setPolicy: (p: Policy | null) => void; goMine: () => void }) {
  const { t, tt } = useT();
  const [docs, setDocs] = useState<Record<number, boolean>>({});
  const [start, setStart] = useState(false);
  const [made, setMade] = useState<Claim | null>(null);
  const plan = policy ? planOf(policy) : undefined;

  const Steps = ({ items }: { items: L[] }) => (
    <ol style={{ margin: "8px 0 0", padding: 0, listStyle: "none" }}>
      {items.map((s, i) => (
        <li key={i} className="row" style={{ alignItems: "flex-start", gap: 10, padding: "5px 0", fontSize: 13.5 }}>
          <span style={{ width: 24, height: 24, borderRadius: 12, display: "grid", placeItems: "center", background: "var(--gd)", color: "var(--g)", fontWeight: 800, fontSize: 12, flexShrink: 0 }}>{i + 1}</span>
          <span>{tt(s)}</span>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <div className="card" style={{ marginTop: 0, borderColor: "var(--a)", background: "var(--ad)", fontSize: 13.5 }}>
        <b><I n="warn" size={15} /> {t("জরুরি ভর্তি হলে", "After an emergency admission")}</b>
        <div>{t("আগে চিকিৎসা। ২৪ ঘণ্টার মধ্যে বিমা কোম্পানিকে জানান, না হলে ক্লেইম আটকে যেতে পারে।", "Treatment comes first. Tell the insurer within 24 hours, or the claim may be held up.")}</div>
      </div>

      <div className="card">
        <div className="row"><span className="ic tone-green"><I n="hospital" size={18} /></span><b style={{ flex: 1 }}>{t("ক্যাশলেস (নেটওয়ার্ক হাসপাতালে)", "Cashless (at a network hospital)")}</b></div>
        <Steps items={[
          ["ভর্তির সময় ইন্স্যুরেন্স ডেস্কে কার্ড আর NID দেখান", "At admission show your card and NID at the insurance desk"],
          ["হাসপাতাল বিমা কোম্পানির কাছে অনুমোদন চায়", "The hospital asks the insurer for approval"],
          ["চিকিৎসা চলে, বিল সরাসরি বিমা কোম্পানিতে যায়", "Treatment goes on and the bill goes straight to the insurer"],
          ["ছুটিতে শুধু কো-পে আর কভারের বাইরের অংশ দেন", "At discharge you pay only the co-pay and anything not covered"],
        ]} />
      </div>
      <div className="card">
        <div className="row"><span className="ic tone-blue"><I n="wallet" size={18} /></span><b style={{ flex: 1 }}>{t("রিইমবার্সমেন্ট (অন্য হাসপাতালে)", "Reimbursement (at any other hospital)")}</b></div>
        <Steps items={[
          ["নিজে বিল দিন, সব আসল রসিদ রাখুন", "Pay the bill yourself and keep every original receipt"],
          ["ছুটির ৩০ দিনের মধ্যে কাগজসহ ক্লেইম জমা দিন", "Send the claim with papers within 30 days of discharge"],
          ["বিমা কোম্পানি কাগজ দেখে, দরকার হলে প্রশ্ন করে", "The insurer checks the papers and may ask questions"],
          ["টাকা bKash, Nagad বা ব্যাংকে আসে", "Money arrives by bKash, Nagad or bank"],
        ]} />
      </div>

      <Section>{t("যে কাগজ লাগবে", "Papers you need")}</Section>
      <div className="card" style={{ marginTop: 0, padding: "0 14px" }}>
        {CLAIM_DOCS.map((d, i) => (
          <button key={i} className="check-row" onClick={() => setDocs({ ...docs, [i]: !docs[i] })} aria-pressed={!!docs[i]}>
            <span className={"box" + (docs[i] ? " on" : "")}>{docs[i] && <I n="check" size={14} />}</span>{tt(d)}
          </button>
        ))}
      </div>
      <div style={{ padding: "0 14px 12px" }}><Link href="/vault/" className="btn o sm"><I n="folder" size={16} /> {t("বিল ও রিপোর্ট হেলথ ভল্টে রাখুন", "Keep bills and reports in the Health Vault")}</Link></div>

      <div style={{ padding: "0 14px 12px" }}>
        {policy ? (
          <button className="btn g" onClick={() => setStart(true)}><I n="file" /> {t("নতুন ক্লেইম শুরু করুন", "Start a new claim")}</button>
        ) : (
          <button className="btn g" onClick={goMine}><I n="plus" /> {t("আগে পলিসি যোগ করুন", "Add your policy first")}</button>
        )}
      </div>

      {start && policy && <ClaimSheet plan={plan} onClose={() => setStart(false)} onSubmit={(c) => { setPolicy({ ...policy, claims: [c, ...policy.claims] }); setStart(false); setMade(c); }} />}
      {made && <ClaimStatus c={made} onClose={() => setMade(null)} />}
    </>
  );
}

function ClaimSheet({ plan, onClose, onSubmit }: { plan?: Plan; onClose: () => void; onSubmit: (c: Claim) => void }) {
  const { t, tt } = useT();
  const [hosp, setHosp] = useState(plan?.net[0] ?? "h1");
  const [date, setDate] = useState(isoDay(-2));
  const [amount, setAmount] = useState("");
  const [what, setWhat] = useState("");
  const [vault, setVault] = useState(true);
  const [tried, setTried] = useState(false);
  const cashless = !!plan?.net.includes(hosp);
  const ok = Number(amount) > 0 && what.trim().length > 2 && daysSince(date) >= 0;
  const submit = () => {
    setTried(true);
    if (!ok) return;
    onSubmit({ no: "CLM-" + new Date().getFullYear() + "-" + String(1000 + (Number(amount) % 9000)).padStart(4, "0"), hosp, what: what.trim(), date: isoDay(), amount: Number(amount), status: "submitted", cashless, days: plan?.claimDays ?? 10 });
  };
  return (
    <Sheet onClose={onClose} icon="file" tone="green" title={t("নতুন ক্লেইম", "New claim")} sub={t("ডেমো: কিছুই পাঠানো হবে না", "Demo: nothing is sent")}>
      <div className="field">
        <label htmlFor="ch">{t("হাসপাতাল", "Hospital")}</label>
        <select id="ch" value={hosp} onChange={(e) => setHosp(e.target.value)}>
          {NET_HOSPS.map((h) => <option key={h.id} value={h.id}>{tt(h.name)}, {tt(h.city)}{plan?.net.includes(h.id) ? t(" (ক্যাশলেস)", " (cashless)") : ""}</option>)}
        </select>
        <div className="small" style={{ marginTop: 4, color: cashless ? "var(--g)" : "var(--a)" }}>{cashless ? t("এখানে ক্যাশলেস, বিল সরাসরি বিমা কোম্পানি দেবে।", "Cashless here: the insurer pays the bill directly.") : t("এখানে রিইমবার্সমেন্ট: নিজে দিয়ে পরে টাকা ফেরত।", "Reimbursement here: pay first, get it back later.")}</div>
      </div>
      <div className="field"><label htmlFor="cw">{t("কী চিকিৎসা", "What treatment")}</label><input id="cw" value={what} onChange={(e) => setWhat(e.target.value)} placeholder={t("যেমন: অ্যাপেন্ডিক্স অপারেশন, ২ দিন ভর্তি", "For example: appendix surgery, 2 days in hospital")} /></div>
      <div className="row" style={{ gap: 8 }}>
        <div className="field" style={{ flex: 1 }}><label htmlFor="cd">{t("ভর্তির তারিখ", "Admitted on")}</label><input id="cd" type="date" value={date} max={isoDay()} onChange={(e) => setDate(e.target.value)} /></div>
        <div className="field" style={{ flex: 1 }}><label htmlFor="ca">{t("মোট বিল (৳)", "Total bill (Tk)")}</label><input id="ca" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").slice(0, 8))} /></div>
      </div>
      <button className="check-row" onClick={() => setVault(!vault)} aria-pressed={vault} style={{ marginBottom: 8 }}>
        <span className={"box" + (vault ? " on" : "")}>{vault && <I n="check" size={14} />}</span>{t("বিল ও রিপোর্ট হেলথ ভল্ট থেকে যোগ করুন", "Attach bills and reports from the Health Vault")}
      </button>
      {tried && !ok && <div className="err small" style={{ color: "var(--r)", marginBottom: 8 }}>{t("চিকিৎসা আর বিলের অঙ্ক লিখুন", "Enter the treatment and the bill amount")}</div>}
      <button className="btn g" onClick={submit}><I n="send" /> {t("ক্লেইম জমা দিন", "Submit claim")}</button>
    </Sheet>
  );
}
