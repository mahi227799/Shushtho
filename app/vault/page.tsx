"use client";

/* Health Vault: take photos of reports, prescriptions and other documents and keep them on this phone.
   Files are stored only in this browser (IndexedDB). Nothing is uploaded, so it stays a static frontend. */

import { useEffect, useMemo, useRef, useState } from "react";
import { Disclaimer, Phone, TopBack, useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { CameraCapture } from "@/components/CameraCapture";
import { Pills, SearchBox, Sheet, useT, type L } from "@/components/Dir";
import { compressImage, delDoc, demoReportImage, listDocs, putDoc, type VaultCat, type VaultDoc } from "@/lib/vault";
import { DocExplain } from "@/components/DocExplain";
import { isoDay } from "@/lib/store";

const CATS: { id: VaultCat; l: L; icon: string; tone: string }[] = [
  { id: "report", l: ["টেস্ট রিপোর্ট", "Test report"], icon: "flask", tone: "blue" },
  { id: "rx", l: ["প্রেসক্রিপশন", "Prescription"], icon: "file", tone: "green" },
  { id: "scan", l: ["এক্স-রে / স্ক্যান", "X-ray / scan"], icon: "bone", tone: "purple" },
  { id: "bill", l: ["বিল ও রসিদ", "Bills"], icon: "wallet", tone: "amber" },
  { id: "vaccine", l: ["টিকা কার্ড", "Vaccine card"], icon: "syringe", tone: "teal" },
  { id: "other", l: ["অন্যান্য", "Other"], icon: "folder", tone: "slate" },
];
/** Prescriptions and test reports get a plain-language explanation (demo). */
const EXPLAINS = (c: VaultCat) => c === "rx" || c === "report";
const PEOPLE: L[] = [["আমি", "Me"], ["মা", "Mother"], ["বাবা", "Father"], ["সন্তান", "Child"], ["স্বামী / স্ত্রী", "Spouse"]];
const today = () => new Date().toISOString().slice(0, 10);
const DEMO: (VaultDoc & { tl: L; pl: L })[] = [
  { id: "demo1", title: "", tl: ["CBC রিপোর্ট", "CBC report"], cat: "report", person: "", pl: PEOPLE[0], date: isoDay(-4), demo: true, added: 3 },
  { id: "demo2", title: "", tl: ["ডা. ফারহানা ইসলামের প্রেসক্রিপশন", "Dr. Farhana Islam prescription"], cat: "rx", person: "", pl: PEOPLE[0], date: isoDay(-3), demo: true, added: 2 },
  { id: "demo3", title: "", tl: ["EPI টিকা কার্ড", "EPI vaccine card"], cat: "vaccine", person: "", pl: PEOPLE[3], date: "2025-06-02", demo: true, added: 1 },
];

export default function VaultPage() {
  return (
    <Phone tab="records">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n, tt, lang } = useT();
  const toast = useToast();
  const [docs, setDocs] = useState<VaultDoc[]>([]);
  const [ready, setReady] = useState(false);
  const [cam, setCam] = useState(false);
  const [draft, setDraft] = useState<VaultDoc | null>(null);
  const [view, setView] = useState<VaultDoc | null>(null);
  const [explainNow, setExplainNow] = useState(false);
  const [explainAfter, setExplainAfter] = useState(true);
  const [cat, setCat] = useState<VaultCat | "all">("all");
  const [q, setQ] = useState("");
  const file = useRef<HTMLInputElement>(null);

  const reload = async () => {
    try { setDocs(await listDocs()); } catch { setDocs([]); }
    setReady(true);
  };
  useEffect(() => { reload(); }, []);
  useEffect(() => { const c = new URLSearchParams(window.location.search).get("c"); if (CATS.some((x) => x.id === c)) setCat(c as VaultCat); }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const all = useMemo(() => [...docs, ...DEMO.map(({ tl, pl, ...d }) => ({ ...d, title: tt(tl), person: tt(pl) }))], [docs, lang]);
  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return all.filter((d) => (cat === "all" || d.cat === cat) && (!k || (d.title + d.person).toLowerCase().includes(k)));
  }, [all, cat, q]);

  const startDraft = (data: string, mime: string, size: number, name = "") =>
    setDraft({ id: "d" + Date.now(), title: name.replace(/\.[^.]+$/, ""), cat: mime === "application/pdf" ? "report" : "report", person: PEOPLE[0][0], date: today(), data, mime, size, added: Date.now() });

  const onCapture = async (img: string | null) => {
    setCam(false);
    const raw = img ?? demoReportImage();
    const small = await compressImage(raw);
    startDraft(small, "image/jpeg", Math.round(small.length * 0.75), img ? "" : t("ডেমো CBC রিপোর্ট", "Demo CBC report"));
  };

  const onFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (f.size > 8 * 1024 * 1024) { toast(t("ফাইল ৮ MB এর বেশি, ছোট ফাইল দিন", "File is over 8 MB, choose a smaller one")); return; }
    const rd = new FileReader();
    rd.onload = async () => {
      const data = String(rd.result);
      if (f.type.startsWith("image/")) { const s = await compressImage(data); startDraft(s, "image/jpeg", Math.round(s.length * 0.75), f.name); }
      else startDraft(data, f.type || "application/pdf", f.size, f.name);
    };
    rd.readAsDataURL(f);
  };

  const save = async () => {
    if (!draft) return;
    const d = { ...draft, title: draft.title.trim() || tt(CATS.find((c) => c.id === draft.cat)!.l) };
    try {
      await putDoc(d);
      toast(t("সেভ হয়েছে, শুধু এই ফোনে", "Saved, on this phone only"));
      setDraft(null);
      reload();
      if (explainAfter && EXPLAINS(d.cat)) { setExplainNow(true); setView(d); }
    } catch {
      toast(t("জায়গা নেই, কিছু ফাইল মুছে আবার চেষ্টা করুন", "Out of space, delete some files and try again"));
    }
  };

  const fmtDate = (s: string) => new Date(s + "T00:00").toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
  const counts = (c: VaultCat) => all.filter((d) => d.cat === c).length;

  if (cam)
    return (
      <>
        <TopBack title={t("ডকুমেন্টের ছবি তুলুন", "Photograph a document")} back="/vault/" />
        <CameraCapture hint={t("পুরো কাগজটা ফ্রেমে রাখুন", "Fit the whole page in the frame")} onCapture={onCapture} onCancel={() => setCam(false)}
          demo={<div style={{ display: "grid", placeItems: "center", height: "100%", color: "var(--m)" }}><I n="file" size={64} /></div>} />
      </>
    );

  return (
    <>
      <TopBack title={t("হেলথ ভল্ট", "Health vault")} back="/records/" />
      <div className="card" style={{ background: "linear-gradient(135deg, rgba(185,200,195,.1), rgba(17,28,25,.9))" }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <span className="ic tone-slate"><I n="lock" size={20} /></span>
          <div style={{ flex: 1, fontSize: 13.5 }}>
            <b style={{ fontSize: 15 }}>{t("সব রিপোর্ট এক জায়গায়", "All your reports in one place")}</b>
            <div className="muted" style={{ marginTop: 2 }}>{t("ফাইল শুধু এই ফোনের ব্রাউজারে থাকে, কোথাও আপলোড হয় না।", "Files stay only in this phone's browser and are not uploaded anywhere.")}</div>
            <div style={{ marginTop: 6, color: "var(--g)" }}><I n="sparkles" size={14} /> {t("প্রেসক্রিপশন বা রিপোর্টের ছবি দিলে সহজ ভাষায় বুঝিয়ে দেবে: কোন ওষুধ কীসের জন্য, কখন খাবেন, আবার কবে ডাক্তার।", "Add a prescription or report and it is explained in simple words: what each medicine is for, when to take it, and when to see the doctor again.")}</div>
          </div>
        </div>
        <div className="row" style={{ gap: 8, marginTop: 12 }}>
          <button className="btn g sm" style={{ flex: 1 }} onClick={() => setCam(true)}><I n="camera" size={16} /> {t("ছবি তুলুন", "Take photo")}</button>
          <button className="btn o sm" style={{ flex: 1 }} onClick={() => file.current?.click()}><I n="upload" size={16} /> {t("ফাইল / গ্যালারি", "File / gallery")}</button>
        </div>
        <input ref={file} type="file" accept="image/*,application/pdf" hidden onChange={onFiles} />
      </div>

      <SearchBox value={q} onChange={setQ} placeholder={t("ডকুমেন্ট খুঁজুন", "Search documents")} />
      <Pills items={[{ id: "all" as const, l: [`সব (${n(all.length)})`, `All (${all.length})`] as L }, ...CATS.map((c) => ({ id: c.id, l: [`${c.l[0]} (${n(counts(c.id))})`, `${c.l[1]} (${counts(c.id)})`] as L, icon: c.icon }))]} value={cat} onChange={setCat} label={t("ধরন", "Type")} />

      {ready && (
        <div className="vault-grid stagger" key={cat + docs.length}>
          {list.map((d) => {
            const c = CATS.find((x) => x.id === d.cat)!;
            return (
              <button key={d.id} className={"vault-card tone-" + c.tone} onClick={() => setView(d)}>
                <div className="vault-thumb">
                  {d.data && d.mime?.startsWith("image/") ? <img src={d.data} alt="" /> : <I n={d.mime === "application/pdf" ? "file" : c.icon} size={40} />}
                </div>
                <div className="vc-b">
                  <b style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.title}</b>
                  <div className="small muted">{tt(c.l)} · {d.person}</div>
                  <div className="small muted">{fmtDate(d.date)} {d.demo && <span className="demo" style={{ marginLeft: 4 }}>{t("ডেমো", "Demo")}</span>}</div>
                </div>
              </button>
            );
          })}
        </div>
      )}
      <Disclaimer demo={false} />

      {draft && (
        <Sheet onClose={() => setDraft(null)} icon="folder" tone="slate" title={t("ভল্টে সেভ করুন", "Save to vault")}>
          {draft.mime?.startsWith("image/") ? <img src={draft.data} alt="" style={{ width: "100%", maxHeight: 220, objectFit: "contain", borderRadius: 14, background: "var(--s2)", marginBottom: 12 }} />
            : <div className="row" style={{ marginBottom: 12 }}><I n="file" size={28} /> PDF · {n(Math.round((draft.size ?? 0) / 1024))} KB</div>}
          <div className="small muted" style={{ marginBottom: 4 }}>{t("নাম", "Name")}</div>
          <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder={t("যেমন: CBC রিপোর্ট, নভেম্বর", "e.g. CBC report, November")} style={{ marginBottom: 12 }} />
          <div className="small muted" style={{ marginBottom: 4 }}>{t("ধরন", "Type")}</div>
          <div className="slots">{CATS.map((c) => <button key={c.id} className={"pill" + (draft.cat === c.id ? " on" : "")} onClick={() => setDraft({ ...draft, cat: c.id })}><I n={c.icon} size={14} /> {tt(c.l)}</button>)}</div>
          <div className="small muted" style={{ marginBottom: 4 }}>{t("কার", "Whose")}</div>
          <div className="slots">{PEOPLE.map((p) => <button key={p[1]} className={"pill" + (draft.person === tt(p) ? " on" : "")} onClick={() => setDraft({ ...draft, person: tt(p) })}>{tt(p)}</button>)}</div>
          <div className="small muted" style={{ marginBottom: 4 }}>{t("তারিখ", "Date")}</div>
          <input type="date" value={draft.date} max={today()} onChange={(e) => setDraft({ ...draft, date: e.target.value || today() })} style={{ marginBottom: 12 }} />
          {EXPLAINS(draft.cat) && (
            <button className="check-row" onClick={() => setExplainAfter(!explainAfter)} aria-pressed={explainAfter} style={{ marginBottom: 8 }}>
              <span className={"box" + (explainAfter ? " on" : "")}>{explainAfter && <I n="check" size={14} />}</span>
              <span><b style={{ display: "block" }}>{t("সেভের পর সহজ ভাষায় বুঝিয়ে দাও", "Explain it in simple words after saving")}</b><span className="small muted">{draft.cat === "rx" ? t("কোন ওষুধ কীসের জন্য, কখন খাবেন, আবার কবে ডাক্তার", "What each medicine is for, when to take it, when to see the doctor again") : t("প্রতিটা ফলের মানে, কোনটা স্বাভাবিকের বাইরে, কবে ডাক্তার", "What each result means, which are outside normal, when to see a doctor")}</span></span>
            </button>
          )}
          <button className="btn g" onClick={save}><I n={EXPLAINS(draft.cat) && explainAfter ? "sparkles" : "check"} /> {EXPLAINS(draft.cat) && explainAfter ? t("সেভ করে বুঝিয়ে দিন", "Save and explain") : t("সেভ করুন", "Save")}</button>
        </Sheet>
      )}

      {view && <ViewSheet d={view} auto={explainNow} fmtDate={fmtDate} onClose={() => { setView(null); setExplainNow(false); }} onDeleted={() => { setView(null); setExplainNow(false); reload(); toast(t("মুছে ফেলা হয়েছে", "Deleted")); }} />}
    </>
  );
}

