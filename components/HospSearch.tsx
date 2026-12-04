"use client";

/* Thik Hospital search: type a hospital name, area or facility to find the hospital, or a test name
   (CBC, MRI, ultrasound...) to see every place that does it, nearest first, with price and hours. Demo data. */

import Link from "next/link";
import { forwardRef, useMemo, useState } from "react";
import { useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { DemoCall, DemoNote, Empty, KV, SearchBox, Section, Sheet, useT } from "@/components/Dir";
import { TAG_L } from "@/lib/categories";
import { H_TESTS, etaMin, placesFor, searchPlaces, type HTest, type Place } from "@/lib/hospsearch";

const QUICK: { q: string; l: [string, string]; kind: "test" | "hosp" }[] = [
  { q: "CBC", l: ["CBC", "CBC"], kind: "test" },
  { q: "MRI", l: ["MRI", "MRI"], kind: "test" },
  { q: "ultrasound", l: ["আলট্রাসনো", "Ultrasound"], kind: "test" },
  { q: "x-ray", l: ["এক্স-রে", "X-ray"], kind: "test" },
  { q: "ECG", l: ["ইসিজি", "ECG"], kind: "test" },
  { q: "NICU", l: ["NICU", "NICU"], kind: "hosp" },
  { q: "Niramoy", l: ["নিরাময়", "Niramoy"], kind: "hosp" },
];

export const HospSearch = forwardRef<HTMLDivElement, { initialQ?: string }>(function HospSearch({ initialQ = "" }, ref) {
  const { t, n, tt } = useT();
  const [q, setQ] = useState(initialQ);
  const [open, setOpen] = useState<{ p: Place; test?: string } | null>(null);
  const res = useMemo(() => searchPlaces(q), [q]);
  const has = q.trim().length >= 2;

  return (
    <div ref={ref} id="search" style={{ scrollMarginTop: 12 }}>
      <Section>{t("হাসপাতাল বা টেস্ট খুঁজুন", "Search a hospital or a test")}</Section>
      <SearchBox value={q} onChange={setQ} placeholder={t("হাসপাতালের নাম বা টেস্ট, যেমন MRI, CBC", "Hospital name or test, e.g. MRI, CBC")} />
      {!has && (
        <div className="kw-row" role="group" aria-label={t("দ্রুত খুঁজুন", "Quick search")}>
          {QUICK.map((x) => (
            <button key={x.q} className="kw" onClick={() => setQ(x.q)}>
              <b style={{ color: x.kind === "test" ? "var(--b)" : "var(--g)" }}>{tt(x.l)}</b>
              <small>{x.kind === "test" ? t("টেস্ট", "test") : t("হাসপাতাল", "hospital")}</small>
            </button>
          ))}
        </div>
      )}
      {has && <DemoNote />}
      {has && res.tests.length === 0 && res.places.length === 0 && (
        <>
          <Empty />
          <div className="small muted" style={{ textAlign: "center", padding: "0 24px 12px" }}>{t("হাসপাতালের নাম, এলাকা বা CBC, MRI এর মতো টেস্টের নাম লিখুন", "Try a hospital name, an area, or a test like CBC or MRI")}</div>
        </>
      )}

      {res.tests.map((x) => <TestBlock key={x.id} x={x} onOpen={(p) => setOpen({ p, test: x.id })} />)}

      {res.places.length > 0 && (
        <>
          <div className="small muted" style={{ padding: "2px 18px 6px", fontWeight: 700 }}>{t(`হাসপাতাল ও ডায়াগনস্টিক (${n(res.places.length)})`, `Hospitals and diagnostic centres (${res.places.length})`)}</div>
          <div className="set-group">
            {res.places.map((p) => (
              <button key={p.id} className="set-row" onClick={() => setOpen({ p })}>
                <span className={"ic tone-" + (p.kind === "lab" ? "blue" : "green")}><I n={p.kind === "lab" ? "flask" : "hospital"} size={18} /></span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  {tt(p.name)}
                  <small>{tt(p.place)} · {n(p.km)} {t("কিমি", "km")} · {t(`প্রায় ${n(etaMin(p.km))} মিনিট`, `about ${etaMin(p.km)} min`)} · {p.govt ? t("সরকারি", "Govt") : t("বেসরকারি", "Private")}</small>
                  <small>{t(`${n(Object.keys(p.tests).length)}টি টেস্ট`, `${Object.keys(p.tests).length} tests`)}{p.tags.length > 0 && " · " + p.tags.slice(0, 3).map((g) => tt(TAG_L[g])).join(", ")}</small>
                </span>
                <I n="chevron" size={18} style={{ color: "var(--m)" }} />
              </button>
            ))}
          </div>
        </>
      )}
      {open && <PlaceSheet p={open.p} test={open.test} onClose={() => setOpen(null)} />}
      {has && <div className="small muted" style={{ padding: "0 18px 12px" }}>{t("দাম আনুমানিক, যাওয়ার আগে ফোন করে নিশ্চিত হোন।", "Prices are estimates; call to confirm before you go.")}</div>}
    </div>
  );
});

function TestBlock({ x, onOpen }: { x: HTest; onOpen: (p: Place) => void }) {
  const { t, n, tt, money } = useT();
  const list = placesFor(x.id);
  const min = Math.min(...list.map((p) => p.tests[x.id]));
  return (
    <div className="card fade-in" style={{ padding: "12px 14px 4px" }}>
      <div className="row" style={{ marginBottom: 6 }}>
        <span className="ic tone-blue"><I n={x.icon} size={18} /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <b style={{ fontSize: 15 }}>{tt(x.l)}</b>
          <div className="small muted">{t(`${n(list.length)}টি জায়গায় হয় · ${money(min)} থেকে`, `At ${list.length} places · from ${money(min)}`)}{x.note && " · " + tt(x.note)}</div>
        </div>
      </div>
      {list.map((p) => (
        <button key={p.id} className="row" onClick={() => onOpen(p)} style={{ width: "100%", textAlign: "left", padding: "10px 0", borderTop: "1px solid var(--line)", gap: 10, minHeight: 56 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <b style={{ fontSize: 14 }}>{tt(p.name)}</b>
            <div className="small muted">{tt(p.place)} · {n(p.km)} {t("কিমি", "km")} · {t(`প্রায় ${n(etaMin(p.km))} মিনিট`, `about ${etaMin(p.km)} min`)}</div>
            <div className="row" style={{ gap: 5, marginTop: 3, flexWrap: "wrap" }}>
              <span className={"chip" + (p.govt ? " b" : " n")} style={{ fontSize: 10.5, padding: "1px 8px" }}>{p.govt ? t("সরকারি", "Govt") : t("বেসরকারি", "Private")}</span>
              {p.tests[x.id] === min && <span className="chip" style={{ fontSize: 10.5, padding: "1px 8px" }}>{t("সবচেয়ে কম দাম", "Lowest price")}</span>}
              {x.home && p.home && <span className="chip a" style={{ fontSize: 10.5, padding: "1px 8px" }}>{t("বাসায় নমুনা", "Home sample")}</span>}
            </div>
          </div>
          <b style={{ fontSize: 16, color: "var(--g)" }}>{money(p.tests[x.id])}</b>
          <I n="chevron" size={16} style={{ color: "var(--m)" }} />
        </button>
      ))}
    </div>
  );
}

function PlaceSheet({ p, test, onClose }: { p: Place; test?: string; onClose: () => void }) {
  const { t, n, tt, money } = useT();
  const toast = useToast();
  const tests = H_TESTS.filter((x) => p.tests[x.id] !== undefined).sort((a, b) => Number(b.id === test) - Number(a.id === test));
  return (
    <Sheet onClose={onClose} icon={p.kind === "lab" ? "flask" : "hospital"} tone={p.kind === "lab" ? "blue" : "green"} title={tt(p.name)} sub={`${tt(p.place)} · ${n(p.km)} ${t("কিমি", "km")} · ${p.govt ? t("সরকারি", "Govt") : t("বেসরকারি", "Private")}`}>
      <KV rows={[
        [t("সময়", "Hours"), tt(p.hours)],
        [t("দূরত্ব", "Distance"), t(`${n(p.km)} কিমি, প্রায় ${n(etaMin(p.km))} মিনিট`, `${p.km} km, about ${etaMin(p.km)} min`)],
        [t("ধরন", "Type"), p.kind === "lab" ? t("ডায়াগনস্টিক সেন্টার", "Diagnostic centre") : t("হাসপাতাল", "Hospital")],
      ]} />
      {p.tags.length > 0 && (
        <div className="row" style={{ gap: 6, flexWrap: "wrap", margin: "10px 0" }}>
          {p.tags.map((g) => <span key={g} className="chip">{tt(TAG_L[g])}</span>)}
        </div>
      )}
      <div className="row" style={{ gap: 8, margin: "10px 0" }}>
        <div style={{ flex: 1 }}><DemoCall num={p.phone} /></div>
        <button className="btn o sm" style={{ flex: 1, minHeight: 48 }} onClick={() => toast(t("ম্যাপে পথ খুলবে (ডেমো)", "Directions open in maps (demo)"))}><I n="map" size={16} /> {t("পথ দেখুন", "Directions")}</button>
      </div>
      {p.home && <Link href="/lab/" className="btn g sm" style={{ minHeight: 48, marginBottom: 10 }}><I n="flask" size={16} /> {t("বাসা থেকে নমুনা নিতে বুক করুন", "Book a home sample collection")}</Link>}
      {tests.length > 0 ? (
        <div className="card" style={{ margin: "0 0 10px", padding: "10px 12px" }}>
          <b style={{ fontSize: 14 }}>{t(`টেস্ট ও দাম (${n(tests.length)})`, `Tests and prices (${tests.length})`)}</b>
          {tests.map((x) => (
            <div key={x.id} className="row" style={{ padding: "8px 0", borderTop: "1px solid var(--line)", fontSize: 13.5, background: x.id === test ? "rgba(34,211,155,.08)" : undefined, marginInline: -6, paddingInline: 6, borderRadius: x.id === test ? 8 : 0 }}>
              <I n={x.icon} size={15} style={{ color: "var(--m)" }} />
              <span style={{ flex: 1 }}>{tt(x.l)}</span>
              <b>{money(p.tests[x.id])}</b>
            </div>
          ))}
        </div>
      ) : (
        <div className="small muted" style={{ marginBottom: 10 }}>{t("এখানে টেস্টের তালিকা নেই", "No test list for this place")}</div>
      )}
      <div className="disclaimer">{t("ডেমো ডেটা · দাম আনুমানিক", "Demo data · prices are estimates")}</div>
    </Sheet>
  );
}
