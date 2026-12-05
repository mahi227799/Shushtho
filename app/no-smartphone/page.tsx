"use client";

/* No smartphone? No problem: how people without a smartphone or internet can still use Sustho.
   Planned feature. Real USSD and SMS need a mobile operator partner after Round 1, so everything here is a
   simulation that runs only in this browser: no code is dialled and no SMS is sent. */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Disclaimer, Phone, TopBack, useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { DemoCall, DemoNote, Section, useT, type L } from "@/components/Dir";
import { Scene } from "@/components/Scene";
import { Guide } from "@/components/Guide";

/* "SUSTHO" spelled on a phone keypad. A made-up demo code, not live on any network. */
const CODE = "*787846#";
const SMS_NO = "01078787846";

type Mode = "ussd" | "sms" | "web" | "community";
const MODES: { id: Mode; icon: string; tone: string; l: L; tag: L }[] = [
  { id: "ussd", icon: "phone", tone: "green", l: ["USSD কোড", "USSD code"], tag: ["যেকোনো বাটন ফোনে", "Any basic phone"] },
  { id: "sms", icon: "send", tone: "blue", l: ["SMS সেবা", "SMS service"], tag: ["সহজ, দ্রুত", "Simple and fast"] },
  { id: "web", icon: "monitor", tone: "teal", l: ["শেয়ার করা ডিভাইস", "Shared devices"], tag: ["কমিউনিটি সেন্টারে", "At local centres"] },
  { id: "community", icon: "users", tone: "amber", l: ["কমিউনিটি সাপোর্ট", "Community support"], tag: ["স্বাস্থ্যকর্মী ও স্বেচ্ছাসেবী", "Health workers, volunteers"] },
];

