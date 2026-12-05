"use client";

/* Probashi Care: connect with a family member by their Sustho ID. Once they accept, their Sustho details
   (medicines, readings, appointments, reports, SOS) show in your own account, for example a parent in
   Bangladesh and a child abroad. Each side chooses what to share and can stop any time. Demo data. */

import Link from "next/link";
import { useEffect, useState } from "react";
import { Disclaimer, Phone, TopBack, useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { DemoCall, DemoNote, Section, Sheet, Tabs, useFmtDate, useT, type L } from "@/components/Dir";
import { FAMILY_DEMO, PERMS, RELS, type FamilyProfile, type Perm, type Rel } from "@/lib/demo2";
import { isoDay, useStored } from "@/lib/store";
import { readAccount } from "@/lib/account";
import { Scene } from "@/components/Scene";
import { Guide } from "@/components/Guide";

type Dir = "see" | "share";
type FLink = { id: string; rel: Rel; dir: Dir; perms: Perm[]; status: "pending" | "on"; since: string; demo?: boolean };

const ALL: Perm[] = PERMS.map((p) => p.id);
const DEFAULT: FLink[] = [
  { id: "SH-2093-5512", rel: "mother", dir: "see", perms: ALL, status: "on", since: isoDay(-40), demo: true },
  { id: "SH-6618-0247", rel: "father", dir: "see", perms: ALL, status: "pending", since: isoDay(), demo: true },
  { id: "SH-7781-3046", rel: "sibling", dir: "share", perms: ["meds", "appts", "sos"], status: "on", since: isoDay(-12), demo: true },
];
const ID_RE = /^SH-\d{4}-\d{4}$/;
const fmtId = (raw: string) => {
  const d = raw.replace(/\D/g, "").slice(0, 8);
  return d.length === 0 ? "" : "SH-" + d.slice(0, 4) + (d.length > 4 ? "-" + d.slice(4) : "");
};
const LV: Record<"good" | "warn" | "bad", { c: string; l: L }> = {
  good: { c: "chip", l: ["ভালো", "Good"] }, warn: { c: "chip a", l: ["একটু বেশি", "A bit high"] }, bad: { c: "chip r", l: ["বেশি", "High"] },
};

function tzOffsetMin(tz: string) {
  const d = new Date();
  const there = new Date(d.toLocaleString("en-US", { timeZone: tz }));
  const utc = new Date(d.toLocaleString("en-US", { timeZone: "UTC" }));
  return Math.round((there.getTime() - utc.getTime()) / 60000);
}

export default function Probashi() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n, tt } = useT();
  const toast = useToast();
  const [sid, setSid, sidReady] = useStored<string>("sustho-sid", "");
  const [links, setLinks] = useStored<FLink[]>("sustho-family", DEFAULT);
  const [tab, setTab] = useState<Dir>("see");
  const [connect, setConnect] = useState(false);
  const [view, setView] = useState<string | null>(null);
  const [edit, setEdit] = useState<FLink | null>(null);

  useEffect(() => {
    if (!sidReady || sid) return;
    const phone = readAccount()?.phone;
    const digits = phone ? phone.replace(/\D/g, "").slice(-8).padStart(8, "0") : String(Math.floor(10000000 + Math.random() * 89999999));
    setSid("SH-" + digits.slice(0, 4) + "-" + digits.slice(4));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sidReady, sid]);

  const open = links.find((l) => l.id === view && l.status === "on");
  if (open) return <Dashboard link={open} onBack={() => setView(null)} onStop={() => { setLinks(links.filter((l) => l !== open)); setView(null); toast(t("আর দেখা যাবে না, তাদের জানানো হয়েছে", "Stopped. They have been told.")); }} />;

  const copy = async () => {
    try { await navigator.clipboard.writeText(sid); toast(t("আইডি কপি হয়েছে", "ID copied")); } catch { toast(sid); }
  };
  const share = async () => {
    const text = t(`সুস্থ অ্যাপে আমার সাথে যুক্ত হতে এই আইডি দিন: ${sid}`, `Connect with me on Sustho using this ID: ${sid}`);
    try {
      if (navigator.share) { await navigator.share({ text }); return; }
    } catch { return; }
    copy();
  };

  const mine = links.filter((l) => l.dir === tab);

  return (
    <>
      <TopBack title={t("প্রবাসী কেয়ার", "Probashi care")} back="/services/" />
      <Scene kind="probashi" />
      <Guide id="probashi" />
      <DemoNote what={["ডেমো: পরিবারের তথ্য বানানো। আসল অ্যাপে দুই পক্ষ রাজি হলে তবেই তথ্য দেখা যাবে।", "Demo: the family details are made up. In the real app details show only after both sides agree."]} />

      <div className="card" style={{ marginTop: 0, background: "linear-gradient(135deg, rgba(107,165,255,.16), rgba(var(--fade-rgb),.92))", borderColor: "rgba(107,165,255,.4)" }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <span className="ic tone-blue"><I n="plane" size={20} /></span>
          <div style={{ flex: 1, fontSize: 13.5 }}>
            <b style={{ fontSize: 15 }}>{t("দূরে থেকেও পরিবারের যত্ন", "Care for family from anywhere")}</b>
            <div className="muted">{t("পরিবারের কারও সুস্থ আইডি দিয়ে যুক্ত হন। তারা রাজি হলে তাদের ওষুধ, রিডিং, অ্যাপয়েন্টমেন্ট আর রিপোর্ট আপনার অ্যাকাউন্টে দেখবেন।", "Connect using a family member's Sustho ID. Once they accept, their medicines, readings, appointments and reports show in your account.")}</div>
          </div>
        </div>
        <div style={{ marginTop: 12, padding: "10px 12px", borderRadius: 14, background: "var(--s2)", border: "1px dashed rgba(107,165,255,.5)" }}>
          <div className="small muted">{t("আমার সুস্থ আইডি", "My Sustho ID")}</div>
          <div className="row" style={{ gap: 8 }}>
            <b style={{ fontSize: 22, letterSpacing: ".04em", flex: 1, fontFamily: "ui-monospace, monospace" }}>{sid || "SH-····-····"}</b>
            <button className="call-ic" style={{ background: "var(--s3)", color: "var(--t)" }} onClick={copy} aria-label={t("কপি", "Copy")}><I n="copy" size={17} /></button>
            <button className="call-ic" onClick={share} aria-label={t("শেয়ার", "Share")}><I n="share" size={17} /></button>
          </div>
          <div className="small muted">{t("এই আইডি পরিবারকে দিন, যাতে তারা আপনার সাথে যুক্ত হতে পারে।", "Give this ID to family so they can connect with you.")}</div>
        </div>
        <button className="btn g" style={{ marginTop: 12 }} onClick={() => setConnect(true)}><I n="link" /> {t("পরিবারের কারও সাথে যুক্ত হন", "Connect a family member")}</button>
      </div>

      <Tabs items={[{ id: "see", l: ["যাদের দেখি", "Family I look after"], icon: "users" }, { id: "share", l: ["যারা আমাকে দেখে", "Who sees me"], icon: "eye" }]} value={tab} onChange={setTab} />

      <div className="dir-list">
        {mine.map((l) => {
          const p = FAMILY_DEMO[l.rel];
          const rel = tt(RELS.find((r) => r.id === l.rel)!.l);
          if (l.status === "pending")
            return (
              <div key={l.id} className="dept-row dir-row tone-slate" style={{ flexWrap: "wrap" }}>
                <span className="ic"><I n="clock" size={20} /></span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b style={{ display: "block" }}>{rel} · <span style={{ fontFamily: "ui-monospace, monospace" }}>{l.id}</span></b>
                  <div className="small muted">{l.dir === "see" ? t("অনুরোধ গেছে। তাদের ফোনে রাজি হলে তথ্য দেখাবে।", "Request sent. Details show once they accept on their phone.") : t("আপনি শেয়ার করতে চেয়েছেন। তারা গ্রহণ করলে চালু হবে।", "You offered to share. It starts once they accept.")}</div>
                  <div className="row" style={{ gap: 8, marginTop: 8 }}>
                    <button className="btn g sm" style={{ flex: 1 }} onClick={() => { setLinks(links.map((x) => (x === l ? { ...x, status: "on" } : x))); toast(t(`${tt(p.name)} রাজি হয়েছেন (ডেমো)`, `${tt(p.name)} accepted (demo)`)); }}><I n="check" size={16} /> {t("রাজি হয়েছে ধরে নিন (ডেমো)", "Pretend they accepted (demo)")}</button>
                    <button className="btn o sm" style={{ flex: "0 0 auto", width: "auto", paddingInline: 14 }} onClick={() => setLinks(links.filter((x) => x !== l))}>{t("বাতিল", "Cancel")}</button>
                  </div>
                </div>
              </div>
            );
          if (l.dir === "share")
            return (
              <button key={l.id} className="dept-row dir-row tone-blue" onClick={() => setEdit(l)}>
                <span className="ic"><I n="eye" size={20} /></span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b style={{ display: "block" }}>{tt(p.name)}</b>
                  <div className="small" style={{ color: "var(--tc)" }}>{rel} · {tt(p.place)}</div>
                  <div className="dir-meta" style={{ flexWrap: "wrap" }}>
                    {l.perms.map((pm) => <span key={pm} className="chip n" style={{ fontSize: 10.5 }}><I n={PERMS.find((x) => x.id === pm)!.icon} size={11} /> {tt(PERMS.find((x) => x.id === pm)!.l)}</span>)}
                  </div>
                </div>
                <I n="pencil" size={16} style={{ color: "var(--m)" }} />
              </button>
            );
          const missed = p.meds.filter((m) => m.status === "missed").length;
          const taken = p.meds.filter((m) => m.status === "taken").length;
          const lastR = p.readings[0];
          return (
            <button key={l.id} className={"dept-row dir-row tone-" + (missed ? "red" : "green")} onClick={() => setView(l.id)}>
              <span className="ic" style={{ fontWeight: 800 }}>{tt(p.name).slice(0, 1)}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row" style={{ gap: 6 }}>
                  <b style={{ flex: 1 }}>{tt(p.name)}</b>
                  <span className="small muted">{tt(p.active)}</span>
                </div>
                <div className="small" style={{ color: "var(--tc)" }}>{rel} · {tt(p.place)} · <LocalTime tz={p.tz} /></div>
                <div className="dir-meta" style={{ flexWrap: "wrap" }}>
                  {p.meds.length > 0 && <span className={missed ? "chip r" : "chip"} style={{ fontSize: 11 }}><I n="pill" size={11} /> {t(`আজ ${n(p.meds.length)}টির মধ্যে ${n(taken)}টি খেয়েছেন`, `Took ${taken} of ${p.meds.length} today`)}</span>}
                  {lastR && <span className={LV[lastR.level].c} style={{ fontSize: 11 }}>{lastR.kind === "bp" ? t("প্রেশার", "BP") : t("সুগার", "Sugar")} {n(lastR.v)}</span>}
                </div>
                {p.appts[0] && <div className="small muted" style={{ marginTop: 2 }}><I n="calendar" size={12} /> {tt(p.appts[0].when)} · {tt(p.appts[0].doc)}</div>}
              </div>
              <I n="chevron" size={18} style={{ color: "var(--m)" }} />
            </button>
          );
        })}
      </div>
      {mine.length === 0 && <div className="muted" style={{ textAlign: "center", padding: 16 }}>{tab === "see" ? t("এখনো কারও সাথে যুক্ত হননি", "Not connected to anyone yet") : t("কেউ আপনার তথ্য দেখছেন না", "Nobody can see your details")}</div>}

      <div className="card" style={{ fontSize: 13 }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <span className="ic tone-green"><I n="lock" size={18} /></span>
          <div style={{ flex: 1 }}>
            <b>{t("আপনার তথ্য, আপনার সিদ্ধান্ত", "Your details, your choice")}</b>
            <div className="muted">{t("যাদের আপনি গ্রহণ করবেন শুধু তারাই দেখবেন, আর শুধু যা আপনি বেছে দেবেন। যেকোনো সময় বন্ধ করতে পারবেন।", "Only people you accept can see, and only what you choose. You can stop any time.")}</div>
          </div>
        </div>
      </div>
      <Disclaimer />

      {connect && <ConnectSheet own={sid} existing={links} onClose={() => setConnect(false)} onSend={(l) => { setLinks([l, ...links]); setTab(l.dir); setConnect(false); toast(t("অনুরোধ পাঠানো হয়েছে", "Request sent")); }} />}
      {edit && <ShareSheet link={edit} onClose={() => setEdit(null)} onSave={(perms) => { setLinks(links.map((x) => (x === edit ? { ...x, perms } : x))); setEdit(null); toast(t("সেভ হয়েছে", "Saved")); }} onStop={() => { setLinks(links.filter((x) => x !== edit)); setEdit(null); toast(t("শেয়ার বন্ধ হয়েছে", "Sharing stopped")); }} />}
    </>
  );
}

function LocalTime({ tz }: { tz: string }) {
  const { lang, t, n } = useT();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); const id = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(id); }, []);
  if (!now) return null;
  const time = new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: tz }).format(now);
  const diff = (tzOffsetMin(tz) + now.getTimezoneOffset()) / 60;
  const d = diff === 0 ? "" : diff > 0 ? t(` (আপনার চেয়ে ${n(diff)} ঘণ্টা এগিয়ে)`, ` (${diff} h ahead of you)`) : t(` (আপনার চেয়ে ${n(-diff)} ঘণ্টা পিছিয়ে)`, ` (${-diff} h behind you)`);
  return <span>{t("ওখানে এখন ", "Their time ")}{time}{d}</span>;
}

