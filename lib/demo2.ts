/* Demo data for round 2 service screens: blood and organ donors, vaccines, home nurses, family links and costs.
   Every person, place, number and price is made up for the Round 1 mockup (rules.md: label mock data).
   Phone numbers start with 010, which no Bangladesh operator uses. Prices are rough illustrations only. */

import type { L } from "@/components/Dir";

/* ---------------- Blood ---------------- */
export const GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] as const;
export type Group = (typeof GROUPS)[number];
/** Which donor groups a patient can receive red cells from. */
export const CAN_GET: Record<Group, Group[]> = {
  "O-": ["O-"], "O+": ["O+", "O-"], "A-": ["A-", "O-"], "A+": ["A+", "A-", "O+", "O-"],
  "B-": ["B-", "O-"], "B+": ["B+", "B-", "O+", "O-"], "AB-": ["AB-", "A-", "B-", "O-"], "AB+": [...GROUPS],
};
/** Days a whole blood donor waits before giving again. */
export const DONOR_GAP = 120;

export type Donor = { id: string; name: L; group: Group; area: number; last: number | null; count: number; female?: boolean; verified?: boolean; phone: string; mine?: boolean };
export const DONORS: Donor[] = [
  { id: "bd1", name: ["আরিফ হোসেন", "Arif Hossain"], group: "B+", area: 0, last: 160, count: 12, verified: true, phone: "01000-000901" },
  { id: "bd2", name: ["সুমাইয়া আক্তার", "Sumaiya Akter"], group: "O+", area: 3, last: 45, count: 4, female: true, verified: true, phone: "01000-000902" },
  { id: "bd3", name: ["রাকিব হাসান", "Rakib Hasan"], group: "A+", area: 2, last: 200, count: 8, verified: true, phone: "01000-000903" },
  { id: "bd4", name: ["নাদিয়া ইসলাম", "Nadia Islam"], group: "B+", area: 1, last: 95, count: 3, female: true, phone: "01000-000904" },
  { id: "bd5", name: ["তানজিম আহমেদ", "Tanjim Ahmed"], group: "O-", area: 4, last: 300, count: 15, verified: true, phone: "01000-000905" },
  { id: "bd6", name: ["ফারজানা ইয়াসমিন", "Farzana Yasmin"], group: "AB+", area: 5, last: 130, count: 2, female: true, phone: "01000-000906" },
  { id: "bd7", name: ["শুভ রায়", "Shuvo Roy"], group: "B-", area: 6, last: 150, count: 6, verified: true, phone: "01000-000907" },
  { id: "bd8", name: ["মেহেদী হাসান", "Mehedi Hasan"], group: "O+", area: 7, last: 125, count: 10, verified: true, phone: "01000-000908" },
  { id: "bd9", name: ["লামিয়া চৌধুরী", "Lamia Chowdhury"], group: "A-", area: 0, last: 400, count: 2, female: true, phone: "01000-000909" },
  { id: "bd10", name: ["সাব্বির রহমান", "Sabbir Rahman"], group: "B+", area: 7, last: 30, count: 9, verified: true, phone: "01000-000910" },
  { id: "bd11", name: ["জান্নাত আরা", "Jannat Ara"], group: "O+", area: 1, last: 180, count: 5, female: true, verified: true, phone: "01000-000911" },
  { id: "bd12", name: ["ইমতিয়াজ করিম", "Imtiaz Karim"], group: "AB-", area: 2, last: 140, count: 7, phone: "01000-000912" },
  { id: "bd13", name: ["রুমানা হক", "Rumana Haque"], group: "A+", area: 6, last: null, count: 0, female: true, phone: "01000-000913" },
  { id: "bd14", name: ["নাঈম খান", "Naim Khan"], group: "O-", area: 3, last: 90, count: 11, verified: true, phone: "01000-000914" },
];