/* ---------- USSD menu ---------- */
type UNode = { l: L; go?: Record<string, string>; end?: boolean };
const BACK = { "0": "menu" };
const U: Record<string, UNode> = {
  lang: { l: ["সুস্থ (ডেমো)\nভাষা বেছে নিন\nChoose language\n1 বাংলা\n2 English", "Sustho (DEMO)\nChoose language\nভাষা বেছে নিন\n1 বাংলা\n2 English"], go: { "1": "menu", "2": "menu" } },
  menu: { l: ["সুস্থ (ডেমো)\n১ লক্ষণ\n২ কাছের হাসপাতাল\n৩ অ্যাম্বুলেন্স\n৪ স্বাস্থ্য টিপস\n০ বের হন", "Sustho (DEMO)\n1 Symptoms\n2 Nearest hospital\n3 Ambulance\n4 Health tips\n0 Exit"], go: { "1": "sym", "2": "hosp", "3": "amb", "4": "tips", "0": "exit" } },
  sym: { l: ["প্রধান সমস্যা?\n১ জ্বর\n২ বুকে ব্যথা\n৩ পাতলা পায়খানা\n৪ শ্বাসকষ্ট\n৫ গর্ভাবস্থার সমস্যা\n০ পেছনে", "Main problem?\n1 Fever\n2 Chest pain\n3 Loose motion\n4 Breathing trouble\n5 Pregnancy problem\n0 Back"], go: { "1": "s1", "2": "s2", "3": "s3", "4": "s4", "5": "s5", "0": "menu" } },
  s1: { l: ["বিপদ: খিঁচুনি, ঘাড় শক্ত, রক্তপাত, খুব ঝিমানো বা ৩ মাসের কম শিশু হলে এখনই হাসপাতালে যান।\nনইলে বিশ্রাম, পানি, লেবেল মেনে প্যারাসিটামল। ৩ দিনের বেশি জ্বর থাকলে ডাক্তার দেখান।\n০ মেনু", "DANGER: fits, stiff neck, bleeding, very drowsy, or a baby under 3 months: go to hospital now.\nElse rest, water, paracetamol as the label says. Fever over 3 days: see a doctor.\n0 Menu"], go: BACK },
  s2: { l: ["বিপদ: ঘাম বা শ্বাসকষ্টসহ বুকে ব্যথা হার্ট অ্যাটাক হতে পারে। এখনই অ্যাম্বুলেন্স ডাকুন বা কাউকে দিয়ে হাসপাতালে যান। হাঁটবেন না, নিজে গাড়ি চালাবেন না।\n০ মেনু", "DANGER: chest pain with sweating or breathlessness may be a heart attack. Get an ambulance or have someone take you to hospital now. Do not walk or drive yourself.\n0 Menu"], go: BACK },
  s3: { l: ["বিপদ: ৬ ঘণ্টা প্রস্রাব নেই, খুব দুর্বল বা পায়খানায় রক্ত হলে হাসপাতালে যান।\nনইলে প্রতিবার পাতলা পায়খানার পর খাবার স্যালাইন, খাওয়া চালু রাখুন।\n০ মেনু", "DANGER: no urine for 6 hours, very weak, or blood in stool: go to hospital.\nElse ORS after every loose stool and keep eating.\n0 Menu"], go: BACK },
  s4: { l: ["বিপদ: ঠোঁট নীল, পুরো বাক্য বলতে পারছেন না বা শিশুর বুক দেবে যাচ্ছে: এখনই হাসপাতালে যান। সোজা হয়ে বসুন।\n০ মেনু", "DANGER: blue lips, cannot speak in full sentences, or a child's chest pulls in: go to hospital now. Sit upright.\n0 Menu"], go: BACK },
  s5: { l: ["বিপদ: রক্তপাত, তীব্র মাথাব্যথা, খিঁচুনি, বেশি জ্বর বা বাচ্চা নড়ছে না: এখনই হাসপাতালে যান।\n০ মেনু", "DANGER: bleeding, bad headache, fits, high fever, or the baby is not moving: go to hospital now.\n0 Menu"], go: BACK },
  hosp: { l: ["আপনার কাছে (ডেমো, টাওয়ার দিয়ে):\n১ উপজেলা স্বাস্থ্য কমপ্লেক্স, ৬ কিমি, ২৪ ঘণ্টা জরুরি\n২ জেলা সদর হাসপাতাল, ২১ কিমি, ICU\n৩ তালিকা SMS করুন\n০ মেনু", "Near you (demo, by cell tower):\n1 Upazila Health Complex, 6 km, 24h emergency\n2 District Hospital, 21 km, ICU\n3 SMS me the list\n0 Menu"], go: { "1": "h1", "2": "h2", "3": "h3", "0": "menu" } },
  h1: { l: ["উপজেলা স্বাস্থ্য কমপ্লেক্স (ডেমো)\n২৪ ঘণ্টা জরুরি বিভাগ, ডাক্তার, প্রসব কক্ষ, সাধারণ টেস্ট।\nডেমো ফোন ০১০০০১১১২২২\n০ মেনু", "Upazila Health Complex (demo)\n24h emergency, doctor, labour room, basic tests.\nDemo phone 01000111222\n0 Menu"], go: BACK },
  h2: { l: ["জেলা সদর হাসপাতাল (ডেমো)\nICU, CT স্ক্যান, বিশেষজ্ঞ ডাক্তার, ব্লাড ব্যাংক।\nডেমো ফোন ০১০০০৩৩৩৪৪৪\n০ মেনু", "District Hospital (demo)\nICU, CT scan, specialist doctors, blood bank.\nDemo phone 01000333444\n0 Menu"], go: BACK },
  h3: { l: ["পাঠানো হয়েছে! পথের বিবরণসহ তালিকা SMS এ আসবে। (ডেমো, আসল SMS যাবে না)\n০ মেনু", "Sent! The list with directions will come by SMS. (Demo, no real SMS)\n0 Menu"], go: BACK },
  amb: { l: ["অ্যাম্বুলেন্স\n১ কাছের প্রাইভেট অ্যাম্বুলেন্স (ডেমো)\n০ মেনু", "Ambulance\n1 Nearest private ambulance (demo)\n0 Menu"], go: { "1": "a2", "0": "menu" } },
  a2: { l: ["প্রাইভেট অ্যাম্বুলেন্স (ডেমো)\nপ্রায় ২৫ মিনিট দূরে। ডেমো ফোন ০১০০০৫৫৫৬৬৬। যাওয়ার আগে ভাড়া জেনে নিন।\n০ মেনু", "Private ambulance (demo)\nAbout 25 min away. Demo phone 01000555666. Ask the fare before you go.\n0 Menu"], go: BACK },
  tips: { l: ["স্বাস্থ্য টিপস\n১ ডেঙ্গু\n২ ডায়াবেটিস\n৩ গর্ভাবস্থা\n৪ শিশুর টিকা\n০ মেনু", "Health tips\n1 Dengue\n2 Diabetes\n3 Pregnancy\n4 Child vaccines\n0 Menu"], go: { "1": "t1", "2": "t2", "3": "t3", "4": "t4", "0": "menu" } },
  t1: { l: ["ডেঙ্গু: ৩ দিন পরপর জমা পানি ফেলুন, দিনেও মশারি। জ্বরে শুধু প্যারাসিটামল, ব্যথার অন্য ওষুধ নয়। দ্রুত টেস্ট করান।\n০ মেনু", "Dengue: empty standing water every 3 days, use a net in the day too. For fever take paracetamol only, no other painkillers. Test early.\n0 Menu"], go: BACK },
  t2: { l: ["ডায়াবেটিস: রোজ ৩০ মিনিট হাঁটুন, ভাত ও চিনি কম, সময়মতো ওষুধ, নিয়মিত সুগার মাপুন।\n০ মেনু", "Diabetes: walk 30 minutes a day, less rice and sugar, take medicine on time, check sugar regularly.\n0 Menu"], go: BACK },
  t3: { l: ["গর্ভাবস্থা: অন্তত ৪ বার চেকআপ, আয়রন বড়ি, হাসপাতাল বা ক্লিনিকে প্রসব। কমিউনিটি ক্লিনিকে ফ্রি।\n০ মেনু", "Pregnancy: at least 4 check-ups, iron tablets, give birth at a hospital or clinic. Free at community clinics.\n0 Menu"], go: BACK },
  t4: { l: ["শিশুর টিকা: EPI কেন্দ্রে ফ্রি। কার্ড সাথে আনুন। কোনো ডোজ বাদ গেলেও যান, পরে দেওয়া যায়।\n০ মেনু", "Child vaccines: free at EPI centres. Bring the card. Missed a dose? Go anyway, it can be given later.\n0 Menu"], go: BACK },
  exit: { l: ["সুস্থ ব্যবহারের জন্য ধন্যবাদ (ডেমো)। ভালো থাকুন।", "Thank you for using Sustho (demo). Stay well."], end: true },
};
const KEYS: [string, string][] = [["1", ""], ["2", "ABC"], ["3", "DEF"], ["4", "GHI"], ["5", "JKL"], ["6", "MNO"], ["7", "PQRS"], ["8", "TUV"], ["9", "WXYZ"], ["*", ""], ["0", "+"], ["#", ""]];