function ConnectSheet({ own, existing, onClose, onSend }: { own: string; existing: FLink[]; onClose: () => void; onSend: (l: FLink) => void }) {
  const { t, tt } = useT();
  const [id, setId] = useState("");
  const [dir, setDir] = useState<Dir>("see");
  const [rel, setRel] = useState<Rel>("mother");
  const [perms, setPerms] = useState<Perm[]>(ALL);
  const [tried, setTried] = useState(false);
  const err = !ID_RE.test(id) ? t("আইডি এমন হবে: SH-1234-5678", "The ID looks like SH-1234-5678") : id === own ? t("এটা আপনার নিজের আইডি", "That is your own ID") : existing.some((l) => l.id === id && l.dir === dir) ? t("এই আইডির সাথে আগেই যুক্ত আছেন", "Already connected to this ID") : null;
  const send = () => {
    setTried(true);
    if (err || perms.length === 0) return;
    onSend({ id, rel, dir, perms, status: "pending", since: isoDay() });
  };
  return (
    <Sheet onClose={onClose} icon="link" tone="blue" title={t("পরিবারের সাথে যুক্ত হন", "Connect with family")} sub={t("তাদের সুস্থ আইডি লাগবে", "You need their Sustho ID")}>
      <div className="field">
        <label htmlFor="fid">{t("তাদের সুস্থ আইডি", "Their Sustho ID")}</label>
        <input id="fid" value={id} onChange={(e) => setId(fmtId(e.target.value))} placeholder="SH-1234-5678" inputMode="numeric" style={{ fontFamily: "ui-monospace, monospace", fontSize: 20, letterSpacing: ".04em" }} />
        {tried && err && <div className="err">{err}</div>}
        <div className="small muted" style={{ marginTop: 4 }}>{t("তাদের অ্যাপের প্রবাসী কেয়ার পাতায় আইডি দেখা যায়।", "They can find it on the Probashi care page of their app.")}</div>
      </div>
      <Tabs items={[{ id: "see", l: ["আমি তাদের দেখব", "I look after them"], icon: "users" }, { id: "share", l: ["তারা আমাকে দেখবে", "They look after me"], icon: "eye" }]} value={dir} onChange={setDir} />
      <div className="small muted" style={{ marginBottom: 6 }}>{t("তারা আপনার কে", "Who they are to you")}</div>
      <div className="slots">{RELS.map((r) => <button key={r.id} className={"pill" + (rel === r.id ? " on" : "")} onClick={() => setRel(r.id)} aria-pressed={rel === r.id}>{tt(r.l)}</button>)}</div>
      <div className="small muted" style={{ marginBottom: 4 }}>{dir === "see" ? t("কী দেখতে চান (তারা বদলাতে পারবেন)", "What you ask to see (they can change it)") : t("কী দেখাবেন", "What they will see")}</div>
      <div className="card" style={{ margin: "0 0 12px", background: "var(--s2)", padding: "0 12px" }}>
        {PERMS.map((p) => {
          const on = perms.includes(p.id);
          return (
            <button key={p.id} className="check-row" onClick={() => setPerms(on ? perms.filter((x) => x !== p.id) : [...perms, p.id])} aria-pressed={on}>
              <span className={"box" + (on ? " on" : "")}>{on && <I n="check" size={14} />}</span>
              <I n={p.icon} size={16} style={{ color: "var(--m)" }} /> {tt(p.l)}
            </button>
          );
        })}
      </div>
      {tried && perms.length === 0 && <div className="err small" style={{ color: "var(--r)", marginBottom: 8 }}>{t("অন্তত একটা বেছে নিন", "Pick at least one")}</div>}
      <button className="btn g" onClick={send}><I n="send" /> {t("অনুরোধ পাঠান", "Send request")}</button>
      <div className="small muted" style={{ marginTop: 8, textAlign: "center" }}>{t("তাদের ফোনে অনুরোধ যাবে। তারা রাজি হলে তবেই চালু হবে।", "They get the request on their phone. Nothing is shared until they accept.")}</div>
    </Sheet>
  );
}

