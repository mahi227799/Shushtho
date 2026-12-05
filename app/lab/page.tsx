"use client";

/* Home Lab Test: hospitals and labs that collect samples at home, the areas they serve, the price of each test and how to pay. Demo data. */

import { useMemo, useState } from "react";
import { Disclaimer, Phone, TopBack, useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { DemoCall, DemoNote, Empty, KV, PayChips, PayPicker, Pills, Sheet, Stars, useT, type Pay } from "@/components/Dir";
import { AREAS, LABS, TESTS, type Lab } from "@/lib/demo";
import { Scene } from "@/components/Scene";
import { Guide } from "@/components/Guide";

export default function LabPage() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n, money, tt } = useT();
  const [area, setArea] = useState(-1);
  const [test, setTest] = useState("all");
  const [open, setOpen] = useState<Lab | null>(null);

  const list = useMemo(() => {
    const l = LABS.filter((x) => (area < 0 || x.areas.includes(area)) && (test === "all" || x.price[test] !== undefined));
    return test === "all" ? l : [...l].sort((a, b) => a.price[test] - b.price[test]);
  }, [area, test]);

  return (
    <>
      <TopBack title={t("বাসায় টেস্ট", "Home lab test")} back="/services/" />
      <Scene kind="lab" />
      <Guide id="lab" />
      <DemoNote />
      <div className="card tinted tone-blue" style={{ background: "linear-gradient(135deg, rgba(90,184,255,.14), rgba(var(--fade-rgb),.9))", borderColor: "rgba(90,184,255,.3)" }}>
        <div className="row">
          <span className="ic tone-blue"><I n="flask" size={20} /></span>
          <div style={{ flex: 1, fontSize: 13.5 }}>{t("টেকনোলজিস্ট বাসায় এসে রক্ত বা প্রস্রাবের স্যাম্পল নেবেন। রিপোর্ট অ্যাপে আসবে।", "A technologist comes home to take the blood or urine sample. The report comes to the app.")}</div>
        </div>
      </div>

      <div style={{ padding: "0 18px 6px", fontWeight: 700 }}>{t("আপনার এলাকা", "Your area")}</div>
      <Pills items={[{ id: -1, l: ["সব এলাকা", "All areas"], icon: "pin" }, ...AREAS.map((a, i) => ({ id: i, l: a }))]} value={area} onChange={setArea} label={t("এলাকা", "Area")} />
      <div style={{ padding: "0 18px 6px", fontWeight: 700 }}>{t("কোন টেস্টের দাম দেখবেন", "Compare the price of a test")}</div>
      <Pills items={[{ id: "all", l: ["সব টেস্ট", "All tests"] }, ...TESTS.map((x) => ({ id: x.id, l: x.l }))]} value={test} onChange={setTest} label={t("টেস্ট", "Test")} />

      <div className="small muted" style={{ padding: "0 18px 10px" }}>
        {t(`${n(list.length)}টি হাসপাতাল ও ল্যাব`, `${list.length} hospitals and labs`)}{test !== "all" && t(" · কম দাম আগে", " · cheapest first")}
      </div>

      <div className="dir-list stagger" key={area + test}>
        {list.map((l, i) => (
          <button key={l.id} className={"dept-row dir-row " + (l.kind === "hospital" ? "tone-purple" : "tone-blue")} onClick={() => setOpen(l)}>
            <span className="ic"><I n={l.kind === "hospital" ? "hospital" : "flask"} size={22} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="row" style={{ gap: 6, alignItems: "flex-start" }}>
                <b style={{ flex: 1 }}>{tt(l.name)}</b>
                {test !== "all" ? (
                  <span style={{ textAlign: "right" }}>
                    <b style={{ fontSize: 16, color: i === 0 ? "var(--g)" : "var(--t)" }}>{money(l.price[test])}</b>
                    {i === 0 && list.length > 1 && <div className="small" style={{ color: "var(--g)" }}>{t("সবচেয়ে কম", "Lowest")}</div>}
                  </span>
                ) : <Stars v={l.rating} />}
              </div>
              <div className="small" style={{ color: "var(--tc)" }}>{l.kind === "hospital" ? t("হাসপাতাল", "Hospital") : t("ডায়াগনস্টিক ল্যাব", "Diagnostic lab")} · {t("রিপোর্ট", "Report")} {tt(l.report)}</div>
              <div className="dir-meta"><span><I n="pin" size={13} /> {l.areas.length === AREAS.length ? t("পুরো ঢাকা", "All of Dhaka") : l.areas.map((a) => tt(AREAS[a])).join(", ")}</span></div>
              <div className="dir-meta"><span><I n="bike" size={13} /> {t("বাসায় আসার চার্জ", "Home visit")} {money(l.fee)}</span><PayChips methods={l.pay} /></div>
            </div>
          </button>
        ))}
      </div>
      {list.length === 0 && <Empty />}
      <div className="disclaimer">{t("দাম আনুমানিক, হাসপাতাল ভেদে বদলায়", "Prices are rough and vary by hospital")}</div>
      <Disclaimer />
      {open && <LabSheet l={open} first={test} onClose={() => setOpen(null)} />}
    </>
  );
}