function BasicPhone() {
  const { t, tt } = useT();
  const [mode, setMode] = useState<"idle" | "wait" | "on" | "msg">("idle");
  const [typed, setTyped] = useState("");
  const [node, setNode] = useState("menu");
  const [reply, setReply] = useState("");
  const [msg, setMsg] = useState<L | null>(null);
  const [err, setErr] = useState(false);
  /* language picked on the first USSD screen; null until then (falls back to the app language) */
  const [ul, setUl] = useState<"bn" | "en" | null>(null);
  const ut = (l: L) => (ul ? l[ul === "bn" ? 0 : 1] : tt(l));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const connect = () => {
    setMode("wait");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { setMode("on"); setNode("lang"); setUl(null); setReply(""); setErr(false); }, 900);
  };
  const reset = () => { setMode("idle"); setTyped(""); setReply(""); setErr(false); setMsg(null); setUl(null); };
  const press = (k: string) => {
    if (mode === "wait") return;
    if (mode === "msg") { reset(); setTyped(k); return; }
    if (mode === "on") { setReply((s) => (s + k).slice(0, 2)); setErr(false); return; }
    setTyped((s) => (s + k).slice(0, 14));
  };
  const send = () => {
    if (mode === "msg") return reset();
    if (mode === "on") {
      const next = U[node].go?.[reply];
      setReply("");
      if (!next) return setErr(true);
      if (node === "lang") setUl(reply === "1" ? "bn" : "en");
      if (U[next].end) { setMode("msg"); setMsg(U[next].l); return; }
      setNode(next);
      return;
    }
    if (mode !== "idle" || !typed) return;
    if (typed === CODE) return connect();
    setMode("msg");
    setMsg([`অজানা কোড।\nএই ডেমো শুধু ${CODE} চেনে।`, `Unknown code.\nThis demo only knows ${CODE}.`]);
  };
  const clear = () => {
    if (mode === "on") setReply((s) => s.slice(0, -1));
    else if (mode === "idle") setTyped((s) => s.slice(0, -1));
  };

  return (
    <>
      <div className="row" style={{ gap: 8, padding: "0 14px 10px" }}>
        <button className="btn g sm" style={{ flex: 1, minHeight: 48 }} onClick={() => { reset(); setTyped(CODE); connect(); }}><I n="phone" size={16} /> {t("ডেমো কোড ডায়াল করুন", "Dial the demo code")}</button>
        <span className="chip a" style={{ fontSize: 13, padding: "8px 12px" }}>{CODE}</span>
      </div>
      <div className="fp" role="group" aria-label={t("বাটন ফোনের ডেমো", "Basic phone demo")}>
        <div className="fp-speaker" aria-hidden />
        <div className="fp-screen" aria-live="polite">
          <div className="fp-status"><span>▂▄▆ DEMO</span><span>{mode === "on" || mode === "wait" ? "USSD" : ""}</span><span>▮▮▮</span></div>
          {mode === "idle" && (typed
            ? <div className="fp-typed">{typed}<span className="fp-caret">_</span></div>
            : <div>{t(`সুস্থ (ডেমো)\n\nডায়াল করুন ${CODE}\nতারপর সবুজ বোতাম চাপুন`, `Sustho (DEMO)\n\nDial ${CODE}\nthen press the green key`)}</div>)}
          {mode === "wait" && <div>{t(`${CODE}\n\nসংযোগ হচ্ছে...`, `${CODE}\n\nConnecting...`)}</div>}
          {mode === "on" && (
            <>
              <div>{ut(U[node].l)}</div>
              {err && <div className="fp-err">{ut(["ভুল নম্বর, আবার চেষ্টা করুন", "Invalid choice, try again"])}</div>}
              <div className="fp-input">{ut(["উত্তর: ", "Reply: "])}{reply}<span className="fp-caret">_</span></div>
            </>
          )}
          {mode === "msg" && msg && <div>{ut(msg)}</div>}
        </div>
        <div className="fp-soft">
          <button className="fp-key call" onClick={send} aria-label={t("কল বা পাঠান", "Call or send")}><I n="phone" size={18} /><small>{mode === "on" ? t("পাঠান", "SEND") : t("কল", "CALL")}</small></button>
          <button className="fp-key" onClick={clear} aria-label={t("মুছুন", "Clear")}><b style={{ fontSize: 15 }}>C</b><small>{t("মুছুন", "CLEAR")}</small></button>
          <button className="fp-key end" onClick={reset} aria-label={t("শেষ করুন", "End")}><I n="x" size={18} /><small>{t("শেষ", "END")}</small></button>
        </div>
        <div className="fp-pad">
          {KEYS.map(([k, s]) => (
            <button key={k} className="fp-key" onClick={() => press(k)} aria-label={k}><b>{k}</b><small>{s || " "}</small></button>
          ))}
        </div>
      </div>
      <div className="small muted" style={{ textAlign: "center", padding: "0 24px 12px" }}>
        {t("ইন্টারনেট বা অ্যাপ লাগে না। কোড ডায়াল করুন, ১ বাংলা বা ২ English বেছে নিন, তারপর মেনুর নম্বর চেপে সবুজ বোতামে পাঠান।", "No internet or app needed. Dial the code, pick 1 Bangla or 2 English, then type a menu number and press the green key to send.")}
      </div>
    </>
  );
}

