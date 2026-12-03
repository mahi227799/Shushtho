/* Demo data for the service directories. Every person, place, number and price here is made up for the
   Round 1 mockup (rules.md: label mock data). Phone numbers start with 010, which no Bangladesh operator uses. */

import type { L, Pay } from "@/components/Dir";

export const AREAS: L[] = [["মিরপুর", "Mirpur"], ["ধানমন্ডি", "Dhanmondi"], ["উত্তরা", "Uttara"], ["মোহাম্মদপুর", "Mohammadpur"], ["গুলশান", "Gulshan"], ["বাড্ডা", "Badda"], ["পুরান ঢাকা", "Old Dhaka"], ["যাত্রাবাড়ী", "Jatrabari"]];

/* ---------------- Doctors ---------------- */
export type Spec = "medicine" | "child" | "gynae" | "heart" | "neuro" | "skin" | "ent" | "ortho" | "diabetes" | "eye";
export const SPECS: { id: Spec | "all"; l: L; icon: string }[] = [
  { id: "all", l: ["সব", "All"], icon: "grid" },
  { id: "medicine", l: ["মেডিসিন", "Medicine"], icon: "steth" },
  { id: "child", l: ["শিশু", "Child"], icon: "baby" },
  { id: "gynae", l: ["গাইনি", "Gynae"], icon: "heart" },
  { id: "heart", l: ["হৃদরোগ", "Heart"], icon: "activity" },
  { id: "neuro", l: ["নিউরো", "Neuro"], icon: "brain" },
  { id: "diabetes", l: ["ডায়াবেটিস", "Diabetes"], icon: "droplet" },
  { id: "skin", l: ["চর্ম", "Skin"], icon: "hand" },
  { id: "ent", l: ["নাক কান গলা", "ENT"], icon: "volume" },
  { id: "ortho", l: ["হাড় ও জোড়া", "Bone & joint"], icon: "bone" },
  { id: "eye", l: ["চোখ", "Eye"], icon: "sun" },
];
export const SPEC_TONE: Record<Spec, string> = { medicine: "teal", child: "blue", gynae: "pink", heart: "red", neuro: "purple", diabetes: "amber", skin: "purple", ent: "green", ortho: "slate", eye: "blue" };

export type Doctor = {
  id: string; name: L; deg: string; spec: Spec; hosp: L; area: number; exp: number; rating: number; female?: boolean;
  video?: number; audio?: number; chamber: number; follow: number; days: number[]; time: L; online?: boolean; next: L; phone: string;
};