function ViewSheet({ d, auto, fmtDate, onClose, onDeleted }: { d: VaultDoc; auto: boolean; fmtDate: (s: string) => string; onClose: () => void; onDeleted: () => void }) {
  const { t, tt } = useT();
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);
  const [explain, setExplain] = useState(auto && EXPLAINS(d.cat));
  const c = CATS.find((x) => x.id === d.cat)!;
  const child = d.person === PEOPLE[3][0] || d.person === PEOPLE[3][1];
  return (
    <Sheet onClose={onClose} icon={c.icon} tone={c.tone} title={d.title} sub={`${tt(c.l)} · ${d.person} · ${fmtDate(d.date)}`}>
      {EXPLAINS(d.cat) && !explain && (
        <button className="btn g" style={{ marginBottom: 12 }} onClick={() => setExplain(true)}><I n="sparkles" /> {t("সহজ ভাষায় বুঝিয়ে দিন", "Explain in simple words")}</button>
      )}
      {explain && <DocExplain kind={d.cat === "rx" ? "rx" : "report"} date={d.date} child={child} mine={!d.demo} />}
      {d.data && d.mime?.startsWith("image/") ? <img src={d.data} alt={d.title} style={{ width: "100%", maxHeight: explain ? 160 : undefined, objectFit: "cover", borderRadius: 14, background: "var(--s2)", margin: explain ? "12px 0" : "0 0 12px" }} />
        : d.data ? <a className="btn o" href={d.data} download={d.title + ".pdf"} style={{ marginBottom: 12 }}><I n="file" /> {t("PDF খুলুন", "Open PDF")}</a>
        : <div className="vault-thumb" style={{ borderRadius: 14, marginBottom: 12 }}><I n={c.icon} size={56} /></div>}
      {d.demo && <div className="small muted" style={{ marginBottom: 10, textAlign: "center" }}>{t("এটি ডেমো আইটেম। নিজের ছবি তুলে যোগ করুন।", "This is a demo item. Add your own by taking a photo.")}</div>}
      <button className="btn g" onClick={() => toast(t("ডাক্তারকে লিংক পাঠানো আসবে বিল্ড ফেজে", "Sharing a link with a doctor comes in the build phase"))}><I n="steth" /> {t("ডাক্তারকে দেখান", "Show a doctor")}</button>
      {!d.demo && (
        <button className={"btn sm " + (confirm ? "r" : "o")} style={{ marginTop: 8 }} onClick={async () => { if (!confirm) { setConfirm(true); return; } await delDoc(d.id); onDeleted(); }}>
          <I n="trash" size={16} /> {confirm ? t("আবার চাপুন, স্থায়ীভাবে মুছে যাবে", "Tap again to delete for good") : t("মুছে ফেলুন", "Delete")}
        </button>
      )}
    </Sheet>
  );
}
