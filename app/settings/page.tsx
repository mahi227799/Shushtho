"use client";

/* Settings: profile, app preferences, privacy, help and helplines, bug and issue reports, about.
   All of it is stored only in this browser; reports wait on the phone until the build phase adds a server. */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LangSwitch, Phone, ThemeSwitch, TopBack, useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { Sheet, useT, type L } from "@/components/Dir";
import { initials, useAccount, validBdPhone, validEmail, type Account } from "@/lib/account";
import { compressImage } from "@/lib/vault";

type Prefs = { notif: boolean; locEmergency: boolean; vaultLock: boolean; stats: boolean; donorVisible: boolean; bigText: boolean };
const DEF: Prefs = { notif: true, locEmergency: true, vaultLock: true, stats: false, donorVisible: false, bigText: false };
type Report = { id: string; kind: "bug" | "issue"; topic: string; where: string; text: string; shot?: string; device?: string; contact?: string; at: number };

const BLOODS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const DISTRICTS: L[] = [["ঢাকা", "Dhaka"], ["চট্টগ্রাম", "Chattogram"], ["রাজশাহী", "Rajshahi"], ["খুলনা", "Khulna"], ["সিলেট", "Sylhet"], ["বরিশাল", "Barishal"], ["রংপুর", "Rangpur"], ["ময়মনসিংহ", "Mymensingh"], ["গাজীপুর", "Gazipur"], ["নারায়ণগঞ্জ", "Narayanganj"], ["কুমিল্লা", "Cumilla"], ["অন্য জেলা", "Other district"]];
const BUG_TOPICS: L[] = [["অ্যাপ বন্ধ হয়ে যায়", "App crashes"], ["বোতাম কাজ করে না", "A button does not work"], ["লেখা ভুল বা অস্পষ্ট", "Wrong or unclear text"], ["অ্যালার্ম বাজেনি", "Alarm did not ring"], ["ক্যামেরা চালু হয় না", "Camera does not open"], ["অন্য কিছু", "Something else"]];
const ISSUE_TOPICS: L[] = [["হাসপাতাল বা ডাক্তারের তথ্য ভুল", "Wrong hospital or doctor info"], ["বেশি টাকা নিয়েছে", "Overcharged"], ["নকল বা মেয়াদোত্তীর্ণ ওষুধ", "Fake or expired medicine"], ["খারাপ ব্যবহার", "Bad behaviour"], ["অ্যাম্বুলেন্স আসেনি", "Ambulance did not come"], ["অন্য সমস্যা", "Other problem"]];
const WHERE: L[] = [["হোম", "Home"], ["জরুরি / ট্রায়াজ", "Emergency / triage"], ["ঠিক হাসপাতাল", "Thik Hospital"], ["প্রেসক্রিপশন", "Prescription"], ["ওষুধ স্ক্যান", "Medicine scan"], ["অ্যালার্ম", "Alarms"], ["ডাক্তার ও সিরিয়াল", "Doctor and serial"], ["টেস্ট ও ফার্মেসি", "Tests and pharmacy"], ["অ্যাম্বুলেন্স", "Ambulance"], ["বার্ন ইউনিট", "Burn unit"], ["রোগ রাডার", "Rog Radar"], ["হেলথ ভল্ট", "Health vault"], ["অন্য জায়গা", "Somewhere else"]];

function usePrefs() {
  const [p, setP] = useState<Prefs>(DEF);
  useEffect(() => { try { setP({ ...DEF, ...JSON.parse(localStorage.getItem("sustho-settings") || "{}") }); } catch { /* keep defaults */ } }, []);
  const set = (k: keyof Prefs, v: boolean) => setP((old) => { const n = { ...old, [k]: v }; localStorage.setItem("sustho-settings", JSON.stringify(n)); return n; });
  return [p, set] as const;
}
function readReports(): Report[] { try { return JSON.parse(localStorage.getItem("sustho-reports") || "[]"); } catch { return []; } }