/* ---------- SMS ---------- */
const DIS: L = ["এটি তথ্যের জন্য, ডাক্তারের পরামর্শের বিকল্প নয়।", "For information only, not a doctor's advice."];
const KW: { k: string; alts: string[]; l: L; reply: L }[] = [
  { k: "JOR", alts: ["জ্বর", "FEVER"], l: ["জ্বর", "fever"], reply: ["জ্বর: আগে বিপদের লক্ষণ দেখুন। খিঁচুনি, ঘাড় শক্ত, রক্তপাত, খুব ঝিমানো বা ৩ মাসের কম শিশু হলে এখনই হাসপাতালে যান।\nনইলে বিশ্রাম, বেশি পানি, লেবেল মেনে প্যারাসিটামল। ডেঙ্গুর মৌসুমে দ্রুত টেস্ট করান। ৩ দিনের বেশি জ্বর থাকলে ডাক্তার দেখান।", "Fever: check danger signs first. Fits, stiff neck, bleeding, very drowsy, or a baby under 3 months: go to hospital now.\nElse rest, plenty of water, paracetamol as the label says. In dengue season, test early. Fever over 3 days: see a doctor."] },
  { k: "BUK", alts: ["বুক", "CHEST"], l: ["বুকে ব্যথা", "chest pain"], reply: ["বুকে ব্যথা: ঘাম, শ্বাসকষ্ট বা হাত-চোয়ালে ব্যথা ছড়ালে হার্ট অ্যাটাক হতে পারে। এখনই অ্যাম্বুলেন্স ডাকুন বা কাউকে দিয়ে হাসপাতালে যান। হাঁটবেন না, নিজে গাড়ি চালাবেন না।", "Chest pain: with sweating, breathlessness or pain spreading to the arm or jaw, it may be a heart attack. Get an ambulance or have someone take you to hospital now. Do not walk or drive yourself."] },
  { k: "PET", alts: ["পেট", "DIARRHOEA"], l: ["পাতলা পায়খানা", "loose motion"], reply: ["পাতলা পায়খানা: ৬ ঘণ্টা প্রস্রাব নেই, খুব দুর্বল বা পায়খানায় রক্ত হলে হাসপাতালে যান।\nনইলে প্রতিবার পাতলা পায়খানার পর খাবার স্যালাইন, খাওয়া চালু রাখুন। শিশুর জন্য কমিউনিটি ক্লিনিকে জিংকের কথা জিজ্ঞেস করুন।", "Loose motion: no urine for 6 hours, very weak, or blood in stool: go to hospital.\nElse ORS after every loose stool and keep eating. For a child, ask about zinc at the community clinic."] },
  { k: "MA", alts: ["মা", "PREG"], l: ["গর্ভাবস্থা", "pregnancy"], reply: ["গর্ভাবস্থা: রক্তপাত, তীব্র মাথাব্যথা, খিঁচুনি, বেশি জ্বর বা বাচ্চা নড়ছে না হলে এখনই হাসপাতালে যান।\nঅন্তত ৪ বার চেকআপ, কমিউনিটি ক্লিনিকে ফ্রি।", "Pregnancy: bleeding, bad headache, fits, high fever, or the baby is not moving: go to hospital now.\nAt least 4 check-ups, free at community clinics."] },
  { k: "HOSP", alts: ["হাসপাতাল", "HOSPITAL"], l: ["হাসপাতাল", "hospital"], reply: ["আপনার কাছে (ডেমো):\n১. উপজেলা স্বাস্থ্য কমপ্লেক্স, ৬ কিমি, ২৪ ঘণ্টা জরুরি। ডেমো ফোন ০১০০০১১১২২২\n২. জেলা সদর হাসপাতাল, ২১ কিমি, ICU ও CT। ডেমো ফোন ০১০০০৩৩৩৪৪৪", "Near you (demo):\n1. Upazila Health Complex, 6 km, 24h emergency. Demo phone 01000111222\n2. District Hospital, 21 km, ICU and CT. Demo phone 01000333444"] },
  { k: "TIKA", alts: ["টিকা", "VACCINE"], l: ["টিকা", "vaccine"], reply: ["পরের টিকার দিন (ডেমো): মঙ্গলবার সকাল ৯টা, কমিউনিটি ক্লিনিক। টিকা কার্ড সাথে আনুন। ডোজ বাদ গেলেও যান।", "Next vaccine day (demo): Tuesday 9 am at the community clinic. Bring the vaccine card. Missed a dose? Go anyway."] },
];
const HELP: L = ["একটি শব্দ পাঠান:\nJOR জ্বর · BUK বুকে ব্যথা · PET পাতলা পায়খানা · MA গর্ভাবস্থা · HOSP হাসপাতাল · TIKA টিকা\nজরুরি হলে এখনই হাসপাতালে যান।", "Text one word:\nJOR fever · BUK chest pain · PET loose motion · MA pregnancy · HOSP hospital · TIKA vaccine\nEmergency? Go to hospital now."];