export type Comp = "whole" | "prbc" | "platelet" | "plasma";
export const COMP_L: Record<Comp, L> = { whole: ["পুরো রক্ত", "Whole blood"], prbc: ["লোহিত কণিকা", "Red cells"], platelet: ["প্লাটিলেট", "Platelets"], plasma: ["প্লাজমা", "Plasma"] };
export type BloodBank = { id: string; name: L; area: number; kind: "govt" | "private" | "ngo"; hours: L; stock: Record<Group, number>; comps: Comp[]; fee: number; phone: string; note?: L };
export const BLOOD_BANKS: BloodBank[] = [
  { id: "bb1", name: ["সরকারি মেডিকেল কলেজ হাসপাতাল, ট্রান্সফিউশন বিভাগ (উদাহরণ)", "Govt medical college hospital, transfusion dept (example)"], area: 6, kind: "govt", hours: ["২৪ ঘণ্টা", "24 hours"],
    stock: { "A+": 14, "A-": 2, "B+": 18, "B-": 1, "O+": 21, "O-": 3, "AB+": 5, "AB-": 0 }, comps: ["whole", "prbc", "platelet", "plasma"], fee: 400, phone: "01000-001001", note: ["সাধারণত একজন বদলি দাতা আনতে বলা হয়", "Usually asks you to bring a replacement donor"] },
  { id: "bb2", name: ["শান্তি মেডিকেল সেন্টার ব্লাড ব্যাংক", "Shanti Medical Centre Blood Bank"], area: 0, kind: "private", hours: ["২৪ ঘণ্টা", "24 hours"],
    stock: { "A+": 6, "A-": 1, "B+": 9, "B-": 0, "O+": 11, "O-": 2, "AB+": 3, "AB-": 0 }, comps: ["whole", "prbc", "plasma"], fee: 1500, phone: "01000-001002" },
  { id: "bb3", name: ["নিরাময় হাসপাতাল ব্লাড ব্যাংক", "Niramoy Hospital Blood Bank"], area: 1, kind: "private", hours: ["২৪ ঘণ্টা", "24 hours"],
    stock: { "A+": 8, "A-": 2, "B+": 7, "B-": 1, "O+": 10, "O-": 1, "AB+": 4, "AB-": 1 }, comps: ["whole", "prbc", "platelet", "plasma"], fee: 1800, phone: "01000-001003", note: ["অ্যাফেরেসিস প্লাটিলেট পাওয়া যায় (ডেঙ্গুতে কাজে লাগে)", "Apheresis platelets available (useful in dengue)"] },
  { id: "bb4", name: ["রক্ত সেতু স্বেচ্ছা রক্ত কেন্দ্র", "Rokto Setu Voluntary Blood Centre"], area: 3, kind: "ngo", hours: ["২৪ ঘণ্টা", "24 hours"],
    stock: { "A+": 5, "A-": 0, "B+": 6, "B-": 2, "O+": 7, "O-": 1, "AB+": 2, "AB-": 0 }, comps: ["whole", "prbc"], fee: 900, phone: "01000-001004" },
  { id: "bb5", name: ["উত্তরা কেয়ার হাসপাতাল ব্লাড ব্যাংক", "Uttara Care Hospital Blood Bank"], area: 2, kind: "private", hours: ["সকাল ৮টা থেকে রাত ১১টা", "8 am to 11 pm"],
    stock: { "A+": 4, "A-": 0, "B+": 5, "B-": 0, "O+": 6, "O-": 0, "AB+": 1, "AB-": 0 }, comps: ["whole", "prbc", "plasma"], fee: 1600, phone: "01000-001005" },
  { id: "bb6", name: ["বাড্ডা জেনারেল হাসপাতাল ব্লাড ব্যাংক", "Badda General Hospital Blood Bank"], area: 5, kind: "private", hours: ["সকাল ৮টা থেকে রাত ১০টা", "8 am to 10 pm"],
    stock: { "A+": 3, "A-": 1, "B+": 2, "B-": 0, "O+": 4, "O-": 0, "AB+": 0, "AB-": 0 }, comps: ["whole", "prbc"], fee: 1200, phone: "01000-001006" },
];

/* ---------------- Organs (hospitals only) ---------------- */
export type Organ = "kidney" | "liver" | "cornea" | "marrow";
export const ORGANS: { id: Organ | "all"; l: L; icon: string }[] = [
  { id: "all", l: ["সব", "All"], icon: "grid" },
  { id: "kidney", l: ["কিডনি", "Kidney"], icon: "bean" },
  { id: "liver", l: ["লিভার", "Liver"], icon: "droplet" },
  { id: "cornea", l: ["কর্নিয়া (চোখ)", "Cornea (eye)"], icon: "eye" },
  { id: "marrow", l: ["বোন ম্যারো", "Bone marrow"], icon: "bone" },
];
export type OrganHosp = { id: string; name: L; city: L; govt: boolean; organs: Organ[]; cost: Partial<Record<Organ, L>>; wait: L; phone: string; eyeBank?: boolean };
export const ORGAN_HOSPS: OrganHosp[] = [
  { id: "oh1", name: ["সরকারি কিডনি ইনস্টিটিউট (উদাহরণ)", "Govt kidney institute (example)"], city: ["ঢাকা", "Dhaka"], govt: true, organs: ["kidney"],
    cost: { kidney: ["৳২ থেকে ৳৩ লাখ", "Tk 2 to 3 lakh"] }, wait: ["৩ থেকে ৬ মাস", "3 to 6 months"], phone: "01000-001101" },
  { id: "oh2", name: ["সরকারি মেডিকেল বিশ্ববিদ্যালয় হাসপাতাল (উদাহরণ)", "Govt medical university hospital (example)"], city: ["ঢাকা", "Dhaka"], govt: true, organs: ["kidney", "liver", "marrow", "cornea"],
    cost: { kidney: ["৳২.৫ থেকে ৳৩.৫ লাখ", "Tk 2.5 to 3.5 lakh"], liver: ["৳১০ থেকে ৳১৫ লাখ", "Tk 10 to 15 lakh"], marrow: ["৳৮ থেকে ৳১২ লাখ", "Tk 8 to 12 lakh"], cornea: ["৳১৫,০০০ থেকে ৳৩০,০০০", "Tk 15,000 to 30,000"] },
    wait: ["৪ থেকে ৯ মাস", "4 to 9 months"], phone: "01000-001102" },
  { id: "oh3", name: ["নিরাময় হাসপাতাল ট্রান্সপ্লান্ট সেন্টার", "Niramoy Hospital Transplant Centre"], city: ["ধানমন্ডি, ঢাকা", "Dhanmondi, Dhaka"], govt: false, organs: ["kidney", "liver", "marrow"],
    cost: { kidney: ["৳৫ থেকে ৳৮ লাখ", "Tk 5 to 8 lakh"], liver: ["৳২০ থেকে ৳৩০ লাখ", "Tk 20 to 30 lakh"], marrow: ["৳১৫ থেকে ৳২৫ লাখ", "Tk 15 to 25 lakh"] },
    wait: ["১ থেকে ৩ মাস", "1 to 3 months"], phone: "01000-001103" },
  { id: "oh4", name: ["আলো চক্ষু হাসপাতাল ও আই ব্যাংক", "Alo Eye Hospital and Eye Bank"], city: ["মোহাম্মদপুর, ঢাকা", "Mohammadpur, Dhaka"], govt: false, organs: ["cornea"], eyeBank: true,
    cost: { cornea: ["৳৩০,০০০ থেকে ৳৬০,০০০", "Tk 30,000 to 60,000"] }, wait: ["২ সপ্তাহ থেকে ২ মাস", "2 weeks to 2 months"], phone: "01000-001104" },
  { id: "oh5", name: ["চট্টলা জেনারেল হাসপাতাল", "Chottola General Hospital"], city: ["চট্টগ্রাম", "Chattogram"], govt: false, organs: ["kidney", "cornea"],
    cost: { kidney: ["৳৪ থেকে ৳৬ লাখ", "Tk 4 to 6 lakh"], cornea: ["৳২৫,০০০ থেকে ৳৫০,০০০", "Tk 25,000 to 50,000"] }, wait: ["২ থেকে ৪ মাস", "2 to 4 months"], phone: "01000-001105" },
];

