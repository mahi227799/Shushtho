"use client";

/* Category screen: one problem category (heart, brain, gynae, medicine, child, burns, mental, bone, skin, diabetes,
   ENT, eye) and only what matters for it: danger signs and 999 first, then the right doctors, hospitals, tests and services.
   Demo data. Never a diagnosis. */

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Disclaimer, EmergencyCalls, Phone, TopBack } from "@/components/Phone";
import { I } from "@/components/Icon";
import { DemoCall, Section, Stars, useT } from "@/components/Dir";
import { CATEGORIES, HOSPITALS, TAG_L, type CatId, type Category } from "@/lib/categories";
import { PeriodCard } from "@/components/PeriodCard";
import { AREAS, BURN_DOCS, BURN_UNITS, DOCTORS, LABS, PSYCHS, PSYCH_ROLE, SPECS, TESTS } from "@/lib/demo";

export default function CarePage() {
  return (
    <Phone tab="home">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t } = useT();
  const [id, setId] = useState<CatId>("medicine");
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("c");
    if (CATEGORIES.some((x) => x.id === c)) setId(c as CatId);
  }, []);
  const pick = (c: CatId) => {
    setId(c);
    window.history.replaceState(null, "", `/care/?c=${c}`);
    document.querySelector(".phone-scroll")?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  };
  const cat = CATEGORIES.find((c) => c.id === id)!;

  return (
    <>
      <TopBack title={t("সমস্যার বিভাগ", "Problem category")} />
      <div className="cat-row" style={{ padding: "0 14px 12px" }} role="tablist" aria-label={t("বিভাগ", "Categories")}>
        {CATEGORIES.map((c) => (
          <button key={c.id} role="tab" aria-selected={c.id === id} className={"cat-chip tone-" + c.tone + (c.id === id ? " on" : "")} onClick={() => pick(c.id)}>
            <span className="ic"><I n={c.icon} size={20} /></span>
            <span>{t(c.l[0], c.l[1]).split(" (")[0]}</span>
          </button>
        ))}
      </div>
      <CategoryView key={cat.id} cat={cat} />
    </>
  );
}