export default function SettingsPage() {
  return (
    <Phone tab="profile">
      <Body />
    </Phone>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button className={"toggle" + (on ? "" : " off")} onClick={() => onChange(!on)} role="switch" aria-checked={on} aria-label={label} />;
}

function Row({ icon, tone, title, sub, right, onClick, href }: { icon: string; tone: string; title: string; sub?: string; right?: React.ReactNode; onClick?: () => void; href?: string }) {
  const inner = (
    <>
      <span className={"ic tone-" + tone}><I n={icon} size={18} /></span>
      <span style={{ flex: 1, minWidth: 0 }}>{title}{sub && <small>{sub}</small>}</span>
      {right ?? <I n="chevron" size={18} style={{ color: "var(--m)" }} />}
    </>
  );
  if (href) return <Link href={href} className="set-row">{inner}</Link>;
  if (onClick) return <button className="set-row" onClick={onClick}>{inner}</button>;
  return <div className="set-row">{inner}</div>;
}

function Body() {
  const { t, n } = useT();
  const toast = useToast();
  const { acc, ready, save } = useAccount();
  const [prefs, setPref] = usePrefs();
  const [sheet, setSheet] = useState<null | "profile" | "help" | "bug" | "issue" | "policy" | "reports">(null);
  const [wipe, setWipe] = useState(false);
  const [reports, setReports] = useState<Report[]>([]);
  const privacyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setReports(readReports());
    const s = new URLSearchParams(window.location.search).get("s");
    if (s === "help" || s === "bug" || s === "issue") setSheet(s);
    if (s === "profile") setSheet("profile");
    if (s === "privacy") setTimeout(() => privacyRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 300);
  }, []);

  const exportData = () => {
    const data: Record<string, unknown> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      if (k.startsWith("sustho-")) { try { data[k] = JSON.parse(localStorage.getItem(k)!); } catch { data[k] = localStorage.getItem(k); } }
    }
    const url = URL.createObjectURL(new Blob([JSON.stringify({ exported: new Date().toISOString(), data }, null, 2)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = "sustho-my-data.json"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast(t("আপনার ডেটা ডাউনলোড হয়েছে", "Your data was downloaded"));
  };
  const wipeAll = () => {
    if (!wipe) { setWipe(true); return; }
    Object.keys(localStorage).filter((k) => k.startsWith("sustho-")).forEach((k) => localStorage.removeItem(k));
    try { indexedDB.deleteDatabase("sustho-vault"); } catch { /* ignore */ }
    window.location.href = "/";
  };

  return (
    <>
      <TopBack title={t("সেটিংস", "Settings")} back="/profile/" />

      {/* profile header */}
      <div className="card" style={{ background: "linear-gradient(135deg, rgba(34,211,155,.14), rgba(var(--fade-rgb),.9))", borderColor: "rgba(34,211,155,.3)" }}>
        {ready && acc ? (
          <div className="row">
            <div className="av" style={{ width: 56, height: 56, fontSize: 22 }}>{initials(acc.name)}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <b style={{ fontSize: 17 }}>{acc.name}</b>
              <div className="small muted">{acc.phone ? "+880 " + n(acc.phone) : acc.email}</div>
              {acc.blood && <span className="chip r" style={{ fontSize: 10.5, marginTop: 4 }}><I n="droplet" size={11} /> {acc.blood}</span>}
            </div>
            <button className="btn o sm" style={{ width: "auto", paddingInline: 12 }} onClick={() => setSheet("profile")}><I n="pencil" size={15} /> {t("এডিট", "Edit")}</button>
          </div>
        ) : (
          <div className="row">
            <div className="av" style={{ width: 56, height: 56, background: "var(--s3)", color: "var(--m)" }}><I n="user" size={26} /></div>
            <div style={{ flex: 1 }}>
              <b>{t("আপনি সাইন ইন করেননি", "You are not signed in")}</b>
              <div className="small muted">{t("প্রোফাইল ও পরিবারের তথ্য রাখতে সাইন ইন করুন", "Sign in to keep your profile and family details")}</div>
            </div>
          </div>
        )}
        {ready && !acc && (
          <div className="row" style={{ gap: 8, marginTop: 12 }}>
            <Link href="/login/" className="btn g sm" style={{ flex: 1 }}><I n="login" size={16} /> {t("সাইন ইন", "Sign in")}</Link>
            <Link href="/login/?mode=signup" className="btn o sm" style={{ flex: 1 }}>{t("অ্যাকাউন্ট খুলুন", "Create account")}</Link>
          </div>
        )}
      </div>

      <div className="set-group">
        <h3>{t("অ্যাকাউন্ট", "ACCOUNT")}</h3>
        <Row icon="user" tone="green" title={t("প্রোফাইল", "Profile")} sub={t("নাম, ফোন, রক্তের গ্রুপ, জরুরি যোগাযোগ", "Name, phone, blood group, emergency contact")} onClick={() => (acc ? setSheet("profile") : (window.location.href = "/login/"))} />
        <Row icon="users" tone="blue" title={t("পরিবারের সদস্য", "Family members")} sub={t("মা, বাবা, সন্তানের প্রোফাইল", "Profiles for mother, father, child")} onClick={() => toast(t("সদস্য যোগ করা আসবে বিল্ড ফেজে", "Adding members comes in the build phase"))} />
      </div>

      <div className="set-group">
        <h3>{t("অ্যাপ", "APP")}</h3>
        <Row icon="globe" tone="teal" title={t("ভাষা", "Language")} right={<LangSwitch compact />} />
        <Row icon="sun" tone="amber" title={t("থিম", "Theme")} sub={t("ডার্ক বা হালকা সবুজ", "Dark or light green")} right={<ThemeSwitch />} />
        <Row icon="bell" tone="purple" title={t("নোটিফিকেশন", "Notifications")} sub={t("ওষুধের সময়, সিরিয়াল, রিপোর্ট", "Medicine times, serials, reports")} right={<Toggle on={prefs.notif} onChange={(v) => setPref("notif", v)} label={t("নোটিফিকেশন", "Notifications")} />} />
        <Row icon="alarm" tone="amber" title={t("ওষুধের অ্যালার্ম", "Medicine alarms")} href="/reminders/" />
      </div>

      <div className="set-group" ref={privacyRef} id="privacy">
        <h3>{t("গোপনীয়তা ও ডেটা", "PRIVACY AND DATA")}</h3>
        <Row icon="pin" tone="green" title={t("শুধু জরুরি অবস্থায় লোকেশন শেয়ার", "Share location only in emergencies")} right={<Toggle on={prefs.locEmergency} onChange={(v) => setPref("locEmergency", v)} label="location" />} />
        <Row icon="lock" tone="slate" title={t("হেলথ ভল্ট ফোনের লক দিয়ে খুলবে", "Open the health vault with the phone lock")} right={<Toggle on={prefs.vaultLock} onChange={(v) => setPref("vaultLock", v)} label="vault lock" />} />
        <Row icon="droplet" tone="red" title={t("রক্তদাতা খুঁজলে আমার নম্বর দেখাবে", "Show my number to people looking for blood")} right={<Toggle on={prefs.donorVisible} onChange={(v) => setPref("donorVisible", v)} label="donor" />} />
        <Row icon="activity" tone="blue" title={t("নাম ছাড়া ব্যবহারের তথ্য পাঠান", "Send anonymous usage stats")} sub={t("অ্যাপ উন্নত করতে, কোনো স্বাস্থ্য তথ্য নয়", "To improve the app, no health data")} right={<Toggle on={prefs.stats} onChange={(v) => setPref("stats", v)} label="stats" />} />
        <Row icon="download" tone="teal" title={t("আমার ডেটা ডাউনলোড করুন", "Download my data")} sub={t("এই ফোনে রাখা সব তথ্য, JSON ফাইলে", "Everything kept on this phone, as a JSON file")} onClick={exportData} />
        <Row icon="file" tone="slate" title={t("গোপনীয়তা নীতি (সংক্ষেপে)", "Privacy policy (short)")} onClick={() => setSheet("policy")} />
        <button className="set-row" onClick={wipeAll} style={{ color: wipe ? "#fff" : "var(--r)", background: wipe ? "var(--r)" : undefined }}>
          <span className="ic tone-red"><I n="trash" size={18} /></span>
          <span style={{ flex: 1 }}>{wipe ? t("আবার চাপুন: সব মুছে যাবে, ফেরত আনা যাবে না", "Tap again: everything is deleted for good") : t("এই ফোন থেকে আমার সব ডেটা মুছুন", "Delete all my data from this phone")}</span>
        </button>
      </div>

      <div className="set-group">
        <h3>{t("সাহায্য", "HELP")}</h3>
        <Row icon="phonecall" tone="red" title={t("হেল্পলাইন ও সাহায্য", "Helplines and help")} sub="999 · 16263 · 333 · 109" onClick={() => setSheet("help")} />
        <Row icon="bug" tone="amber" title={t("বাগ রিপোর্ট করুন", "Report a bug")} sub={t("অ্যাপে কিছু কাজ না করলে", "When something in the app does not work")} onClick={() => setSheet("bug")} />
        <Row icon="flag" tone="purple" title={t("সমস্যা জানান", "Report an issue")} sub={t("ভুল তথ্য, বেশি টাকা, নকল ওষুধ, খারাপ ব্যবহার", "Wrong info, overcharging, fake medicine, bad behaviour")} onClick={() => setSheet("issue")} />
        {reports.length > 0 && <Row icon="list" tone="slate" title={t("আমার রিপোর্ট", "My reports")} right={<span className="chip n">{n(reports.length)}</span>} onClick={() => setSheet("reports")} />}
      </div>

      <div className="set-group">
        <h3>{t("সম্পর্কে", "ABOUT")}</h3>
        <Row icon="info" tone="slate" title={t("সুস্থ, Round 1 প্রোটোটাইপ", "Sustho, Round 1 prototype")} sub={t("ভার্সন ০.১ · শুধু ফ্রন্টএন্ড, কোনো সার্ভার নেই · লোগো AI দিয়ে তৈরি", "Version 0.1 · frontend only, no server · logo is AI-generated")} right={<span />} />
        <Row icon="scale" tone="slate" title={t("লাইসেন্স", "Licences")} sub="MIT · Lucide icons (ISC) · Hind Siliguri (OFL)" right={<span />} />
        {acc && (
          <button className="set-row" onClick={() => { save(null); toast(t("সাইন আউট হয়েছে", "Signed out")); }} style={{ color: "var(--r)" }}>
            <span className="ic tone-red"><I n="logout" size={18} /></span><span style={{ flex: 1 }}>{t("সাইন আউট", "Sign out")}</span>
          </button>
        )}
      </div>
      <div className="disclaimer" style={{ paddingBottom: 14 }}>এটি তথ্যের জন্য, ডাক্তারের পরামর্শের বিকল্প নয়</div>

      {sheet === "profile" && acc && <ProfileSheet acc={acc} onClose={() => setSheet(null)} onSave={(a) => { save(a); setSheet(null); toast(t("প্রোফাইল সেভ হয়েছে", "Profile saved")); }} />}
      {sheet === "help" && <HelpSheet onClose={() => setSheet(null)} onReport={(k) => setSheet(k)} />}
      {(sheet === "bug" || sheet === "issue") && <ReportSheet kind={sheet} acc={acc} onClose={() => setSheet(null)} onSent={(r) => { const all = [r, ...readReports()].slice(0, 30); localStorage.setItem("sustho-reports", JSON.stringify(all)); setReports(all); }} />}
      {sheet === "policy" && <PolicySheet onClose={() => setSheet(null)} />}
      {sheet === "reports" && <ReportsSheet reports={reports} onClose={() => setSheet(null)} />}
    </>
  );
}

function ProfileSheet({ acc, onClose, onSave }: { acc: Account; onClose: () => void; onSave: (a: Account) => void }) {
  const { t, n, tt } = useT();
  const [a, setA] = useState<Account>(acc);
  const [err, setErr] = useState("");
  const set = <K extends keyof Account>(k: K, v: Account[K]) => setA({ ...a, [k]: v });
  const digits = (s: string) => s.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).replace(/\D/g, "").replace(/^880/, "").replace(/^0/, "").slice(0, 10);
  const submit = () => {
    if (a.name.trim().length < 2) return setErr(t("নাম লিখুন", "Enter a name"));
    if (a.phone && !validBdPhone(a.phone)) return setErr(t("মোবাইল নম্বর সঠিক নয়", "Mobile number is not valid"));
    if (a.email && !validEmail(a.email)) return setErr(t("ইমেইল সঠিক নয়", "Email is not valid"));
    if (a.emPhone && !validBdPhone(a.emPhone)) return setErr(t("জরুরি যোগাযোগের নম্বর সঠিক নয়", "Emergency contact number is not valid"));
    onSave({ ...a, name: a.name.trim() });
  };
  return (
    <Sheet onClose={onClose} icon="user" tone="green" title={t("প্রোফাইল এডিট", "Edit profile")}>
      <div className="field"><label>{t("নাম", "Name")}</label><input value={a.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" /></div>
      <div className="field"><label>{t("মোবাইল", "Mobile")}</label><div className="prefix"><span>+৮৮০</span><input value={n(a.phone ?? "")} onChange={(e) => set("phone", digits(e.target.value) || undefined)} inputMode="tel" /></div></div>
      <div className="field"><label>{t("ইমেইল", "Email")}</label><input type="email" value={a.email ?? ""} onChange={(e) => set("email", e.target.value || undefined)} autoComplete="email" /></div>
      <div className="field"><label>{t("লিঙ্গ", "Gender")}</label>
        <div className="slots" style={{ marginBottom: 0 }}>
          {([["f", ["নারী", "Female"]], ["m", ["পুরুষ", "Male"]], ["o", ["অন্যান্য", "Other"]]] as [Account["gender"], L][]).map(([k, l]) => <button key={k} className={"pill" + (a.gender === k ? " on" : "")} onClick={() => set("gender", k)}>{tt(l)}</button>)}
        </div>
      </div>
      <div className="field"><label>{t("জন্ম তারিখ", "Date of birth")}</label><input type="date" value={a.dob ?? ""} max={new Date().toISOString().slice(0, 10)} onChange={(e) => set("dob", e.target.value || undefined)} /></div>
      <div className="field"><label>{t("রক্তের গ্রুপ", "Blood group")}</label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6 }}>
          {BLOODS.map((b) => <button key={b} className={"pill" + (a.blood === b ? " on-r" : "")} onClick={() => set("blood", b)}>{b}</button>)}
        </div>
      </div>
      <div className="field"><label>{t("জেলা", "District")}</label>
        <select value={a.district ?? ""} onChange={(e) => set("district", e.target.value || undefined)}>
          <option value="">{t("বেছে নিন", "Choose")}</option>
          {DISTRICTS.map((d) => <option key={d[1]} value={d[1]}>{tt(d)}</option>)}
        </select>
      </div>
      <div className="small" style={{ fontWeight: 700, margin: "4px 0 8px" }}><I n="phonecall" size={14} /> {t("জরুরি যোগাযোগ", "Emergency contact")}</div>
      <div className="field"><label>{t("নাম ও সম্পর্ক", "Name and relation")}</label><input value={a.emName ?? ""} onChange={(e) => set("emName", e.target.value || undefined)} placeholder={t("যেমন: রহিমা বেগম (মা)", "e.g. Rahima Begum (mother)")} /></div>
      <div className="field"><label>{t("নম্বর", "Number")}</label><div className="prefix"><span>+৮৮০</span><input value={n(a.emPhone ?? "")} onChange={(e) => set("emPhone", digits(e.target.value) || undefined)} inputMode="tel" /></div></div>
      {err && <div style={{ color: "var(--r)", fontSize: 13, marginBottom: 10 }}>{err}</div>}
      <button className="btn g" onClick={submit}><I n="check" /> {t("সেভ করুন", "Save")}</button>
    </Sheet>
  );
}

