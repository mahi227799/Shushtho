/* Demo data for the Insurance Hub. Every insurer, plan, number and price is made up for the Round 1 mockup
   (rules.md: label mock data). Phone numbers start with 010, which no Bangladesh operator uses. */

import type { L } from "@/components/Dir";

export type PlanKind = "individual" | "family" | "senior" | "maternity" | "micro" | "probashi";
export const PLAN_KINDS: { id: PlanKind | "all"; l: L; icon: string }[] = [
  { id: "all", l: ["সব", "All"], icon: "grid" },
  { id: "family", l: ["পরিবার", "Family"], icon: "users" },
  { id: "individual", l: ["একজন", "One person"], icon: "user" },
  { id: "senior", l: ["বয়স্ক (৬০+)", "Senior (60+)"], icon: "handheart" },
  { id: "maternity", l: ["মা ও শিশু", "Mother & baby"], icon: "baby" },
  { id: "micro", l: ["কম খরচের", "Low cost"], icon: "wallet" },
  { id: "probashi", l: ["প্রবাসীর পরিবার", "Expat's family"], icon: "plane" },
];

export const NET_HOSPS: { id: string; name: L; city: L }[] = [
  { id: "h1", name: ["শান্তি মেডিকেল সেন্টার", "Shanti Medical Centre"], city: ["মিরপুর, ঢাকা", "Mirpur, Dhaka"] },
  { id: "h2", name: ["নিরাময় হাসপাতাল", "Niramoy Hospital"], city: ["ধানমন্ডি, ঢাকা", "Dhanmondi, Dhaka"] },
  { id: "h3", name: ["উত্তরা কেয়ার হাসপাতাল", "Uttara Care Hospital"], city: ["উত্তরা, ঢাকা", "Uttara, Dhaka"] },
  { id: "h4", name: ["সিটি হেলথ পয়েন্ট", "City Health Point"], city: ["পুরান ঢাকা", "Old Dhaka"] },
  { id: "h5", name: ["বাড্ডা জেনারেল হাসপাতাল", "Badda General Hospital"], city: ["বাড্ডা, ঢাকা", "Badda, Dhaka"] },
  { id: "h6", name: ["চট্টলা জেনারেল হাসপাতাল", "Chottola General Hospital"], city: ["চট্টগ্রাম", "Chattogram"] },
  { id: "h7", name: ["সুরমা হাসপাতাল", "Surma Hospital"], city: ["সিলেট", "Sylhet"] },
  { id: "h8", name: ["পদ্মা জেনারেল হাসপাতাল", "Padma General Hospital"], city: ["রাজশাহী", "Rajshahi"] },
];

export type Plan = {
  id: string; insurer: L; name: L; kind: PlanKind; takaful?: boolean; premium: number; cover: number; members: L;
  opd: number; maternity: number; wait: L; waitMonths: number; age: L; room: L; copay: number; claimDays: number; ratio: number; rating: number;
  net: string[]; covers: L[]; not: L[]; phone: string; extra?: L;
};

const NOT_COMMON: L[] = [
  ["সৌন্দর্য বাড়ানোর অপারেশন", "Cosmetic surgery"],
  ["নিয়মিত দাঁতের চিকিৎসা ও চশমা (দুর্ঘটনা ছাড়া)", "Routine dental care and glasses (unless an accident)"],
  ["অপেক্ষার সময়ের মধ্যে শুরু হওয়া অসুখ", "Illness that starts during the waiting period"],
  ["দেশের বাইরে চিকিৎসা", "Treatment outside Bangladesh"],
  ["রোগীর সাথের লোকের খাবার, প্রসাধনী", "Food for attendants, toiletries"],
];

