"use client";

/* Shared pieces for the service directory screens (doctors, labs, pharmacies, ambulances, clinics).
   Everything here is demo data: names, numbers and prices are made up. */

import { useLang } from "@/lib/i18n";
import { I } from "@/components/Icon";
import { useToast } from "@/components/Phone";

export type L = [string, string];

export const DAYS: L[] = [["শনি", "Sat"], ["রবি", "Sun"], ["সোম", "Mon"], ["মঙ্গল", "Tue"], ["বুধ", "Wed"], ["বৃহঃ", "Thu"], ["শুক্র", "Fri"]];
/** Index into DAYS for today (Saturday = 0, as Bangladesh weeks start on Saturday). */
export const todayIdx = () => (new Date().getDay() + 1) % 7;

export function useT() {
  const { t, n, money, lang } = useLang();
  const tt = (l: L) => t(l[0], l[1]);
  const days = (d: number[]) => (d.length === 7 ? t("প্রতিদিন", "Every day") : d.map((i) => tt(DAYS[i])).join(", "));
  return { t, n, money, lang, tt, days };
}

/** Small amber note at the top of each directory: the names and numbers are not real. */
export function DemoNote({ what }: { what?: L }) {
  const { t, tt } = useT();
  return (
    <div className="demo-note">
      <I n="help" size={15} />
      <span>{what ? tt(what) : t("ডেমো ডেটা: নাম, নম্বর ও দাম বানানো। আসল তালিকা আসবে যাচাই করা পার্টনার থেকে।", "Demo data: names, numbers and prices are made up. Real lists come from verified partners.")}</span>
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div style={{ padding: "0 14px 10px", position: "relative" }}>
      <I n="search" size={17} style={{ position: "absolute", left: 28, top: 15, color: "var(--m)" }} />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} style={{ paddingLeft: 40 }} />
    </div>
  );
}

export function Pills<T extends string | number>({ items, value, onChange, label }: { items: { id: T; l: L; icon?: string }[]; value: T; onChange: (v: T) => void; label?: string }) {
  const { tt } = useT();
  return (
    <div className="seg" role="group" aria-label={label}>
      {items.map((x) => (
        <button key={String(x.id)} className={"pill" + (value === x.id ? " on" : "")} onClick={() => onChange(x.id)} aria-pressed={value === x.id}>
          {x.icon && <I n={x.icon} size={14} />} {tt(x.l)}
        </button>
      ))}
    </div>
  );
}

export function Sheet({ onClose, icon, tone, title, sub, children }: { onClose: () => void; icon: string; tone: string; title: string; sub?: string; children: React.ReactNode }) {
  const { t } = useT();
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="sheet" role="dialog" aria-label={title} style={{ maxHeight: "88%", overflowY: "auto" }}>
        <div className="grab" />
        <div className="row" style={{ marginBottom: 10, alignItems: "flex-start" }}>
          <span className={"ic tone-" + tone} style={{ width: 48, height: 48 }}><I n={icon} size={24} /></span>
          <div style={{ flex: 1 }}>
            <b style={{ fontSize: 18, lineHeight: 1.25, display: "block" }}>{title}</b>
            {sub && <div className="small muted">{sub}</div>}
          </div>
          <button className="back" onClick={onClose} aria-label={t("বন্ধ করুন", "Close")}><I n="x" size={18} /></button>
        </div>
        {children}
      </div>
    </>
  );
}

/** Label / value table. */
export function KV({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <div className="card" style={{ margin: "0 0 12px", background: "var(--s2)", padding: "4px 12px" }}>
      {rows.map(([k, v], i) => (
        <div key={i} className="row" style={{ padding: "8px 0", fontSize: 13.5, borderBottom: i < rows.length - 1 ? "1px solid var(--line)" : "none", alignItems: "flex-start" }}>
          <span className="muted" style={{ flexShrink: 0 }}>{k}</span><div className="sp" /><b style={{ textAlign: "right" }}>{v}</b>
        </div>
      ))}
    </div>
  );
}

/** A made-up phone number with a call button. Demo numbers start with 010, which no Bangladesh operator uses. */
export function DemoCall({ num, compact = false }: { num: string; compact?: boolean }) {
  const { t, n } = useT();
  const toast = useToast();
  const onCall = () => toast(t(`ডেমো নম্বর ${n(num)}, আসল কল হবে না`, `Demo number ${num}, no real call`));
  if (compact)
    return (
      <button className="call-ic" onClick={(e) => { e.stopPropagation(); onCall(); }} aria-label={t("কল করুন ", "Call ") + n(num)}>
        <I n="phone" size={18} />
      </button>
    );
  return (
    <button className="btn o sm" onClick={onCall} style={{ justifyContent: "space-between", paddingInline: 14 }}>
      <span className="row" style={{ gap: 8 }}><I n="phone" size={16} /> {n(num)}</span>
      <span style={{ color: "var(--g)" }}>{t("কল", "Call")}</span>
    </button>
  );
}

export const PAY_ALL = ["bKash", "Nagad", "Rocket", "Card", "COD"] as const;
export type Pay = (typeof PAY_ALL)[number];

