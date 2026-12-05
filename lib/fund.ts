/* Sustho Fund (Donation & Financial Support): demo data only. Money comes in from users, outside donors and a fixed
   share of Sustho's own commission (the "Sustho pledge"); it goes out as payments straight to a hospital or pharmacy
   bill, or as free services, after a partner hospital or NGO verifies the patient. No real money moves in this prototype. */

import type { L } from "@/components/Dir";

/** Share of Sustho's commission that goes into the fund automatically. */
export const PLEDGE_PCT = 5;

export const AMOUNTS = [100, 500, 1000, 5000];

export type Cause = "general" | "medicine" | "mother" | "emergency" | "doctor";
export const CAUSES: { id: Cause; l: L; icon: string; tone: string; what: L }[] = [
  { id: "general", l: ["যেখানে বেশি দরকার", "Where it is needed most"], icon: "handcoins", tone: "green", what: ["তহবিল ঠিক করবে কোথায় যাবে", "The fund decides where it goes"] },
  { id: "medicine", l: ["ওষুধ", "Medicine"], icon: "pill", tone: "blue", what: ["দীর্ঘমেয়াদি রোগের ওষুধ", "Medicine for long-term illness"] },
  { id: "mother", l: ["মা ও শিশু", "Mother & child"], icon: "baby", tone: "pink", what: ["প্রসব, চেকআপ, শিশুর চিকিৎসা", "Childbirth, check-ups, child care"] },
  { id: "emergency", l: ["জরুরি ভর্তি", "Emergency admission"], icon: "ambulance", tone: "red", what: ["ডেঙ্গু, পোড়া, দুর্ঘটনা", "Dengue, burns, accidents"] },
  { id: "doctor", l: ["ফ্রি ডাক্তার কল", "Free doctor calls"], icon: "steth", tone: "teal", what: ["যারা ফি দিতে পারেন না", "For people who cannot pay the fee"] },
];

/** What a gift can pay for, shown under the amount picker. */
export const IMPACT: { at: number; l: L }[] = [
  { at: 100, l: ["একজনের একটা ফ্রি ডাক্তার কলের অর্ধেক", "Half of one free doctor call"] },
  { at: 500, l: ["একজন ডেঙ্গু রোগীর CBC আর NS1 টেস্ট", "A CBC and NS1 test for one dengue patient"] },
  { at: 1000, l: ["ডায়াবেটিসের এক মাসের ওষুধ", "One month of diabetes medicine"] },
  { at: 5000, l: ["একজন মায়ের স্বাভাবিক প্রসবের খরচের বড় অংশ", "Most of the cost of one normal childbirth"] },
];

export type Need = "bill" | "medicine" | "test" | "doctor" | "childbirth";
export const NEEDS: { id: Need; l: L; icon: string }[] = [
  { id: "bill", l: ["হাসপাতালের বিল", "Hospital bill"], icon: "hospital" },
  { id: "medicine", l: ["ওষুধ", "Medicine"], icon: "pill" },
  { id: "test", l: ["টেস্ট", "Tests"], icon: "flask" },
  { id: "doctor", l: ["ডাক্তার দেখানো", "Doctor visit"], icon: "steth" },
  { id: "childbirth", l: ["প্রসব", "Childbirth"], icon: "baby" },
];

export const INCOME: { id: string; l: L }[] = [
  { id: "a", l: ["মাসে ১০,০০০ টাকার কম", "Under Tk 10,000 a month"] },
  { id: "b", l: ["১০,০০০ থেকে ২০,০০০", "Tk 10,000 to 20,000"] },
  { id: "c", l: ["২০,০০০ থেকে ৩৫,০০০", "Tk 20,000 to 35,000"] },
  { id: "d", l: ["আয় নেই / হঠাৎ বন্ধ", "No income / lost it suddenly"] },
];

/** Who checks an application before any money moves. Made-up names. */
export const VERIFIERS: { id: string; l: L; kind: L }[] = [
  { id: "v1", l: ["নিরাময় হাসপাতাল সমাজসেবা ডেস্ক", "Niramoy Hospital social welfare desk"], kind: ["পার্টনার হাসপাতাল", "Partner hospital"] },
  { id: "v2", l: ["আলোর পথ ফাউন্ডেশন", "Alor Poth Foundation"], kind: ["পার্টনার এনজিও", "Partner NGO"] },
  { id: "v3", l: ["সবুজ ছায়া কমিউনিটি হেলথ", "Sobuj Chhaya Community Health"], kind: ["পার্টনার এনজিও", "Partner NGO"] },
];

