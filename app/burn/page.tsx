"use client";

/* Emergency Burn Unit: live-style bed availability at burn units, burn and plastic surgeons with numbers,
   a pop-up bar at the top with on-the-spot burn first aid, and the ambulance line.
   Beds and people are demo data; the "live" numbers are simulated in the browser. First aid follows IFRC and WHO. */

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Disclaimer, EmergencyCalls, Phone, TopBack, useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { BurnLogo } from "@/components/BurnLogo";
import { DemoCall, DemoNote, Empty, KV, Sheet, todayIdx, useT, type L } from "@/components/Dir";
import { BURN_DOCS, BURN_UNITS, type BurnDoc, type BurnUnit } from "@/lib/demo";
import { LocationChip } from "@/components/LocationPicker";
import { locLabels, roadKm, useLocation } from "@/lib/location";

const STEPS: { icon: string; l: L }[] = [
  { icon: "flame", l: ["আগুন বা গরম জিনিস থেকে সরান। কাপড়ে আগুন লাগলে থামুন, শুয়ে পড়ুন, গড়াগড়ি দিন।", "Move away from the heat. Clothes on fire: stop, drop and roll."] },
  { icon: "zap", l: ["বিদ্যুতে পুড়লে আগে মেইন সুইচ বন্ধ করুন। কেমিক্যাল হলে প্রচুর পানি দিয়ে ধুয়ে ফেলুন।", "Electric burn: switch off the power first. Chemical burn: rinse with plenty of water."] },
  { icon: "water", l: ["পোড়া জায়গা ২০ মিনিট ঠান্ডা (বরফ নয়) পরিষ্কার চলমান পানির নিচে রাখুন।", "Cool the burn under cool (not ice-cold) clean running water for 20 minutes."] },
  { icon: "hand", l: ["ফুলে যাওয়ার আগে আংটি, চুড়ি, ঘড়ি খুলুন। চামড়ায় লেগে থাকা কাপড় টানবেন না।", "Remove rings, bangles and watches before swelling. Do not pull off stuck clothing."] },
  { icon: "bandage", l: ["পরিষ্কার পলিথিন বা পাতলা পরিষ্কার কাপড় দিয়ে আলতো করে ঢাকুন।", "Cover loosely with clean cling film or a thin clean cloth."] },
  { icon: "ban", l: ["টুথপেস্ট, ডিম, তেল, বরফ বা মলম নয়। ফোসকা ফাটাবেন না।", "No toothpaste, egg, oil, ice or creams. Do not burst blisters."] },
  { icon: "phone", l: ["বড় পোড়া, মুখ, হাত বা যৌনাঙ্গে পোড়া, শিশু বা বয়স্ক হলে এখনই ৯৯৯ এ কল করুন।", "Big burn, face, hands or genitals, a child or older person: call 999 now."] },
];
const RED: L[] = [
  ["হাতের তালুর চেয়ে বড় জায়গা পুড়েছে", "Burn bigger than the person's palm"],
  ["মুখ, গলা, হাত, পা, যৌনাঙ্গ বা গিঁটে পোড়া", "Face, neck, hands, feet, genitals or joints burned"],
  ["বিদ্যুৎ বা কেমিক্যালে পোড়া", "Electrical or chemical burn"],
  ["ধোঁয়ায় শ্বাসকষ্ট, কাশি বা গলা ভাঙা", "Trouble breathing, cough or hoarse voice after smoke"],
  ["চামড়া সাদা, শক্ত বা কালো হয়ে গেছে", "Skin is white, leathery or charred"],
  ["শিশু, বয়স্ক বা গর্ভবতী", "A child, an older person or a pregnant woman"],
];

type Free = { ward: number; icu: number; hdu: number };
const initFree = () => Object.fromEntries(BURN_UNITS.map((u) => [u.id, { ward: u.ward[0], icu: u.icu[0], hdu: u.hdu[0] }])) as Record<string, Free>;