export const DOCTORS: Doctor[] = [
  { id: "d1", name: ["ডা. ফারহানা ইসলাম", "Dr. Farhana Islam"], deg: "MBBS, FCPS (Medicine)", spec: "medicine", hosp: ["শান্তি মেডিকেল সেন্টার", "Shanti Medical Centre"], area: 0, exp: 12, rating: 4.8, female: true, video: 500, audio: 400, chamber: 800, follow: 500, days: [0, 2, 4], time: ["বিকাল ৫টা থেকে রাত ৯টা", "5 pm to 9 pm"], online: true, next: ["এখন অনলাইন", "Online now"], phone: "01000-000111" },
  { id: "d2", name: ["ডা. মাহমুদুল হাসান", "Dr. Mahmudul Hasan"], deg: "MBBS, MD (Cardiology)", spec: "heart", hosp: ["নিরাময় হাসপাতাল", "Niramoy Hospital"], area: 1, exp: 18, rating: 4.9, video: 1000, chamber: 1500, follow: 1000, days: [1, 3, 5], time: ["সন্ধ্যা ৬টা থেকে রাত ১০টা", "6 pm to 10 pm"], next: ["আজ রাত ৮:৩০", "Today 8:30 pm"], phone: "01000-000112" },
  { id: "d3", name: ["ডা. নুসরাত জাহান", "Dr. Nusrat Jahan"], deg: "MBBS, FCPS (Paediatrics)", spec: "child", hosp: ["শিশু সেবা ক্লিনিক", "Shishu Seba Clinic"], area: 3, exp: 9, rating: 4.7, female: true, video: 500, audio: 400, chamber: 700, follow: 400, days: [0, 1, 2, 3, 4, 5], time: ["সকাল ১০টা থেকে দুপুর ১টা", "10 am to 1 pm"], online: true, next: ["এখন অনলাইন", "Online now"], phone: "01000-000113" },
  { id: "d4", name: ["ডা. রফিকুল আলম", "Dr. Rafiqul Alam"], deg: "MBBS, MS (Orthopaedics)", spec: "ortho", hosp: ["উত্তরা কেয়ার হাসপাতাল", "Uttara Care Hospital"], area: 2, exp: 15, rating: 4.6, chamber: 1000, follow: 600, days: [0, 2, 4], time: ["বিকাল ৪টা থেকে রাত ৮টা", "4 pm to 8 pm"], next: ["কাল বিকাল ৪টা", "Tomorrow 4 pm"], phone: "01000-000114" },
  { id: "d5", name: ["ডা. তাসলিমা আক্তার", "Dr. Taslima Akter"], deg: "MBBS, FCPS (Obs & Gynae)", spec: "gynae", hosp: ["মা ও শিশু কেয়ার", "Maa O Shishu Care"], area: 0, exp: 14, rating: 4.9, female: true, video: 700, audio: 500, chamber: 1000, follow: 600, days: [0, 1, 3, 5], time: ["বিকাল ৩টা থেকে সন্ধ্যা ৭টা", "3 pm to 7 pm"], online: true, next: ["এখন অনলাইন", "Online now"], phone: "01000-000115" },
  { id: "d6", name: ["ডা. সাইফুল ইসলাম", "Dr. Saiful Islam"], deg: "MBBS, DDV (Skin)", spec: "skin", hosp: ["স্কিন কেয়ার সেন্টার", "Skin Care Centre"], area: 4, exp: 10, rating: 4.5, video: 600, chamber: 1000, follow: 600, days: [1, 2, 4], time: ["সন্ধ্যা ৬টা থেকে রাত ৯টা", "6 pm to 9 pm"], next: ["আজ সন্ধ্যা ৭টা", "Today 7 pm"], phone: "01000-000116" },
  { id: "d7", name: ["ডা. শারমিন সুলতানা", "Dr. Sharmin Sultana"], deg: "MBBS, MD (Endocrinology)", spec: "diabetes", hosp: ["নিরাময় হাসপাতাল", "Niramoy Hospital"], area: 1, exp: 11, rating: 4.8, female: true, video: 700, audio: 500, chamber: 1200, follow: 700, days: [0, 2, 3], time: ["বিকাল ৪টা থেকে রাত ৮টা", "4 pm to 8 pm"], next: ["আজ বিকাল ৫টা", "Today 5 pm"], phone: "01000-000117" },
  { id: "d8", name: ["ডা. আরিফুর রহমান", "Dr. Arifur Rahman"], deg: "MBBS, MS (ENT)", spec: "ent", hosp: ["বাড্ডা জেনারেল হাসপাতাল", "Badda General Hospital"], area: 5, exp: 8, rating: 4.4, audio: 400, chamber: 700, follow: 400, days: [1, 3, 5], time: ["বিকাল ৫টা থেকে রাত ৯টা", "5 pm to 9 pm"], next: ["কাল বিকাল ৫টা", "Tomorrow 5 pm"], phone: "01000-000118" },
  { id: "d9", name: ["ডা. মৌসুমী দাস", "Dr. Mousumi Das"], deg: "MBBS, FCPS (Medicine)", spec: "medicine", hosp: ["সিটি হেলথ পয়েন্ট", "City Health Point"], area: 6, exp: 7, rating: 4.6, female: true, video: 400, audio: 300, chamber: 600, follow: 400, days: [0, 1, 2, 3, 4], time: ["সকাল ৯টা থেকে দুপুর ১২টা", "9 am to 12 noon"], online: true, next: ["এখন অনলাইন", "Online now"], phone: "01000-000119" },
  { id: "d10", name: ["ডা. কামরুল হাসান", "Dr. Kamrul Hasan"], deg: "MBBS, FCPS (Paediatrics)", spec: "child", hosp: ["যাত্রাবাড়ী শিশু হাসপাতাল", "Jatrabari Children's Hospital"], area: 7, exp: 16, rating: 4.7, video: 600, chamber: 900, follow: 500, days: [0, 2, 4, 5], time: ["সন্ধ্যা ৬টা থেকে রাত ৯টা", "6 pm to 9 pm"], next: ["আজ সন্ধ্যা ৬:৩০", "Today 6:30 pm"], phone: "01000-000120" },
  { id: "d11", name: ["ডা. জান্নাতুল ফেরদৌস", "Dr. Jannatul Ferdous"], deg: "MBBS, DO (Eye)", spec: "eye", hosp: ["আলো চক্ষু হাসপাতাল", "Alo Eye Hospital"], area: 3, exp: 9, rating: 4.6, female: true, chamber: 800, follow: 500, days: [0, 1, 3], time: ["সকাল ১০টা থেকে দুপুর ২টা", "10 am to 2 pm"], next: ["কাল সকাল ১০টা", "Tomorrow 10 am"], phone: "01000-000121" },
  { id: "d12", name: ["ডা. সুব্রত সাহা", "Dr. Subrata Saha"], deg: "MBBS, D-Card", spec: "heart", hosp: ["শান্তি মেডিকেল সেন্টার", "Shanti Medical Centre"], area: 0, exp: 13, rating: 4.5, video: 800, audio: 600, chamber: 1200, follow: 800, days: [1, 2, 4], time: ["বিকাল ৫টা থেকে রাত ৯টা", "5 pm to 9 pm"], next: ["আজ রাত ৮টা", "Today 8 pm"], phone: "01000-000122" },
  { id: "d13", name: ["ডা. নাজমা বেগম", "Dr. Nazma Begum"], deg: "MBBS, DGO (Gynae)", spec: "gynae", hosp: ["যাত্রাবাড়ী মাতৃসদন", "Jatrabari Matri Sadan"], area: 7, exp: 20, rating: 4.8, female: true, audio: 400, chamber: 700, follow: 400, days: [0, 1, 2, 3, 4, 5], time: ["সকাল ৯টা থেকে দুপুর ১টা", "9 am to 1 pm"], next: ["কাল সকাল ৯টা", "Tomorrow 9 am"], phone: "01000-000123" },
  { id: "d14", name: ["ডা. ইমরান হোসেন", "Dr. Imran Hossain"], deg: "MBBS, CCD (Diabetes)", spec: "diabetes", hosp: ["বাড্ডা জেনারেল হাসপাতাল", "Badda General Hospital"], area: 5, exp: 6, rating: 4.3, video: 400, audio: 300, chamber: 500, follow: 300, days: [0, 1, 2, 3, 4, 5, 6], time: ["সন্ধ্যা ৭টা থেকে রাত ১০টা", "7 pm to 10 pm"], online: true, next: ["এখন অনলাইন", "Online now"], phone: "01000-000124" },
  { id: "d15", name: ["ডা. রুবিনা ইয়াসমিন", "Dr. Rubina Yasmin"], deg: "MBBS, MD (Dermatology)", spec: "skin", hosp: ["উত্তরা কেয়ার হাসপাতাল", "Uttara Care Hospital"], area: 2, exp: 12, rating: 4.7, female: true, video: 800, chamber: 1200, follow: 700, days: [0, 3, 5], time: ["বিকাল ৪টা থেকে সন্ধ্যা ৭টা", "4 pm to 7 pm"], next: ["শনিবার বিকাল ৪টা", "Saturday 4 pm"], phone: "01000-000125" },
  { id: "d16", name: ["ডা. অনুপ কুমার পাল", "Dr. Anup Kumar Pal"], deg: "MBBS, MS (Orthopaedics)", spec: "ortho", hosp: ["সিটি হেলথ পয়েন্ট", "City Health Point"], area: 6, exp: 22, rating: 4.8, audio: 500, chamber: 1000, follow: 600, days: [1, 3, 4], time: ["সন্ধ্যা ৬টা থেকে রাত ৯টা", "6 pm to 9 pm"], next: ["কাল সন্ধ্যা ৬টা", "Tomorrow 6 pm"], phone: "01000-000126" },
  { id: "d17", name: ["ডা. মাহবুব আলম", "Dr. Mahbub Alam"], deg: "MBBS, MD (Neurology)", spec: "neuro", hosp: ["সেবা নিউরো হাসপাতাল", "Sheba Neuro Hospital"], area: 0, exp: 17, rating: 4.9, video: 1000, chamber: 1500, follow: 1000, days: [0, 2, 4], time: ["বিকাল ৫টা থেকে রাত ৯টা", "5 pm to 9 pm"], next: ["আজ রাত ৮টা", "Today 8 pm"], phone: "01000-000127" },
  { id: "d18", name: ["ডা. শিরিন আক্তার", "Dr. Shirin Akter"], deg: "MBBS, FCPS (Neurology)", spec: "neuro", hosp: ["নিরাময় হাসপাতাল", "Niramoy Hospital"], area: 1, exp: 10, rating: 4.7, female: true, video: 800, audio: 600, chamber: 1200, follow: 800, days: [1, 3, 5], time: ["বিকাল ৪টা থেকে রাত ৮টা", "4 pm to 8 pm"], online: true, next: ["এখন অনলাইন", "Online now"], phone: "01000-000128" },
];

