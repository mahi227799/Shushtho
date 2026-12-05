"use client";

/* Mother and child care: information for the mother (pregnancy and after birth), the child (newborn to 5 years)
   and children with special needs, with a problem finder that leads to a doctor call or booking.
   Each tab is organised the same way: tools on top (tracker, check-ups, vaccines, growth, development check), then one
   short warning to see a doctor with the problem list, then the care guide. Content follows WHO and DGHS guidance. */

import Link from "next/link";
import { useEffect, useState } from "react";
import { Disclaimer, Phone, TopBack } from "@/components/Phone";
import { I } from "@/components/Icon";
import { Pills, SearchBox, Section, useT, type L } from "@/components/Dir";
import { ProblemList, ProblemResults, SpecialChild } from "@/components/MchFinder";
import { Anchor, ChildTools, JumpChips, MotherTools } from "@/components/MchTools";
import { Scene } from "@/components/Scene";
import { Guide } from "@/components/Guide";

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

const JUMP = {
  mother: [
    { id: "m-track", icon: "baby", l: ["ট্র্যাকার", "Tracker"] as L },
    { id: "m-anc", icon: "calendar", l: ["চেকআপ", "Check-ups"] as L },
    { id: "m-problems", icon: "search", l: ["সমস্যা", "Problems"] as L },
    { id: "m-guide", icon: "list", l: ["যত্নের গাইড", "Care guide"] as L },
  ],
  child: [
    { id: "c-vax", icon: "syringe", l: ["টিকা", "Vaccines"] as L },
    { id: "c-growth", icon: "scale", l: ["বৃদ্ধি", "Growth"] as L },
    { id: "c-problems", icon: "search", l: ["সমস্যা", "Problems"] as L },
    { id: "c-guide", icon: "list", l: ["যত্নের গাইড", "Care guide"] as L },
  ],
  special: [
    { id: "s-dev", icon: "sparkles", l: ["বেড়ে ওঠা", "Development"] as L },
    { id: "s-signs", icon: "search", l: ["লক্ষণ", "Signs"] as L },
    { id: "s-help", icon: "handheart", l: ["সাহায্য", "Help"] as L },
  ],
};

export default function PregnancyPage() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Block({ icon, tone, title, items }: { icon: string; tone: string; title: string; items: string[] }) {
  return (
    <div className={"card tone-" + tone} style={{ background: "linear-gradient(160deg, var(--tb), rgba(var(--fade-rgb),.9) 75%)", borderColor: "var(--tl)" }}>
      <div className="row" style={{ marginBottom: 6 }}><span className="ic"><I n={icon} size={20} /></span><b style={{ flex: 1 }}>{title}</b></div>
      <ul className="info-list">{items.map((x) => <li key={x}>{x}</li>)}</ul>
    </div>
  );
}

function Body() {
  const { t, tt } = useT();
  const [tab, setTab] = useState<"mother" | "baby" | "special">("mother");
  const [q, setQ] = useState("");
  const [stage, setStage] = useState<Stage>("newborn");

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const tb = p.get("t");
    if (tb === "child") setTab("baby");
    if (tb === "special") setTab("special");
    setQ(p.get("q") ?? "");
  }, []);
  return (
    <>
      <TopBack title={t("মা ও শিশুর যত্ন", "Mother & child care")} back="/services/" />
      <SearchBox value={q} onChange={setQ} placeholder={t("সমস্যা খুঁজুন: জ্বর, বমি, কথা দেরি…", "Search a problem: fever, vomiting, late talking…")} />
      <Scene kind="mother" />
      <Guide id="mother" />
      {q.trim() ? <ProblemResults q={q} /> : (<>
      <div className="row" style={{ padding: "0 14px 12px", gap: 8 }}>
        <button className={"btn sm " + (tab === "mother" ? "g" : "o")} style={{ flex: 1 }} onClick={() => setTab("mother")} aria-pressed={tab === "mother"}><I n="heart" size={16} /> {t("মা", "Mother")}</button>
        <button className={"btn sm " + (tab === "baby" ? "g" : "o")} style={{ flex: 1 }} onClick={() => setTab("baby")} aria-pressed={tab === "baby"}><I n="baby" size={16} /> {t("শিশু", "Child")}</button>
        <button className={"btn sm " + (tab === "special" ? "g" : "o")} style={{ flex: 1.3 }} onClick={() => setTab("special")} aria-pressed={tab === "special"}><I n="handheart" size={16} /> {t("বিশেষ শিশু", "Special child")}</button>
      </div>

      {tab === "mother" ? (
        <div className="fade-in">
          <JumpChips items={JUMP.mother} />
          <MotherTools />
          <Anchor id="m-problems"><ProblemList who="mother" /></Anchor>
          <Anchor id="m-guide">
          <Section>{t("যত্নের গাইড", "Care guide")}</Section>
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
            t("দুই সপ্তাহের বেশি খুব মন খারাপ থাকলে কারো সাথে কথা বলুন।", "If you feel very low for more than two weeks, talk to someone."),
          ]} />
          <div style={{ padding: "0 14px 12px" }}><Link href="/mental/" className="btn o sm"><I n="brain" size={16} /> {t("মানসিক স্বাস্থ্য সেবা", "Mental health support")}</Link></div>
          </Anchor>
        </div>
      ) : tab === "special" ? (
        <div className="fade-in"><JumpChips items={JUMP.special} /><SpecialChild /></div>
      ) : (
        <div className="fade-in">
          <JumpChips items={JUMP.child} />
          <ChildTools />
          <Anchor id="c-problems"><ProblemList who="child" /></Anchor>
          <Anchor id="c-guide">
          <Section>{t("বয়স অনুযায়ী যত্ন", "Care by age")}</Section>
          <Pills items={STAGES} value={stage} onChange={setStage} label={t("শিশুর বয়স", "Child's age")} />
          <div key={stage} className="stagger">
            {BABY[stage].map((b) => <Block key={b.title[1]} icon={b.icon} tone={b.tone} title={tt(b.title)} items={b.items.map(tt)} />)}
          </div>
          </Anchor>
        </div>
      )}
      </>)}
      <Disclaimer source={["WHO গর্ভকালীন ও নবজাতক সেবা নির্দেশিকা, DGHS ও EPI বাংলাদেশ, UNICEF", "WHO antenatal and newborn care guidance, DGHS and EPI Bangladesh, UNICEF"]} />
    </>
  );
}
