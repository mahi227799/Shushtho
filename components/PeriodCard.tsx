"use client";
/* Period tracker card on the Gynae screen: shows where the cycle is and opens the tracker. Reads only this phone. */
import Link from "next/link";
import { useMemo } from "react";
import { I } from "@/components/Icon";
import { useT } from "@/components/Dir";
import { isoDay, useStored } from "@/lib/store";
import { DEF_PREFS, PERIOD_KEY, PREFS_KEY, analyse, demoData, type PeriodData, type PeriodPrefs } from "@/lib/period";

export function PeriodCard() {
  const { t, n } = useT();
  const [stored, , r1] = useStored<PeriodData | null>(PERIOD_KEY, null);
  const [prefs, , r2] = useStored<PeriodPrefs>(PREFS_KEY, DEF_PREFS);
  const info = useMemo(() => {
    if (!r1 || !r2) return null;
    const data = stored ?? demoData();
    const a = analyse(data, prefs, isoDay());
    const demo = data.periods.some((p) => p.demo);
    const line = a.onPeriod ? t(`মাসিকের দিন ${n(a.periodDay)}`, `Period day ${a.periodDay}`)
      : a.late ? t(`মাসিক ${n(a.late)} দিন দেরি`, `Period ${a.late} day${a.late === 1 ? "" : "s"} late`)
      : a.nextStart ? (a.daysToNext === 0 ? t("পরের মাসিক আজ (আনুমানিক)", "Next period today (estimate)") : t(`পরের মাসিক ${n(a.daysToNext)} দিন পরে`, `Next period in ${a.daysToNext} day${a.daysToNext === 1 ? "" : "s"}`))
      : t("মাসিক লিখুন, রিমাইন্ডার পান", "Log your period, get reminders");
    return { line, demo, flag: a.checks.length > 0 };
  }, [r1, r2, stored, prefs, t, n]);
  return (
    <Link href="/period/" className="card tone-pink pt-hero row" style={{ gap: 12, display: "flex" }}>
      <span className="ic" style={{ width: 50, height: 50 }}><I n="calheart" size={26} /></span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <b style={{ fontSize: 16 }}>{t("মাসিক ট্র্যাকার", "Period tracker")}</b>
        <div className="small" style={{ color: "var(--pink-t)" }}>{info ? info.line : t("ক্যালেন্ডার, রিমাইন্ডার ও চক্রের হিসাব", "Calendar, reminders and cycle check")}</div>
        {info && (info.demo || info.flag) && (
          <div className="row" style={{ gap: 6, marginTop: 4 }}>
            {info.flag && <span className="chip a" style={{ fontSize: 10.5, padding: "2px 7px" }}>{t("ডাক্তারকে দেখানোর মতো বিষয় আছে", "Something to show a doctor")}</span>}
            {info.demo && <span className="chip n" style={{ fontSize: 10.5, padding: "2px 7px" }}>{t("ডেমো", "demo")}</span>}
          </div>
        )}
      </div>
      <I n="chevron" size={18} />
    </Link>
  );
}
