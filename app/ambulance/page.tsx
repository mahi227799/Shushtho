"use client";

/* Ambulance: nearby ambulances that can be sent to the user, with phone numbers. 999 stays first. Demo data. */

import Link from "next/link";
import { useMemo, useState } from "react";
import { Disclaimer, EmergencyCalls, Phone, TopBack } from "@/components/Phone";
import { I } from "@/components/Icon";
import { DemoCall, DemoNote, Empty, KV, Pills, Sheet, useT, type L } from "@/components/Dir";
import { AMBS, AMB_TYPES, type Amb, type AmbType } from "@/lib/demo";

const TONE: Record<AmbType, string> = { ac: "blue", nonac: "slate", icu: "red", freezer: "purple" };
const DEST: { l: L; km: number }[] = [
  { l: ["কাছের হাসপাতাল", "Nearest hospital"], km: 3 },
  { l: ["ঢাকা মেডিকেল এলাকা", "Dhaka Medical area"], km: 9 },
  { l: ["ঢাকার বাইরে", "Outside Dhaka"], km: 60 },
];

export default function AmbulancePage() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n, money, tt } = useT();
  const [type, setType] = useState<AmbType | "all">("all");
  const [o2, setO2] = useState(false);
  const [open, setOpen] = useState<Amb | null>(null);
  const list = useMemo(() => AMBS.filter((a) => (type === "all" || a.type === type) && (!o2 || a.o2)).sort((a, b) => a.eta - b.eta), [type, o2]);
  const typeL = (a: Amb) => tt(AMB_TYPES.find((x) => x.id === a.type)!.l);

  return (
    <>
      <TopBack title={t("অ্যাম্বুলেন্স", "Ambulance")} back="/services/" />
      <div className="card redcard">
        <div className="row">
          <span className="ic tone-red"><I n="siren" size={20} /></span>
          <div style={{ flex: 1 }}>
            <b>{t("জীবন ঝুঁকিতে? আগে ৯৯৯", "Life at risk? Call 999 first")}</b>
            <div className="small muted">{t("৯৯৯ এ ফ্রি সরকারি অ্যাম্বুলেন্স ও ফায়ার সার্ভিস", "Free government ambulance and fire service on 999")}</div>
          </div>
        </div>
      </div>
      <EmergencyCalls />
      <DemoNote />

      <div className="row" style={{ padding: "0 18px 10px", fontSize: 13.5 }}>
        <I n="pin" size={16} style={{ color: "var(--g)" }} />
        <span>{t("আপনার অবস্থান: মিরপুর ১০ (ডেমো)", "Your location: Mirpur 10 (demo)")}</span>
      </div>
      <Pills items={AMB_TYPES} value={type} onChange={setType} label={t("ধরন", "Type")} />
      <div className="row" style={{ padding: "0 18px 10px" }}>
        <span className="small muted">{t(`কাছে ${n(list.length)}টি অ্যাম্বুলেন্স`, `${list.length} ambulances nearby`)}</span>
        <div className="sp" />
        <button className={"pill" + (o2 ? " on" : "")} onClick={() => setO2(!o2)} aria-pressed={o2}><I n="wind" size={14} /> {t("অক্সিজেন আছে", "Has oxygen")}</button>
      </div>

      <div className="dir-list stagger" key={type + String(o2)}>
        {list.map((a) => (
          <div key={a.id} className={"dept-row dir-row tone-" + TONE[a.type]}>
            <button className="row" style={{ flex: 1, minWidth: 0, textAlign: "left", alignItems: "flex-start", gap: 12 }} onClick={() => setOpen(a)}>
              <span className="ic"><I n="ambulance" size={22} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <b>{tt(a.name)}</b>
                <div className="small" style={{ color: "var(--tc)" }}>{typeL(a)}{a.o2 && t(" · অক্সিজেন", " · Oxygen")}</div>
                <div className="dir-meta">
                  <span><I n="pin" size={13} /> {t(`${n(a.km)} কিমি`, `${a.km} km`)}</span>
                  <span style={{ color: "var(--g)", fontWeight: 700 }}><I n="clock" size={13} /> {t(`${n(a.eta)} মিনিটে`, `${a.eta} min`)}</span>
                  <span>{money(a.base)} {t("থেকে", "and up")}</span>
                </div>
                <div className="dir-meta"><span><I n="phone" size={13} /> {n(a.phone)}</span></div>
              </div>
            </button>
            <DemoCall num={a.phone} compact />
          </div>
        ))}
      </div>
      {list.length === 0 && <Empty />}

      <div className="card">
        <div className="row"><span className="ic tone-red"><I n="firstaid" size={20} /></span><b style={{ flex: 1 }}>{t("অ্যাম্বুলেন্স আসা পর্যন্ত কী করবেন", "While the ambulance comes")}</b></div>
        <Link href="/first-aid/" className="btn o sm" style={{ marginTop: 10 }}>{t("প্রাথমিক চিকিৎসা দেখুন", "See first aid")} <I n="chevron" size={16} /></Link>
      </div>
      <div className="disclaimer">{t("ভাড়া আনুমানিক, দূরত্ব ও সময় অনুযায়ী বদলায়", "Fares are rough and change with distance and time")}</div>
      <Disclaimer />
      {open && <AmbSheet a={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function AmbSheet({ a, onClose }: { a: Amb; onClose: () => void }) {
  const { t, n, money, tt } = useT();
  const [dest, setDest] = useState(0);
  const [sent, setSent] = useState(false);
  const fare = a.base + a.perKm * DEST[dest].km;
  return (
    <Sheet onClose={onClose} icon="ambulance" tone={TONE[a.type]} title={tt(a.name)} sub={tt(AMB_TYPES.find((x) => x.id === a.type)!.l)}>
      <KV rows={[
        [t("চালক", "Driver"), tt(a.driver)],
        [t("গাড়ি নম্বর", "Plate"), a.plate],
        [t("দূরত্ব", "Distance"), t(`${n(a.km)} কিমি · ${n(a.eta)} মিনিটে পৌঁছাবে`, `${a.km} km · arrives in ${a.eta} min`)],
        [t("অক্সিজেন", "Oxygen"), a.o2 ? t("আছে", "Yes") : t("নেই", "No")],
      ]} />
      <div className="small muted" style={{ marginBottom: 6 }}>{t("কোথায় যাবেন", "Where to")}</div>
      <div className="slots">
        {DEST.map((d, i) => <button key={i} className={"pill" + (dest === i ? " on" : "")} onClick={() => setDest(i)} aria-pressed={dest === i}>{tt(d.l)} · {t(`${n(d.km)} কিমি`, `${d.km} km`)}</button>)}
      </div>
      <div className="row" style={{ padding: "0 2px 12px", fontSize: 15 }}><span className="muted">{t("আনুমানিক ভাড়া", "Rough fare")}</span><div className="sp" /><b style={{ color: "var(--g)", fontSize: 18 }}>{money(fare)}</b></div>

      {sent ? (
        <div className="card fade-in" style={{ margin: "0 0 12px", background: "var(--gd)", borderColor: "rgba(34,211,155,.4)", textAlign: "center" }}>
          <b style={{ color: "var(--g)" }}>{t("অনুরোধ পাঠানো হয়েছে (ডেমো)", "Request sent (demo)")}</b>
          <div style={{ fontSize: 14 }}>{t(`চালক ${tt(a.driver)} কল করবেন। প্রায় ${n(a.eta)} মিনিটে পৌঁছাবে।`, `Driver ${tt(a.driver)} will call. Arrives in about ${a.eta} min.`)}</div>
        </div>
      ) : (
        <button className="btn r" onClick={() => setSent(true)}><I n="pin" /> {t("আমার অবস্থানে পাঠান", "Send to my location")}</button>
      )}
      <div style={{ marginTop: 8 }}><DemoCall num={a.phone} /></div>
    </Sheet>
  );
}