function HelpSheet({ onClose, onReport }: { onClose: () => void; onReport: (k: "bug" | "issue") => void }) {
  const { t } = useT();
  const [faq, setFaq] = useState<number | null>(null);
  const LINES: { num: string; l: L; sub: L; red?: boolean }[] = [
    { num: "999", l: ["৯৯৯ জাতীয় জরুরি সেবা", "999 National emergency"], sub: ["অ্যাম্বুলেন্স, পুলিশ, ফায়ার সার্ভিস, ফ্রি", "Ambulance, police, fire service, free"], red: true },
    { num: "16263", l: ["১৬২৬৩ স্বাস্থ্য বাতায়ন", "16263 Shasthya Batayan"], sub: ["২৪ ঘণ্টা ডাক্তারের পরামর্শ", "Doctor advice, 24 hours"] },
    { num: "333", l: ["৩৩৩ জাতীয় তথ্য সেবা", "333 National information"], sub: ["সরকারি সেবার তথ্য", "Government service information"] },
    { num: "109", l: ["১০৯ নারী ও শিশু নির্যাতন প্রতিরোধ", "109 Violence against women and children"], sub: ["২৪ ঘণ্টা, ফ্রি", "24 hours, free"] },
  ];
  const FAQ: [L, L][] = [
    [["আমার তথ্য কোথায় থাকে?", "Where is my data kept?"], ["এই প্রোটোটাইপে সব তথ্য শুধু আপনার ফোনের ব্রাউজারে থাকে। কোনো সার্ভারে যায় না।", "In this prototype everything stays in your phone's browser. Nothing goes to a server."]],
    [["অ্যাপ কি রোগ নির্ণয় করে?", "Does the app diagnose?"], ["না। অ্যাপ শুধু তথ্য দেয় আর ঠিক ডাক্তার বা হাসপাতাল দেখায়। চিকিৎসার জন্য ডাক্তার দেখান।", "No. The app gives information and points you to the right doctor or hospital. See a doctor for treatment."]],
    [["ইন্টারনেট না থাকলে?", "No internet?"], ["অ্যালার্ম ও প্রাথমিক চিকিৎসার গাইড অফলাইনে চলবে (বিল্ড ফেজ)। জরুরি হলে সরাসরি ৯৯৯ এ কল করুন।", "Alarms and first aid guides will work offline (build phase). In an emergency call 999 directly."]],
  ];
  return (
    <Sheet onClose={onClose} icon="phonecall" tone="red" title={t("হেল্পলাইন ও সাহায্য", "Helplines and help")}>
      {LINES.map((x) => (
        <a key={x.num} href={"tel:" + x.num} className="set-row" style={{ border: "1px solid var(--line)", borderRadius: 14, marginBottom: 8, background: x.red ? "var(--rd)" : "var(--s2)" }}>
          <span className={"ic " + (x.red ? "tone-red" : "tone-green")}><I n="phone" size={18} /></span>
          <span style={{ flex: 1 }}><b>{t(x.l[0], x.l[1])}</b><small>{t(x.sub[0], x.sub[1])}</small></span>
          <span style={{ color: x.red ? "var(--r)" : "var(--g)", fontWeight: 700 }}>{t("কল", "Call")}</span>
        </a>
      ))}
      <div className="small muted" style={{ margin: "10px 0 6px" }}>{t("প্রায়ই জিজ্ঞাসিত প্রশ্ন", "Frequently asked")}</div>
      {FAQ.map(([q, a], i) => (
        <div key={i} style={{ borderBottom: "1px solid var(--line)" }}>
          <button className="check-row" style={{ borderBottom: "none" }} onClick={() => setFaq(faq === i ? null : i)} aria-expanded={faq === i}>
            <I n="help" size={17} style={{ color: "var(--g)" }} /><b style={{ flex: 1, fontSize: 13.5 }}>{t(q[0], q[1])}</b><span className="muted">{faq === i ? "−" : "+"}</span>
          </button>
          {faq === i && <div className="fade-in" style={{ fontSize: 13.5, padding: "0 0 10px 30px" }}>{t(a[0], a[1])}</div>}
        </div>
      ))}
      <div className="row" style={{ gap: 8, marginTop: 12 }}>
        <button className="btn o sm" style={{ flex: 1 }} onClick={() => onReport("bug")}><I n="bug" size={16} /> {t("বাগ রিপোর্ট", "Report a bug")}</button>
        <button className="btn o sm" style={{ flex: 1 }} onClick={() => onReport("issue")}><I n="flag" size={16} /> {t("সমস্যা জানান", "Report an issue")}</button>
      </div>
    </Sheet>
  );
}

