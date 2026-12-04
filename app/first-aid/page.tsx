"use client";

import { useEffect, useMemo, useState } from "react";
import { Disclaimer, EmergencyCalls, ListenButton, Phone, TopBack } from "@/components/Phone";
import { I } from "@/components/Icon";
import { useLang } from "@/lib/i18n";

/* First aid guides. Red flags are fixed text taken from trusted guidance (rules.md 2.8),
   never generated. Every guide shows red flags first, 999 / 16263, its source and the disclaimer. */
type L = [string, string]; // [Bangla, English]
type Guide = { id: string; icon: string; tone: string; title: L; sub: L; red: L[]; steps: L[]; dont: L[]; src: L };

const IFRC: L = ["IFRC ও রেড ক্রিসেন্ট আন্তর্জাতিক প্রাথমিক চিকিৎসা নির্দেশিকা (২০২০), WHO", "IFRC / Red Crescent International First Aid Guidelines (2020), WHO"];

const GUIDES: Guide[] = [
  {
    id: "burn", icon: "flame", tone: "amber", title: ["পুড়ে যাওয়া", "Burns"], sub: ["আগুন, গরম পানি, তেল", "Fire, hot water, oil"],
    red: [
      ["হাতের তালুর চেয়ে বড় জায়গা পুড়েছে", "The burn is bigger than the person's palm"],
      ["মুখ, হাত, পা, যৌনাঙ্গ বা গলা পুড়েছে", "Face, hands, feet, genitals or neck are burned"],
      ["বিদ্যুৎ বা কেমিক্যালে পোড়া, বা ধোঁয়ায় শ্বাসকষ্ট", "Electrical or chemical burn, or trouble breathing after smoke"],
      ["শিশু, বয়স্ক বা গর্ভবতী", "A child, an older person or a pregnant woman"],
    ],
    steps: [
      ["আগুন বা গরম জিনিস থেকে সরিয়ে নিন। কাপড়ে আগুন লাগলে মাটিতে গড়াগড়ি দিতে বলুন।", "Move away from the heat. If clothes are on fire: stop, drop and roll."],
      ["পোড়া জায়গা ২০ মিনিট ঠান্ডা (বরফ নয়) পরিষ্কার পানির নিচে রাখুন।", "Cool the burn under cool (not ice-cold) clean running water for 20 minutes."],
      ["ফুলে যাওয়ার আগে আংটি, চুড়ি, ঘড়ি খুলে নিন। চামড়ায় লেগে থাকা কাপড় টানবেন না।", "Take off rings, bangles and watches before swelling starts. Do not pull off cloth stuck to the skin."],
      ["পরিষ্কার পলিথিন বা পরিষ্কার পাতলা কাপড় দিয়ে আলতো করে ঢেকে দিন।", "Cover loosely with clean cling film or a clean thin cloth."],
      ["ব্যথায় প্যাকেটে লেখা মাত্রায় প্যারাসিটামল দেওয়া যায়।", "Paracetamol can be given for pain, as written on the pack."],
    ],
    dont: [
      ["টুথপেস্ট, ডিম, তেল, ঘি, বরফ বা মলম লাগাবেন না", "No toothpaste, egg, oil, ghee, ice or creams"],
      ["ফোসকা ফাটাবেন না", "Do not burst blisters"],
    ],
    src: IFRC,
  },
  {
    id: "cut", icon: "bandage", tone: "red", title: ["কেটে যাওয়া ও রক্তপাত", "Cuts and bleeding"], sub: ["রক্ত থামানো", "Stop the bleeding"],
    red: [
      ["রক্ত ফিনকি দিয়ে বের হচ্ছে বা খুব বেশি পড়ছে", "Blood is spurting or flowing heavily"],
      ["১০ মিনিট চেপে ধরার পরও থামছে না", "It does not stop after 10 minutes of firm pressure"],
      ["ক্ষত গভীর, বা কিছু ঢুকে আছে", "The wound is deep, or something is stuck in it"],
      ["রোগী ফ্যাকাশে, ঘামছে বা ঝিমিয়ে পড়ছে", "The person is pale, sweaty or drowsy"],
    ],
    steps: [
      ["পরিষ্কার কাপড় দিয়ে ক্ষতের উপর জোরে চেপে ধরুন, ১০ মিনিট ছাড়বেন না।", "Press firmly on the wound with a clean cloth and keep pressing for 10 minutes."],
      ["সম্ভব হলে কাটা জায়গা হৃদপিণ্ডের চেয়ে উঁচুতে রাখুন।", "If possible, raise the injured part above the heart."],
      ["রক্ত থামলে পরিষ্কার পানি দিয়ে ধুয়ে পরিষ্কার ব্যান্ডেজ দিন।", "When bleeding stops, rinse with clean water and cover with a clean bandage."],
      ["মরিচা ধরা বা ময়লা জিনিসে কাটলে টিটেনাস টিকার জন্য স্বাস্থ্যকেন্দ্রে যান।", "If cut by something rusty or dirty, go to a health centre for a tetanus shot."],
    ],
    dont: [
      ["ক্ষতে ঢুকে থাকা জিনিস টেনে বের করবেন না", "Do not pull out an object stuck in the wound"],
      ["ছাই, কফি, মাটি বা লতাপাতা লাগাবেন না", "No ash, coffee powder, soil or herbal paste"],
    ],
    src: IFRC,
  },
  {
    id: "sprain", icon: "bone", tone: "blue", title: ["মচকে যাওয়া", "Sprains"], sub: ["গোড়ালি, কবজি, হাঁটু", "Ankle, wrist, knee"],
    red: [
      ["একদম ভর দেওয়া যাচ্ছে না", "Cannot put any weight on it"],
      ["হাড় বাঁকা দেখাচ্ছে বা জায়গা থেকে সরে গেছে", "The bone looks bent or out of place"],
      ["অবশ লাগছে, বা আঙুল নীল বা ঠান্ডা", "Numbness, or fingers or toes are blue or cold"],
    ],
    steps: [
      ["বিশ্রাম দিন, আক্রান্ত জায়গা নাড়াবেন না।", "Rest. Do not use the injured part."],
      ["কাপড়ে মোড়ানো বরফ ১৫ থেকে ২০ মিনিট লাগান, প্রথম ২ দিন ২ থেকে ৩ ঘণ্টা পর পর।", "Put ice wrapped in cloth on it for 15 to 20 minutes, every 2 to 3 hours for the first 2 days."],
      ["ইলাস্টিক ব্যান্ডেজ দিয়ে হালকা করে বাঁধুন, খুব টাইট নয়।", "Wrap gently with an elastic bandage, not too tight."],
      ["বালিশের উপর উঁচু করে রাখুন।", "Keep it raised on a pillow."],
    ],
    dont: [
      ["প্রথম ২ দিন মালিশ বা গরম তেল দেবেন না", "No massage or hot oil for the first 2 days"],
      ["টেনে হাড় \"বসানোর\" চেষ্টা করবেন না", "Do not pull to \"set\" the joint"],
    ],
    src: IFRC,
  },
  {
    id: "snake", icon: "worm", tone: "green", title: ["সাপে কামড়", "Snakebite"], sub: ["প্রতিটি কামড়ই জরুরি", "Every bite is an emergency"],
    red: [
      ["সাপে কামড়ালে সবসময় এখনই হাসপাতালে যান, লক্ষণ না থাকলেও", "Always go to hospital now after a snakebite, even with no symptoms"],
      ["চোখের পাতা পড়ে যাওয়া, ঢোক গিলতে কষ্ট, শ্বাসকষ্ট", "Drooping eyelids, trouble swallowing or breathing"],
      ["কামড়ের জায়গা থেকে রক্তপাত বা খুব ফুলে যাওয়া", "Bleeding or heavy swelling at the bite"],
    ],
    steps: [
      ["শান্ত থাকুন, সাপ থেকে দূরে সরে যান।", "Stay calm and move away from the snake."],
      ["কামড়ানো হাত বা পা একদম নাড়াবেন না। কাঠ বা বাঁশ দিয়ে আলতো করে সোজা করে বেঁধে রাখুন।", "Keep the bitten arm or leg completely still. Splint it loosely with wood or bamboo."],
      ["আংটি, চুড়ি, ঘড়ি, টাইট কাপড় খুলে দিন।", "Remove rings, bangles, watches and tight clothing."],
      ["অ্যান্টিভেনম আছে এমন হাসপাতাল বা উপজেলা স্বাস্থ্য কমপ্লেক্সে এখনই নিয়ে যান। রোগীকে হাঁটাবেন না।", "Go now to a hospital or upazila health complex with antivenom. Carry the person, do not let them walk."],
      ["কামড়ের সময়টা মনে রাখুন।", "Note the time of the bite."],
    ],
    dont: [
      ["ওঝা বা কবিরাজের কাছে যাবেন না, সময় নষ্ট হয়", "Do not go to an ojha or kobiraj: it wastes time"],
      ["শক্ত বাঁধন দেবেন না, কাটবেন না, মুখ দিয়ে বিষ টানবেন না", "No tight tourniquet, no cutting, no sucking the venom"],
    ],
    src: ["DGHS জাতীয় সাপের কামড় চিকিৎসা গাইডলাইন, WHO", "DGHS national snakebite guideline, WHO"],
  },
  {
    id: "drown", icon: "waves", tone: "blue", title: ["পানিতে ডোবা", "Drowning"], sub: ["পুকুর, নদী, বন্যা", "Ponds, rivers, floods"],
    red: [
      ["শ্বাস নিচ্ছে না বা অজ্ঞান", "Not breathing or unconscious"],
      ["পানি থেকে তোলা যেকোনো শিশু, ভালো দেখালেও", "Any child pulled from water, even if they seem fine"],
      ["কাশি, শ্বাসকষ্ট বা বমি চলছে", "Coughing, breathing trouble or vomiting"],
    ],
    steps: [
      ["সাঁতার না জানলে পানিতে নামবেন না। বাঁশ, দড়ি, গামছা বা কলসি ছুড়ে দিন।", "If you cannot swim, do not go in. Throw a bamboo pole, rope, towel or a floating pot."],
      ["তোলার পর দেখুন শ্বাস নিচ্ছে কি না।", "Once out, check if the person is breathing."],
      ["শ্বাস না নিলে: ৫ বার মুখে শ্বাস দিন, তারপর বুকের মাঝখানে ৩০ বার চাপ ও ২ বার শ্বাস, সাহায্য না আসা পর্যন্ত চালিয়ে যান।", "If not breathing: give 5 rescue breaths, then 30 chest presses in the middle of the chest and 2 breaths. Repeat until help arrives."],
      ["শ্বাস নিলে কাত করে শুইয়ে দিন, ভেজা কাপড় বদলে গরম রাখুন।", "If breathing, lay them on their side, change wet clothes and keep them warm."],
    ],
    dont: [
      ["উল্টো করে ঝোলাবেন না, ঘোরাবেন না, পেটে চাপ দিয়ে পানি বের করবেন না", "Do not hang upside down, spin, or press the stomach to get water out"],
    ],
    src: IFRC,
  },
  {
    id: "shock", icon: "zap", tone: "amber", title: ["বিদ্যুৎস্পৃষ্ট", "Electric shock"], sub: ["আগে বিদ্যুৎ বন্ধ", "Switch off power first"],
    red: [
      ["অজ্ঞান বা শ্বাস নিচ্ছে না", "Unconscious or not breathing"],
      ["পোড়া দাগ, বুক ধড়ফড়, বা খিঁচুনি", "Burns, a racing heart or a seizure"],
      ["হাই ভোল্টেজ লাইন বা বাজ পড়া", "High-voltage line or a lightning strike"],
    ],
    steps: [
      ["প্রথমে মেইন সুইচ বন্ধ করুন।", "First, switch off the main power."],
      ["না পারলে শুকনো জায়গায় দাঁড়িয়ে শুকনো কাঠ বা প্লাস্টিক দিয়ে সরিয়ে দিন।", "If you cannot, stand on something dry and push the person away with dry wood or plastic."],
      ["শ্বাস দেখুন। শ্বাস না নিলে বুকে চাপ দেওয়া (CPR) শুরু করুন।", "Check breathing. If not breathing, start chest presses (CPR)."],
      ["পোড়া জায়গা ২০ মিনিট ঠান্ডা পানিতে রাখুন।", "Cool any burns under water for 20 minutes."],
    ],
    dont: [
      ["বিদ্যুতের সংস্পর্শে থাকা অবস্থায় খালি হাতে ছোঁবেন না", "Do not touch the person with bare hands while they touch the current"],
      ["ভেজা বা লোহার জিনিস ব্যবহার করবেন না", "Do not use anything wet or metal"],
    ],
    src: IFRC,
  },
  {
    id: "faint", icon: "person", tone: "purple", title: ["অজ্ঞান হয়ে যাওয়া", "Fainting"], sub: ["হঠাৎ পড়ে যাওয়া", "Sudden collapse"],
    red: [
      ["১ মিনিটের মধ্যে জ্ঞান ফিরছে না", "Does not wake up within 1 minute"],
      ["বুকে ব্যথা, খিঁচুনি বা মাথায় আঘাত", "Chest pain, a seizure or a head injury"],
      ["গর্ভবতী, ডায়াবেটিস আছে, বা শ্বাস অনিয়মিত", "Pregnant, has diabetes, or breathing is irregular"],
    ],
    steps: [
      ["চিৎ করে শুইয়ে পা দুটো প্রায় এক ফুট উঁচু করে দিন।", "Lay the person on their back and raise the legs about one foot."],
      ["টাইট কাপড় ঢিলা করুন, ভিড় সরিয়ে বাতাস আসতে দিন।", "Loosen tight clothing and keep the crowd back for fresh air."],
      ["জ্ঞান ফিরলে আস্তে আস্তে বসান, তারপর পানি দিন।", "When awake, help them sit up slowly, then give water."],
      ["জ্ঞান না ফিরলেও শ্বাস নিলে কাত করে শুইয়ে দিন এবং ৯৯৯ এ কল করুন।", "If still unconscious but breathing, lay them on their side and call 999."],
    ],
    dont: [
      ["পুরো জ্ঞান না ফেরা পর্যন্ত মুখে পানি বা খাবার দেবেন না", "No water or food until fully awake"],
      ["জুতা শোঁকানো বা মুখে পানি ছিটানোর দরকার নেই", "No need to sniff shoes or splash water on the face"],
    ],
    src: IFRC,
  },
  {
    id: "choke", icon: "wind", tone: "teal", title: ["গলায় কিছু আটকে যাওয়া", "Choking"], sub: ["কথা বা কাশি বন্ধ", "Cannot speak or cough"],
    red: [
      ["কথা বলতে, কাশতে বা শ্বাস নিতে পারছে না", "Cannot speak, cough or breathe"],
      ["ঠোঁট নীল হয়ে যাচ্ছে বা অজ্ঞান", "Lips turning blue, or unconscious"],
    ],
    steps: [
      ["কাশতে পারলে জোরে কাশতে বলুন।", "If they can cough, tell them to keep coughing hard."],
      ["না পারলে সামনে ঝুঁকিয়ে দুই কাঁধের মাঝখানে হাতের তালু দিয়ে ৫ বার জোরে চাপড় দিন।", "If not, lean them forward and give 5 firm back blows between the shoulder blades."],
      ["তারপর পেছন থেকে জড়িয়ে নাভির একটু উপরে ৫ বার ভেতরে ও উপরে চাপ দিন। পালা করে চালিয়ে যান।", "Then stand behind, put your fist just above the navel and give 5 inward-upward thrusts. Keep alternating."],
      ["১ বছরের কম শিশু: হাতের উপর উপুড় করে পিঠে ৫ চাপড়, তারপর দুই আঙুলে বুকে ৫ চাপ। পেটে চাপ দেবেন না।", "Baby under 1: lay face down on your forearm, 5 back blows, then 5 chest presses with two fingers. No stomach thrusts."],
      ["অজ্ঞান হলে ৯৯৯ এ কল করে বুকে চাপ (CPR) শুরু করুন।", "If they become unconscious, call 999 and start chest presses (CPR)."],
    ],
    dont: [
      ["না দেখে গলায় আঙুল ঢুকাবেন না", "Do not push a finger blindly into the throat"],
    ],
    src: IFRC,
  },
  {
    id: "heat", icon: "heat", tone: "red", title: ["হিট স্ট্রোক", "Heatstroke"], sub: ["তীব্র গরমে", "In extreme heat"],
    red: [
      ["এলোমেলো কথা, বিভ্রান্তি বা অজ্ঞান", "Confused speech, confusion or unconscious"],
      ["শরীর খুব গরম, ঘাম বন্ধ", "Very hot body that has stopped sweating"],
      ["খিঁচুনি বা বারবার বমি", "Seizure or repeated vomiting"],
    ],
    steps: [
      ["ছায়া বা ঠান্ডা জায়গায় সরিয়ে নিন।", "Move the person to shade or a cool place."],
      ["বাড়তি কাপড় খুলে দিন। ভেজা কাপড় দিয়ে শরীর মুছুন এবং বাতাস করুন।", "Remove extra clothing. Wipe the body with wet cloths and fan them."],
      ["বগল, ঘাড় ও কুঁচকিতে ঠান্ডা পানির কাপড় রাখুন।", "Put cool wet cloths on the armpits, neck and groin."],
      ["পুরো জ্ঞান থাকলে অল্প অল্প করে পানি বা খাবার স্যালাইন দিন।", "If fully awake, give small sips of water or ORS."],
    ],
    dont: [
      ["অজ্ঞান বা বিভ্রান্ত হলে মুখে কিছু দেবেন না", "Give nothing by mouth if unconscious or confused"],
    ],
    src: IFRC,
  },
];