/* ---------------- Mental health ---------------- */
export type Psych = {
  id: string; name: L; role: "clinical" | "counsel" | "psychiatrist"; org: L; area: number; female?: boolean; focus: L[];
  video?: number; audio?: number; chamber?: number; days: number[]; time: L; phone: string; langs: L;
};
export const PSYCH_ROLE: Record<Psych["role"], L> = {
  clinical: ["ক্লিনিক্যাল সাইকোলজিস্ট", "Clinical psychologist"],
  counsel: ["কাউন্সেলিং সাইকোলজিস্ট", "Counselling psychologist"],
  psychiatrist: ["সাইকিয়াট্রিস্ট (ডাক্তার)", "Psychiatrist (doctor)"],
};
const F = {
  anx: ["দুশ্চিন্তা", "Anxiety"] as L, dep: ["বিষণ্ণতা", "Depression"] as L, stress: ["মানসিক চাপ", "Stress"] as L, child: ["শিশু ও কিশোর", "Children & teens"] as L,
  couple: ["দাম্পত্য ও পরিবার", "Couples & family"] as L, add: ["নেশা থেকে মুক্তি", "Addiction"] as L, trauma: ["ট্রমা", "Trauma"] as L, sleep: ["ঘুমের সমস্যা", "Sleep"] as L,
  mother: ["প্রসব পরবর্তী মন খারাপ", "After-birth low mood"] as L,
};
export const PSYCHS: Psych[] = [
  { id: "p1", name: ["সাদিয়া রহমান", "Sadia Rahman"], role: "clinical", org: ["মনের যত্ন সেন্টার", "Moner Jotno Centre"], area: 1, female: true, focus: [F.anx, F.dep, F.trauma], video: 1200, audio: 1000, chamber: 1500, days: [0, 1, 3], time: ["বিকাল ৩টা থেকে রাত ৮টা", "3 pm to 8 pm"], phone: "01000-000201", langs: ["বাংলা, English", "Bangla, English"] },
  { id: "p2", name: ["তানভীর আহমেদ", "Tanvir Ahmed"], role: "counsel", org: ["শান্তি মেডিকেল সেন্টার", "Shanti Medical Centre"], area: 0, focus: [F.stress, F.couple, F.sleep], video: 800, audio: 600, chamber: 1000, days: [0, 2, 4], time: ["সন্ধ্যা ৬টা থেকে রাত ৯টা", "6 pm to 9 pm"], phone: "01000-000202", langs: ["বাংলা", "Bangla"] },
  { id: "p3", name: ["ডা. শাহানা পারভীন", "Dr. Shahana Parvin"], role: "psychiatrist", org: ["নিরাময় হাসপাতাল", "Niramoy Hospital"], area: 1, female: true, focus: [F.dep, F.add, F.sleep], video: 1500, chamber: 2000, days: [1, 3], time: ["বিকাল ৫টা থেকে রাত ৯টা", "5 pm to 9 pm"], phone: "01000-000203", langs: ["বাংলা, English", "Bangla, English"] },
  { id: "p4", name: ["নাফিসা হক", "Nafisa Haque"], role: "clinical", org: ["আলো কাউন্সেলিং", "Alo Counselling"], area: 2, female: true, focus: [F.child, F.anx], video: 1000, audio: 800, chamber: 1200, days: [0, 1, 2, 3, 4], time: ["সকাল ১০টা থেকে দুপুর ২টা", "10 am to 2 pm"], phone: "01000-000204", langs: ["বাংলা, English", "Bangla, English"] },
  { id: "p5", name: ["মাহফুজ করিম", "Mahfuz Karim"], role: "counsel", org: ["অনলাইন সেশন", "Online sessions"], area: 4, focus: [F.stress, F.anx, F.add], video: 600, audio: 500, days: [0, 1, 2, 3, 4, 5, 6], time: ["রাত ৮টা থেকে ১১টা", "8 pm to 11 pm"], phone: "01000-000205", langs: ["বাংলা", "Bangla"] },
  { id: "p6", name: ["রেহানা খাতুন", "Rehana Khatun"], role: "clinical", org: ["মা ও শিশু কেয়ার", "Maa O Shishu Care"], area: 0, female: true, focus: [F.mother, F.dep, F.couple], audio: 700, chamber: 1000, days: [0, 2, 5], time: ["বিকাল ৩টা থেকে সন্ধ্যা ৬টা", "3 pm to 6 pm"], phone: "01000-000206", langs: ["বাংলা", "Bangla"] },
  { id: "p7", name: ["ডা. ফয়সাল মাহমুদ", "Dr. Faisal Mahmud"], role: "psychiatrist", org: ["সিটি হেলথ পয়েন্ট", "City Health Point"], area: 6, focus: [F.dep, F.anx, F.add], audio: 1000, chamber: 1500, days: [0, 2, 4], time: ["সন্ধ্যা ৬টা থেকে রাত ৯টা", "6 pm to 9 pm"], phone: "01000-000207", langs: ["বাংলা", "Bangla"] },
  { id: "p8", name: ["ইশরাত জাহান", "Ishrat Jahan"], role: "counsel", org: ["বাড্ডা ওয়েলবিং", "Badda Wellbeing"], area: 5, female: true, focus: [F.child, F.stress, F.trauma], video: 700, audio: 500, chamber: 900, days: [1, 2, 4, 5], time: ["বিকাল ৪টা থেকে রাত ৮টা", "4 pm to 8 pm"], phone: "01000-000208", langs: ["বাংলা, English", "Bangla, English"] },
];

