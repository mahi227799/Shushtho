"use client";

/* Mother and child care: information for the mother (pregnancy and after birth), the child (newborn to 5 years)
   and children with special needs, with a problem finder that leads to a doctor call or booking.
   Danger signs always come first (rules.md 2.2, 2.10). Content follows WHO and DGHS guidance; the week tracker is demo only. */

import Link from "next/link";
import { useEffect, useState } from "react";
import { Disclaimer, EmergencyCalls, Phone, TopBack } from "@/components/Phone";
import { I } from "@/components/Icon";
import { Pills, useT, type L } from "@/components/Dir";
import { ProblemFinder, SpecialChild } from "@/components/MchFinder";

const MOTHER_RED: L[] = [
  ["যোনিপথে রক্তপাত", "Bleeding from the vagina"],
  ["খিঁচুনি", "Fits or convulsions"],
  ["প্রচণ্ড মাথাব্যথা, চোখে ঝাপসা দেখা", "Severe headache or blurred vision"],
  ["বেশি জ্বর", "High fever"],
  ["পেটে তীব্র ব্যথা", "Severe belly pain"],
  ["শিশুর নড়াচড়া কমে গেছে বা বন্ধ", "Baby moving less or not at all"],
  ["প্রসব ব্যথার আগেই পানি ভাঙা", "Waters break before labour"],
  ["মুখ ও হাত ফুলে যাওয়া", "Swollen face or hands"],
  ["শ্বাসকষ্ট", "Trouble breathing"],
];
const BABY_RED: L[] = [
  ["দুধ টানতে পারছে না বা খাচ্ছে না", "Not able to feed or not feeding"],
  ["খিঁচুনি", "Fits or convulsions"],
  ["খুব দ্রুত শ্বাস (মিনিটে ৬০ বা বেশি)", "Fast breathing (60 or more a minute)"],
  ["শ্বাস নেওয়ার সময় বুকের নিচের অংশ দেবে যাওয়া", "Lower chest pulls in when breathing"],
  ["জ্বর, বা শরীর খুব ঠান্ডা", "Fever, or body very cold"],
  ["নিস্তেজ, নাড়া না দিলে নড়ে না", "Very sleepy, moves only when touched"],
  ["হাতের তালু বা পায়ের তলা হলুদ", "Yellow palms or soles"],
  ["নাভি লাল বা পুঁজ", "Red or pus at the cord"],
];
const ANC: { w: number; l: L; d: L }[] = [
  { w: 16, l: ["১ম চেকআপ", "1st check-up"], d: ["১৬ সপ্তাহের মধ্যে", "By week 16"] },
  { w: 28, l: ["২য় চেকআপ", "2nd check-up"], d: ["২৪ থেকে ২৮ সপ্তাহ", "Weeks 24 to 28"] },
  { w: 32, l: ["৩য় চেকআপ", "3rd check-up"], d: ["৩২ সপ্তাহ", "Week 32"] },
  { w: 36, l: ["৪র্থ চেকআপ", "4th check-up"], d: ["৩৬ সপ্তাহ", "Week 36"] },
];
const STAGE_TEXT = (w: number): L =>
  w <= 12 ? ["শিশুর হৃদপিণ্ড, মস্তিষ্ক ও অঙ্গ তৈরি হচ্ছে। বমি ভাব স্বাভাবিক, অল্প অল্প করে খান।", "The baby's heart, brain and organs are forming. Nausea is normal, eat small meals often."]
  : w <= 27 ? ["শিশু নড়াচড়া শুরু করে, ১৮ থেকে ২০ সপ্তাহে টের পাবেন। এখন খাবার ও বিশ্রাম সবচেয়ে জরুরি।", "The baby starts moving, you will feel it around weeks 18 to 20. Food and rest matter most now."]
  : w <= 36 ? ["শিশুর ওজন দ্রুত বাড়ছে। প্রতিদিন শিশুর নড়াচড়া খেয়াল করুন। বাম কাত হয়ে ঘুমান।", "The baby is gaining weight fast. Notice the baby's movements every day. Sleep on your left side."]
  : ["যেকোনো দিন প্রসব হতে পারে। হাসপাতালের ব্যাগ, টাকা ও যানবাহন ঠিক রাখুন।", "Birth can happen any day. Keep the hospital bag, money and transport ready."];

