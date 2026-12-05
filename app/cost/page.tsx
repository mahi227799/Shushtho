"use client";

/* Compare Cost: rough prices of common tests and of hospital admission and procedures, side by side,
   ranked from lowest to highest with the difference shown. Government and private. Demo prices. */

import Link from "next/link";
import { useMemo, useState } from "react";
import { Disclaimer, Phone, TopBack } from "@/components/Phone";
import { Guide } from "@/components/Guide";
import { I } from "@/components/Icon";
import { DemoNote, Pills, Section, Tabs, useT } from "@/components/Dir";
import { COST_STAYS, COST_TESTS, FACILITIES, type Facility } from "@/lib/demo2";

type Kind = "all" | "govt" | "private";
type Row = { f: Facility; lo: number; hi: number; mid: number };

export default function Cost() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n, money, tt } = useT();
  const [tab, setTab] = useState<"test" | "stay">("test");
  const [test, setTest] = useState(COST_TESTS[0].id);
  const [stay, setStay] = useState(COST_STAYS[0].id);
  const [days, setDays] = useState(3);
  const [kind, setKind] = useState<Kind>("all");
  const [desc, setDesc] = useState(false);

  const item = tab === "test" ? COST_TESTS.find((x) => x.id === test)! : COST_STAYS.find((x) => x.id === stay)!;
  const perDay = tab === "stay" && COST_STAYS.find((x) => x.id === stay)!.perDay;
  const mult = perDay ? days : 1;

  const { rows, missing } = useMemo(() => {
    const out: Row[] = [];
    const miss: Facility[] = [];
    FACILITIES.filter((f) => kind === "all" || (kind === "govt") === f.govt).forEach((f) => {
      const raw = tab === "test" ? COST_TESTS.find((x) => x.id === test)!.price[f.id] : COST_STAYS.find((x) => x.id === stay)!.price[f.id];
      if (raw == null) { miss.push(f); return; }
      const [lo, hi] = typeof raw === "number" ? [raw, raw] : raw;
      out.push({ f, lo: lo * mult, hi: hi * mult, mid: ((lo + hi) / 2) * mult });
    });
    out.sort((a, b) => (desc ? b.mid - a.mid : a.mid - b.mid));
    return { rows: out, missing: miss };
  }, [tab, test, stay, kind, mult, desc]);

  const sorted = [...rows].sort((a, b) => a.mid - b.mid);
  const low = sorted[0];
  const high = sorted[sorted.length - 1];
  const max = high?.hi ?? 1;
  const range = (r: Row) => (r.lo === r.hi ? money(r.lo) : `${money(r.lo)} ${t("থেকে", "to")} ${money(r.hi)}`);

  // Overall price level per facility across every test: how many times the cheapest it usually is.
  const level = useMemo(() => FACILITIES.map((f) => {
    const ratios = COST_TESTS.map((x) => {
      const v = x.price[f.id];
      const vals = Object.values(x.price).filter((y): y is number => typeof y === "number");
      return typeof v === "number" ? v / Math.min(...vals) : null;
    }).filter((y): y is number => y !== null);
    return { f, x: ratios.reduce((a, b) => a + b, 0) / ratios.length };
  }).sort((a, b) => a.x - b.x), []);

  return (
    <>
      <TopBack title={t("খরচ তুলনা", "Compare costs")} back="/services/" />
      <Guide id="cost" />
      <DemoNote what={["ডেমো দাম: আনুমানিক, শুধু বোঝানোর জন্য। আসল দাম আসবে হাসপাতালের মূল্য তালিকা থেকে।", "Demo prices: rough, for illustration only. Real prices will come from hospital price lists."]} />
      <Tabs items={[{ id: "test", l: ["টেস্ট", "Tests"], icon: "flask" }, { id: "stay", l: ["ভর্তি ও অপারেশন", "Admission & surgery"], icon: "bed" }]} value={tab} onChange={setTab} />

      {tab === "test" ? (
        <Pills items={COST_TESTS.map((x) => ({ id: x.id, l: x.l, icon: x.icon }))} value={test} onChange={setTest} label={t("টেস্ট", "Test")} />
      ) : (
        <Pills items={COST_STAYS.map((x) => ({ id: x.id, l: x.l, icon: x.icon }))} value={stay} onChange={setStay} label={t("ভর্তি", "Admission")} />
      )}

      <div className="row" style={{ padding: "0 14px 10px", gap: 6, flexWrap: "wrap" }}>
        {([["all", ["সব", "All"]], ["govt", ["সরকারি", "Govt"]], ["private", ["প্রাইভেট", "Private"]]] as [Kind, [string, string]][]).map(([k, l]) => (
          <button key={k} className={"pill" + (kind === k ? " on" : "")} onClick={() => setKind(k)} aria-pressed={kind === k}>{tt(l)}</button>
        ))}
        <div className="sp" />
        <button className="pill" onClick={() => setDesc(!desc)} aria-label={t("সাজানোর ক্রম বদলান", "Change sort order")}><I n={desc ? "down" : "up"} size={14} /> {desc ? t("বেশি থেকে কম", "High to low") : t("কম থেকে বেশি", "Low to high")}</button>
      </div>

      {perDay && (
        <div className="card" style={{ marginTop: 0 }}>
          <div className="row">
            <span style={{ flex: 1 }}><b>{t("কত দিন ভর্তি", "Days in hospital")}</b><span className="small muted" style={{ display: "block" }}>{t("প্রতিদিনের দাম × দিন", "Price per day × days")}</span></span>
            <div className="stepper">
              <button onClick={() => setDays(Math.max(1, days - 1))} aria-label={t("কমান", "Less")}>−</button>
              <b style={{ minWidth: 28, textAlign: "center" }}>{n(days)}</b>
              <button onClick={() => setDays(Math.min(30, days + 1))} aria-label={t("বাড়ান", "More")}>+</button>
            </div>
          </div>
        </div>
      )}

      {low && high && rows.length > 1 && (
        <div className="card" style={{ marginTop: 0, background: "linear-gradient(135deg, rgba(34,211,155,.12), rgba(var(--fade-rgb),.92))", borderColor: "rgba(34,211,155,.35)" }}>
          <div className="small muted">{tt(item.l)}{perDay ? t(`, ${n(days)} দিন`, `, ${days} days`) : ""}</div>
          <div className="row" style={{ gap: 10, marginTop: 6, alignItems: "stretch" }}>
            <div style={{ flex: 1, padding: 10, borderRadius: 14, background: "var(--gd)" }}>
              <div className="small" style={{ color: "var(--g)", fontWeight: 700 }}><I n="down" size={13} /> {t("সবচেয়ে কম", "Lowest")}</div>
              <b style={{ fontSize: 17 }}>{range(low)}</b>
              <div className="small muted">{tt(low.f.name)}</div>
            </div>
            <div style={{ flex: 1, padding: 10, borderRadius: 14, background: "var(--rd)" }}>
              <div className="small" style={{ color: "var(--r)", fontWeight: 700 }}><I n="up" size={13} /> {t("সবচেয়ে বেশি", "Highest")}</div>
              <b style={{ fontSize: 17 }}>{range(high)}</b>
              <div className="small muted">{tt(high.f.name)}</div>
            </div>
          </div>
          <div className="small" style={{ marginTop: 8 }}>
            {t(`পার্থক্য প্রায় ${money(Math.round(high.mid - low.mid))}। সবচেয়ে বেশি দাম সবচেয়ে কমের প্রায় ${n((high.mid / Math.max(low.mid, 1)).toFixed(1))} গুণ।`, `Difference about ${money(Math.round(high.mid - low.mid))}. The highest is about ${(high.mid / Math.max(low.mid, 1)).toFixed(1)} times the lowest.`)}
          </div>
        </div>
      )}

      <div className="dir-list stagger" key={tab + test + stay + kind + String(desc) + days}>
        {rows.map((r) => {
          const isLow = r === low && rows.length > 1;
          const isHigh = r === high && rows.length > 1;
          const diff = Math.round(r.mid - low.mid);
          return (
            <div key={r.f.id} className={"dept-row dir-row tone-" + (isLow ? "green" : isHigh ? "red" : r.f.govt ? "teal" : "slate")}>
              <span className="ic"><I n={r.f.govt ? "landmark" : "hospital"} size={20} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row" style={{ gap: 6, alignItems: "flex-start" }}>
                  <b style={{ flex: 1 }}>{tt(r.f.name)}</b>
                  {isLow && <span className="chip" style={{ fontSize: 10.5 }}><I n="down" size={11} /> {t("সবচেয়ে কম", "Lowest")}</span>}
                  {isHigh && <span className="chip r" style={{ fontSize: 10.5 }}><I n="up" size={11} /> {t("সবচেয়ে বেশি", "Highest")}</span>}
                </div>
                <div className="small" style={{ color: "var(--tc)" }}>{tt(r.f.place)} · {r.f.govt ? t("সরকারি", "Govt") : t("প্রাইভেট", "Private")}</div>
                <div style={{ height: 8, borderRadius: 9, background: "var(--s3)", margin: "8px 0 6px", position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", left: `${(r.lo / max) * 100}%`, width: `${Math.max(((r.hi - r.lo) / max) * 100, 1.5)}%`, top: 0, bottom: 0, background: "var(--tc)", opacity: 0.35, borderRadius: 9 }} />
                  <div style={{ width: `${(r.mid / max) * 100}%`, height: "100%", background: "var(--tc)", borderRadius: 9 }} />
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <b style={{ flex: 1, fontSize: 15 }}>{range(r)}</b>
                  {!isLow && rows.length > 1 && <span className="small" style={{ color: "var(--r)" }}>+{money(diff)}</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {missing.length > 0 && (
        <div className="small muted" style={{ padding: "0 18px 12px" }}>{t("এখানে এই সেবা নেই: ", "Not offered at: ")}{missing.map((f) => tt(f.name)).join(", ")}</div>
      )}
      {"note" in item && item.note && <div className="demo-note"><I n="info" size={15} /><span>{tt(item.note)}</span></div>}

      <Section>{t("কোথায় সাধারণত কম, কোথায় বেশি", "Usually cheaper or dearer")}</Section>
      <div className="card" style={{ marginTop: 0 }}>
        <div className="small muted" style={{ marginBottom: 8 }}>{t("সব টেস্ট মিলিয়ে, সবচেয়ে কম দামের তুলনায় কত গুণ", "Across all tests, how many times the lowest price")}</div>
        {level.map((x, i) => (
          <div key={x.f.id} className="row" style={{ padding: "7px 0", borderBottom: i < level.length - 1 ? "1px solid var(--line)" : "none", gap: 8 }}>
            <span style={{ width: 18, color: "var(--m)", fontWeight: 700 }}>{n(i + 1)}</span>
            <span style={{ flex: 1, fontSize: 13.5 }}>{tt(x.f.name)}</span>
            <b style={{ color: i === 0 ? "var(--g)" : i === level.length - 1 ? "var(--r)" : undefined }}>{n(x.x.toFixed(1))}×</b>
          </div>
        ))}
      </div>

      <Link href="/insurance/" className="card row" style={{ fontSize: 13, display: "flex" }}>
        <span className="ic tone-green"><I n="shieldok" size={18} /></span>
        <span style={{ flex: 1 }}><b style={{ display: "block" }}>{t("বিমা আছে বা নিতে চান?", "Have insurance or want some?")}</b><span className="muted">{t("ইন্স্যুরেন্স হাবে প্ল্যান তুলনা আর ক্যাশলেস হাসপাতাল দেখুন", "Compare plans and see cashless hospitals in the Insurance Hub")}</span></span>
        <I n="chevron" size={18} style={{ color: "var(--m)" }} />
      </Link>

      <div className="card" style={{ fontSize: 13 }}>
        <b>{t("খরচ কমানোর উপায়", "Ways to spend less")}</b>
        <ul className="info-list" style={{ marginTop: 6 }}>
          <li>{t("সরকারি হাসপাতালে টেস্ট আর বেড অনেক কম দামে বা ফ্রি, তবে লাইন লম্বা হতে পারে।", "Government hospitals charge far less or nothing for tests and beds, but queues can be long.")}</li>
          <li>{t("ভর্তির সময় ওষুধ, ডাক্তারের রাউন্ড আর অন্য টেস্টের খরচ আলাদা যোগ হয়।", "During admission, medicines, doctor rounds and extra tests are added on top.")}</li>
          <li>{t("ভর্তির আগে আনুমানিক বিল লিখে চাইতে পারেন।", "You can ask for a written estimate before admission.")}</li>
        </ul>
      </div>
      <Disclaimer source={["ডেমো দাম, ২০২৬ সালের আনুমানিক ঢাকার হিসাব", "Demo prices, rough 2026 Dhaka estimates"]} />
    </>
  );
}