export const PLANS: Plan[] = [
  { id: "p1", insurer: ["দোয়েল ইন্স্যুরেন্স", "Doel Insurance"], name: ["দোয়েল ফ্যামিলি কেয়ার", "Doel Family Care"], kind: "family", premium: 18000, cover: 500000, members: ["৪ জন পর্যন্ত (স্বামী, স্ত্রী, ২ সন্তান)", "Up to 4 (couple and 2 children)"],
    opd: 10000, maternity: 40000, wait: ["আগের অসুখ ২ বছর পরে, প্রসব ৯ মাস পরে", "Existing illness after 2 years, childbirth after 9 months"], waitMonths: 24, age: ["১৮ থেকে ৬০ বছর, শিশু ৩ মাস থেকে", "18 to 60, children from 3 months"],
    room: ["কেবিন, দিনে ৳৫,০০০ পর্যন্ত", "Cabin up to Tk 5,000 a day"], copay: 10, claimDays: 7, ratio: 92, rating: 4.6, net: ["h1", "h2", "h3", "h4", "h5", "h6", "h7", "h8"], phone: "01000-002101",
    covers: [["হাসপাতালে ভর্তি, অপারেশন, ICU", "Hospital stay, surgery, ICU"], ["ডাক্তার দেখানো ও টেস্ট (বছরে ৳১০,০০০)", "Doctor visits and tests (Tk 10,000 a year)"], ["প্রসব (৳৪০,০০০ পর্যন্ত)", "Childbirth (up to Tk 40,000)"], ["অ্যাম্বুলেন্স (৳৩,০০০ পর্যন্ত)", "Ambulance (up to Tk 3,000)"]], not: NOT_COMMON },
  { id: "p2", insurer: ["দোয়েল ইন্স্যুরেন্স", "Doel Insurance"], name: ["দোয়েল সোলো", "Doel Solo"], kind: "individual", premium: 6500, cover: 200000, members: ["১ জন", "1 person"],
    opd: 0, maternity: 0, wait: ["আগের অসুখ ১ বছর পরে", "Existing illness after 1 year"], waitMonths: 12, age: ["১৮ থেকে ৫৫ বছর", "18 to 55"],
    room: ["ওয়ার্ড বা শেয়ার কেবিন, দিনে ৳২,৫০০", "Ward or shared cabin, Tk 2,500 a day"], copay: 0, claimDays: 7, ratio: 92, rating: 4.5, net: ["h1", "h2", "h4", "h5", "h6"], phone: "01000-002102",
    covers: [["হাসপাতালে ভর্তি ও অপারেশন", "Hospital stay and surgery"], ["ভর্তির আগে-পরে ৩০ দিনের টেস্ট ও ওষুধ", "Tests and medicines 30 days before and after a stay"]], not: [["ডাক্তার দেখানো ও টেস্ট (ভর্তি ছাড়া)", "Doctor visits and tests without a stay"], ["প্রসব", "Childbirth"], ...NOT_COMMON] },
  { id: "p3", insurer: ["কাশফুল তাকাফুল", "Kashful Takaful"], name: ["কাশফুল স্বাস্থ্য তাকাফুল", "Kashful Health Takaful"], kind: "family", takaful: true, premium: 15000, cover: 400000, members: ["৫ জন পর্যন্ত", "Up to 5"],
    opd: 6000, maternity: 30000, wait: ["আগের অসুখ ১ বছর পরে", "Existing illness after 1 year"], waitMonths: 12, age: ["১৮ থেকে ৬০ বছর", "18 to 60"],
    room: ["কেবিন, দিনে ৳৪,০০০ পর্যন্ত", "Cabin up to Tk 4,000 a day"], copay: 10, claimDays: 10, ratio: 88, rating: 4.4, net: ["h1", "h2", "h3", "h5", "h6", "h8"], phone: "01000-002103",
    extra: ["শরিয়াহভিত্তিক: প্রিমিয়ামকে বলে কন্ট্রিবিউশন, বছর শেষে উদ্বৃত্ত থাকলে ভাগ পেতে পারেন।", "Shariah-based: the premium is called a contribution, and any surplus at year end may be shared."],
    covers: [["হাসপাতালে ভর্তি, অপারেশন, ICU", "Hospital stay, surgery, ICU"], ["ডাক্তার দেখানো ও টেস্ট (বছরে ৳৬,০০০)", "Doctor visits and tests (Tk 6,000 a year)"], ["প্রসব (৳৩০,০০০ পর্যন্ত)", "Childbirth (up to Tk 30,000)"]], not: NOT_COMMON },
  { id: "p4", insurer: ["শাপলা জেনারেল", "Shapla General"], name: ["শাপলা সিনিয়র শিল্ড", "Shapla Senior Shield"], kind: "senior", premium: 22000, cover: 300000, members: ["১ বা ২ জন (দম্পতি)", "1 or 2 (a couple)"],
    opd: 8000, maternity: 0, wait: ["ডায়াবেটিস, প্রেশার ১ বছর পরে", "Diabetes and BP covered after 1 year"], waitMonths: 12, age: ["৬০ থেকে ৭৫ বছর", "60 to 75"],
    room: ["কেবিন, দিনে ৳৪,০০০ পর্যন্ত", "Cabin up to Tk 4,000 a day"], copay: 20, claimDays: 12, ratio: 85, rating: 4.2, net: ["h1", "h2", "h4", "h8"], phone: "01000-002104",
    extra: ["প্রতি বছর একটা ফ্রি হেলথ চেকআপ।", "One free health check-up every year."],
    covers: [["হাসপাতালে ভর্তি, অপারেশন, ICU", "Hospital stay, surgery, ICU"], ["ডাক্তার দেখানো ও টেস্ট (বছরে ৳৮,০০০)", "Doctor visits and tests (Tk 8,000 a year)"], ["চোখের ছানি অপারেশন", "Cataract surgery"]], not: NOT_COMMON },
  { id: "p5", insurer: ["বন্ধু লাইফ", "Bondhu Life"], name: ["বন্ধু মা ও শিশু", "Bondhu Mother & Baby"], kind: "maternity", premium: 9000, cover: 150000, members: ["মা ও নবজাতক", "Mother and newborn"],
    opd: 5000, maternity: 60000, wait: ["প্রসব কভার ৯ মাস পরে, তাই গর্ভধারণের আগে নিন", "Childbirth covered after 9 months, so join before pregnancy"], waitMonths: 9, age: ["১৮ থেকে ৪৫ বছর", "18 to 45"],
    room: ["কেবিন, দিনে ৳৪,০০০ পর্যন্ত", "Cabin up to Tk 4,000 a day"], copay: 0, claimDays: 7, ratio: 90, rating: 4.5, net: ["h1", "h2", "h3", "h5", "h6"], phone: "01000-002105",
    covers: [["স্বাভাবিক প্রসব ৳২৫,০০০, সিজার ৳৬০,০০০", "Normal birth Tk 25,000, C-section Tk 60,000"], ["গর্ভকালীন চেকআপ ও আলট্রাসনো", "Pregnancy check-ups and ultrasound"], ["নবজাতকের ৩ মাস পর্যন্ত চিকিৎসা, NICU", "Newborn care for 3 months, NICU"]], not: NOT_COMMON },
  { id: "p6", insurer: ["নদী মাইক্রো হেলথ (এনজিও)", "Nodi Micro Health (NGO)"], name: ["নদী স্বাস্থ্য কার্ড", "Nodi Health Card"], kind: "micro", premium: 1200, cover: 30000, members: ["পুরো পরিবার, ৬ জন পর্যন্ত", "Whole family, up to 6"],
    opd: 3000, maternity: 8000, wait: ["১ মাস পরে", "After 1 month"], waitMonths: 1, age: ["যেকোনো বয়স", "Any age"],
    room: ["ওয়ার্ড বেড", "Ward bed"], copay: 0, claimDays: 3, ratio: 95, rating: 4.3, net: ["h4", "h5", "h8"], phone: "01000-002106",
    extra: ["মাসে ৳১০০ করে bKash বা Nagad এ দেওয়া যায়। পার্টনার ক্লিনিকে ডাক্তার দেখানো ফ্রি, ওষুধে ২০% ছাড়।", "Pay Tk 100 a month by bKash or Nagad. Free doctor visits at partner clinics and 20% off medicines."],
    covers: [["হাসপাতালে ভর্তি ৳৩০,০০০ পর্যন্ত", "Hospital stay up to Tk 30,000"], ["পার্টনার ক্লিনিকে ডাক্তার দেখানো", "Doctor visits at partner clinics"], ["স্বাভাবিক প্রসব ৳৮,০০০", "Normal birth Tk 8,000"]], not: NOT_COMMON },
  { id: "p7", insurer: ["বন্ধু লাইফ", "Bondhu Life"], name: ["বন্ধু প্রবাসী ফ্যামিলি", "Bondhu Probashi Family"], kind: "probashi", premium: 24000, cover: 600000, members: ["দেশে থাকা বাবা-মা, স্ত্রী/স্বামী ও সন্তান, ৬ জন পর্যন্ত", "Parents, spouse and children at home, up to 6"],
    opd: 12000, maternity: 40000, wait: ["আগের অসুখ ১ বছর পরে", "Existing illness after 1 year"], waitMonths: 12, age: ["যেকোনো বয়স, বাবা-মা ৭৫ পর্যন্ত", "Any age, parents up to 75"],
    room: ["কেবিন, দিনে ৳৬,০০০ পর্যন্ত", "Cabin up to Tk 6,000 a day"], copay: 0, claimDays: 5, ratio: 93, rating: 4.7, net: ["h1", "h2", "h3", "h4", "h5", "h6", "h7", "h8"], phone: "01000-002107",
    extra: ["বিদেশ থেকে কার্ডে বা রেমিট্যান্স দিয়ে প্রিমিয়াম দেওয়া যায়। ক্লেইমের খবর প্রবাসী কেয়ারে আসে।", "Pay from abroad by card or remittance. Claim updates show in Probashi care."],
    covers: [["হাসপাতালে ভর্তি, অপারেশন, ICU", "Hospital stay, surgery, ICU"], ["ডাক্তার দেখানো ও টেস্ট (বছরে ৳১২,০০০)", "Doctor visits and tests (Tk 12,000 a year)"], ["প্রসব (৳৪০,০০০ পর্যন্ত)", "Childbirth (up to Tk 40,000)"], ["অ্যাম্বুলেন্স (৳৫,০০০ পর্যন্ত)", "Ambulance (up to Tk 5,000)"]], not: NOT_COMMON },
];