export default function BurnPage() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function FirstAidBar({ onClose }: { onClose: () => void }) {
  const { t, n, tt } = useT();
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => setI((x) => (x + 1) % STEPS.length), 4500);
    return () => clearInterval(id);
  }, [auto]);
  const go = (d: number) => { setAuto(false); setI((x) => (x + d + STEPS.length) % STEPS.length); };
  const s = STEPS[i];
  return (
    <div className="burn-pop" role="region" aria-label={t("পোড়ার প্রাথমিক চিকিৎসা", "Burn first aid")}>
      <div className="row" style={{ gap: 8, marginBottom: 6 }}>
        <span className="chip solid-r" style={{ fontSize: 11 }}><I n="flame" size={12} /> {t("পুড়ে গেছে? এখনই করুন", "Burned? Do this now")}</span>
        <span className="small" style={{ color: "#ffd2b8" }}>{n(i + 1)}/{n(STEPS.length)}</span>
        <div className="sp" />
        <button className="pop-x" onClick={onClose} aria-label={t("বন্ধ করুন", "Close")}><I n="x" size={16} /></button>
      </div>
      <div className="row" style={{ alignItems: "flex-start", gap: 10 }} key={i}>
        <span className="pop-ic"><I n={s.icon} size={20} /></span>
        <div className="fade-in" style={{ flex: 1, fontSize: 14, lineHeight: 1.4, fontWeight: 600, minHeight: 40 }}>{tt(s.l)}</div>
      </div>
      <div className="row" style={{ gap: 6, marginTop: 8 }}>
        <button className="pop-nav" onClick={() => go(-1)} aria-label={t("আগের ধাপ", "Previous step")}>‹</button>
        <div className="pop-dots">{STEPS.map((_, k) => <i key={k} className={k === i ? "on" : ""} />)}</div>
        <button className="pop-nav" onClick={() => go(1)} aria-label={t("পরের ধাপ", "Next step")}>›</button>
        <div className="sp" />
        <Link href="/first-aid/?g=burn" className="pop-link">{t("পুরো গাইড", "Full guide")} <I n="chevron" size={14} /></Link>
      </div>
    </div>
  );
}

