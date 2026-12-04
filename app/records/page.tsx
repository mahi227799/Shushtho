"use client";

/* Records tab: the health vault, prescription scanner, reports, vaccine card and health logs in one place.
   Everything is kept on this phone; nothing is uploaded. */

import Link from "next/link";
import { useEffect, useState } from "react";
import { LangSwitch, Phone } from "@/components/Phone";
import { I } from "@/components/Icon";
import { Section, useT, type L } from "@/components/Dir";
import { listDocs } from "@/lib/vault";

const DOCS: { href: string; l: L; sub: L; icon: string; tone: string }[] = [
  { href: "/prescription/", l: ["প্রেসক্রিপশন স্ক্যান", "Scan a prescription"], sub: ["কোন ওষুধ কিসের জন্য", "What each medicine is for"], icon: "scantext", tone: "green" },
  { href: "/vault/?c=report", l: ["টেস্টের রিপোর্ট", "Test reports"], sub: ["সহজ ভাষায় ব্যাখ্যা", "Explained simply"], icon: "file", tone: "blue" },
  { href: "/vaccine/", l: ["টিকার কার্ড", "Vaccine card"], sub: ["EPI ও Td সময়সূচি", "EPI and Td schedule"], icon: "syringe", tone: "purple" },
  { href: "/vault/?c=bill", l: ["বিল ও রসিদ", "Bills and receipts"], sub: ["ইন্স্যুরেন্স ক্লেইমের জন্য", "For insurance claims"], icon: "wallet", tone: "amber" },
];
const LOGS: { href: string; l: L; icon: string; tone: string }[] = [
  { href: "/ncd/", l: ["সুগার ও প্রেশার", "Sugar & BP"], icon: "activity", tone: "red" },
  { href: "/period/", l: ["মাসিক ট্র্যাকার", "Period tracker"], icon: "calheart", tone: "pink" },
  { href: "/reminders/", l: ["ওষুধের অ্যালার্ম", "Medicine reminders"], icon: "alarm", tone: "purple" },
];

export default function Records() {
  return (
    <Phone tab="records">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n, tt } = useT();
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => { listDocs().then((d) => setCount(d.length)).catch(() => setCount(0)); }, []);
  return (
    <>
      <div className="top">
        <div className="title" style={{ flex: 1, fontSize: 22 }}>{t("রেকর্ড", "Records")}</div>
        <LangSwitch compact />
      </div>
      <div className="small muted" style={{ padding: "0 18px 12px" }}>{t("রিপোর্ট, প্রেসক্রিপশন আর টিকার কার্ড এক জায়গায়। সব এই ফোনেই থাকে।", "Reports, prescriptions and vaccine cards in one place. Everything stays on this phone.")}</div>

      <Link href="/vault/" className="card tone-slate tab-hero">
        <span className="ic" style={{ width: 54, height: 54 }}><I n="folder" size={28} /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <b style={{ fontSize: 18 }}>{t("হেলথ ভল্ট", "Health vault")}</b>
          <div className="small muted">{count ? t(`আপনার ${n(count)}টি ডকুমেন্ট রাখা আছে`, `${count} document${count === 1 ? "" : "s"} saved`) : t("ছবি তুলে রাখুন, সহজ ভাষায় ব্যাখ্যা পান", "Save photos and get plain-language explanations")}</div>
        </div>
        <I n="chevron" size={18} />
      </Link>

      <div className="grid2">
        {DOCS.map((d) => (
          <Link key={d.href} href={d.href} className={"tile tinted tone-" + d.tone} style={{ textAlign: "left", padding: 12 }}>
            <div className={"ic tone-" + d.tone} style={{ margin: "0 0 8px" }}><I n={d.icon} size={20} /></div>
            <b style={{ fontSize: 14, display: "block" }}>{tt(d.l)}</b>
            <span className="small muted">{tt(d.sub)}</span>
          </Link>
        ))}
      </div>

      <Section>{t("স্বাস্থ্যের হিসাব", "Health logs")}</Section>
      <div className="grid3">
        {LOGS.map((d) => (
          <Link key={d.href} href={d.href} className={"tile tinted tone-" + d.tone}>
            <div className={"ic tone-" + d.tone}><I n={d.icon} size={20} /></div>
            <div>{tt(d.l)}</div>
          </Link>
        ))}
      </div>

      <Link href="/settings/?s=privacy" className="card row" style={{ gap: 12 }}>
        <span className="ic tone-slate"><I n="lock" size={20} /></span>
        <div style={{ flex: 1 }}>
          <b style={{ fontSize: 14 }}>{t("আমার তথ্য ডাউনলোড বা মুছুন", "Download or delete my data")}</b>
          <div className="small muted">{t("কোনো সার্ভারে কিছু পাঠানো হয় না", "Nothing is sent to any server")}</div>
        </div>
        <I n="chevron" size={18} />
      </Link>
      <div className="row" style={{ justifyContent: "center", paddingBottom: 8 }}><span className="demo">{t("ডেমো ডেটা · স্ট্যাটিক প্রোটোটাইপ", "Demo data · Static prototype")}</span></div>
    </>
  );
}