/* ---------------- Home lab test ---------------- */
export const TESTS: { id: string; l: L; note?: L }[] = [
  { id: "cbc", l: ["CBC (রক্তের সাধারণ পরীক্ষা)", "CBC (complete blood count)"] },
  { id: "ns1", l: ["ডেঙ্গু NS1", "Dengue NS1"], note: ["জ্বরের ১ম থেকে ৫ম দিনে", "Fever day 1 to 5"] },
  { id: "fbs", l: ["সুগার (খালি পেটে)", "Fasting blood sugar"], note: ["৮ ঘণ্টা না খেয়ে", "8 hours fasting"] },
  { id: "hba1c", l: ["HbA1c (৩ মাসের সুগার)", "HbA1c (3-month sugar)"] },
  { id: "lipid", l: ["লিপিড প্রোফাইল (কোলেস্টেরল)", "Lipid profile (cholesterol)"], note: ["১০ থেকে ১২ ঘণ্টা না খেয়ে", "10 to 12 hours fasting"] },
  { id: "creat", l: ["ক্রিয়েটিনিন (কিডনি)", "Creatinine (kidney)"] },
  { id: "sgpt", l: ["SGPT (লিভার)", "SGPT (liver)"] },
  { id: "tsh", l: ["TSH (থাইরয়েড)", "TSH (thyroid)"] },
  { id: "urine", l: ["প্রস্রাব পরীক্ষা (Urine R/E)", "Urine R/E"] },
  { id: "hbsag", l: ["HBsAg (হেপাটাইটিস বি)", "HBsAg (hepatitis B)"] },
  { id: "culture", l: ["ব্লাড কালচার (টাইফয়েড)", "Blood culture (typhoid)"] },
  { id: "vitd", l: ["ভিটামিন ডি", "Vitamin D"] },
];
export type Lab = { id: string; name: L; kind: "hospital" | "lab"; areas: number[]; fee: number; rating: number; report: L; hours: L; pay: Pay[]; phone: string; price: Record<string, number> };
export const LABS: Lab[] = [
  { id: "l1", name: ["শান্তি ডায়াগনস্টিক", "Shanti Diagnostic"], kind: "lab", areas: [0, 3, 2], fee: 200, rating: 4.7, report: ["২৪ ঘণ্টায়, অ্যাপে", "In 24 h, in the app"], hours: ["সকাল ৭টা থেকে রাত ৯টা", "7 am to 9 pm"], pay: ["bKash", "Nagad", "Card", "COD"], phone: "01000-000301", price: { cbc: 400, ns1: 300, fbs: 150, hba1c: 1000, lipid: 900, creat: 350, sgpt: 350, tsh: 800, urine: 200, hbsag: 450, culture: 1100, vitd: 2500 } },
  { id: "l2", name: ["নিরাময় হাসপাতাল ল্যাব", "Niramoy Hospital Lab"], kind: "hospital", areas: [1, 3, 4], fee: 300, rating: 4.8, report: ["১২ থেকে ২৪ ঘণ্টা", "12 to 24 h"], hours: ["২৪ ঘণ্টা", "24 hours"], pay: ["bKash", "Nagad", "Rocket", "Card"], phone: "01000-000302", price: { cbc: 450, ns1: 350, fbs: 180, hba1c: 1100, lipid: 1000, creat: 400, sgpt: 400, tsh: 900, urine: 250, hbsag: 500, culture: 1200, vitd: 2800 } },
  { id: "l3", name: ["পপুলার হোম ল্যাব", "Popular Home Lab"], kind: "lab", areas: [0, 1, 2, 3, 4, 5, 6, 7], fee: 250, rating: 4.5, report: ["২৪ ঘণ্টায়, ইমেইলে", "In 24 h, by email"], hours: ["সকাল ৬টা থেকে রাত ১০টা", "6 am to 10 pm"], pay: ["bKash", "Nagad", "Rocket", "COD"], phone: "01000-000303", price: { cbc: 380, ns1: 300, fbs: 140, hba1c: 950, lipid: 850, creat: 330, sgpt: 330, tsh: 750, urine: 180, hbsag: 420, vitd: 2400 } },
  { id: "l4", name: ["উত্তরা কেয়ার হাসপাতাল", "Uttara Care Hospital"], kind: "hospital", areas: [2, 5], fee: 300, rating: 4.6, report: ["২৪ ঘণ্টায়", "In 24 h"], hours: ["সকাল ৮টা থেকে রাত ৮টা", "8 am to 8 pm"], pay: ["bKash", "Card", "COD"], phone: "01000-000304", price: { cbc: 420, ns1: 320, fbs: 160, hba1c: 1050, lipid: 950, creat: 380, sgpt: 380, tsh: 850, urine: 220, hbsag: 480, culture: 1150 } },
  { id: "l5", name: ["সিটি হেলথ ল্যাব", "City Health Lab"], kind: "lab", areas: [6, 7, 1], fee: 150, rating: 4.3, report: ["৩৬ ঘণ্টায়", "In 36 h"], hours: ["সকাল ৭টা থেকে সন্ধ্যা ৭টা", "7 am to 7 pm"], pay: ["bKash", "Nagad", "COD"], phone: "01000-000305", price: { cbc: 350, ns1: 280, fbs: 120, hba1c: 900, lipid: 800, creat: 300, sgpt: 300, urine: 150, hbsag: 400 } },
  { id: "l6", name: ["বাড্ডা জেনারেল হাসপাতাল", "Badda General Hospital"], kind: "hospital", areas: [5, 4], fee: 250, rating: 4.4, report: ["২৪ ঘণ্টায়", "In 24 h"], hours: ["২৪ ঘণ্টা", "24 hours"], pay: ["bKash", "Nagad", "Rocket", "Card", "COD"], phone: "01000-000306", price: { cbc: 400, ns1: 320, fbs: 150, hba1c: 1000, lipid: 900, creat: 350, sgpt: 350, tsh: 800, urine: 200, hbsag: 450, culture: 1100, vitd: 2600 } },
];