function ReportSheet({ kind, acc, onClose, onSent }: { kind: "bug" | "issue"; acc: Account | null; onClose: () => void; onSent: (r: Report) => void }) {
  const { t, n, tt } = useT();
  const topics = kind === "bug" ? BUG_TOPICS : ISSUE_TOPICS;
  const [topic, setTopic] = useState(0);
  const [where, setWhere] = useState(0);
  const [text, setText] = useState("");
  const [shot, setShot] = useState<string | undefined>();
  const [device, setDevice] = useState(true);
  const [contact, setContact] = useState(!!acc);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; e.target.value = "";
    if (!f) return;
    const rd = new FileReader();
    rd.onload = async () => setShot(await compressImage(String(rd.result), 500));
    rd.readAsDataURL(f);
  };
  const send = () => {
    if (text.trim().length < 10) { setErr(t("একটু বিস্তারিত লিখুন (অন্তত ১০ অক্ষর)", "Please describe it a little more (at least 10 characters)")); return; }
    const id = "R-" + String(Date.now()).slice(-5);
    onSent({ id, kind, topic: tt(topics[topic]), where: tt(WHERE[where]), text: text.trim(), shot, device: device ? navigator.userAgent : undefined, contact: contact && acc ? (acc.phone ? "+880" + acc.phone : acc.email) : undefined, at: Date.now() });
    setDone(id);
  };

  return (
    <Sheet onClose={onClose} icon={kind === "bug" ? "bug" : "flag"} tone={kind === "bug" ? "amber" : "purple"} title={kind === "bug" ? t("বাগ রিপোর্ট করুন", "Report a bug") : t("সমস্যা জানান", "Report an issue")}
      sub={kind === "bug" ? t("অ্যাপে কী কাজ করছে না?", "What is not working in the app?") : t("কোনো সেবা নিয়ে অভিযোগ বা ভুল তথ্য", "A complaint about a service, or wrong information")}>
      {done ? (
        <div className="fade-in" style={{ textAlign: "center", padding: "10px 0" }}>
          <span className="ic tone-green" style={{ width: 64, height: 64, margin: "0 auto 10px" }}><I n="check" size={30} /></span>
          <b style={{ fontSize: 17 }}>{t("ধন্যবাদ! রিপোর্ট সেভ হয়েছে", "Thank you! Report saved")}</b>
          <div className="small muted" style={{ marginTop: 4 }}>{t(`রিপোর্ট নং ${n(done)}`, `Report no. ${done}`)}</div>
          <div style={{ fontSize: 13.5, margin: "10px 0 14px" }}>{t("এটি এখন এই ফোনে রাখা আছে। সার্ভার চালু হলে (বিল্ড ফেজে) আমাদের টিমের কাছে যাবে।", "It is kept on this phone for now. It will reach our team once the server is live (build phase).")}</div>
          {kind === "issue" && <div className="small" style={{ color: "var(--a)", marginBottom: 12 }}>{t("জীবন ঝুঁকিতে থাকলে অপেক্ষা নয়, ৯৯৯ এ কল করুন।", "If a life is at risk, do not wait: call 999.")}</div>}
          <button className="btn g" onClick={onClose}>{t("ঠিক আছে", "Done")}</button>
        </div>
      ) : (
        <>
          <div className="small muted" style={{ marginBottom: 6 }}>{t("কী ধরনের?", "What kind?")}</div>
          <div className="slots">{topics.map((x, i) => <button key={i} className={"pill" + (topic === i ? " on" : "")} onClick={() => setTopic(i)} aria-pressed={topic === i}>{tt(x)}</button>)}</div>
          <div className="field"><label>{kind === "bug" ? t("কোন স্ক্রিনে?", "Which screen?") : t("কোন সেবায়?", "Which service?")}</label>
            <select value={where} onChange={(e) => setWhere(Number(e.target.value))}>{WHERE.map((w, i) => <option key={i} value={i}>{tt(w)}</option>)}</select>
          </div>
          <div className="field"><label>{t("কী হয়েছে, বিস্তারিত লিখুন", "What happened? Describe it")}</label>
            <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={kind === "bug" ? t("যেমন: ওষুধ যোগ করার পর অ্যালার্ম বাজেনি", "e.g. The alarm did not ring after I added a medicine") : t("যেমন: ফার্মেসি লেখা দামের চেয়ে ৫০ টাকা বেশি নিয়েছে", "e.g. The pharmacy charged Tk 50 more than the listed price")} />
            {err && <div className="err">{err}</div>}
          </div>
          <div className="row" style={{ gap: 10, marginBottom: 12 }}>
            <button className="btn o sm" style={{ flex: 1 }} onClick={() => file.current?.click()}><I n="image" size={16} /> {shot ? t("ছবি বদলান", "Change picture") : t("স্ক্রিনশট / ছবি দিন", "Add screenshot / photo")}</button>
            {shot && <img src={shot} alt="" style={{ width: 48, height: 48, objectFit: "cover", borderRadius: 10 }} />}
            <input ref={file} type="file" accept="image/*" hidden onChange={onFile} />
          </div>
          {kind === "bug" && (
            <button className="check-row" onClick={() => setDevice(!device)} aria-pressed={device}>
              <span className={"box" + (device ? " on" : "")}>{device && <I n="check" size={14} stroke={3} />}</span>
              <span style={{ flex: 1 }}>{t("ফোন ও ব্রাউজারের তথ্য যোগ করুন", "Include phone and browser details")}<div className="small muted">{t("সমস্যা খুঁজে পেতে সাহায্য করে", "Helps us find the problem")}</div></span>
            </button>
          )}
          <button className="check-row" onClick={() => acc && setContact(!contact)} aria-pressed={contact} style={{ opacity: acc ? 1 : 0.55 }}>
            <span className={"box" + (contact ? " on" : "")}>{contact && <I n="check" size={14} stroke={3} />}</span>
            <span style={{ flex: 1 }}>{t("উত্তর দিতে আমার সাথে যোগাযোগ করুন", "Contact me with a reply")}<div className="small muted">{acc ? (acc.phone ? "+880 " + n(acc.phone) : acc.email) : t("সাইন ইন করলে চালু হবে", "Sign in to turn this on")}</div></span>
          </button>
          <button className="btn g" style={{ marginTop: 12 }} onClick={send}><I n="check" /> {t("রিপোর্ট জমা দিন", "Submit report")}</button>
        </>
      )}
    </Sheet>
  );
}