export function PayPicker({ methods, value, onChange }: { methods: readonly Pay[]; value: Pay; onChange: (p: Pay) => void }) {
  const { t } = useT();
  const label = (p: Pay) => (p === "COD" ? t("ক্যাশ", "Cash") : p === "Card" ? t("কার্ড", "Card") : p);
  return (
    <div style={{ marginBottom: 12 }}>
      <div className="small muted" style={{ marginBottom: 6 }}>{t("কীভাবে পেমেন্ট করবেন", "How will you pay")}</div>
      <div className="pay">
        {methods.map((p) => <button key={p} className={value === p ? "on" : ""} onClick={() => onChange(p)} aria-pressed={value === p}>{label(p)}</button>)}
      </div>
    </div>
  );
}

/** Read-only payment chips for a list row. */
export function PayChips({ methods }: { methods: readonly Pay[] }) {
  const { t } = useT();
  return (
    <span className="row" style={{ gap: 4, flexWrap: "wrap" }}>
      {methods.map((p) => <span key={p} className="chip n" style={{ fontSize: 10.5, padding: "2px 7px" }}>{p === "COD" ? t("ক্যাশ", "Cash") : p === "Card" ? t("কার্ড", "Card") : p}</span>)}
    </span>
  );
}

export function Stars({ v }: { v: number }) {
  const { n } = useT();
  return <span className="row" style={{ gap: 3, color: "var(--star)", fontSize: 12, fontWeight: 700 }}><I n="star" size={13} />{n(v.toFixed(1))}</span>;
}

export function Empty() {
  const { t } = useT();
  return <div className="muted" style={{ textAlign: "center", padding: 24 }}>{t("কিছু পাওয়া যায়নি", "Nothing found")}</div>;
}

export function Section({ children }: { children: React.ReactNode }) {
  return <div style={{ padding: "6px 18px 8px", fontWeight: 700, fontSize: 15 }}>{children}</div>;
}

/** The next `count` dates on which someone sits, as offsets from today (0 = today). */
export function nextDays(days: number[], count = 3) {
  const out: { idx: number; off: number }[] = [];
  const t0 = todayIdx();
  for (let off = 0; off < 14 && out.length < count; off++) {
    const idx = (t0 + off) % 7;
    if (days.includes(idx)) out.push({ idx, off });
  }
  return out;
}

export function useDayLabel() {
  const { t, tt } = useT();
  return (d: { idx: number; off: number }) => (d.off === 0 ? t("আজ", "Today") : d.off === 1 ? t("কাল", "Tomorrow") : tt(DAYS[d.idx]));
}

/** Seven small boxes, the sitting days lit. */
export function WeekStrip({ days }: { days: number[] }) {
  const { tt } = useT();
  const today = todayIdx();
  return (
    <div className="week">
      {DAYS.map((d, i) => (
        <span key={i} className={(days.includes(i) ? "on" : "") + (i === today ? " today" : "")}>{tt(d)}</span>
      ))}
    </div>
  );
}

const MONTHS: L[] = [["জানু", "Jan"], ["ফেব্রু", "Feb"], ["মার্চ", "Mar"], ["এপ্রিল", "Apr"], ["মে", "May"], ["জুন", "Jun"], ["জুলাই", "Jul"], ["আগস্ট", "Aug"], ["সেপ্টে", "Sep"], ["অক্টো", "Oct"], ["নভে", "Nov"], ["ডিসে", "Dec"]];

/** "12 Dec 2026" / "১২ ডিসে ২০২৬" from an ISO date. */
export function useFmtDate() {
  const { n, tt } = useT();
  return (iso: string, year = true) => {
    const [y, m, d] = iso.split("-").map(Number);
    if (!y || !m || !d) return iso;
    return `${n(d)} ${tt(MONTHS[m - 1])}${year ? " " + n(y) : ""}`;
  };
}

/** Two-option switch for screen sections (same look as the sign-in tabs). */
export function Tabs<T extends string>({ items, value, onChange }: { items: { id: T; l: L; icon?: string }[]; value: T; onChange: (v: T) => void }) {
  const { tt } = useT();
  return (
    <div className="auth-tabs" role="tablist" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
      {items.map((x) => (
        <button key={x.id} role="tab" aria-selected={value === x.id} className={value === x.id ? "on" : ""} onClick={() => onChange(x.id)}>
          {x.icon && <I n={x.icon} size={16} />} {tt(x.l)}
        </button>
      ))}
    </div>
  );
}

/** Props for a whole list row that opens something on tap but also holds its own call button
    (a button inside a button is invalid HTML, so the row is a div that acts like one). */
export function rowTap(fn: () => void) {
  return { role: "button" as const, tabIndex: 0, onClick: fn, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } } };
}

/** First letters of a name after "Dr." / "ডা.", e.g. "FI". */
export const initials = (name: string) => name.replace(/^(ডা\.|Dr\.)\s*/, "").split(/\s+/).slice(0, 2).map((w) => w[0]).join("");