/* ---------------- Vaccines (demo schedule modelled on EPI, DGHS) ---------------- */
export type Dose = { id: string; l: L; what: L };
export type Visit = { id: string; at: { w?: number; m?: number; y?: number }; l: L; doses: Dose[]; girls?: boolean };
export const EPI: Visit[] = [
  { id: "birth", at: { w: 0 }, l: ["জন্মের পর", "At birth"], doses: [{ id: "bcg", l: ["বিসিজি", "BCG"], what: ["যক্ষ্মা", "Tuberculosis"] }] },
  { id: "w6", at: { w: 6 }, l: ["৬ সপ্তাহ", "6 weeks"], doses: [
    { id: "penta1", l: ["পেন্টা ১", "Penta 1"], what: ["ডিপথেরিয়া, হুপিং কাশি, ধনুষ্টংকার, হেপাটাইটিস বি, হিব", "Diphtheria, whooping cough, tetanus, hepatitis B, Hib"] },
    { id: "opv1", l: ["পোলিও (মুখে) ১", "Polio (oral) 1"], what: ["পোলিও", "Polio"] },
    { id: "pcv1", l: ["পিসিভি ১", "PCV 1"], what: ["নিউমোনিয়া", "Pneumonia"] },
    { id: "ipv1", l: ["আইপিভি ১", "IPV 1"], what: ["পোলিও", "Polio"] },
  ] },
  { id: "w10", at: { w: 10 }, l: ["১০ সপ্তাহ", "10 weeks"], doses: [
    { id: "penta2", l: ["পেন্টা ২", "Penta 2"], what: ["৫টি রোগ", "5 diseases"] },
    { id: "opv2", l: ["পোলিও (মুখে) ২", "Polio (oral) 2"], what: ["পোলিও", "Polio"] },
    { id: "pcv2", l: ["পিসিভি ২", "PCV 2"], what: ["নিউমোনিয়া", "Pneumonia"] },
  ] },
  { id: "w14", at: { w: 14 }, l: ["১৪ সপ্তাহ", "14 weeks"], doses: [
    { id: "penta3", l: ["পেন্টা ৩", "Penta 3"], what: ["৫টি রোগ", "5 diseases"] },
    { id: "opv3", l: ["পোলিও (মুখে) ৩", "Polio (oral) 3"], what: ["পোলিও", "Polio"] },
    { id: "ipv2", l: ["আইপিভি ২", "IPV 2"], what: ["পোলিও", "Polio"] },
  ] },
  { id: "w18", at: { w: 18 }, l: ["১৮ সপ্তাহ", "18 weeks"], doses: [{ id: "pcv3", l: ["পিসিভি ৩", "PCV 3"], what: ["নিউমোনিয়া", "Pneumonia"] }] },
  { id: "m9", at: { m: 9 }, l: ["৯ মাস", "9 months"], doses: [{ id: "mr1", l: ["এমআর ১", "MR 1"], what: ["হাম ও রুবেলা", "Measles and rubella"] }] },
  { id: "m15", at: { m: 15 }, l: ["১৫ মাস", "15 months"], doses: [{ id: "mr2", l: ["এমআর ২", "MR 2"], what: ["হাম ও রুবেলা", "Measles and rubella"] }] },
  { id: "y10", at: { y: 10 }, l: ["১০ বছর (মেয়ে)", "10 years (girls)"], girls: true, doses: [{ id: "hpv", l: ["এইচপিভি", "HPV"], what: ["জরায়ুমুখ ক্যান্সার প্রতিরোধ", "Prevents cervical cancer"] }] },
];
/** Td for girls and women aged 15 to 49: each dose counted from the one before. */
export const TD: { id: string; l: L; after: { w?: number; m?: number; y?: number }; note: L }[] = [
  { id: "td1", l: ["টিডি ১", "Td 1"], after: { w: 0 }, note: ["১৫ বছর বয়সে বা যেকোনো সময়", "At 15 or any time"] },
  { id: "td2", l: ["টিডি ২", "Td 2"], after: { w: 4 }, note: ["১ম ডোজের ৪ সপ্তাহ পরে", "4 weeks after dose 1"] },
  { id: "td3", l: ["টিডি ৩", "Td 3"], after: { m: 6 }, note: ["২য় ডোজের ৬ মাস পরে", "6 months after dose 2"] },
  { id: "td4", l: ["টিডি ৪", "Td 4"], after: { y: 1 }, note: ["৩য় ডোজের ১ বছর পরে", "1 year after dose 3"] },
  { id: "td5", l: ["টিডি ৫", "Td 5"], after: { y: 1 }, note: ["৪র্থ ডোজের ১ বছর পরে, তারপর আজীবন সুরক্ষা", "1 year after dose 4, then lifelong protection"] },
];