type Msg = { me: boolean; l?: L; text?: string; dis?: boolean };

function SmsDemo() {
  const { t, n, tt } = useT();
  const [msgs, setMsgs] = useState<Msg[]>([{ me: false, l: HELP }]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  useEffect(() => { const b = body.current; if (b) b.scrollTop = b.scrollHeight; }, [msgs, typing]);

  const send = (raw: string) => {
    const word = raw.trim();
    if (!word || typing) return;
    setText("");
    setMsgs((m) => [...m, { me: true, text: word }]);
    setTyping(true);
    const w = word.split(/\s+/)[0].toUpperCase();
    const hit = KW.find((k) => k.k === w || k.alts.includes(w));
    const isHelp = ["HELP", "সাহায্য"].includes(w);
    timer.current = setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, hit
        ? { me: false, l: hit.reply, dis: hit.k !== "HOSP" && hit.k !== "TIKA" }
        : { me: false, l: isHelp ? HELP : ["দুঃখিত, বুঝতে পারিনি। শব্দের তালিকার জন্য HELP লিখুন। জরুরি হলে এখনই হাসপাতালে যান।", "Sorry, we did not understand. Text HELP for the list. Emergency? Go to hospital now."] }]);
    }, 800);
  };

  return (
    <>
      <div className="kw-row" role="group" aria-label={t("শব্দ বেছে নিন", "Pick a word")}>
        {KW.map((k) => (
          <button key={k.k} className="kw" onClick={() => send(k.k)} disabled={typing}>
            <b>{k.k}</b><small>{tt(k.l)}</small>
          </button>
        ))}
      </div>
      <div className="sms">
        <div className="sms-head">
          <span className="ic tone-blue" style={{ width: 38, height: 38 }}><I n="send" size={17} /></span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <b style={{ fontSize: 14 }}>{t("সুস্থ SMS", "Sustho SMS")}</b>
            <div className="small muted">{n(SMS_NO)} · {t("ডেমো নম্বর", "demo number")}</div>
          </div>
          <span className="chip a">{t("ডেমো", "Demo")}</span>
        </div>
        <div className="sms-body" ref={body} aria-live="polite">
          {msgs.map((m, i) => (
            <div key={i} className={"sms-msg " + (m.me ? "me" : "bot")}>
              {m.text ?? (m.l ? tt(m.l) : "")}
              {m.dis && <small>{tt(DIS)}</small>}
            </div>
          ))}
          {typing && <div className="sms-msg bot" aria-label={t("উত্তর আসছে", "Reply coming")}><span className="eq" aria-hidden><i /><i /><i /></span></div>}
        </div>
        <form className="sms-form" onSubmit={(e) => { e.preventDefault(); send(text); }}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t("যেমন: JOR", "e.g. JOR")} aria-label={t("SMS লিখুন", "Type an SMS")} maxLength={40} />
          <button type="submit" className="sms-send" aria-label={t("পাঠান", "Send")} disabled={typing}><I n="send" size={19} /></button>
        </form>
      </div>
      <div className="small muted" style={{ padding: "0 18px 12px" }}>
        {t("পরিকল্পনা: ডেঙ্গু সতর্কতা, টিকার দিন আর ওষুধের সময়ও SMS এ আসবে। আসল SMS এর জন্য মোবাইল অপারেটরের সাথে চুক্তি লাগবে।", "Planned: dengue alerts, vaccine days and medicine times by SMS too. Real SMS needs an agreement with a mobile operator.")}
      </div>
    </>
  );
}

