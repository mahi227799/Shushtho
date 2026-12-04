"use client";

/* Family tab: choose who the app is being used for, see family members linked through Probashi care,
   and reach child and pregnancy care. Demo people only; everything stays on this phone. */

import Link from "next/link";
import { useEffect, useState } from "react";
import { LangSwitch, Phone, useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { DemoNote, Section, useT } from "@/components/Dir";
import { FAMILY, FOR_KEY, setCaringFor } from "@/lib/family";
import { FAMILY_DEMO, RELS, type Rel } from "@/lib/demo2";

type Linked = { id: string; rel: Rel; status: "pending" | "on"; demo?: boolean };
const DEMO_LINKS: Linked[] = [
  { id: "SH-2093-5512", rel: "mother", status: "on", demo: true },
  { id: "SH-6618-0247", rel: "father", status: "pending", demo: true },
  { id: "SH-7781-3046", rel: "sibling", status: "on", demo: true },
];

export default function Family() {
  return (
    <Phone tab="family">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n, lang, tt } = useT();
  const toast = useToast();
  const [forId, setForId] = useState<string | null>(null);
  const [links, setLinks] = useState<Linked[] | null>(null);
  useEffect(() => {
    setForId(localStorage.getItem(FOR_KEY) ?? FAMILY[0].id);
    try {
      const raw = localStorage.getItem("sustho-family");
      setLinks(raw ? (JSON.parse(raw) as Linked[]) : DEMO_LINKS);
    } catch { setLinks(DEMO_LINKS); }
  }, []);
  const pick = (id: string) => {
    setForId(id);
    setCaringFor(id);
    const f = FAMILY.find((x) => x.id === id)!;
    toast(t(`এখন দেখছেন: ${f.bn}`, `Now caring for: ${f.en}`));
  };

  return (
    <>
      <div className="top">
        <div className="title" style={{ flex: 1, fontSize: 22 }}>{t("পরিবার", "Family")}</div>
        <LangSwitch compact />
      </div>
      <DemoNote what={["ডেমো: পরিবারের সদস্যরা বানানো। আপনার বাছাই শুধু এই ফোনে থাকে।", "Demo: the family members are made up. Your choice stays on this phone."]} />

      <Section>{t("কার জন্য দেখছেন?", "Who are you caring for?")}</Section>
      <div className="dir-list">
        {FAMILY.map((f) => {
          const on = forId === f.id;
          return (
            <button key={f.id} className={"dept-row dir-row tone-" + (on ? "green" : "slate")} onClick={() => pick(f.id)} aria-pressed={on} style={{ width: "100%", textAlign: "left" }}>
              <div className="av" style={{ fontSize: (lang === "bn" ? f.init : f.initEn).length > 1 ? 11 : 16 }}>{lang === "bn" ? f.init : f.initEn}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <b>{t(f.bn, f.en)}</b>
                <div className="small muted">{n(f.age)} {t("বছর", "years")}{f.age >= 60 ? " · " + t("বয়স্কদের জন্য কড়া সতর্কতা", "stricter checks for older people") : f.age < 12 ? " · " + t("শিশুদের জন্য কড়া সতর্কতা", "stricter checks for children") : ""}</div>
              </div>
              {on ? <span className="chip">✓ {t("এখন", "Now")}</span> : <I n="chevron" size={16} />}
            </button>
          );
        })}
      </div>
      <div style={{ padding: "0 14px 12px" }}>
        <button className="btn o sm" onClick={() => toast(t("সদস্য যোগ করা বিল্ড ফেজে আসবে", "Adding members comes in the build phase"))}><I n="userplus" size={16} /> {t("সদস্য যোগ করুন", "Add a member")}</button>
      </div>

      <Section>{t("প্রবাসী কেয়ার", "Probashi care")}</Section>
      <Link href="/probashi/" className="card tone-blue tab-hero">
        <span className="ic" style={{ width: 54, height: 54 }}><I n="plane" size={26} /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <b style={{ fontSize: 17 }}>{t("দূর থেকে পরিবারের খোঁজ", "Look after family from afar")}</b>
          <div className="small muted">{t("Sustho ID দিয়ে যুক্ত হয়ে ওষুধ, রিপোর্ট ও অ্যাপয়েন্টমেন্ট দেখুন", "Connect by Sustho ID to see medicines, reports and appointments")}</div>
        </div>
        <I n="chevron" size={18} />
      </Link>
      {links && links.length > 0 && (
        <div className="dir-list">
          {links.map((l) => {
            const p = FAMILY_DEMO[l.rel];
            return (
              <Link key={l.id} href="/probashi/" className="dept-row dir-row tone-blue">
                <span className="ic"><I n="userround" size={20} /></span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b>{l.status === "on" ? tt(p.name) : tt(RELS.find((r) => r.id === l.rel)!.l)}</b>
                  <div className="small muted">{tt(RELS.find((r) => r.id === l.rel)!.l)} · {l.id}{l.demo ? " · " + t("ডেমো", "demo") : ""}</div>
                </div>
                <span className={"chip" + (l.status === "on" ? "" : " a")} style={{ fontSize: 11 }}>{l.status === "on" ? t("যুক্ত", "Connected") : t("অপেক্ষায়", "Waiting")}</span>
              </Link>
            );
          })}
        </div>
      )}

      <Section>{t("মা ও শিশু", "Mother and child")}</Section>
      <div className="grid3">
        {[
          { href: "/vaccine/", l: ["শিশুর টিকা", "Child vaccines"] as [string, string], icon: "syringe", tone: "blue" },
          { href: "/pregnancy/", l: ["মা ও শিশুর যত্ন", "Pregnancy care"] as [string, string], icon: "baby", tone: "pink" },
          { href: "/settings/?s=profile", l: ["জরুরি যোগাযোগ", "Emergency contact"] as [string, string], icon: "phonecall", tone: "red" },
        ].map((d) => (
          <Link key={d.href} href={d.href} className={"tile tinted tone-" + d.tone}>
            <div className={"ic tone-" + d.tone}><I n={d.icon} size={20} /></div>
            <div>{tt(d.l)}</div>
          </Link>
        ))}
      </div>
      <div className="row" style={{ justifyContent: "center", paddingBottom: 8 }}><span className="demo">{t("ডেমো ডেটা · স্ট্যাটিক প্রোটোটাইপ", "Demo data · Static prototype")}</span></div>
    </>
  );
}