/* ---------------- Medicine delivery ---------------- */
export type Pharmacy = { id: string; name: L; area: number; eta: L; fee: number; pay: Pay[]; open: L };
export const PHARMACIES: Pharmacy[] = [
  { id: "ph1", name: ["সেবা ফার্মেসি", "Seba Pharmacy"], area: 0, eta: ["৪৫ মিনিট", "45 min"], fee: 40, pay: ["bKash", "Nagad", "COD"], open: ["২৪ ঘণ্টা", "24 hours"] },
  { id: "ph2", name: ["আরোগ্য ড্রাগ হাউস", "Arogya Drug House"], area: 1, eta: ["১ ঘণ্টা", "1 hour"], fee: 50, pay: ["bKash", "Nagad", "Rocket", "Card", "COD"], open: ["সকাল ৮টা থেকে রাত ১২টা", "8 am to 12 midnight"] },
  { id: "ph3", name: ["জীবন ফার্মা", "Jibon Pharma"], area: 2, eta: ["১ ঘণ্টা", "1 hour"], fee: 40, pay: ["bKash", "COD"], open: ["সকাল ৯টা থেকে রাত ১১টা", "9 am to 11 pm"] },
  { id: "ph4", name: ["নিউ মডেল ফার্মেসি", "New Model Pharmacy"], area: 3, eta: ["৩০ মিনিট", "30 min"], fee: 30, pay: ["bKash", "Nagad", "COD"], open: ["২৪ ঘণ্টা", "24 hours"] },
  { id: "ph5", name: ["হেলথ প্লাস অনলাইন", "Health Plus Online"], area: 4, eta: ["আজই, ৩ ঘণ্টায়", "Today, in 3 hours"], fee: 60, pay: ["bKash", "Nagad", "Rocket", "Card", "COD"], open: ["অনলাইন, ২৪ ঘণ্টা", "Online, 24 hours"] },
];
export type MedCat = "fever" | "stomach" | "bp" | "sugar" | "allergy" | "breath" | "abx" | "vit" | "mother";
export const MED_CATS: { id: MedCat | "all"; l: L; icon: string }[] = [
  { id: "all", l: ["সব", "All"], icon: "grid" },
  { id: "fever", l: ["জ্বর ও ব্যথা", "Fever & pain"], icon: "heat" },
  { id: "stomach", l: ["পেট", "Stomach"], icon: "food" },
  { id: "bp", l: ["প্রেশার ও হার্ট", "BP & heart"], icon: "heart" },
  { id: "sugar", l: ["ডায়াবেটিস", "Diabetes"], icon: "droplet" },
  { id: "allergy", l: ["এলার্জি", "Allergy"], icon: "wind" },
  { id: "breath", l: ["হাঁপানি", "Asthma"], icon: "waves" },
  { id: "abx", l: ["অ্যান্টিবায়োটিক", "Antibiotics"], icon: "shield" },
  { id: "vit", l: ["ভিটামিন", "Vitamins"], icon: "apple" },
  { id: "mother", l: ["মা ও শিশু", "Mother & baby"], icon: "baby" },
];
export type Med = { id: string; name: L; strength: string; form: L; pack: L; cat: MedCat; use: L; rx?: boolean; cold?: boolean; price: Record<string, number | null> };
export const MEDS: Med[] = [
  { id: "m1", name: ["প্যারাসিটামল", "Paracetamol"], strength: "500 mg", form: ["ট্যাবলেট", "Tablet"], pack: ["১০টির পাতা", "Strip of 10"], cat: "fever", use: ["জ্বর ও ব্যথা", "Fever and pain"], price: { ph1: 12, ph2: 12, ph3: 12, ph4: 11, ph5: 12 } },
  { id: "m2", name: ["প্যারাসিটামল সিরাপ", "Paracetamol syrup"], strength: "120 mg/5 ml", form: ["সিরাপ", "Syrup"], pack: ["৬০ মিলি বোতল", "60 ml bottle"], cat: "fever", use: ["শিশুর জ্বর", "Child fever"], price: { ph1: 35, ph2: 35, ph3: null, ph4: 34, ph5: 35 } },
  { id: "m3", name: ["ওরস্যালাইন", "Oral saline (ORS)"], strength: "", form: ["প্যাকেট", "Sachet"], pack: ["১টি প্যাকেট", "1 sachet"], cat: "stomach", use: ["পাতলা পায়খানা, পানিশূন্যতা", "Diarrhoea, dehydration"], price: { ph1: 6, ph2: 6, ph3: 6, ph4: 6, ph5: 7 } },
  { id: "m4", name: ["জিংক", "Zinc"], strength: "20 mg", form: ["ট্যাবলেট", "Tablet"], pack: ["১০টির পাতা", "Strip of 10"], cat: "stomach", use: ["শিশুর ডায়রিয়ায় ORS এর সাথে", "With ORS for child diarrhoea"], price: { ph1: 30, ph2: 32, ph3: 30, ph4: null, ph5: 32 } },
  { id: "m5", name: ["ওমিপ্রাজল", "Omeprazole"], strength: "20 mg", form: ["ক্যাপসুল", "Capsule"], pack: ["১০টির পাতা", "Strip of 10"], cat: "stomach", use: ["গ্যাস্ট্রিক, বুক জ্বালা", "Acidity, heartburn"], price: { ph1: 60, ph2: 60, ph3: 58, ph4: 60, ph5: 62 } },
  { id: "m6", name: ["অ্যামলোডিপিন", "Amlodipine"], strength: "5 mg", form: ["ট্যাবলেট", "Tablet"], pack: ["১০টির পাতা", "Strip of 10"], cat: "bp", use: ["উচ্চ রক্তচাপ", "High blood pressure"], rx: true, price: { ph1: 50, ph2: 50, ph3: 48, ph4: 50, ph5: 52 } },
  { id: "m7", name: ["লোসারটান", "Losartan"], strength: "50 mg", form: ["ট্যাবলেট", "Tablet"], pack: ["১০টির পাতা", "Strip of 10"], cat: "bp", use: ["উচ্চ রক্তচাপ", "High blood pressure"], rx: true, price: { ph1: 80, ph2: 80, ph3: null, ph4: 78, ph5: 82 } },
  { id: "m8", name: ["মেটফরমিন", "Metformin"], strength: "500 mg", form: ["ট্যাবলেট", "Tablet"], pack: ["১০টির পাতা", "Strip of 10"], cat: "sugar", use: ["টাইপ ২ ডায়াবেটিস", "Type 2 diabetes"], rx: true, price: { ph1: 40, ph2: 40, ph3: 40, ph4: 38, ph5: 42 } },
  { id: "m9", name: ["ইনসুলিন পেন", "Insulin pen"], strength: "100 IU/ml", form: ["পেন", "Pen"], pack: ["১টি পেন", "1 pen"], cat: "sugar", use: ["ডায়াবেটিস, ঠান্ডায় রাখতে হয়", "Diabetes, keep cold"], rx: true, cold: true, price: { ph1: 750, ph2: 760, ph3: null, ph4: null, ph5: 740 } },
  { id: "m10", name: ["সেটিরিজিন", "Cetirizine"], strength: "10 mg", form: ["ট্যাবলেট", "Tablet"], pack: ["১০টির পাতা", "Strip of 10"], cat: "allergy", use: ["এলার্জি, সর্দি", "Allergy, runny nose"], price: { ph1: 30, ph2: 30, ph3: 28, ph4: 30, ph5: 30 } },
  { id: "m11", name: ["সালবিউটামল ইনহেলার", "Salbutamol inhaler"], strength: "100 mcg", form: ["ইনহেলার", "Inhaler"], pack: ["২০০ পাফ", "200 puffs"], cat: "breath", use: ["হাঁপানির টান", "Asthma attack relief"], rx: true, price: { ph1: 250, ph2: 260, ph3: 250, ph4: null, ph5: 255 } },
  { id: "m12", name: ["অ্যাজিথ্রোমাইসিন", "Azithromycin"], strength: "500 mg", form: ["ট্যাবলেট", "Tablet"], pack: ["৩টির পাতা", "Strip of 3"], cat: "abx", use: ["শুধু ডাক্তারের প্রেসক্রিপশনে", "Only with a doctor's prescription"], rx: true, price: { ph1: 105, ph2: 105, ph3: 100, ph4: 105, ph5: 108 } },
  { id: "m13", name: ["ক্যালসিয়াম + ভিটামিন ডি", "Calcium + vitamin D"], strength: "500 mg + 200 IU", form: ["ট্যাবলেট", "Tablet"], pack: ["১৫টির পাতা", "Strip of 15"], cat: "vit", use: ["হাড় মজবুত, গর্ভাবস্থায়", "Bones, pregnancy"], price: { ph1: 120, ph2: 125, ph3: 120, ph4: 118, ph5: 125 } },
  { id: "m14", name: ["আয়রন + ফলিক অ্যাসিড", "Iron + folic acid"], strength: "", form: ["ক্যাপসুল", "Capsule"], pack: ["১০টির পাতা", "Strip of 10"], cat: "mother", use: ["গর্ভাবস্থায় রক্তস্বল্পতা রোধে", "Prevents anaemia in pregnancy"], price: { ph1: 40, ph2: 42, ph3: 40, ph4: 40, ph5: 45 } },
  { id: "m15", name: ["মন্টেলুকাস্ট", "Montelukast"], strength: "10 mg", form: ["ট্যাবলেট", "Tablet"], pack: ["১০টির পাতা", "Strip of 10"], cat: "allergy", use: ["এলার্জি ও হাঁপানি প্রতিরোধ", "Allergy and asthma prevention"], rx: true, price: { ph1: 160, ph2: 160, ph3: 155, ph4: null, ph5: 165 } },
];