type Stage = "newborn" | "m6" | "m12" | "y2" | "y5";
const STAGES: { id: Stage; l: L }[] = [
  { id: "newborn", l: ["নবজাতক (০ থেকে ২৮ দিন)", "Newborn (0 to 28 days)"] },
  { id: "m6", l: ["১ থেকে ৬ মাস", "1 to 6 months"] },
  { id: "m12", l: ["৬ থেকে ১২ মাস", "6 to 12 months"] },
  { id: "y2", l: ["১ থেকে ২ বছর", "1 to 2 years"] },
  { id: "y5", l: ["২ থেকে ৫ বছর", "2 to 5 years"] },
];
const BABY: Record<Stage, { icon: string; tone: string; title: L; items: L[] }[]> = {
  newborn: [
    { icon: "heart", tone: "pink", title: ["খাওয়ানো", "Feeding"], items: [["জন্মের ১ ঘণ্টার মধ্যে বুকের দুধ দিন। প্রথম শালদুধ শিশুর প্রথম টিকার মতো।", "Breastfeed within 1 hour of birth. The first milk (colostrum) protects like a first vaccine."], ["শুধু বুকের দুধ। মধু, চিনির পানি বা অন্য কিছু নয়।", "Only breast milk. No honey, sugar water or anything else."]] },
    { icon: "sun", tone: "amber", title: ["উষ্ণ ও পরিষ্কার রাখা", "Warm and clean"], items: [["মায়ের বুকে ত্বকে ত্বক লাগিয়ে রাখুন, মাথায় টুপি দিন।", "Keep the baby skin to skin on the mother's chest, with a cap on."], ["প্রথম গোসল অন্তত ২৪ ঘণ্টা পরে।", "First bath after at least 24 hours."], ["নাভি শুকনো ও পরিষ্কার রাখুন। স্বাস্থ্যকর্মী যা বলেন তা ছাড়া কিছু লাগাবেন না।", "Keep the cord dry and clean. Put nothing on it except what the health worker advises."]] },
    { icon: "syringe", tone: "blue", title: ["টিকা ও চেকআপ", "Vaccines and checks"], items: [["জন্মের পরেই BCG টিকা।", "BCG vaccine soon after birth."], ["১ম, ৩য় ও ৭ম দিনে স্বাস্থ্যকর্মী দিয়ে মা ও শিশুর চেকআপ।", "Mother and baby check-ups on day 1, day 3 and day 7."]] },
  ],
  m6: [
    { icon: "heart", tone: "pink", title: ["খাওয়ানো", "Feeding"], items: [["৬ মাস পর্যন্ত শুধু বুকের দুধ, পানিও নয়।", "Only breast milk until 6 months, not even water."], ["দিনে রাতে অন্তত ৮ বার।", "At least 8 times a day and night."]] },
    { icon: "syringe", tone: "blue", title: ["টিকা", "Vaccines"], items: [["৬, ১০ ও ১৪ সপ্তাহে পেন্টা, পিসিভি, পোলিও টিকা (EPI কার্ড দেখুন)।", "Penta, PCV and polio vaccines at 6, 10 and 14 weeks (see the EPI card)."]] },
    { icon: "sparkles", tone: "green", title: ["বেড়ে ওঠা", "Growing"], items: [["প্রায় ২ মাসে হাসে, ৪ মাসে মাথা সোজা রাখে।", "Smiles at about 2 months, holds the head up at about 4 months."], ["প্রতি মাসে ওজন মাপুন।", "Check the weight every month."]] },
  ],
  m12: [
    { icon: "food", tone: "amber", title: ["বাড়তি খাবার শুরু", "Starting food"], items: [["৬ মাস হলে বুকের দুধের পাশাপাশি নরম খিচুড়ি, ডাল, সবজি, ডিম, মাছ চটকে দিন।", "At 6 months add soft khichuri, lentils, vegetables, egg and fish, mashed, alongside breast milk."], ["প্রথমে দিনে ২ বার, ধীরে ধীরে ৩ থেকে ৪ বার।", "Start twice a day, slowly increase to 3 to 4 times."], ["খাওয়ানোর আগে সাবান দিয়ে হাত ধুয়ে নিন।", "Wash hands with soap before feeding."]] },
    { icon: "syringe", tone: "blue", title: ["টিকা ও ভিটামিন", "Vaccines and vitamins"], items: [["৯ মাসে হাম ও রুবেলা (MR) টিকা।", "Measles-rubella (MR) vaccine at 9 months."], ["৬ মাস থেকে ভিটামিন এ ক্যাপসুল (জাতীয় ক্যাম্পেইনে)।", "Vitamin A capsule from 6 months (national campaign)."]] },
    { icon: "sparkles", tone: "green", title: ["বেড়ে ওঠা", "Growing"], items: [["৬ থেকে ৮ মাসে বসে, তারপর হামাগুড়ি দেয়।", "Sits at 6 to 8 months, then crawls."]] },
  ],
  y2: [
    { icon: "food", tone: "amber", title: ["খাবার", "Food"], items: [["২ বছর পর্যন্ত বুকের দুধ চালিয়ে যান।", "Keep breastfeeding until 2 years."], ["পরিবারের খাবার দিনে ৩ থেকে ৪ বার, মাঝে ১ থেকে ২ বার নাস্তা।", "Family food 3 to 4 times a day with 1 to 2 snacks."]] },
    { icon: "syringe", tone: "blue", title: ["টিকা", "Vaccines"], items: [["১৫ মাসে MR টিকার ২য় ডোজ।", "Second MR dose at 15 months."]] },
    { icon: "waves", tone: "red", title: ["পানিতে ডোবা থেকে বাঁচান", "Prevent drowning"], items: [["এই বয়সে শিশুরা সবচেয়ে বেশি ডোবে। পুকুর, বালতি ও ডোবার কাছে একা রাখবেন না।", "Children this age drown most. Never leave them alone near ponds, buckets or ditches."]] },
  ],
  y5: [
    { icon: "food", tone: "amber", title: ["খাবার", "Food"], items: [["ভাত, ডাল, মাছ বা ডিম, সবজি ও মৌসুমি ফল। চিপস ও মিষ্টি পানীয় কম।", "Rice, lentils, fish or egg, vegetables and seasonal fruit. Fewer chips and sugary drinks."]] },
    { icon: "apple", tone: "green", title: ["ভিটামিন ও কৃমি", "Vitamins and worms"], items: [["৫ বছর পর্যন্ত বছরে ২ বার ভিটামিন এ ক্যাপসুল।", "Vitamin A capsule twice a year until age 5."], ["কৃমির ওষুধ স্বাস্থ্যকর্মীর পরামর্শে।", "Deworming tablets as the health worker advises."]] },
    { icon: "waves", tone: "red", title: ["নিরাপত্তা", "Safety"], items: [["সাঁতার শেখান, পানির কাছে বড়দের নজরে রাখুন।", "Teach swimming and keep an adult watching near water."]] },
  ],
};