/** Rough yearly premium for an age and number of people. Family plans cover up to their limit, then +20% a person. */
export function estimate(p: Plan, age: number, people: number) {
  const f = p.kind === "senior" ? (age < 66 ? 1 : age < 71 ? 1.3 : 1.6) : p.kind === "micro" ? 1 : age < 36 ? 1 : age < 46 ? 1.25 : age < 56 ? 1.6 : 2;
  const limit = p.kind === "individual" ? 1 : p.kind === "senior" ? 2 : p.kind === "maternity" ? 1 : p.kind === "micro" ? 6 : p.kind === "probashi" ? 6 : p.id === "p3" ? 5 : 4;
  const extra = p.kind === "individual" || p.kind === "senior" ? Math.max(0, people - 1) : Math.max(0, people - limit) * 0.2;
  return Math.round((p.premium * f * (1 + extra)) / 100) * 100;
}

export const GLOSSARY: { w: L; m: L }[] = [
  { w: ["প্রিমিয়াম", "Premium"], m: ["বিমার জন্য বছরে (বা মাসে) যে টাকা দেন।", "What you pay each year (or month) for the insurance."] },
  { w: ["কভার / বিমা অঙ্ক", "Cover / sum insured"], m: ["এক বছরে বিমা কোম্পানি সর্বোচ্চ যত টাকা দেবে।", "The most the insurer will pay in one year."] },
  { w: ["ক্যাশলেস", "Cashless"], m: ["নেটওয়ার্ক হাসপাতালে কার্ড দেখালে বিল সরাসরি বিমা কোম্পানি দেয়।", "At a network hospital the insurer pays the bill directly when you show the card."] },
  { w: ["রিইমবার্সমেন্ট", "Reimbursement"], m: ["আগে নিজে বিল দেন, পরে কাগজ জমা দিলে টাকা ফেরত পান।", "You pay the bill first, then get the money back after sending the papers."] },
  { w: ["কো-পে", "Co-pay"], m: ["বিলের যে অংশ (যেমন ১০%) সবসময় নিজেকে দিতে হয়।", "The share of each bill (for example 10%) you always pay yourself."] },
  { w: ["অপেক্ষার সময়", "Waiting period"], m: ["বিমা শুরুর পর যতদিন কিছু অসুখের খরচ দেবে না।", "How long after joining before some illnesses are covered."] },
  { w: ["আগের অসুখ", "Pre-existing illness"], m: ["বিমা নেওয়ার আগে থেকে থাকা অসুখ, যেমন ডায়াবেটিস। এটা লুকাবেন না, পরে ক্লেইম বাতিল হতে পারে।", "An illness you had before joining, like diabetes. Do not hide it, or a claim can be refused later."] },
  { w: ["নমিনি", "Nominee"], m: ["আপনার কিছু হলে যে টাকা পাবেন।", "The person who receives the money if something happens to you."] },
  { w: ["তাকাফুল", "Takaful"], m: ["শরিয়াহভিত্তিক বিমা, সবাই মিলে একটা তহবিলে টাকা রাখে।", "Shariah-based insurance where members pool money in a shared fund."] },
];

export const CLAIM_DOCS: L[] = [
  ["পূরণ করা ক্লেইম ফর্ম", "Filled claim form"],
  ["হাসপাতালের ডিসচার্জ সামারি", "Hospital discharge summary"],
  ["আসল বিল ও টাকার রসিদ", "Original bills and payment receipts"],
  ["প্রেসক্রিপশন ও টেস্ট রিপোর্ট", "Prescriptions and test reports"],
  ["জাতীয় পরিচয়পত্র (NID) ও পলিসির কপি", "National ID (NID) and a copy of the policy"],
];