/* ---------- Shared devices at local centres ---------- */
const CENTRES: { l: L; type: L; km: number; hours: L; has: L; num: string }[] = [
  { l: ["শান্তিপুর ইউনিয়ন ডিজিটাল সেন্টার", "Shantipur Union Digital Centre"], type: ["ইউনিয়ন ডিজিটাল সেন্টার", "Union digital centre"], km: 1.2, hours: ["শনি থেকে বৃহস্পতি, সকাল ৯টা থেকে বিকাল ৫টা", "Sat to Thu, 9 am to 5 pm"], has: ["কম্পিউটার, প্রিন্টার, সাহায্যকারী আছেন", "Computer, printer, a helper on site"], num: "01000246810" },
  { l: ["শান্তিপুর কমিউনিটি ক্লিনিক", "Shantipur Community Clinic"], type: ["কমিউনিটি ক্লিনিক", "Community clinic"], km: 2.0, hours: ["শনি থেকে বৃহস্পতি, সকাল ৯টা থেকে বিকাল ৩টা", "Sat to Thu, 9 am to 3 pm"], has: ["স্বাস্থ্যকর্মীর ট্যাবলেট", "Health worker's tablet"], num: "01000135791" },
  { l: ["নদীপাড়া এনজিও স্বাস্থ্য কর্নার", "Nodipara NGO health corner"], type: ["এনজিও অফিস", "NGO office"], km: 3.4, hours: ["রবি থেকে বৃহস্পতি, সকাল ১০টা থেকে বিকাল ৪টা", "Sun to Thu, 10 am to 4 pm"], has: ["ট্যাবলেট, নারী সাহায্যকারী", "Tablet, a woman helper"], num: "01000357913" },
];