function ShareSheet({ link, onClose, onSave, onStop }: { link: FLink; onClose: () => void; onSave: (p: Perm[]) => void; onStop: () => void }) {
  const { t, tt } = useT();
  const fmt = useFmtDate();
  const p = FAMILY_DEMO[link.rel];
  const [perms, setPerms] = useState<Perm[]>(link.perms);
  return (
    <Sheet onClose={onClose} icon="eye" tone="blue" title={tt(p.name)} sub={`${tt(RELS.find((r) => r.id === link.rel)!.l)} · ${t("দেখছেন", "Sees you since")} ${fmt(link.since)}`}>
      <div className="small muted" style={{ marginBottom: 4 }}>{t("তারা আপনার যা দেখতে পান", "What they can see")}</div>
      <div className="card" style={{ margin: "0 0 12px", background: "var(--s2)", padding: "0 12px" }}>
        {PERMS.map((pm) => {
          const on = perms.includes(pm.id);
          return (
            <button key={pm.id} className="check-row" onClick={() => setPerms(on ? perms.filter((x) => x !== pm.id) : [...perms, pm.id])} aria-pressed={on}>
              <span className={"toggle" + (on ? "" : " off")} /> <I n={pm.icon} size={16} style={{ color: "var(--m)" }} /> {tt(pm.l)}
            </button>
          );
        })}
      </div>
      <button className="btn g" onClick={() => onSave(perms)}><I n="check" /> {t("সেভ করুন", "Save")}</button>
      <button className="btn o sm" style={{ marginTop: 8 }} onClick={onStop}><I n="unlink" size={16} /> {t("শেয়ার পুরো বন্ধ করুন", "Stop sharing completely")}</button>
    </Sheet>
  );
}