/* ---------------- Home nurses ---------------- */
export type NurseSvc = "inj" | "dress" | "elder" | "post" | "baby" | "physio" | "tube" | "icu";
export const NURSE_SVCS: { id: NurseSvc | "all"; l: L; icon: string }[] = [
  { id: "all", l: ["সব", "All"], icon: "grid" },
  { id: "inj", l: ["ইনজেকশন ও স্যালাইন", "Injection & saline"], icon: "syringe" },
  { id: "dress", l: ["ড্রেসিং", "Wound dressing"], icon: "bandage" },
  { id: "elder", l: ["বয়স্কদের যত্ন", "Elderly care"], icon: "handheart" },
  { id: "post", l: ["অপারেশনের পরে", "After surgery"], icon: "bed" },
  { id: "baby", l: ["মা ও নবজাতক", "Mother & newborn"], icon: "baby" },
  { id: "physio", l: ["ফিজিওথেরাপি", "Physiotherapy"], icon: "person" },
  { id: "tube", l: ["ক্যাথেটার ও টিউব", "Catheter & tube"], icon: "pill" },
  { id: "icu", l: ["বাসায় অক্সিজেন / ICU", "Home oxygen / ICU"], icon: "wind" },
];
export type Shift = "visit" | "day" | "night" | "full";
export const SHIFTS: { id: Shift; l: L; sub: L }[] = [
  { id: "visit", l: ["এক ভিজিট", "One visit"], sub: ["১ ঘণ্টা পর্যন্ত", "Up to 1 hour"] },
  { id: "day", l: ["দিনে ১২ ঘণ্টা", "12 h day"], sub: ["সকাল ৮টা থেকে রাত ৮টা", "8 am to 8 pm"] },
  { id: "night", l: ["রাতে ১২ ঘণ্টা", "12 h night"], sub: ["রাত ৮টা থেকে সকাল ৮টা", "8 pm to 8 am"] },
  { id: "full", l: ["২৪ ঘণ্টা", "24 hours"], sub: ["বাসায় থেকে", "Live-in"] },
];
export type Nurse = { id: string; name: L; qual: L; exp: number; female?: boolean; areas: number[]; svcs: NurseSvc[]; rate: Partial<Record<Shift, number>>; rating: number; jobs: number; phone: string; langs: L; verified?: boolean };
export const NURSES: Nurse[] = [
  { id: "n1", name: ["শাহনাজ পারভীন", "Shahnaz Parvin"], qual: ["বিএসসি নার্সিং", "BSc Nursing"], exp: 9, female: true, areas: [0, 3], svcs: ["inj", "dress", "post", "tube"], rate: { visit: 800, day: 1800, night: 2000, full: 3200 }, rating: 4.8, jobs: 210, phone: "01000-000801", langs: ["বাংলা, ইংরেজি", "Bangla, English"], verified: true },
  { id: "n2", name: ["রোকেয়া আক্তার", "Rokeya Akter"], qual: ["ডিপ্লোমা ইন নার্সিং ও মিডওয়াইফারি", "Diploma in Nursing & Midwifery"], exp: 12, female: true, areas: [1, 3, 4], svcs: ["baby", "inj", "elder"], rate: { visit: 900, day: 2000, night: 2200, full: 3500 }, rating: 4.9, jobs: 340, phone: "01000-000802", langs: ["বাংলা", "Bangla"], verified: true },
  { id: "n3", name: ["মো. হাবিবুর রহমান", "Md. Habibur Rahman"], qual: ["ডিপ্লোমা ইন নার্সিং", "Diploma in Nursing"], exp: 7, areas: [2, 5], svcs: ["inj", "dress", "tube", "icu"], rate: { visit: 800, day: 1800, night: 2000, full: 3000 }, rating: 4.6, jobs: 150, phone: "01000-000803", langs: ["বাংলা", "Bangla"], verified: true },
  { id: "n4", name: ["সুমি দাস", "Sumi Das"], qual: ["বিএসসি নার্সিং", "BSc Nursing"], exp: 5, female: true, areas: [6, 7], svcs: ["elder", "inj", "dress"], rate: { visit: 700, day: 1500, night: 1700, full: 2800 }, rating: 4.5, jobs: 96, phone: "01000-000804", langs: ["বাংলা", "Bangla"] },
  { id: "n5", name: ["মিথিলা রহমান", "Mithila Rahman"], qual: ["ফিজিওথেরাপিস্ট (বিপিটি)", "Physiotherapist (BPT)"], exp: 6, female: true, areas: [1, 4, 0], svcs: ["physio", "elder", "post"], rate: { visit: 1200 }, rating: 4.8, jobs: 180, phone: "01000-000805", langs: ["বাংলা, ইংরেজি", "Bangla, English"], verified: true },
  { id: "n6", name: ["আব্দুল কাদের", "Abdul Kader"], qual: ["ফিজিওথেরাপিস্ট (বিপিটি)", "Physiotherapist (BPT)"], exp: 10, areas: [2, 5, 4], svcs: ["physio", "post"], rate: { visit: 1000 }, rating: 4.7, jobs: 260, phone: "01000-000806", langs: ["বাংলা", "Bangla"], verified: true },
  { id: "n7", name: ["নাসিমা খাতুন", "Nasima Khatun"], qual: ["ডিপ্লোমা ইন মিডওয়াইফারি", "Diploma in Midwifery"], exp: 15, female: true, areas: [7, 6, 3], svcs: ["baby", "inj"], rate: { visit: 700, day: 1600, night: 1800, full: 2900 }, rating: 4.7, jobs: 410, phone: "01000-000807", langs: ["বাংলা", "Bangla"], verified: true },
  { id: "n8", name: ["জেসমিন আরা", "Jesmin Ara"], qual: ["বিএসসি নার্সিং, ICU প্রশিক্ষিত", "BSc Nursing, ICU trained"], exp: 11, female: true, areas: [0, 1, 2], svcs: ["icu", "tube", "post", "elder"], rate: { visit: 1200, day: 2500, night: 2800, full: 4500 }, rating: 4.9, jobs: 290, phone: "01000-000808", langs: ["বাংলা, ইংরেজি", "Bangla, English"], verified: true },
  { id: "n9", name: ["রানা আহমেদ", "Rana Ahmed"], qual: ["ডিপ্লোমা ইন নার্সিং", "Diploma in Nursing"], exp: 4, areas: [3, 0], svcs: ["elder", "inj", "dress", "tube"], rate: { visit: 600, day: 1400, night: 1600, full: 2500 }, rating: 4.4, jobs: 70, phone: "01000-000809", langs: ["বাংলা", "Bangla"] },
  { id: "n10", name: ["পারভীন সুলতানা", "Parvin Sultana"], qual: ["ডিপ্লোমা ইন নার্সিং", "Diploma in Nursing"], exp: 8, female: true, areas: [4, 5], svcs: ["elder", "dress", "inj"], rate: { visit: 800, day: 1700, night: 1900, full: 3000 }, rating: 4.6, jobs: 175, phone: "01000-000810", langs: ["বাংলা", "Bangla"], verified: true },
];