export default function FirstAid() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n } = useLang();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Guide | null>(null);

  useEffect(() => {
    const g = new URLSearchParams(window.location.search).get("g");
    const found = GUIDES.find((x) => x.id === g);
    if (found) setOpen(found);
  }, []);
  useEffect(() => {
    document.querySelector(".phone-scroll")?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }, [open]);

  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return GUIDES.filter((g) => !k || (g.title.join(" ") + g.sub.join(" ")).toLowerCase().includes(k));
  }, [q]);
  const tt = (x: L) => t(x[0], x[1]);

  if (open)
    return (
      <div className="fade-in" key={open.id}>
        <div className="top">
          <button className="back" onClick={() => setOpen(null)} aria-label={t("ফিরে যান", "Go back")}>‹</button>
          <span className={"ic tone-" + open.tone} style={{ width: 36, height: 36, borderRadius: 12 }}><I n={open.icon} size={19} /></span>
          <div className="title" style={{ flex: 1 }}>{tt(open.title)}</div>
          <ListenButton />
        </div>

        {/* Red flags first (rules.md 2.2) */}
        <div className="card" style={{ background: "radial-gradient(120% 140% at 90% 0%,#FF5A6C,#8A1022)", border: "none" }}>
          <div className="row" style={{ fontWeight: 700, fontSize: 15 }}><I n="siren" size={18} />{t("এখনই ৯৯৯ এ কল করুন যদি:", "Call 999 now if:")}</div>
          <ul style={{ margin: "8px 0 0 20px", fontSize: 14, lineHeight: 1.5 }}>
            {open.red.map((r, i) => <li key={i}>{tt(r)}</li>)}
          </ul>
        </div>
        <EmergencyCalls />

        <div className="section-h" style={{ fontSize: 15 }}>{t("যা করবেন", "What to do")}</div>
        <div className="card" style={{ padding: "6px 14px" }}>
          {open.steps.map((s, i) => (
            <div key={i} className="row" style={{ alignItems: "flex-start", padding: "10px 0", borderBottom: i < open.steps.length - 1 ? "1px solid var(--line)" : "none" }}>
              <span style={{ width: 30, height: 30, borderRadius: 10, flexShrink: 0, display: "grid", placeItems: "center", fontWeight: 700, background: "var(--gd)", color: "var(--g)", border: "1px solid #1e6b52" }}>{n(i + 1)}</span>
              <div style={{ fontSize: 14.5, lineHeight: 1.5 }}>{tt(s)}</div>
            </div>
          ))}
        </div>

        <div className="card" style={{ background: "linear-gradient(135deg,#3A2A10,#1C170E)", borderColor: "#6A4E1C" }}>
          <div className="row" style={{ color: "var(--a)", fontWeight: 700, fontSize: 15 }}><I n="ban" size={18} />{t("যা করবেন না", "Do not")}</div>
          <ul style={{ margin: "8px 0 0 20px", fontSize: 14, lineHeight: 1.5 }}>
            {open.dont.map((d, i) => <li key={i}>{tt(d)}</li>)}
          </ul>
        </div>

        <Disclaimer source={open.src} demo={false} />
      </div>
    );

  return (
    <>
      <TopBack title={t("প্রাথমিক চিকিৎসা", "First aid")} back="/services/" />
      <div style={{ padding: "0 14px 10px" }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("খুঁজুন: পোড়া, কাটা, সাপ…", "Search: burn, cut, snake…")} aria-label={t("খুঁজুন", "Search")} />
      </div>
      <div className="muted small" style={{ padding: "0 18px 10px" }}>{t("ডাক্তার আসার আগে বা হাসপাতালে যাওয়ার পথে কী করবেন, ধাপে ধাপে।", "What to do before medical help arrives, step by step.")}</div>

      <div className="card" style={{ background: "linear-gradient(135deg,#3A1219,#1A0D10)", borderColor: "#6A1E2A", padding: "12px 14px" }}>
        <div className="row">
          <span className="ic tone-red"><I n="siren" size={20} /></span>
          <div style={{ flex: 1 }}>
            <b>{t("গুরুতর হলে আগে কল করুন", "If it is serious, call first")}</b>
            <div className="small muted">{t("শ্বাস বন্ধ, অজ্ঞান, প্রচুর রক্তপাত", "Not breathing, unconscious, heavy bleeding")}</div>
          </div>
        </div>
        <div className="row" style={{ gap: 8, marginTop: 10 }}>
          <a href="tel:999" className="btn r sm" style={{ flex: 1 }}><I n="phone" size={16} /> {t("৯৯৯", "999")}</a>
          <a href="tel:16263" className="btn o sm" style={{ flex: 1 }}><I n="phone" size={16} /> {t("১৬২৬৩", "16263")}</a>
        </div>
      </div>


      <div className="stagger" style={{ display: "grid", gap: 8, padding: "0 14px 12px" }}>
        {list.map((g) => (
          <button key={g.id} className={"dept-row tone-" + g.tone} onClick={() => setOpen(g)} style={{ textAlign: "left", width: "100%" }}>
            <span className={"ic tone-" + g.tone} style={{ width: 40, height: 40, borderRadius: 13 }}><I n={g.icon} size={20} /></span>
            <span style={{ flex: 1 }}>
              <b style={{ fontSize: 15, display: "block" }}>{tt(g.title)}</b>
              <span className="small muted">{tt(g.sub)}</span>
            </span>
            <I n="chevron" size={18} style={{ color: "var(--m)" }} />
          </button>
        ))}
        {list.length === 0 && <div className="muted" style={{ textAlign: "center", padding: 16 }}>{t("কিছু পাওয়া যায়নি", "Nothing found")}</div>}
      </div>
      <Disclaimer source={IFRC} demo={false} />
    </>
  );
}