function Dashboard({ link, onBack, onStop }: { link: FLink; onBack: () => void; onStop: () => void }) {
  const { t, n, tt } = useT();
  const toast = useToast();
  const p: FamilyProfile = FAMILY_DEMO[link.rel];
  const has = (x: Perm) => link.perms.includes(x);
  const missed = p.meds.filter((m) => m.status === "missed");
  const bad = p.readings.filter((r) => r.level === "bad");
  const phone = "01000-0012" + String(10 + RELS.findIndex((r) => r.id === link.rel));

  const Hidden = () => <div className="small muted">{t("এটা আপনার সাথে শেয়ার করা হয়নি", "Not shared with you")}</div>;

  return (
    <>
      <div className="top">
        <button className="back" onClick={onBack} aria-label={t("ফিরে যান", "Go back")}>‹</button>
        <div className="title" style={{ flex: 1 }}>{tt(p.name)}</div>
      </div>
      <DemoNote what={["ডেমো: এই পরিবারের সদস্যের তথ্য বানানো।", "Demo: this family member's details are made up."]} />

      <div className="card" style={{ marginTop: 0 }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <span className="ic tone-blue" style={{ width: 52, height: 52, fontSize: 22, fontWeight: 800 }}>{tt(p.name).slice(0, 1)}</span>
          <div style={{ flex: 1 }}>
            <b style={{ fontSize: 17 }}>{tt(p.name)}</b>
            <div className="small muted">{tt(RELS.find((r) => r.id === link.rel)!.l)} · {t(`${n(p.age)} বছর`, `${p.age} years`)} · {t("রক্ত", "Blood")} {p.blood}</div>
            <div className="small" style={{ color: "var(--b)" }}><I n="pin" size={12} /> {tt(p.place)}</div>
            <div className="small"><I n="clock" size={12} /> <LocalTime tz={p.tz} /></div>
            <div className="small muted">{t("শেষ সক্রিয়", "Last active")} {tt(p.active)}</div>
          </div>
        </div>
        {p.conditions.length > 0 && <div className="row" style={{ gap: 6, marginTop: 10, flexWrap: "wrap" }}>{p.conditions.map((c, i) => <span key={i} className="chip n">{tt(c)}</span>)}</div>}
        <div className="row" style={{ gap: 8, marginTop: 12 }}>
          <div style={{ flex: 1 }}><DemoCall num={phone} /></div>
        </div>
      </div>

      {(missed.length > 0 || bad.length > 0) && (
        <div className="card redcard">
          <b style={{ fontSize: 15 }}><I n="warn" size={16} /> {t("নজর দিন", "Needs attention")}</b>
          <ul className="info-list" style={{ marginTop: 6 }}>
            {has("meds") && missed.map((m, i) => <li key={"m" + i}>{t(`${tt(m.time)} এর ${tt(m.name)} খাওয়া হয়নি`, `Missed ${tt(m.name)} at ${tt(m.time)}`)}</li>)}
            {has("readings") && bad.map((r, i) => <li key={"r" + i}>{t(`${r.kind === "bp" ? "প্রেশার" : "সুগার"} ${n(r.v)}, ${tt(r.when)}`, `${r.kind === "bp" ? "BP" : "Sugar"} ${r.v}, ${tt(r.when)}`)}</li>)}
          </ul>
          <div className="small muted" style={{ marginTop: 4 }}>{t("ফোন করে খোঁজ নিন। সমস্যা বাড়লে ডাক্তার দেখাতে সাহায্য করুন।", "Give them a call. If things get worse, help them see a doctor.")}</div>
        </div>
      )}

      <Section><I n="pill" size={16} /> {t("আজকের ওষুধ", "Today's medicines")}</Section>
      <div className="card" style={{ marginTop: 0, padding: "4px 14px" }}>
        {!has("meds") ? <Hidden /> : p.meds.length === 0 ? <div className="small muted" style={{ padding: "8px 0" }}>{t("কোনো নিয়মিত ওষুধ নেই", "No regular medicines")}</div> : p.meds.map((m, i) => (
          <div key={i} className="check-row" style={{ cursor: "default" }}>
            <span className={"box" + (m.status === "taken" ? " on" : "")} style={m.status === "missed" ? { borderColor: "var(--r)", color: "var(--r)" } : undefined}>{m.status === "taken" ? <I n="check" size={14} /> : m.status === "missed" ? <I n="x" size={14} /> : null}</span>
            <span style={{ flex: 1 }}><b style={{ display: "block" }}>{tt(m.name)}</b><span className="small muted">{tt(m.dose)}</span></span>
            <span style={{ textAlign: "right" }}>
              <span className="small" style={{ display: "block" }}>{tt(m.time)}</span>
              <span className={m.status === "taken" ? "chip" : m.status === "missed" ? "chip r" : "chip n"} style={{ fontSize: 10.5 }}>{m.status === "taken" ? t("খেয়েছেন", "Taken") : m.status === "missed" ? t("খাননি", "Missed") : t("বাকি", "Later")}</span>
            </span>
          </div>
        ))}
      </div>

      <Section><I n="activity" size={16} /> {t("সুগার ও প্রেশার", "Sugar and BP")}</Section>
      <div className="card" style={{ marginTop: 0, padding: "4px 14px" }}>
        {!has("readings") ? <Hidden /> : p.readings.length === 0 ? <div className="small muted" style={{ padding: "8px 0" }}>{t("কোনো রিডিং নেই", "No readings")}</div> : p.readings.map((r, i) => (
          <div key={i} className="row" style={{ padding: "9px 0", borderBottom: i < p.readings.length - 1 ? "1px solid var(--line)" : "none" }}>
            <span style={{ flex: 1 }}><b>{r.kind === "bp" ? t("প্রেশার", "BP") : t("সুগার", "Sugar")} {n(r.v)}</b><span className="small muted" style={{ display: "block" }}>{tt(r.when)}</span></span>
            <span className={LV[r.level].c} style={{ fontSize: 11 }}>{tt(LV[r.level].l)}</span>
          </div>
        ))}
      </div>

      <Section><I n="calendar" size={16} /> {t("ডাক্তারের অ্যাপয়েন্টমেন্ট", "Doctor appointments")}</Section>
      <div className="card" style={{ marginTop: 0 }}>
        {!has("appts") ? <Hidden /> : p.appts.length === 0 ? <div className="small muted">{t("সামনে কোনো অ্যাপয়েন্টমেন্ট নেই", "No upcoming appointments")}</div> : p.appts.map((a, i) => (
          <div key={i} className="row" style={{ alignItems: "flex-start" }}>
            <span className="ic tone-teal"><I n="steth" size={18} /></span>
            <div style={{ flex: 1 }}>
              <b>{tt(a.doc)}</b>
              <div className="small muted">{tt(a.spec)} · {tt(a.how)}</div>
              <div className="small">{tt(a.when)}{a.serial ? t(` · সিরিয়াল ${n(a.serial)}`, ` · Serial ${a.serial}`) : ""}</div>
            </div>
          </div>
        ))}
        <Link href="/serial/" className="btn o sm" style={{ marginTop: 10 }}><I n="plus" size={16} /> {t("তাদের জন্য ডাক্তার বুক করুন", "Book a doctor for them")}</Link>
      </div>

      <Section><I n="folder" size={16} /> {t("রিপোর্ট", "Reports")}</Section>
      <div className="card" style={{ marginTop: 0, padding: "4px 14px" }}>
        {!has("reports") ? <Hidden /> : p.reports.length === 0 ? <div className="small muted" style={{ padding: "8px 0" }}>{t("কোনো রিপোর্ট নেই", "No reports")}</div> : p.reports.map((r, i) => (
          <div key={i} className="row" style={{ padding: "9px 0", borderBottom: i < p.reports.length - 1 ? "1px solid var(--line)" : "none" }}>
            <span className="ic tone-slate" style={{ width: 36, height: 36 }}><I n="file" size={16} /></span>
            <span style={{ flex: 1 }}><b>{tt(r.l)}</b><span className="small muted" style={{ display: "block" }}>{tt(r.when)} · {tt(r.note)}</span></span>
          </div>
        ))}
      </div>

      <Section><I n="siren" size={16} /> {t("জরুরি SOS", "Emergency SOS")}</Section>
      <div className="card" style={{ marginTop: 0, fontSize: 13 }}>
        {has("sos") ? t("তারা SOS চাপলে আপনি সাথে সাথে তাদের লোকেশন সহ সতর্কতা পাবেন। দূরে থাকলে আপনি নিজে তাদের হাসপাতালে নিতে পারবেন না, তাই কাছের কাউকে জরুরি যোগাযোগ হিসেবে রাখুন।", "If they press SOS you get an alert with their location at once. From abroad you cannot take them to hospital yourself, so keep someone nearby as their emergency contact.") : <Hidden />}
      </div>

      <div className="row" style={{ gap: 8, padding: "0 14px 12px" }}>
        <Link href="/pharmacy/" className="btn o sm" style={{ flex: 1 }}><I n="bike" size={16} /> {t("ওষুধ পাঠান", "Send medicines")}</Link>
        <button className="btn o sm" style={{ flex: 1 }} onClick={() => toast(t("বিদেশি কার্ড বা রেমিট্যান্স ওয়ালেট দিয়ে পেমেন্ট (ডেমো)", "Pay by foreign card or remittance wallet (demo)"))}><I n="wallet" size={16} /> {t("বিদেশ থেকে পেমেন্ট", "Pay from abroad")}</button>
      </div>
      <div style={{ padding: "0 14px 12px" }}>
        <Link href="/insurance/" className="btn o sm"><I n="shieldok" size={16} /> {t("পরিবারের জন্য স্বাস্থ্য বিমা দেখুন", "Health insurance for the family")}</Link>
      </div>
      <div style={{ padding: "0 14px 12px" }}>
        <button className="btn o sm" onClick={onStop}><I n="unlink" size={16} /> {t("আর দেখব না", "Stop looking after")}</button>
      </div>
      <Disclaimer />
    </>
  );
}