/* ---------------- Compare cost ---------------- */
export type Facility = { id: string; name: L; place: L; govt: boolean };
export const FACILITIES: Facility[] = [
  { id: "g1", name: ["সরকারি মেডিকেল কলেজ হাসপাতাল", "Govt medical college hospital"], place: ["উদাহরণ, যেকোনো বিভাগ", "Example, any division"], govt: true },
  { id: "g2", name: ["জেলা সদর হাসপাতাল", "District sadar hospital"], place: ["উদাহরণ, যেকোনো জেলা", "Example, any district"], govt: true },
  { id: "f1", name: ["শান্তি মেডিকেল সেন্টার", "Shanti Medical Centre"], place: ["মিরপুর", "Mirpur"], govt: false },
  { id: "f2", name: ["নিরাময় হাসপাতাল", "Niramoy Hospital"], place: ["ধানমন্ডি", "Dhanmondi"], govt: false },
  { id: "f3", name: ["উত্তরা কেয়ার হাসপাতাল", "Uttara Care Hospital"], place: ["উত্তরা", "Uttara"], govt: false },
  { id: "f4", name: ["সিটি হেলথ পয়েন্ট", "City Health Point"], place: ["পুরান ঢাকা", "Old Dhaka"], govt: false },
  { id: "f5", name: ["বাড্ডা জেনারেল হাসপাতাল", "Badda General Hospital"], place: ["বাড্ডা", "Badda"], govt: false },
];
type P = Partial<Record<string, number | null>>;
export const COST_TESTS: { id: string; l: L; icon: string; price: P }[] = [
  { id: "cbc", l: ["CBC", "CBC"], icon: "droplet", price: { g1: 150, g2: 120, f1: 450, f2: 600, f3: 550, f4: 350, f5: 400 } },
  { id: "xray", l: ["বুকের এক্স-রে", "Chest X-ray"], icon: "bone", price: { g1: 200, g2: 150, f1: 600, f2: 900, f3: 800, f4: 450, f5: 500 } },
  { id: "usg", l: ["আলট্রাসনোগ্রাম (পেট)", "Ultrasound (abdomen)"], icon: "waves", price: { g1: 220, g2: 200, f1: 1800, f2: 3000, f3: 2500, f4: 1200, f5: 1500 } },
  { id: "ecg", l: ["ইসিজি", "ECG"], icon: "activity", price: { g1: 80, g2: 80, f1: 400, f2: 600, f3: 500, f4: 300, f5: 350 } },
  { id: "echo", l: ["ইকোকার্ডিওগ্রাম", "Echocardiogram"], icon: "heart", price: { g1: 400, g2: null, f1: 2200, f2: 3500, f3: 3000, f4: 1800, f5: 2000 } },
  { id: "ct", l: ["সিটি স্ক্যান (মাথা)", "CT scan (head)"], icon: "brain", price: { g1: 2000, g2: null, f1: 4500, f2: 6500, f3: 5500, f4: 3800, f5: 4200 } },
  { id: "mri", l: ["এমআরআই (মাথা)", "MRI (head)"], icon: "brain", price: { g1: 3000, g2: null, f1: 9000, f2: 13000, f3: 11000, f4: null, f5: 8500 } },
  { id: "hba1c", l: ["HbA1c (সুগার)", "HbA1c (sugar)"], icon: "droplet", price: { g1: 450, g2: 400, f1: 1000, f2: 1300, f3: 1200, f4: 800, f5: 900 } },
  { id: "lipid", l: ["লিপিড প্রোফাইল", "Lipid profile"], icon: "droplet", price: { g1: 400, g2: 350, f1: 1200, f2: 1600, f3: 1400, f4: 900, f5: 1000 } },
  { id: "ns1", l: ["ডেঙ্গু NS1", "Dengue NS1"], icon: "bug", price: { g1: 100, g2: 100, f1: 300, f2: 300, f3: 300, f4: 300, f5: 300 } },
  { id: "creat", l: ["ক্রিয়েটিনিন", "Creatinine"], icon: "flask", price: { g1: 100, g2: 100, f1: 400, f2: 550, f3: 500, f4: 300, f5: 350 } },
  { id: "tsh", l: ["থাইরয়েড (TSH)", "Thyroid (TSH)"], icon: "flask", price: { g1: 300, g2: null, f1: 900, f2: 1200, f3: 1100, f4: 700, f5: 800 } },
];
/** perDay items are multiplied by the number of days. Values are [low, high] in taka. */
export const COST_STAYS: { id: string; l: L; icon: string; perDay: boolean; note?: L; price: Partial<Record<string, [number, number] | null>> }[] = [
  { id: "ward", l: ["সাধারণ ওয়ার্ড বেড", "General ward bed"], icon: "bed", perDay: true, price: { g1: [50, 150], g2: [30, 100], f1: [1500, 2500], f2: [3500, 5000], f3: [2500, 3500], f4: [1000, 1500], f5: [1200, 2000] } },
  { id: "cabin", l: ["কেবিন", "Cabin"], icon: "home", perDay: true, price: { g1: [600, 1200], g2: [400, 800], f1: [3500, 5000], f2: [8000, 12000], f3: [5500, 8000], f4: [2500, 3500], f5: [3000, 4500] } },
  { id: "icu", l: ["আইসিইউ", "ICU"], icon: "activity", perDay: true, note: ["সরকারি ICU বেড খুব কম, আগে ফোন করুন", "Govt ICU beds are few, call first"], price: { g1: [500, 1500], g2: null, f1: [15000, 20000], f2: [30000, 45000], f3: [22000, 30000], f4: null, f5: [12000, 18000] } },
  { id: "dengue", l: ["ডেঙ্গুতে ভর্তি (বেড, স্যালাইন, টেস্ট)", "Dengue admission (bed, saline, tests)"], icon: "bug", perDay: true, price: { g1: [200, 600], g2: [150, 500], f1: [4000, 6000], f2: [8000, 12000], f3: [6000, 9000], f4: [3000, 4500], f5: [3500, 5500] } },
  { id: "normal", l: ["স্বাভাবিক প্রসব (প্যাকেজ)", "Normal delivery (package)"], icon: "baby", perDay: false, price: { g1: [500, 1500], g2: [300, 1000], f1: [12000, 18000], f2: [30000, 45000], f3: [20000, 30000], f4: [8000, 12000], f5: [10000, 15000] } },
  { id: "csec", l: ["সিজারিয়ান (প্যাকেজ)", "C-section (package)"], icon: "baby", perDay: false, price: { g1: [3000, 6000], g2: [2000, 5000], f1: [35000, 50000], f2: [80000, 120000], f3: [55000, 75000], f4: [25000, 35000], f5: [30000, 40000] } },
  { id: "appx", l: ["অ্যাপেন্ডিক্স অপারেশন", "Appendix surgery"], icon: "bandage", perDay: false, price: { g1: [3000, 7000], g2: [2000, 5000], f1: [35000, 50000], f2: [70000, 100000], f3: [50000, 70000], f4: [25000, 35000], f5: [30000, 45000] } },
];