function LabSheet({ l, first, onClose }: { l: Lab; first: string; onClose: () => void }) {
  const { t, money, tt } = useT();
  const toast = useToast();
  const [sel, setSel] = useState<Set<string>>(new Set(first !== "all" ? [first] : []));
  const [pay, setPay] = useState<Pay>(l.pay[0]);
  const sum = [...sel].reduce((s, id) => s + (l.price[id] ?? 0), 0);
  const fasting = TESTS.filter((x) => sel.has(x.id) && x.note);
  const toggle = (id: string) => setSel((s) => { const c = new Set(s); if (c.has(id)) c.delete(id); else c.add(id); return c; });

  return (
    <Sheet onClose={onClose} icon={l.kind === "hospital" ? "hospital" : "flask"} tone={l.kind === "hospital" ? "purple" : "blue"} title={tt(l.name)} sub={tt(l.hours)}>
      <KV rows={[
        [t("যেসব এলাকায় যায়", "Areas served"), l.areas.map((a) => tt(AREAS[a])).join(", ")],
        [t("বাসায় আসার চার্জ", "Home visit charge"), money(l.fee)],
        [t("রিপোর্ট", "Report"), tt(l.report)],
      ]} />
      <div className="small muted" style={{ marginBottom: 4 }}>{t("টেস্ট বেছে নিন", "Choose tests")}</div>
      <div className="card" style={{ margin: "0 0 12px", background: "var(--s2)", padding: "0 12px" }}>
        {TESTS.map((x) => {
          const p = l.price[x.id];
          const on = sel.has(x.id);
          return (
            <button key={x.id} className="check-row" disabled={p === undefined} onClick={() => toggle(x.id)} aria-pressed={on} style={{ opacity: p === undefined ? 0.45 : 1 }}>
              <span className={"box" + (on ? " on" : "")}>{on && <I n="check" size={14} stroke={3} />}</span>
              <span style={{ flex: 1 }}>{tt(x.l)}{x.note && <div className="small muted">{tt(x.note)}</div>}</span>
              <b>{p === undefined ? t("নেই", "N/A") : money(p)}</b>
            </button>
          );
        })}
      </div>
      {fasting.length > 0 && (
        <div className="small" style={{ color: "var(--a)", marginBottom: 10 }}><I n="clock" size={14} /> {fasting.map((x) => `${tt(x.l).split(" (")[0]}: ${tt(x.note!)}`).join(" · ")}</div>
      )}
      <KV rows={[
        [t("টেস্টের দাম", "Tests"), money(sum)],
        [t("বাসায় আসার চার্জ", "Home visit"), money(l.fee)],
        [t("মোট", "Total"), <span key="t" style={{ color: "var(--g)", fontSize: 16 }}>{money(sum + l.fee)}</span>],
      ]} />
      <PayPicker methods={l.pay} value={pay} onChange={setPay} />
      <button className="btn g" disabled={sel.size === 0} style={{ opacity: sel.size ? 1 : 0.5 }} onClick={() => { toast(t("স্যাম্পল নেওয়া বুক হয়েছে (ডেমো)", "Home sample booked (demo)")); onClose(); }}>
        <I n="calendar" /> {t("বাসায় স্যাম্পল বুক করুন", "Book home sample")}
      </button>
      <div style={{ marginTop: 8 }}><DemoCall num={l.phone} /></div>
    </Sheet>
  );
}