export default function PregnancyPage() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function RedCard({ title, items }: { title: string; items: L[] }) {
  const { tt } = useT();
  return (
    <>
      <div className="card redcard">
        <div className="row" style={{ marginBottom: 8 }}><span className="ic tone-red"><I n="warn" size={20} /></span><b style={{ flex: 1 }}>{title}</b></div>
        <ul className="info-list">{items.map((x) => <li key={x[1]}>{tt(x)}</li>)}</ul>
      </div>
      <EmergencyCalls />
    </>
  );
}

function Block({ icon, tone, title, items }: { icon: string; tone: string; title: string; items: string[] }) {
  return (
    <div className={"card tone-" + tone} style={{ background: "linear-gradient(160deg, var(--tb), rgba(17,28,25,.9) 75%)", borderColor: "var(--tl)" }}>
      <div className="row" style={{ marginBottom: 6 }}><span className="ic"><I n={icon} size={20} /></span><b style={{ flex: 1 }}>{title}</b></div>
      <ul className="info-list">{items.map((x) => <li key={x}>{x}</li>)}</ul>
    </div>
  );
}

function Body() {
  const { t, n, tt, lang } = useT();
  const [tab, setTab] = useState<"mother" | "baby" | "special">("mother");
  const [q, setQ] = useState("");
  const [week, setWeek] = useState(20);
  const [stage, setStage] = useState<Stage>("newborn");
  const [due, setDue] = useState("");

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const tb = p.get("t");
    if (tb === "child") setTab("baby");
    if (tb === "special") setTab("special");
    setQ(p.get("q") ?? "");
  }, []);
  useEffect(() => {
    const w = Number(localStorage.getItem("sustho-preg-week"));
    if (w >= 4 && w <= 42) setWeek(w);
  }, []);
  useEffect(() => {
    localStorage.setItem("sustho-preg-week", String(week));
    const d = new Date(Date.now() + (40 - week) * 7 * 864e5);
    setDue(d.toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "long", year: "numeric" }));
  }, [week, lang]);

  const tri = week <= 12 ? 1 : week <= 27 ? 2 : 3;
  const nextAnc = ANC.find((a) => week <= a.w);

  return (
    <>
      <TopBack title={t("মা ও শিশুর যত্ন", "Mother & child care")} back="/services/" />
      <div className="row" style={{ padding: "0 14px 12px", gap: 8 }}>
        <button className={"btn sm " + (tab === "mother" ? "g" : "o")} style={{ flex: 1 }} onClick={() => setTab("mother")} aria-pressed={tab === "mother"}><I n="heart" size={16} /> {t("মা", "Mother")}</button>
        <button className={"btn sm " + (tab === "baby" ? "g" : "o")} style={{ flex: 1 }} onClick={() => setTab("baby")} aria-pressed={tab === "baby"}><I n="baby" size={16} /> {t("শিশু", "Child")}</button>
        <button className={"btn sm " + (tab === "special" ? "g" : "o")} style={{ flex: 1.3 }} onClick={() => setTab("special")} aria-pressed={tab === "special"}><I n="handheart" size={16} /> {t("বিশেষ শিশু", "Special child")}</button>
      </div>

      {tab === "mother" ? (
        <div className="fade-in">
          <RedCard title={t("এসব হলে এখনই হাসপাতালে যান", "Go to hospital now if you have")} items={MOTHER_RED} />
          <ProblemFinder key={"m" + q} who="mother" initialQ={q} />

          <div className="card tone-pink" style={{ background: "linear-gradient(160deg, var(--tb), rgba(17,28,25,.9) 75%)", borderColor: "var(--tl)" }}>
            <div className="row">
              <span className="ic"><I n="baby" size={22} /></span>
              <div style={{ flex: 1 }}>
                <div className="small muted">{t("আপনি কত সপ্তাহের গর্ভবতী", "Weeks pregnant")}</div>
                <b style={{ fontSize: 22 }}>{t(`${n(week)} সপ্তাহ`, `Week ${week}`)}</b>
                <div className="small" style={{ color: "var(--tc)" }}>{t(`${["১ম", "২য়", "৩য়"][tri - 1]} ত্রৈমাসিক`, `Trimester ${tri}`)} · {t("সম্ভাব্য তারিখ", "Due about")} {due}</div>
              </div>
              <span className="stepper">
                <button onClick={() => setWeek(Math.max(4, week - 1))} aria-label={t("এক সপ্তাহ কম", "One week less")}>−</button>
                <button onClick={() => setWeek(Math.min(42, week + 1))} aria-label={t("এক সপ্তাহ বেশি", "One week more")}>+</button>
              </span>
            </div>
            <div style={{ height: 6, borderRadius: 9, background: "var(--s3)", margin: "12px 0 10px", overflow: "hidden" }}>
              <div style={{ width: `${Math.min(100, (week / 40) * 100)}%`, height: "100%", background: "var(--tc)", transition: "width .3s" }} />
            </div>
            <div style={{ fontSize: 13.5 }}>{tt(STAGE_TEXT(week))}</div>
          </div>

          <div className="card">
            <div className="row" style={{ marginBottom: 8 }}><span className="ic tone-blue"><I n="calendar" size={20} /></span><b style={{ flex: 1 }}>{t("গর্ভকালীন চেকআপ (ANC)", "Pregnancy check-ups (ANC)")}</b></div>
            {ANC.map((a) => {
              const past = week > a.w;
              const next = nextAnc === a;
              return (
                <div key={a.w} className="row" style={{ padding: "8px 0", borderBottom: "1px solid var(--line)", fontSize: 13.5 }}>
                  <span className={"box" + (past ? " on" : "")}>{past && <I n="check" size={14} stroke={3} />}</span>
                  <b style={{ flex: 1 }}>{tt(a.l)}</b>
                  <span className={next ? "chip a" : "muted small"}>{tt(a.d)}{next && t(" · পরেরটা", " · next")}</span>
                </div>
              );
            })}
            <div className="small muted" style={{ marginTop: 8 }}>{t("অন্তত ৪ বার চেকআপ। WHO আরও বেশি (৮ বার) যোগাযোগের পরামর্শ দেয়। কমিউনিটি ক্লিনিকে ফ্রি।", "At least 4 check-ups. WHO advises more contacts (8). Free at community clinics.")}</div>
            <Link href="/clinics/" className="btn o sm" style={{ marginTop: 10 }}><I n="landmark" size={16} /> {t("কাছের কমিউনিটি ক্লিনিক", "Nearby community clinic")}</Link>
          </div>

          <Block icon="food" tone="amber" title={t("খাবার ও ওষুধ", "Food and supplements")} items={[
            t("প্রতিদিন একবেলা বেশি খান: মাছ, ডিম, ডাল, শাক সবজি ও ফল।", "Eat one extra meal a day: fish, egg, lentils, greens and fruit."),
            t("আয়রন ও ফলিক অ্যাসিড বড়ি প্রতিদিন, ক্যালসিয়াম স্বাস্থ্যকর্মীর পরামর্শে।", "Iron and folic acid tablet every day, calcium as the health worker advises."),
            t("আয়োডিনযুক্ত লবণ খান। জর্দা, তামাক ও ধূমপান নয়।", "Use iodised salt. No jorda, tobacco or smoking."),
            t("ডাক্তারের পরামর্শ ছাড়া কোনো ওষুধ নয়।", "No medicine without a doctor's advice."),
          ]} />
          <Block icon="moon" tone="purple" title={t("বিশ্রাম ও টিকা", "Rest and vaccines")} items={[
            t("দিনে ২ ঘণ্টা বিশ্রাম, রাতে ৮ ঘণ্টা ঘুম। ভারী কাজ নয়।", "Rest 2 hours in the day, sleep 8 hours at night. No heavy lifting."),
            t("টিটেনাস-ডিপথেরিয়া (Td) টিকা: কার্ড দেখে বাকি ডোজ নিন।", "Tetanus-diphtheria (Td) vaccine: take the doses your card shows are due."),
          ]} />
          <Block icon="list" tone="teal" title={t("প্রসবের প্রস্তুতি", "Birth plan")} items={[
            t("হাসপাতাল বা স্বাস্থ্যকেন্দ্রে প্রশিক্ষিত সেবাদানকারীর কাছে প্রসব করুন, বাড়িতে নয়।", "Give birth at a facility with a trained provider, not at home."),
            t("টাকা জমান, যানবাহন ঠিক রাখুন, একই গ্রুপের রক্তদাতা খুঁজে রাখুন।", "Save money, arrange transport, find a blood donor of the same group."),
          ]} />
          <Block icon="care" tone="pink" title={t("প্রসবের পরে মায়ের যত্ন", "After birth, for the mother")} items={[
            t("২৪ ঘণ্টার মধ্যে, ৩য় দিনে, ১ থেকে ২ সপ্তাহে এবং ৬ সপ্তাহে চেকআপ।", "Check-ups within 24 hours, on day 3, at 1 to 2 weeks and at 6 weeks."),
            t("অতিরিক্ত রক্তপাত, জ্বর, দুর্গন্ধযুক্ত স্রাব বা খিঁচুনি হলে এখনই হাসপাতালে যান।", "Heavy bleeding, fever, foul-smelling discharge or fits: go to hospital now."),
            t("দুই সপ্তাহের বেশি খুব মন খারাপ থাকলে কারো সাথে কথা বলুন।", "If you feel very low for more than two weeks, talk to someone."),
          ]} />
          <div style={{ padding: "0 14px 12px" }}><Link href="/mental/" className="btn o sm"><I n="brain" size={16} /> {t("মানসিক স্বাস্থ্য সেবা", "Mental health support")}</Link></div>
        </div>
      ) : tab === "special" ? (
        <div className="fade-in"><SpecialChild /></div>
      ) : (
        <div className="fade-in">
          <RedCard title={t("শিশুর এসব হলে এখনই হাসপাতালে নিন", "Take the baby to hospital now if")} items={BABY_RED} />
          <ProblemFinder key={"c" + q} who="child" initialQ={q} />
          <Pills items={STAGES} value={stage} onChange={setStage} label={t("শিশুর বয়স", "Child's age")} />
          <div key={stage} className="stagger">
            {BABY[stage].map((b) => <Block key={b.title[1]} icon={b.icon} tone={b.tone} title={tt(b.title)} items={b.items.map(tt)} />)}
          </div>
          <div style={{ padding: "0 14px 12px" }}><Link href="/vaccine/" className="btn o sm"><I n="syringe" size={16} /> {t("পুরো টিকার সময়সূচি", "Full vaccine schedule")}</Link></div>
        </div>
      )}
      <Disclaimer source={["WHO গর্ভকালীন ও নবজাতক সেবা নির্দেশিকা, DGHS ও EPI বাংলাদেশ, UNICEF", "WHO antenatal and newborn care guidance, DGHS and EPI Bangladesh, UNICEF"]} />
    </>
  );
}