function WebAccess() {
  const { t, n, tt } = useT();
  return (
    <>
      <div className="card">
        <b style={{ fontSize: 15 }}>{t("নিজের ফোন না থাকলেও", "Even without your own phone")}</b>
        <ul className="info-list" style={{ marginTop: 6 }}>
          <li>{t("ইউনিয়ন ডিজিটাল সেন্টার, কমিউনিটি ক্লিনিক বা এনজিও অফিসের কম্পিউটার বা ট্যাবলেটে সুস্থ খুলুন", "Open Sustho on a computer or tablet at a union digital centre, community clinic or NGO office")}</li>
          <li>{t("কিছু ইনস্টল করতে হয় না, যেকোনো ব্রাউজারে চলে", "Nothing to install, it runs in any browser")}</li>
          <li>{t("ধীর ইন্টারনেটের জন্য হালকা সংস্করণ (পরিকল্পনা)", "A light version for slow internet (planned)")}</li>
          <li>{t("সেন্টারের সাহায্যকারী আপনার হয়ে পড়ে ও লিখে দিতে পারেন", "A helper at the centre can read and type for you")}</li>
        </ul>
      </div>
      <div className="card" style={{ background: "rgba(77,163,255,.08)", borderColor: "rgba(77,163,255,.3)" }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <span className="ic tone-blue"><I n="lock" size={18} /></span>
          <div style={{ flex: 1, fontSize: 13.5 }}>
            <b>{t("শেয়ার করা ডিভাইসে গোপনীয়তা", "Privacy on a shared device")}</b>
            <div className="muted" style={{ marginTop: 2 }}>{t("কাজ শেষে সাইন আউট করুন আর ডেটা মুছে দিন। প্রোফাইল > গোপনীয়তা থেকে এক চাপে করা যায়।", "Sign out and delete your data when you finish. You can do it in one tap from Profile > Privacy.")}</div>
            <Link href="/settings/?s=privacy" className="btn o sm" style={{ marginTop: 8, minHeight: 48 }}><I n="lock" size={15} /> {t("গোপনীয়তা সেটিংস", "Privacy settings")}</Link>
          </div>
        </div>
      </div>
      <Section>{t("কাছের সেন্টার", "Centres near you")}</Section>
      <DemoNote what={["ডেমো ডেটা: নাম ও নম্বর বানানো। আসল তালিকা আসবে যাচাই করা পার্টনার থেকে।", "Demo data: names and numbers are made up. Real lists come from verified partners."]} />
      {CENTRES.map((c) => (
        <div key={c.num} className="card">
          <div className="row" style={{ alignItems: "flex-start" }}>
            <span className="ic tone-teal"><I n="monitor" size={18} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <b style={{ fontSize: 14.5 }}>{tt(c.l)}</b>
              <div className="small muted">{tt(c.type)} · {n(c.km)} {t("কিমি", "km")}</div>
              <div className="small" style={{ marginTop: 4 }}><I n="clock" size={13} /> {tt(c.hours)}</div>
              <div className="small" style={{ marginTop: 2 }}><I n="check" size={13} style={{ color: "var(--g)" }} /> {tt(c.has)}</div>
            </div>
            <DemoCall num={c.num} compact />
          </div>
        </div>
      ))}
    </>
  );
}

/* ---------- Community support ---------- */
const WORKERS: { l: L; role: L; note: L; num: string; init: L }[] = [
  { l: ["শিরিন আক্তার", "Shirin Akter"], role: ["কমিউনিটি হেলথ কেয়ার প্রোভাইডার (CHCP)", "Community Health Care Provider (CHCP)"], note: ["শান্তিপুর কমিউনিটি ক্লিনিক, শনি থেকে বৃহস্পতি", "Shantipur Community Clinic, Sat to Thu"], num: "01000135791", init: ["শি", "SA"] },
  { l: ["আব্দুল করিম", "Abdul Karim"], role: ["স্বাস্থ্য সহকারী", "Health assistant"], note: ["সোম ও বুধবার বাড়ি বাড়ি যান", "Visits homes on Monday and Wednesday"], num: "01000864202", init: ["আ", "AK"] },
  { l: ["রোকেয়া বেগম", "Rokeya Begum"], role: ["কমিউনিটি স্বেচ্ছাসেবী", "Community volunteer"], note: ["বয়স্ক ও গর্ভবতী মায়েদের সাহায্য করেন", "Helps older people and pregnant women"], num: "01000975310", init: ["রো", "RB"] },
];

function Community() {
  const { t, tt, lang } = useT();
  const toast = useToast();
  return (
    <>
      <div className="card">
        <b style={{ fontSize: 15 }}>{t("যাঁরা ফোন চালাতে পারেন না, তাঁদের জন্য", "For people who cannot use a phone")}</b>
        <ol className="info-list" style={{ marginTop: 6 }}>
          <li>{t("স্বাস্থ্যকর্মী বা স্বেচ্ছাসেবী বাড়িতে আসেন, অথবা আপনি ক্লিনিকে যান", "A health worker or volunteer visits you, or you go to the clinic")}</li>
          <li>{t("তাঁরা নিজের ফোন বা ট্যাবলেটে সুস্থ দিয়ে লক্ষণ মিলিয়ে দেখেন", "They check your symptoms with Sustho on their phone or tablet")}</li>
          <li>{t("দরকার হলে অ্যাম্বুলেন্স ডাকা, ঠিক হাসপাতাল খোঁজা বা ডাক্তারের সিরিয়ালে সাহায্য করেন", "If needed, they help you call an ambulance, find the right hospital or book a doctor")}</li>
        </ol>
      </div>
      <Section>{t("আপনার এলাকার স্বাস্থ্যকর্মী", "Health workers in your area")}</Section>
      <DemoNote what={["ডেমো ডেটা: নাম ও নম্বর বানানো। আসল তালিকা আসবে যাচাই করা পার্টনার থেকে।", "Demo data: names and numbers are made up. Real lists come from verified partners."]} />
      {WORKERS.map((w) => (
        <div key={w.num} className="card">
          <div className="row">
            <div className="av" style={{ width: 44, height: 44, fontSize: lang === "bn" ? 15 : 14 }}>{tt(w.init)}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <b style={{ fontSize: 14.5 }}>{tt(w.l)}</b>
              <div className="small" style={{ color: "var(--g)" }}>{tt(w.role)}</div>
              <div className="small muted">{tt(w.note)}</div>
            </div>
            <DemoCall num={w.num} compact />
          </div>
        </div>
      ))}
      <div style={{ display: "grid", gap: 8, padding: "0 14px 12px" }}>
        <button className="btn g" onClick={() => toast(t("বাড়িতে আসার অনুরোধ পাঠানো হয়েছে (ডেমো)", "Home visit request sent (demo)"))}><I n="home" size={17} /> {t("বাড়িতে আসার অনুরোধ (ডেমো)", "Request a home visit (demo)")}</button>
        <Link href="/clinics/" className="btn o"><I n="landmark" size={17} /> {t("কাছের কমিউনিটি ক্লিনিক", "Community clinics near you")}</Link>
        <button className="btn o" onClick={() => toast(t("স্বেচ্ছাসেবী নিবন্ধন আসবে বিল্ড ফেজে", "Volunteer sign-up comes in the build phase"))}><I n="handheart" size={17} /> {t("স্বেচ্ছাসেবী হতে চাই", "I want to volunteer")}</button>
      </div>
    </>
  );
}

export default function NoSmartphonePage() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, tt } = useT();
  const [mode, setMode] = useState<Mode>("ussd");
  useEffect(() => {
    const m = new URLSearchParams(window.location.search).get("m");
    if (m && MODES.some((x) => x.id === m)) setMode(m as Mode);
  }, []);

  return (
    <>
      <TopBack title={t("স্মার্টফোন ছাড়াই সেবা", "No smartphone? No problem")} back="/services/" />
      <Scene kind="nosmart" />
      <Guide id="nosmart" />
      <div className="card" style={{ background: "linear-gradient(135deg, rgba(34,211,155,.14), rgba(var(--fade-rgb),.9))", borderColor: "rgba(34,211,155,.3)" }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <span className="ic tone-green"><I n="smartphone" size={20} /></span>
          <div style={{ flex: 1, fontSize: 13.5 }}>
            <b style={{ fontSize: 15 }}>{t("স্মার্টফোন না থাকলেও সুস্থ সবার জন্য", "Sustho is for everyone, even without a smartphone")}</b>
            <div className="muted" style={{ marginTop: 2 }}>{t("বাটন ফোনে USSD কোড বা SMS, কমিউনিটি সেন্টারের কম্পিউটার, আর স্বাস্থ্যকর্মীর সাহায্য।", "USSD codes or SMS on a basic phone, computers at local centres, and help from health workers.")}</div>
            <div className="row" style={{ gap: 6, marginTop: 8, flexWrap: "wrap" }}>
              <span className="chip b">{t("পরিকল্পিত ফিচার", "Planned feature")}</span>
              <span className="chip a">{t("ডেমো", "Demo")}</span>
            </div>
          </div>
        </div>
      </div>
      <DemoNote what={["ডেমো: আসল USSD কোড ও SMS চালু করতে মোবাইল অপারেটরের সাথে চুক্তি লাগবে (Round 1 এর পরে)। এখানে কিছু ডায়াল বা পাঠানো হয় না।", "Demo: a real USSD code and SMS need an agreement with a mobile operator (after Round 1). Nothing here is dialled or sent."]} />

      <div className="np-pick" role="tablist" aria-label={t("কীভাবে ব্যবহার করবেন", "Ways to use Sustho")}>
        {MODES.map((m) => (
          <button key={m.id} role="tab" aria-selected={mode === m.id} className={mode === m.id ? "on" : ""} onClick={() => setMode(m.id)}>
            <span className={"ic tone-" + m.tone} style={{ width: 36, height: 36 }}><I n={m.icon} size={17} /></span>
            <span style={{ minWidth: 0 }}><b>{tt(m.l)}</b><small>{tt(m.tag)}</small></span>
          </button>
        ))}
      </div>

      <div key={mode} className="fade-in">
        {mode === "ussd" && <BasicPhone />}
        {mode === "sms" && <SmsDemo />}
        {mode === "web" && <WebAccess />}
        {mode === "community" && <Community />}
      </div>

      <Disclaimer source={["স্বাস্থ্য অধিদপ্তর (DGHS) ও WHO এর সাধারণ নির্দেশনার সংক্ষেপ", "Short version of general DGHS and WHO guidance"]} />
    </>
  );
}