function PolicySheet({ onClose }: { onClose: () => void }) {
  const { t } = useT();
  const items: L[] = [
    ["আপনার স্বাস্থ্য তথ্য আপনার। অনুমতি ছাড়া কারো সাথে শেয়ার হবে না।", "Your health information is yours. It is not shared with anyone without your permission."],
    ["লোকেশন শুধু জরুরি অবস্থায় হাসপাতাল ও অ্যাম্বুলেন্স খুঁজতে ব্যবহার হয়।", "Location is used only to find hospitals and ambulances in an emergency."],
    ["রিপোর্ট ও প্রেসক্রিপশনের ছবি ফোনেই থাকে, যতক্ষণ না আপনি নিজে ডাক্তারকে পাঠান।", "Report and prescription photos stay on the phone until you choose to send them to a doctor."],
    ["আপনি যেকোনো সময় সব ডেটা ডাউনলোড বা মুছে ফেলতে পারেন।", "You can download or delete all your data at any time."],
    ["আমরা বিজ্ঞাপনের জন্য আপনার তথ্য বিক্রি করি না।", "We never sell your data for advertising."],
  ];
  return (
    <Sheet onClose={onClose} icon="lock" tone="slate" title={t("গোপনীয়তা নীতি (সংক্ষেপে)", "Privacy policy (short)")}>
      <ul className="info-list" style={{ marginBottom: 12 }}>{items.map((x) => <li key={x[1]}>{t(x[0], x[1])}</li>)}</ul>
      <div className="small muted" style={{ marginBottom: 12 }}>{t("পূর্ণ নীতি বাংলাদেশের ডিজিটাল নিরাপত্তা ও ব্যক্তিগত তথ্য সুরক্ষা আইন মেনে বিল্ড ফেজে লেখা হবে।", "The full policy will be written in the build phase, following Bangladesh's data protection rules.")}</div>
      <button className="btn o" onClick={onClose}>{t("ঠিক আছে", "OK")}</button>
    </Sheet>
  );
}

function ReportsSheet({ reports, onClose }: { reports: Report[]; onClose: () => void }) {
  const { t, n, lang } = useT();
  return (
    <Sheet onClose={onClose} icon="list" tone="slate" title={t("আমার রিপোর্ট", "My reports")} sub={t("সার্ভার চালু হলে পাঠানো হবে", "Will be sent when the server is live")}>
      {reports.map((r) => (
        <div key={r.id} className="card" style={{ margin: "0 0 8px", background: "var(--s2)", padding: 12 }}>
          <div className="row" style={{ gap: 8 }}>
            <I n={r.kind === "bug" ? "bug" : "flag"} size={16} style={{ color: r.kind === "bug" ? "var(--a)" : "var(--purple-t)" }} />
            <b style={{ flex: 1, fontSize: 13.5 }}>{r.topic}</b>
            <span className="chip n" style={{ fontSize: 10.5 }}>{t("অপেক্ষায়", "Waiting")}</span>
          </div>
          <div className="small muted" style={{ margin: "4px 0" }}>{n(r.id)} · {r.where} · {new Date(r.at).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB")}</div>
          <div style={{ fontSize: 13 }}>{r.text}</div>
        </div>
      ))}
    </Sheet>
  );
}