/** Free services an approved patient unlocks (the "Sustho Care Pass"). */
export const FREE: { l: L; icon: string; sub: L }[] = [
  { l: ["ভয়েস ট্রায়াজ", "Voice triage"], icon: "mic", sub: ["সবার জন্য সবসময় ফ্রি", "Always free for everyone"] },
  { l: ["ফ্রি ডাক্তার কল", "Free doctor calls"], icon: "steth", sub: ["মাসে ৩টি পর্যন্ত", "Up to 3 a month"] },
  { l: ["ফ্রি ওষুধ ডেলিভারি", "Free medicine delivery"], icon: "bike", sub: ["ওষুধের দাম তহবিল থেকে", "Medicine paid by the fund"] },
  { l: ["বাসায় টেস্ট অর্ধেক দামে", "Home lab tests at half price"], icon: "flask", sub: ["বাকিটা তহবিল দেয়", "The fund pays the rest"] },
];

/* ---------- transparency dashboard (demo numbers) ---------- */

export const SOURCES: { id: string; l: L; v: number; color: string }[] = [
  { id: "users", l: ["Sustho ব্যবহারকারী", "Sustho users"], v: 1186000, color: "var(--g)" },
  { id: "donors", l: ["বাইরের দাতা ও প্রতিষ্ঠান", "Outside donors & companies"], v: 742000, color: "var(--b)" },
  { id: "pledge", l: [`সুস্থ অঙ্গীকার (কমিশনের ${PLEDGE_PCT}%)`, `Sustho pledge (${PLEDGE_PCT}% of commission)`], v: 318500, color: "var(--a)" },
];
export const SPENT: { l: L; v: number; color: string }[] = [
  { l: ["হাসপাতালের বিল", "Hospital bills"], v: 912000, color: "var(--r)" },
  { l: ["ওষুধ", "Medicine"], v: 384000, color: "var(--b)" },
  { l: ["প্রসব ও শিশু", "Childbirth & child"], v: 296000, color: "var(--p)" },
  { l: ["টেস্ট", "Tests"], v: 141000, color: "var(--g2)" },
  { l: ["ফ্রি ডাক্তার কল", "Free doctor calls"], v: 63500, color: "var(--g)" },
];
export const HELPED = 1284;
export const MONTHS6: { m: L; in: number; out: number }[] = [
  { m: ["জুলাই", "Jul"], in: 248000, out: 196000 },
  { m: ["আগস্ট", "Aug"], in: 301000, out: 254000 },
  { m: ["সেপ্টে", "Sep"], in: 356000, out: 322000 },
  { m: ["অক্টো", "Oct"], in: 412000, out: 338000 },
  { m: ["নভে", "Nov"], in: 468500, out: 402500 },
  { m: ["ডিসে", "Dec"], in: 461000, out: 283500 },
];

/** Recent payouts with names cut to an initial, to keep people's privacy. */
export const PAYOUTS: { who: L; need: L; to: L; v: number; ago: number; by: string }[] = [
  { who: ["র., ৩৪, রংপুর", "R., 34, Rangpur"], need: ["ডেঙ্গুতে ভর্তি", "Dengue admission"], to: ["পদ্মা জেনারেল হাসপাতাল", "Padma General Hospital"], v: 18400, ago: 1, by: "v1" },
  { who: ["স., ২৬, কুড়িগ্রাম", "S., 26, Kurigram"], need: ["স্বাভাবিক প্রসব", "Normal childbirth"], to: ["শান্তি মেডিকেল সেন্টার", "Shanti Medical Centre"], v: 9500, ago: 2, by: "v2" },
  { who: ["আ., ৬১, বরিশাল", "A., 61, Barishal"], need: ["৩ মাসের ইনসুলিন", "3 months of insulin"], to: ["সেবা ফার্মেসি", "Sheba Pharmacy"], v: 6300, ago: 3, by: "v3" },
  { who: ["ম., ৯, সিলেট", "M., 9, Sylhet"], need: ["পোড়ার চিকিৎসা", "Burn treatment"], to: ["সুরমা হাসপাতাল", "Surma Hospital"], v: 27800, ago: 5, by: "v1" },
  { who: ["ক., ৪৫, ঢাকা", "K., 45, Dhaka"], need: ["২টি ফ্রি ডাক্তার কল", "2 free doctor calls"], to: ["Sustho টেলিমেডিসিন", "Sustho telemedicine"], v: 800, ago: 6, by: "v2" },
];