function Body() {
  const { t, n, tt } = useT();
  const [tab, setTab] = useState<"units" | "docs">("units");
  const { loc } = useLocation();
  const div = loc.d;
  const here = locLabels(loc);
  const kmOf = (u: BurnUnit) => roadKm(loc, u.div, u.km);
  const [icuOnly, setIcuOnly] = useState(false);
  const [kids, setKids] = useState(false);
  const [free, setFree] = useState<Record<string, Free>>(initFree);
  const [ago, setAgo] = useState(0);
  const [bar, setBar] = useState(true);
  const [open, setOpen] = useState<BurnUnit | null>(null);

  /* simulated live updates: every few seconds one unit gains or loses a bed */
  useEffect(() => {
    const tick = setInterval(() => setAgo((a) => a + 1), 1000);
    const live = setInterval(() => {
      setFree((f) => {
        const u = BURN_UNITS[Math.floor(Math.random() * BURN_UNITS.length)];
        const k = (["ward", "icu", "hdu"] as const)[Math.floor(Math.random() * 3)];
        const total = u[k][1];
        const cur = f[u.id][k];
        const next = Math.max(0, Math.min(total, cur + (Math.random() < 0.5 ? -1 : 1)));
        return { ...f, [u.id]: { ...f[u.id], [k]: next } };
      });
      setAgo(0);
    }, 7000);
    return () => { clearInterval(tick); clearInterval(live); };
  }, []);

  const units = useMemo(() => BURN_UNITS.filter((u) => u.div === div && (!icuOnly || free[u.id].icu > 0) && (!kids || u.kids))
    .sort((a, b) => Number(free[b.id].ward + free[b.id].icu > 0) - Number(free[a.id].ward + free[a.id].icu > 0) || a.km - b.km), [div, icuOnly, kids, free]);
  const far = units.length > 0 && kmOf(units[0]) > 40;
  const nearFree = units.reduce((s, u) => s + free[u.id].ward, 0);
  const totWard = BURN_UNITS.reduce((s, u) => s + free[u.id].ward, 0);
  const totIcu = BURN_UNITS.reduce((s, u) => s + free[u.id].icu, 0);

  return (
    <>
      {bar && <FirstAidBar onClose={() => setBar(false)} />}
      <TopBack title={t("জরুরি বার্ন ইউনিট", "Emergency burn unit")} right={!bar ? <button className="btn r sm" style={{ width: "auto", paddingInline: 12 }} onClick={() => setBar(true)}><I n="firstaid" size={16} /> {t("প্রাথমিক চিকিৎসা", "First aid")}</button> : undefined} />

      <div className="card burn-hero">
        <div className="row">
          <BurnLogo size={58} />
          <div style={{ flex: 1 }}>
            <div className="row small" style={{ gap: 6, color: "var(--warm-t)", fontWeight: 700 }}><span className="live-dot" /> {t("লাইভ (ডেমো)", "Live (demo)")} · {ago < 3 ? t("এইমাত্র আপডেট", "updated just now") : t(`${n(ago)} সেকেন্ড আগে`, `${ago}s ago`)}</div>
            <div style={{ fontSize: 21, fontWeight: 800, lineHeight: 1.2 }}>{t(`সারা দেশে ${n(totWard)}টি বার্ন বেড খালি`, `${totWard} burn beds free nationwide`)}</div>
            <div className="small" style={{ color: "var(--warm-t)" }}>{t(`বার্ন আইসিইউ খালি: ${n(totIcu)}টি`, `Burn ICU beds free: ${totIcu}`)} · <I n="pin" size={12} /> {tt(here.short)}</div>
          </div>
        </div>
      </div>

      <LocationChip label={t("কোথা থেকে খুঁজছেন", "Searching near")} sheetSub={t("এই জায়গার কাছের বার্ন ইউনিট ও বিশেষজ্ঞ দেখাবে", "Shows burn units and specialists near this place")} />
      <div className="card redcard">
        <div className="row" style={{ marginBottom: 8 }}><span className="ic tone-red"><I n="warn" size={20} /></span><b style={{ flex: 1 }}>{t("এসব হলে সরাসরি বার্ন ইউনিটে নিন", "Go straight to a burn unit if")}</b></div>
        <ul className="info-list">{RED.map((r) => <li key={r[1]}>{tt(r)}</li>)}</ul>
      </div>
      <EmergencyCalls />
      <div className="card" style={{ background: "linear-gradient(135deg, rgba(255,77,97,.12), rgba(var(--fade-rgb),.9))", borderColor: "rgba(255,77,97,.3)" }}>
        <div className="row" style={{ marginBottom: 10 }}>
          <span className="ic tone-red"><I n="ambulance" size={20} /></span>
          <div style={{ flex: 1 }}><b>{t("অ্যাম্বুলেন্স লাইন", "Ambulance line")}</b><div className="small muted">{t("৯৯৯ এ ফ্রি সরকারি অ্যাম্বুলেন্স, বা বার্ন রোগীর জন্য অক্সিজেনসহ অ্যাম্বুলেন্স", "Free government ambulance on 999, or an ambulance with oxygen for burn patients")}</div></div>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <a href="tel:999" className="btn r sm" style={{ flex: 1 }}><I n="siren" size={16} /> {t("৯৯৯", "999")}</a>
          <Link href="/ambulance/" className="btn o sm" style={{ flex: 1.4 }}><I n="ambulance" size={16} /> {t("কাছের অ্যাম্বুলেন্স", "Nearby ambulances")}</Link>
        </div>
      </div>

      <DemoNote what={["ডেমো ডেটা: বেডের সংখ্যা ব্রাউজারে বানানো, আসল নয়। হাসপাতাল ও ডাক্তারের নাম ও নম্বর বানানো।", "Demo data: bed counts are simulated in the browser, not real. Hospital and doctor names and numbers are made up."]} />

      <div className="row" style={{ padding: "0 14px 12px", gap: 8 }}>
        <button className={"btn sm " + (tab === "units" ? "g" : "o")} style={{ flex: 1 }} onClick={() => setTab("units")} aria-pressed={tab === "units"}><I n="bed" size={16} /> {t("খালি বেড", "Free beds")}</button>
        <button className={"btn sm " + (tab === "docs" ? "g" : "o")} style={{ flex: 1 }} onClick={() => setTab("docs")} aria-pressed={tab === "docs"}><I n="steth" size={16} /> {t("বিশেষজ্ঞ ডাক্তার", "Specialists")}</button>
      </div>

      {tab === "units" ? (
        <div className="fade-in">
          <div className="row" style={{ padding: "0 18px 10px", gap: 6 }}>
            <span className="small muted">{t(`${tt(here.div)} বিভাগে ${n(units.length)}টি ইউনিট · ${n(nearFree)}টি বেড খালি`, `${units.length} ${units.length === 1 ? "unit" : "units"} in ${tt(here.div)} · ${nearFree} ${nearFree === 1 ? "bed" : "beds"} free`)}</span>
            <div className="sp" />
            <button className={"pill" + (icuOnly ? " on" : "")} onClick={() => setIcuOnly(!icuOnly)} aria-pressed={icuOnly}>{t("আইসিইউ খালি", "ICU free")}</button>
            <button className={"pill" + (kids ? " on" : "")} onClick={() => setKids(!kids)} aria-pressed={kids}>{t("শিশু", "Children")}</button>
          </div>
          {far && <div className="demo-note" style={{ borderColor: "rgba(255,77,97,.45)", color: "var(--rose-t)", background: "rgba(255,77,97,.08)" }}><I n="warn" size={15} /><span>{t("কাছের বার্ন ইউনিট অনেক দূরে। আগে কাছের হাসপাতালে প্রাথমিক চিকিৎসা নিন, বড় পোড়ায় ৯৯৯ এ অ্যাম্বুলেন্স ডাকুন।", "The nearest burn unit is far. Get first care at the nearest hospital, and call 999 for an ambulance for big burns.")}</span></div>}
          <div className="dir-list">
            {units.map((u) => {
              const f = free[u.id];
              const full = f.ward + f.icu + f.hdu === 0;
              return (
                <div key={u.id} className={"dept-row dir-row " + (full ? "tone-slate" : "tone-amber")}>
                  <button className="row" style={{ flex: 1, minWidth: 0, textAlign: "left", alignItems: "flex-start", gap: 12 }} onClick={() => setOpen(u)}>
                    <span className="ic"><I n="bed" size={22} /></span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <b>{tt(u.name)}</b>
                      <div className="small muted">{u.govt ? t("সরকারি", "Government") : t("বেসরকারি", "Private")} · {tt(u.place)} · {t(`${tt(here.area)} থেকে ${n(kmOf(u))} কিমি`, `${kmOf(u)} km from ${tt(here.area)}`)}</div>
                      <div className="row" style={{ gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                        <BedChip label={t("ওয়ার্ড", "Ward")} v={f.ward} tot={u.ward[1]} />
                        <BedChip label={t("আইসিইউ", "ICU")} v={f.icu} tot={u.icu[1]} />
                        <BedChip label="HDU" v={f.hdu} tot={u.hdu[1]} />
                      </div>
                      <div className="dir-meta">
                        {u.plastic && <span><I n="steth" size={13} /> {t("প্লাস্টিক সার্জন আছেন", "Plastic surgeon")}</span>}
                        {u.kids && <span><I n="baby" size={13} /> {t("শিশু ভর্তি", "Takes children")}</span>}
                        <span><I n="phone" size={13} /> {n(u.phone)}</span>
                      </div>
                    </div>
                  </button>
                  <DemoCall num={u.phone} compact />
                </div>
              );
            })}
          </div>
          {units.length === 0 && <Empty />}
        </div>
      ) : (
        <Doctors div={div} area={tt(here.div)} />
      )}

      <Disclaimer source={["WHO পোড়া বিষয়ক তথ্য, IFRC প্রাথমিক চিকিৎসা নির্দেশিকা (২০২০), DGHS", "WHO burns fact sheet, IFRC First Aid Guidelines (2020), DGHS"]} />
      {open && <UnitSheet u={open} f={free[open.id]} km={kmOf(open)} from={tt(here.area)} onClose={() => setOpen(null)} />}
    </>
  );
}

function BedChip({ label, v, tot }: { label: string; v: number; tot: number }) {
  const { t, n } = useT();
  const cls = v === 0 ? "r" : v <= 2 ? "a" : "";
  return <span className={"chip " + cls} style={{ fontSize: 11 }}>{label} {v === 0 ? t("পূর্ণ", "full") : <>{n(v)}/{n(tot)}</>}</span>;
}

function Doctors({ div, area }: { div: number; area: string }) {
  const { t, n, tt, days } = useT();
  const [onCall, setOnCall] = useState(false);
  const [kids, setKids] = useState(false);
  const today = todayIdx();
  const inDiv = (d: BurnDoc) => BURN_UNITS.find((u) => u.id === d.unit)!.div === div;
  const local = BURN_DOCS.filter(inDiv);
  const pool = local.length ? local : BURN_DOCS;
  const list = pool.filter((d) => (!onCall || d.onCall) && (!kids || d.kids));
  const unitName = (d: BurnDoc) => tt(BURN_UNITS.find((u) => u.id === d.unit)!.name);
  return (
    <div className="fade-in">
      <div className="row" style={{ padding: "0 18px 10px", gap: 6 }}>
        <span className="small muted">{local.length ? t(`${area} বিভাগে ${n(list.length)} জন`, `${list.length} in ${area}`) : t(`${area} বিভাগে নেই, সারা দেশের ${n(list.length)} জন`, `None in ${area}, ${list.length} nationwide`)}</span>
        <div className="sp" />
        <button className={"pill" + (onCall ? " on" : "")} onClick={() => setOnCall(!onCall)} aria-pressed={onCall}>{t("এখন অন-কল", "On call now")}</button>
        <button className={"pill" + (kids ? " on" : "")} onClick={() => setKids(!kids)} aria-pressed={kids}>{t("শিশু", "Children")}</button>
      </div>
      <div className="dir-list">
        {list.map((d) => (
          <div key={d.id} className="dept-row dir-row tone-amber">
            <span className="ic"><I n={d.kids ? "baby" : "steth"} size={22} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="row" style={{ gap: 6, alignItems: "flex-start" }}>
                <b style={{ flex: 1 }}>{tt(d.name)}</b>
                {d.onCall && <span className="chip" style={{ fontSize: 10.5 }}>● {t("অন-কল", "On call")}</span>}
              </div>
              <div className="small muted">{d.deg}</div>
              <div className="small" style={{ color: "var(--tc)" }}>{unitName(d)}</div>
              <div className="dir-meta">
                <span><I n="calendar" size={13} /> {days(d.days)}{d.days.includes(today) && t(" (আজ আছেন)", " (in today)")}</span>
                <span><I n="clock" size={13} /> {tt(d.time)}</span>
              </div>
              <div className="dir-meta"><span><I n="phone" size={13} /> {n(d.phone)}</span></div>
            </div>
            <DemoCall num={d.phone} compact />
          </div>
        ))}
      </div>
      {list.length === 0 && <Empty />}
    </div>
  );
}

function UnitSheet({ u, f, km, from, onClose }: { u: BurnUnit; f: Free; km: number; from: string; onClose: () => void }) {
  const { t, n, tt } = useT();
  const toast = useToast();
  const docs = BURN_DOCS.filter((d) => d.unit === u.id);
  const Bar = ({ label, v, tot }: { label: string; v: number; tot: number }) => (
    <div style={{ marginBottom: 10 }}>
      <div className="row small"><span>{label}</span><div className="sp" /><b style={{ color: v === 0 ? "var(--r)" : "var(--g)" }}>{v === 0 ? t("পূর্ণ", "Full") : t(`${n(v)}টি খালি`, `${v} free`)}</b><span className="muted">&nbsp;/ {n(tot)}</span></div>
      <div style={{ height: 8, borderRadius: 9, background: "var(--s3)", overflow: "hidden", marginTop: 4 }}>
        <div style={{ width: `${Math.max(3, ((tot - v) / tot) * 100)}%`, height: "100%", background: v === 0 ? "var(--r)" : "linear-gradient(90deg,#ffb547,#ff6a3d)" }} />
      </div>
    </div>
  );
  return (
    <Sheet onClose={onClose} icon="bed" tone="amber" title={tt(u.name)} sub={`${u.govt ? t("সরকারি", "Government") : t("বেসরকারি", "Private")} · ${tt(u.place)}`}>
      <div className="card" style={{ margin: "0 0 12px", background: "var(--s2)", padding: 12 }}>
        <div className="row small" style={{ gap: 6, marginBottom: 8, color: "var(--warm-t)", fontWeight: 700 }}><span className="live-dot" /> {t("বেড অবস্থা (ডেমো, লাইভ ধাঁচে)", "Bed status (demo, live style)")}</div>
        <Bar label={t("বার্ন ওয়ার্ড", "Burn ward")} v={f.ward} tot={u.ward[1]} />
        <Bar label={t("বার্ন আইসিইউ", "Burn ICU")} v={f.icu} tot={u.icu[1]} />
        <Bar label={t("হাই ডিপেন্ডেন্সি (HDU)", "High dependency (HDU)")} v={f.hdu} tot={u.hdu[1]} />
      </div>
      <KV rows={[
        [t("দূরত্ব", "Distance"), t(`${from} থেকে ${n(km)} কিমি`, `${km} km from ${from}`)],
        [t("খরচ", "Cost"), tt(u.cost)],
        [t("শিশু ভর্তি", "Takes children"), u.kids ? t("হ্যাঁ", "Yes") : t("না", "No")],
        [t("প্লাস্টিক সার্জারি", "Plastic surgery"), u.plastic ? t("আছে", "Yes") : t("রেফার করে", "Refers out")],
        [t("সাথে নিন", "Bring"), t("রোগীর NID বা জন্ম নিবন্ধন, চলতি ওষুধ, একজন সঙ্গী", "Patient's NID or birth certificate, current medicines, one carer")],
      ]} />
      {docs.length > 0 && (
        <>
          <div className="small muted" style={{ marginBottom: 6 }}>{t("এখানকার বিশেষজ্ঞ", "Specialists here")}</div>
          {docs.map((d) => (
            <div key={d.id} className="row" style={{ padding: "6px 0", gap: 10 }}>
              <I n="steth" size={18} style={{ color: "var(--a)" }} />
              <div style={{ flex: 1 }}><b style={{ fontSize: 13.5 }}>{tt(d.name)}</b><div className="small muted">{tt(d.time)}</div></div>
              <DemoCall num={d.phone} compact />
            </div>
          ))}
        </>
      )}
      <button className="btn r" style={{ marginTop: 10 }} onClick={() => { toast(t("বার্ন ইউনিটকে জানানো হয়েছে (ডেমো)", "Burn unit alerted (demo)")); onClose(); }}><I n="siren" /> {t("আসছি, আগে জানিয়ে দিন", "Alert them we are coming")}</button>
      <div className="row" style={{ gap: 8, marginTop: 8 }}>
        <div style={{ flex: 1 }}><DemoCall num={u.phone} /></div>
        <Link href="/ambulance/" className="btn o sm" style={{ flex: 1 }}><I n="ambulance" size={16} /> {t("অ্যাম্বুলেন্স", "Ambulance")}</Link>
      </div>
    </Sheet>
  );
}