function CategoryView({ cat }: { cat: Category }) {
  const { t, n, money, tt } = useT();

  const docs = useMemo(() => (cat.spec ? DOCTORS.filter((d) => d.spec === cat.spec).sort((a, b) => Number(!!b.online) - Number(!!a.online) || b.rating - a.rating) : []), [cat]);
  const hosps = useMemo(() => {
    if (!cat.hosp) return [];
    const need = cat.hosp.tags;
    return HOSPITALS.filter((h) => (cat.hosp!.any ? need.some((x) => h.tags.includes(x)) : need.every((x) => h.tags.includes(x)))).sort((a, b) => a.km - b.km).slice(0, 3);
  }, [cat]);
  const tests = (cat.tests ?? []).map((id) => {
    const prices = LABS.map((l) => l.price[id]).filter((p): p is number => p !== undefined);
    return { test: TESTS.find((x) => x.id === id)!, min: Math.min(...prices) };
  });

  return (
    <div className="fade-in">
      <div className={"card tone-" + cat.tone} style={{ background: "linear-gradient(135deg, var(--tb), rgba(var(--fade-rgb),.9) 80%)", borderColor: "var(--tl)" }}>
        <div className="row">
          <span className="ic" style={{ width: 54, height: 54 }}><I n={cat.icon} size={28} /></span>
          <div style={{ flex: 1 }}>
            <b style={{ fontSize: 20 }}>{tt(cat.l)}</b>
            <div className="small muted">{tt(cat.sub)}</div>
          </div>
        </div>
      </div>

      {cat.red && (
        <>
          <div className="card redcard">
            <div className="row" style={{ marginBottom: 8 }}><span className="ic tone-red"><I n="warn" size={20} /></span><b style={{ flex: 1 }}>{tt(cat.red.title)}</b></div>
            <ul className="info-list">{cat.red.signs.map((s) => <li key={s[1]}>{tt(s)}</li>)}</ul>
            <div className="small" style={{ fontWeight: 700, margin: "10px 0 4px", color: "var(--warm-t)" }}>{t("সাহায্য আসা পর্যন্ত", "Until help arrives")}</div>
            <ol className="info-list">{cat.red.now.map((s) => <li key={s[1]}>{tt(s)}</li>)}</ol>
          </div>
          <EmergencyCalls />
          {cat.red.cta && <div style={{ padding: "0 14px 12px" }}><Link href={cat.red.cta.href} className="btn r"><I n={cat.red.cta.icon} /> {tt(cat.red.cta.l)}</Link></div>}
        </>
      )}

      {cat.id === "gynae" && <PeriodCard />}

      {/* Doctors */}
      {cat.id === "mental" ? (
        <>
          <Section>{t("সাইকোলজিস্ট ও সাইকিয়াট্রিস্ট", "Psychologists and psychiatrists")}</Section>
          <div className="dir-list">
            {PSYCHS.slice(0, 3).map((p) => (
              <div key={p.id} className="dept-row dir-row tone-purple">
                <span className="ic"><I n={p.role === "psychiatrist" ? "steth" : "brain"} size={20} /></span>
                <div style={{ flex: 1, minWidth: 0 }}><b>{tt(p.name)}</b><div className="small muted">{tt(PSYCH_ROLE[p.role])} · {tt(p.time)}</div></div>
                <DemoCall num={p.phone} compact />
              </div>
            ))}
          </div>
        </>
      ) : cat.id === "burn" ? (
        <>
          <Section>{t("বার্ন ও প্লাস্টিক সার্জন", "Burn and plastic surgeons")}</Section>
          <div className="dir-list">
            {BURN_DOCS.filter((d) => d.onCall).slice(0, 3).map((d) => (
              <div key={d.id} className="dept-row dir-row tone-amber">
                <span className="ic"><I n="steth" size={20} /></span>
                <div style={{ flex: 1, minWidth: 0 }}><b>{tt(d.name)}</b><div className="small muted">{tt(BURN_UNITS.find((u) => u.id === d.unit)!.name)}</div></div>
                <DemoCall num={d.phone} compact />
              </div>
            ))}
          </div>
        </>
      ) : docs.length > 0 && (
        <>
          <Section>{t(`${tt(SPECS.find((s) => s.id === cat.spec)!.l)} বিশেষজ্ঞ`, `${tt(SPECS.find((s) => s.id === cat.spec)!.l)} specialists`)}</Section>
          <div className="dir-list">
            {docs.slice(0, 3).map((d) => (
              <Link key={d.id} href={`/serial/?d=${d.id}`} className={"dept-row dir-row tone-" + cat.tone}>
                <span className="ic"><I n={SPECS.find((s) => s.id === d.spec)!.icon} size={20} /></span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="row" style={{ gap: 6 }}><b style={{ flex: 1 }}>{tt(d.name)}</b>{d.online && <span className="chip" style={{ fontSize: 10.5 }}>● {t("অনলাইন", "Online")}</span>}</div>
                  <div className="small muted">{d.deg} · {tt(d.hosp)}, {tt(AREAS[d.area])}</div>
                  <div className="dir-meta"><Stars v={d.rating} /><span>{t("চেম্বার", "Chamber")} {money(d.chamber)}</span>{d.video && <span><I n="video" size={13} /> {money(d.video)}</span>}<span>{tt(d.next)}</span></div>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
      <div style={{ padding: "0 14px 12px" }}>
        <Link href={cat.docsHref} className="btn o sm">{t("সব দেখুন", "See all")} <I n="chevron" size={15} /></Link>
      </div>

      {/* Hospitals that can actually handle it */}
      {hosps.length > 0 && (
        <>
          <Section>{t("যেসব হাসপাতালে এর ব্যবস্থা আছে", "Hospitals equipped for this")}</Section>
          <div className="dir-list">
            {hosps.map((h) => (
              <div key={h.id} className={"dept-row dir-row tone-" + cat.tone}>
                <span className="ic"><I n="hospital" size={20} /></span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b>{tt(h.name)}</b>
                  <div className="small muted">{h.govt ? t("সরকারি", "Government") : t("বেসরকারি", "Private")} · {tt(h.place)} · {t(`${n(h.km)} কিমি`, `${h.km} km`)}</div>
                  <div className="row" style={{ gap: 4, flexWrap: "wrap", marginTop: 5 }}>
                    {h.tags.filter((x) => cat.hosp!.tags.includes(x) || x === "er" || x === "icu").map((x) => <span key={x} className={"chip " + (cat.hosp!.tags.includes(x) ? "" : "n")} style={{ fontSize: 10.5, padding: "2px 7px" }}>{tt(TAG_L[x])}</span>)}
                  </div>
                </div>
                <DemoCall num={h.phone} compact />
              </div>
            ))}
          </div>
        </>
      )}

      {/* Tests */}
      {tests.length > 0 && (
        <>
          <Section>{t("সাধারণত যেসব টেস্ট লাগে", "Tests often asked for")}</Section>
          <div className="card" style={{ padding: "4px 14px" }}>
            {tests.map(({ test, min }, i) => (
              <div key={test.id} className="row" style={{ padding: "9px 0", borderTop: i ? "1px solid var(--line)" : "none", fontSize: 13.5 }}>
                <I n="flask" size={16} style={{ color: "var(--b)" }} />
                <span style={{ flex: 1 }}>{tt(test.l)}</span>
                <b>{money(min)} {t("থেকে", "and up")}</b>
              </div>
            ))}
            <Link href="/lab/" className="btn o sm" style={{ margin: "6px 0 10px" }}><I n="flask" size={15} /> {t("বাসায় টেস্ট বুক করুন", "Book a home test")}</Link>
          </div>
          <div className="disclaimer" style={{ marginTop: -6, marginBottom: 6 }}>{t("কোন টেস্ট লাগবে তা ডাক্তার ঠিক করবেন", "A doctor decides which tests you need")}</div>
        </>
      )}

      {/* Related services */}
      <Section>{t("কাজের সেবা", "Useful services")}</Section>
      <div className="grid3" style={{ padding: "0 14px 12px" }}>
        {cat.links.map((l) => (
          <Link key={l.href + l.l[1]} href={l.href} className={"tile tinted tone-" + l.tone}>
            <div className={"ic tone-" + l.tone}><I n={l.icon} size={20} /></div>
            <div style={{ fontSize: 12.5 }}>{tt(l.l)}</div>
          </Link>
        ))}
      </div>

      <Disclaimer source={["WHO, IFRC প্রাথমিক চিকিৎসা নির্দেশিকা (২০২০), DGHS", "WHO, IFRC First Aid Guidelines (2020), DGHS"]} />
    </div>
  );
}