/* ---------------- Ambulance ---------------- */
export type AmbType = "ac" | "nonac" | "icu" | "freezer";
export const AMB_TYPES: { id: AmbType | "all"; l: L }[] = [
  { id: "all", l: ["সব", "All"] }, { id: "ac", l: ["এসি", "AC"] }, { id: "nonac", l: ["নন-এসি", "Non-AC"] }, { id: "icu", l: ["আইসিইউ", "ICU"] }, { id: "freezer", l: ["ফ্রিজার ভ্যান", "Freezer van"] },
];
export type Amb = { id: string; name: L; type: AmbType; km: number; eta: number; base: number; perKm: number; o2: boolean; driver: L; phone: string; plate: string };
export const AMBS: Amb[] = [
  { id: "a1", name: ["সেবা অ্যাম্বুলেন্স সার্ভিস", "Seba Ambulance Service"], type: "ac", km: 1.2, eta: 8, base: 1500, perKm: 60, o2: true, driver: ["আব্দুল করিম", "Abdul Karim"], phone: "01000-000401", plate: "ঢাকা মেট্রো ছ ১১-০০০১" },
  { id: "a2", name: ["নিরাময় হাসপাতাল অ্যাম্বুলেন্স", "Niramoy Hospital Ambulance"], type: "icu", km: 2.8, eta: 14, base: 6000, perKm: 150, o2: true, driver: ["মো. জসিম", "Md. Jasim"], phone: "01000-000402", plate: "ঢাকা মেট্রো ছ ১১-০০০২" },
  { id: "a3", name: ["মিরপুর রোগী সেবা", "Mirpur Rogi Seba"], type: "nonac", km: 0.9, eta: 6, base: 800, perKm: 40, o2: true, driver: ["শহিদুল ইসলাম", "Shahidul Islam"], phone: "01000-000403", plate: "ঢাকা মেট্রো ছ ১১-০০০৩" },
  { id: "a4", name: ["লাইফ লাইন অ্যাম্বুলেন্স", "Life Line Ambulance"], type: "ac", km: 3.5, eta: 18, base: 1800, perKm: 70, o2: true, driver: ["রবিউল হক", "Rabiul Haque"], phone: "01000-000404", plate: "ঢাকা মেট্রো ছ ১১-০০০৪" },
  { id: "a5", name: ["আল-আমিন অ্যাম্বুলেন্স", "Al-Amin Ambulance"], type: "nonac", km: 4.1, eta: 20, base: 700, perKm: 35, o2: false, driver: ["নুরুল আমিন", "Nurul Amin"], phone: "01000-000405", plate: "ঢাকা মেট্রো ছ ১১-০০০৫" },
  { id: "a6", name: ["কেয়ার আইসিইউ অ্যাম্বুলেন্স", "Care ICU Ambulance"], type: "icu", km: 5.6, eta: 25, base: 7000, perKm: 160, o2: true, driver: ["মাসুদ রানা", "Masud Rana"], phone: "01000-000406", plate: "ঢাকা মেট্রো ছ ১১-০০০৬" },
  { id: "a7", name: ["শেষ যাত্রা ফ্রিজার ভ্যান", "Shesh Jatra Freezer Van"], type: "freezer", km: 3.0, eta: 22, base: 3000, perKm: 80, o2: false, driver: ["হারুন মিয়া", "Harun Mia"], phone: "01000-000407", plate: "ঢাকা মেট্রো ছ ১১-০০০৭" },
];