/* ---------------- Probashi care (family link) ---------------- */
export type Rel = "mother" | "father" | "spouse" | "child" | "sibling" | "other";
export const RELS: { id: Rel; l: L }[] = [
  { id: "mother", l: ["মা", "Mother"] }, { id: "father", l: ["বাবা", "Father"] }, { id: "spouse", l: ["স্বামী / স্ত্রী", "Spouse"] },
  { id: "child", l: ["সন্তান", "Child"] }, { id: "sibling", l: ["ভাই / বোন", "Sibling"] }, { id: "other", l: ["অন্য", "Other"] },
];
export type Perm = "meds" | "readings" | "appts" | "reports" | "sos";
export const PERMS: { id: Perm; l: L; icon: string }[] = [
  { id: "meds", l: ["ওষুধ ও অ্যালার্ম", "Medicines and alarms"], icon: "pill" },
  { id: "readings", l: ["সুগার ও প্রেশার", "Sugar and BP"], icon: "activity" },
  { id: "appts", l: ["ডাক্তারের অ্যাপয়েন্টমেন্ট", "Doctor appointments"], icon: "calendar" },
  { id: "reports", l: ["রিপোর্ট (হেলথ ভল্ট)", "Reports (health vault)"], icon: "folder" },
  { id: "sos", l: ["জরুরি SOS সতর্কতা", "Emergency SOS alerts"], icon: "siren" },
];
export type FamilyMed = { name: L; dose: L; time: L; status: "taken" | "missed" | "due" };
export type FamilyProfile = {
  name: L; age: number; place: L; tz: string; blood: string; conditions: L[];
  meds: FamilyMed[]; readings: { kind: "bp" | "sugar"; v: string; when: L; level: "good" | "warn" | "bad" }[];
  appts: { doc: L; spec: L; when: L; how: L; serial?: number }[]; reports: { l: L; when: L; note: L }[]; active: L;
};
/** Demo profiles shown once a family member accepts. Keyed by relation so a new link has something to show. */
export const FAMILY_DEMO: Record<Rel, FamilyProfile> = {
  mother: {
    name: ["রহিমা খাতুন", "Rahima Khatun"], age: 62, place: ["রাজশাহী, বাংলাদেশ", "Rajshahi, Bangladesh"], tz: "Asia/Dhaka", blood: "B+",
    conditions: [["ডায়াবেটিস", "Diabetes"], ["উচ্চ রক্তচাপ", "High blood pressure"]], active: ["১০ মিনিট আগে", "10 minutes ago"],
    meds: [
      { name: ["অ্যামলোডিপিন", "Amlodipine"], dose: ["৫ মিগ্রা, ১টি", "5 mg, 1 tablet"], time: ["সকাল ৮টা", "8 am"], status: "taken" },
      { name: ["মেটফরমিন", "Metformin"], dose: ["৫০০ মিগ্রা, ১টি, খাবারের পরে", "500 mg, 1 tablet, after food"], time: ["সকাল ৮:৩০", "8:30 am"], status: "taken" },
      { name: ["মেটফরমিন", "Metformin"], dose: ["৫০০ মিগ্রা, ১টি, খাবারের পরে", "500 mg, 1 tablet, after food"], time: ["দুপুর ২টা", "2 pm"], status: "missed" },
      { name: ["অ্যাটোরভাস্ট্যাটিন", "Atorvastatin"], dose: ["১০ মিগ্রা, ১টি", "10 mg, 1 tablet"], time: ["রাত ১০টা", "10 pm"], status: "due" },
    ],
    readings: [
      { kind: "bp", v: "138/88", when: ["আজ সকাল ৮টা", "Today 8 am"], level: "warn" },
      { kind: "sugar", v: "7.6 mmol/L", when: ["আজ সকাল, খালি পেটে", "Today, fasting"], level: "bad" },
      { kind: "bp", v: "130/84", when: ["গতকাল", "Yesterday"], level: "warn" },
      { kind: "sugar", v: "6.8 mmol/L", when: ["গতকাল, খালি পেটে", "Yesterday, fasting"], level: "warn" },
    ],
    appts: [{ doc: ["ডা. শারমিন সুলতানা", "Dr. Sharmin Sultana"], spec: ["ডায়াবেটিস", "Diabetes"], when: ["১০ ডিসেম্বর, বিকাল ৫টা", "10 December, 5 pm"], how: ["চেম্বারে", "At chamber"], serial: 9 }],
    reports: [
      { l: ["HbA1c", "HbA1c"], when: ["২০ নভেম্বর", "20 November"], note: ["৭.৪%, লক্ষ্যের চেয়ে একটু বেশি", "7.4%, a little above target"] },
      { l: ["লিপিড প্রোফাইল", "Lipid profile"], when: ["২০ নভেম্বর", "20 November"], note: ["কোলেস্টেরল স্বাভাবিকের কাছে", "Cholesterol near normal"] },
    ],
  },
  father: {
    name: ["আব্দুল মালেক", "Abdul Malek"], age: 68, place: ["রাজশাহী, বাংলাদেশ", "Rajshahi, Bangladesh"], tz: "Asia/Dhaka", blood: "O+",
    conditions: [["হৃদরোগ", "Heart disease"]], active: ["১ ঘণ্টা আগে", "1 hour ago"],
    meds: [
      { name: ["অ্যাসপিরিন", "Aspirin"], dose: ["৭৫ মিগ্রা, ১টি", "75 mg, 1 tablet"], time: ["সকাল ৯টা", "9 am"], status: "taken" },
      { name: ["বিসোপ্রোলল", "Bisoprolol"], dose: ["২.৫ মিগ্রা, ১টি", "2.5 mg, 1 tablet"], time: ["সকাল ৯টা", "9 am"], status: "taken" },
      { name: ["অ্যাটোরভাস্ট্যাটিন", "Atorvastatin"], dose: ["২০ মিগ্রা, ১টি", "20 mg, 1 tablet"], time: ["রাত ১০টা", "10 pm"], status: "due" },
    ],
    readings: [{ kind: "bp", v: "124/78", when: ["আজ সকাল", "This morning"], level: "warn" }, { kind: "bp", v: "118/76", when: ["গতকাল", "Yesterday"], level: "good" }],
    appts: [{ doc: ["ডা. মাহমুদুল হাসান", "Dr. Mahmudul Hasan"], spec: ["হৃদরোগ", "Heart"], when: ["১৪ ডিসেম্বর, রাত ৮টা", "14 December, 8 pm"], how: ["ভিডিও কল", "Video call"] }],
    reports: [{ l: ["ইসিজি", "ECG"], when: ["২ নভেম্বর", "2 November"], note: ["ডাক্তার দেখেছেন", "Seen by the doctor"] }],
  },
  spouse: {
    name: ["সাবরিনা ইয়াসমিন", "Sabrina Yasmin"], age: 34, place: ["ঢাকা, বাংলাদেশ", "Dhaka, Bangladesh"], tz: "Asia/Dhaka", blood: "A+",
    conditions: [["গর্ভাবস্থা, ২৮ সপ্তাহ", "Pregnancy, week 28"]], active: ["এইমাত্র", "Just now"],
    meds: [{ name: ["আয়রন + ফলিক অ্যাসিড", "Iron + folic acid"], dose: ["১টি", "1 capsule"], time: ["দুপুর ২টা", "2 pm"], status: "taken" }, { name: ["ক্যালসিয়াম", "Calcium"], dose: ["১টি", "1 tablet"], time: ["রাত ৯টা", "9 pm"], status: "due" }],
    readings: [{ kind: "bp", v: "112/72", when: ["আজ", "Today"], level: "good" }],
    appts: [{ doc: ["ডা. তাসলিমা আক্তার", "Dr. Taslima Akter"], spec: ["গাইনি", "Gynae"], when: ["১৫ ডিসেম্বর, বিকাল ৪টা", "15 December, 4 pm"], how: ["চেম্বারে", "At chamber"], serial: 5 }],
    reports: [{ l: ["আলট্রাসনোগ্রাম", "Ultrasound"], when: ["১ ডিসেম্বর", "1 December"], note: ["বাচ্চার বৃদ্ধি ঠিক আছে", "Baby's growth is on track"] }],
  },
  child: {
    name: ["সাজিদ রহমান", "Sajid Rahman"], age: 29, place: ["রিয়াদ, সৌদি আরব", "Riyadh, Saudi Arabia"], tz: "Asia/Riyadh", blood: "B+",
    conditions: [], active: ["২ ঘণ্টা আগে", "2 hours ago"],
    meds: [], readings: [], appts: [], reports: [{ l: ["স্বাস্থ্য পরীক্ষা", "Health check"], when: ["৩ অক্টোবর", "3 October"], note: ["সব স্বাভাবিক", "All normal"] }],
  },
  sibling: {
    name: ["নুসরাত রহমান", "Nusrat Rahman"], age: 31, place: ["লন্ডন, যুক্তরাজ্য", "London, UK"], tz: "Europe/London", blood: "B-",
    conditions: [["হাঁপানি", "Asthma"]], active: ["৫ ঘণ্টা আগে", "5 hours ago"],
    meds: [{ name: ["সালবিউটামল ইনহেলার", "Salbutamol inhaler"], dose: ["দরকার হলে", "When needed"], time: ["দরকার হলে", "As needed"], status: "due" }],
    readings: [], appts: [], reports: [],
  },
  other: {
    name: ["আনোয়ারা বেগম", "Anowara Begum"], age: 74, place: ["সিলেট, বাংলাদেশ", "Sylhet, Bangladesh"], tz: "Asia/Dhaka", blood: "O+",
    conditions: [["উচ্চ রক্তচাপ", "High blood pressure"]], active: ["৩০ মিনিট আগে", "30 minutes ago"],
    meds: [{ name: ["লোসারটান", "Losartan"], dose: ["৫০ মিগ্রা, ১টি", "50 mg, 1 tablet"], time: ["সকাল ৮টা", "8 am"], status: "taken" }],
    readings: [{ kind: "bp", v: "146/92", when: ["আজ সকাল", "This morning"], level: "bad" }],
    appts: [], reports: [],
  },
};