/* ---------------- Community clinics ---------------- */
export const UPAZILAS: L[] = [["সাভার, ঢাকা", "Savar, Dhaka"], ["কালিয়াকৈর, গাজীপুর", "Kaliakair, Gazipur"], ["কেরানীগঞ্জ, ঢাকা", "Keraniganj, Dhaka"], ["রূপগঞ্জ, নারায়ণগঞ্জ", "Rupganj, Narayanganj"]];
export type Clinic = { id: string; name: L; union: L; up: number; km: number; chcp: L; phone: string; epiDay: number; extra: L[] };
export const CLINICS: Clinic[] = [
  { id: "c1", name: ["বনগাঁও কমিউনিটি ক্লিনিক", "Bongaon Community Clinic"], union: ["বনগাঁও ইউনিয়ন", "Bongaon Union"], up: 0, km: 0.8, chcp: ["শিরিন আক্তার", "Shirin Akter"], phone: "01000-000501", epiDay: 3, extra: [["প্রতি বৃহস্পতিবার স্বাস্থ্য শিক্ষা সভা", "Health talk every Thursday"], ["বৃহস্পতিবার স্যাটেলাইট ক্লিনিক", "Satellite clinic on Thursday"]] },
  { id: "c2", name: ["আশুলিয়া পূর্ব কমিউনিটি ক্লিনিক", "Ashulia East Community Clinic"], union: ["আশুলিয়া ইউনিয়ন", "Ashulia Union"], up: 0, km: 2.1, chcp: ["মো. রাশেদুল ইসলাম", "Md. Rashedul Islam"], phone: "01000-000502", epiDay: 2, extra: [["গার্মেন্টস কর্মীদের জন্য সন্ধ্যায় পরামর্শ (মাসে ২ দিন)", "Evening advice for garment workers (2 days a month)"]] },
  { id: "c3", name: ["তেঁতুলঝোড়া কমিউনিটি ক্লিনিক", "Tetuljhora Community Clinic"], union: ["তেঁতুলঝোড়া ইউনিয়ন", "Tetuljhora Union"], up: 0, km: 3.4, chcp: ["নাসরিন সুলতানা", "Nasrin Sultana"], phone: "01000-000503", epiDay: 1, extra: [] },
  { id: "c4", name: ["মৌচাক কমিউনিটি ক্লিনিক", "Mouchak Community Clinic"], union: ["মৌচাক ইউনিয়ন", "Mouchak Union"], up: 1, km: 1.5, chcp: ["সুমাইয়া খাতুন", "Sumaiya Khatun"], phone: "01000-000504", epiDay: 2, extra: [["গর্ভবতী মায়েদের ওজন ও প্রেশার মাপা", "Weight and BP checks for pregnant women"]] },
  { id: "c5", name: ["চন্দ্রা কমিউনিটি ক্লিনিক", "Chandra Community Clinic"], union: ["আটাবহ ইউনিয়ন", "Atabaha Union"], up: 1, km: 2.7, chcp: ["মো. আলমগীর হোসেন", "Md. Alamgir Hossain"], phone: "01000-000505", epiDay: 4, extra: [] },
  { id: "c6", name: ["জিনজিরা কমিউনিটি ক্লিনিক", "Zinzira Community Clinic"], union: ["জিনজিরা ইউনিয়ন", "Zinzira Union"], up: 2, km: 1.1, chcp: ["রোকসানা পারভীন", "Roksana Parvin"], phone: "01000-000506", epiDay: 3, extra: [["ডায়াবেটিস ও প্রেশার স্ক্রিনিং", "Diabetes and BP screening"]] },
  { id: "c7", name: ["কলাতিয়া কমিউনিটি ক্লিনিক", "Kalatia Community Clinic"], union: ["কলাতিয়া ইউনিয়ন", "Kalatia Union"], up: 2, km: 3.9, chcp: ["মো. জাহিদ হাসান", "Md. Zahid Hasan"], phone: "01000-000507", epiDay: 1, extra: [] },
  { id: "c8", name: ["কাঞ্চন কমিউনিটি ক্লিনিক", "Kanchan Community Clinic"], union: ["কাঞ্চন ইউনিয়ন", "Kanchan Union"], up: 3, km: 1.9, chcp: ["তাহমিনা বেগম", "Tahmina Begum"], phone: "01000-000508", epiDay: 2, extra: [["বাল্যবিবাহ ও পুষ্টি বিষয়ে কিশোরী সভা", "Teen girls' meeting on child marriage and nutrition"]] },
  { id: "c9", name: ["তারাবো কমিউনিটি ক্লিনিক", "Tarabo Community Clinic"], union: ["তারাবো পৌরসভা", "Tarabo Municipality"], up: 3, km: 3.2, chcp: ["মো. শফিকুল ইসলাম", "Md. Shafiqul Islam"], phone: "01000-000509", epiDay: 3, extra: [] },
];
export const UHC: L[] = [["সাভার উপজেলা স্বাস্থ্য কমপ্লেক্স", "Savar Upazila Health Complex"], ["কালিয়াকৈর উপজেলা স্বাস্থ্য কমপ্লেক্স", "Kaliakair Upazila Health Complex"], ["কেরানীগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স", "Keraniganj Upazila Health Complex"], ["রূপগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স", "Rupganj Upazila Health Complex"]];

/* ---------------- Emergency burn units (division index matches LOCS in lib/location.ts) ---------------- */
export type BurnUnit = {
  id: string; name: L; div: number; govt: boolean; km: number; ward: [number, number]; icu: [number, number]; hdu: [number, number];
  kids: boolean; plastic: boolean; cost: L; phone: string; place: L;
};
export const BURN_UNITS: BurnUnit[] = [
  { id: "b1", name: ["বুড়িগঙ্গা বার্ন ইনস্টিটিউট", "Buriganga Burn Institute"], div: 0, govt: true, km: 4.2, ward: [6, 300], icu: [1, 20], hdu: [2, 30], kids: true, plastic: true, cost: ["সরকারি, বেড ও চিকিৎসা প্রায় ফ্রি", "Government, bed and care mostly free"], phone: "01000-000601", place: ["লালবাগ, ঢাকা", "Lalbagh, Dhaka"] },
  { id: "b2", name: ["নিরাময় হাসপাতাল বার্ন ইউনিট", "Niramoy Hospital Burn Unit"], div: 0, govt: false, km: 2.6, ward: [3, 24], icu: [0, 6], hdu: [1, 8], kids: true, plastic: true, cost: ["বেড ৳৬,০০০ থেকে, আইসিইউ ৳৩৫,০০০ থেকে / দিন", "Bed from Tk 6,000, ICU from Tk 35,000 / day"], phone: "01000-000602", place: ["ধানমন্ডি, ঢাকা", "Dhanmondi, Dhaka"] },
  { id: "b3", name: ["শান্তি মেডিকেল বার্ন ওয়ার্ড", "Shanti Medical Burn Ward"], div: 0, govt: false, km: 1.4, ward: [2, 12], icu: [1, 4], hdu: [0, 4], kids: false, plastic: true, cost: ["বেড ৳৪,৫০০ থেকে / দিন", "Bed from Tk 4,500 / day"], phone: "01000-000603", place: ["মিরপুর, ঢাকা", "Mirpur, Dhaka"] },
  { id: "b4", name: ["চট্টলা বার্ন কেয়ার সেন্টার", "Chottola Burn Care Centre"], div: 1, govt: true, km: 3.1, ward: [9, 80], icu: [2, 8], hdu: [3, 10], kids: true, plastic: true, cost: ["সরকারি, খরচ খুব কম", "Government, very low cost"], phone: "01000-000604", place: ["পাঁচলাইশ, চট্টগ্রাম", "Panchlaish, Chattogram"] },
  { id: "b5", name: ["পদ্মা বার্ন সেন্টার", "Padma Burn Centre"], div: 2, govt: true, km: 2.4, ward: [5, 50], icu: [0, 6], hdu: [2, 8], kids: true, plastic: false, cost: ["সরকারি, খরচ খুব কম", "Government, very low cost"], phone: "01000-000605", place: ["লক্ষ্মীপুর, রাজশাহী", "Laxmipur, Rajshahi"] },
  { id: "b6", name: ["রূপসা মেডিকেল বার্ন ওয়ার্ড", "Rupsha Medical Burn Ward"], div: 3, govt: true, km: 5.0, ward: [4, 40], icu: [1, 4], hdu: [1, 6], kids: true, plastic: false, cost: ["সরকারি, খরচ খুব কম", "Government, very low cost"], phone: "01000-000606", place: ["সোনাডাঙ্গা, খুলনা", "Sonadanga, Khulna"] },
  { id: "b7", name: ["সুরমা হাসপাতাল বার্ন ইউনিট", "Surma Hospital Burn Unit"], div: 4, govt: false, km: 3.7, ward: [2, 16], icu: [1, 4], hdu: [0, 4], kids: true, plastic: true, cost: ["বেড ৳৫,০০০ থেকে / দিন", "Bed from Tk 5,000 / day"], phone: "01000-000607", place: ["জিন্দাবাজার, সিলেট", "Zindabazar, Sylhet"] },
  { id: "b8", name: ["কীর্তনখোলা বার্ন ওয়ার্ড", "Kirtankhola Burn Ward"], div: 5, govt: true, km: 2.9, ward: [3, 30], icu: [0, 2], hdu: [1, 4], kids: true, plastic: false, cost: ["সরকারি, খরচ খুব কম", "Government, very low cost"], phone: "01000-000608", place: ["বান্দ রোড, বরিশাল", "Band Road, Barishal"] },
  { id: "b9", name: ["তিস্তা বার্ন ইউনিট", "Teesta Burn Unit"], div: 6, govt: true, km: 3.3, ward: [6, 40], icu: [1, 4], hdu: [2, 6], kids: true, plastic: false, cost: ["সরকারি, খরচ খুব কম", "Government, very low cost"], phone: "01000-000609", place: ["ধাপ, রংপুর", "Dhap, Rangpur"] },
  { id: "b10", name: ["ব্রহ্মপুত্র বার্ন সেন্টার", "Brahmaputra Burn Centre"], div: 7, govt: true, km: 2.2, ward: [4, 36], icu: [0, 4], hdu: [1, 4], kids: true, plastic: false, cost: ["সরকারি, খরচ খুব কম", "Government, very low cost"], phone: "01000-000610", place: ["চরপাড়া, ময়মনসিংহ", "Charpara, Mymensingh"] },
];
export type BurnDoc = { id: string; name: L; deg: string; unit: string; days: number[]; time: L; onCall?: boolean; kids?: boolean; phone: string; female?: boolean };
export const BURN_DOCS: BurnDoc[] = [
  { id: "bd1", name: ["অধ্যাপক ডা. হাসান মাহমুদ", "Prof. Dr. Hasan Mahmud"], deg: "MBBS, MS (Plastic Surgery)", unit: "b1", days: [0, 1, 2, 3, 4], time: ["সকাল ৯টা থেকে দুপুর ২টা", "9 am to 2 pm"], onCall: true, phone: "01000-000701" },
  { id: "bd2", name: ["ডা. সামিয়া রহমান", "Dr. Samia Rahman"], deg: "MBBS, FCPS (Plastic Surgery)", unit: "b2", days: [0, 2, 4], time: ["বিকাল ৪টা থেকে রাত ৮টা", "4 pm to 8 pm"], onCall: true, kids: true, female: true, phone: "01000-000702" },
  { id: "bd3", name: ["ডা. মোস্তফা কামাল", "Dr. Mostafa Kamal"], deg: "MBBS, MS (Burn & Plastic)", unit: "b3", days: [1, 3, 5], time: ["সন্ধ্যা ৬টা থেকে রাত ৯টা", "6 pm to 9 pm"], phone: "01000-000703" },
  { id: "bd4", name: ["ডা. ফারজানা হক", "Dr. Farzana Haque"], deg: "MBBS, FCPS (Paediatric Surgery)", unit: "b1", days: [0, 1, 3, 5], time: ["সকাল ১০টা থেকে দুপুর ১টা", "10 am to 1 pm"], kids: true, female: true, phone: "01000-000704" },
  { id: "bd5", name: ["ডা. রাশেদ চৌধুরী", "Dr. Rashed Chowdhury"], deg: "MBBS, MS (Plastic Surgery)", unit: "b4", days: [0, 1, 2, 3, 4, 5], time: ["সকাল ৯টা থেকে দুপুর ১টা", "9 am to 1 pm"], onCall: true, phone: "01000-000705" },
  { id: "bd6", name: ["ডা. নাসির উদ্দিন", "Dr. Nasir Uddin"], deg: "MBBS, MS (Plastic Surgery)", unit: "b5", days: [0, 2, 4], time: ["বিকাল ৩টা থেকে সন্ধ্যা ৭টা", "3 pm to 7 pm"], phone: "01000-000706" },
  { id: "bd7", name: ["ডা. তানজিলা আক্তার", "Dr. Tanzila Akter"], deg: "MBBS, FCPS (Surgery), Burn fellowship", unit: "b7", days: [1, 2, 4], time: ["সন্ধ্যা ৫টা থেকে রাত ৮টা", "5 pm to 8 pm"], onCall: true, female: true, phone: "01000-000707" },
  { id: "bd8", name: ["ডা. আবু সাঈদ", "Dr. Abu Sayeed"], deg: "MBBS, MS (Plastic Surgery)", unit: "b6", days: [0, 1, 3], time: ["সকাল ১০টা থেকে দুপুর ২টা", "10 am to 2 pm"], phone: "01000-000708" },
];
