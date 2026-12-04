/* Thik Hospital search: find a hospital or diagnostic centre by name, area or facility, or find every place
   that does a test, with distance, hours and price. Demo data: names, numbers and prices are made up
   (prices sit in the same ranges as the Compare costs and Home lab test screens). */

import { HOSPITALS, TAG_L } from "@/lib/categories";

type L = [string, string];

export type HTest = { id: string; l: L; keys: string; icon: string; home?: boolean; note?: L };
export const H_TESTS: HTest[] = [
  { id: "cbc", l: ["CBC (রক্তের সাধারণ পরীক্ষা)", "CBC (complete blood count)"], keys: "cbc blood count hb hemoglobin haemoglobin রক্ত সিবিসি হিমোগ্লোবিন", icon: "droplet", home: true },
  { id: "ns1", l: ["ডেঙ্গু NS1", "Dengue NS1"], keys: "dengue ns1 ডেঙ্গু", icon: "bug", home: true, note: ["জ্বরের ১ম থেকে ৫ম দিনে", "Fever day 1 to 5"] },
  { id: "fbs", l: ["ব্লাড সুগার", "Blood sugar"], keys: "sugar glucose fbs rbs diabetes সুগার ডায়াবেটিস", icon: "droplet", home: true },
  { id: "hba1c", l: ["HbA1c (৩ মাসের সুগার)", "HbA1c (3-month sugar)"], keys: "hba1c a1c sugar সুগার", icon: "droplet", home: true },
  { id: "lipid", l: ["লিপিড প্রোফাইল", "Lipid profile"], keys: "lipid cholesterol কোলেস্টেরল লিপিড", icon: "droplet", home: true },
  { id: "creat", l: ["ক্রিয়েটিনিন (কিডনি)", "Creatinine (kidney)"], keys: "creatinine kidney ক্রিয়েটিনিন কিডনি", icon: "flask", home: true },
  { id: "sgpt", l: ["SGPT (লিভার)", "SGPT (liver)"], keys: "sgpt alt liver লিভার", icon: "flask", home: true },
  { id: "tsh", l: ["থাইরয়েড (TSH)", "Thyroid (TSH)"], keys: "tsh thyroid থাইরয়েড", icon: "flask", home: true },
  { id: "urine", l: ["প্রস্রাব পরীক্ষা", "Urine test"], keys: "urine r/e প্রস্রাব", icon: "flask", home: true },
  { id: "culture", l: ["ব্লাড কালচার (টাইফয়েড)", "Blood culture (typhoid)"], keys: "culture typhoid কালচার টাইফয়েড", icon: "flask" },
  { id: "xray", l: ["বুকের এক্স-রে", "Chest X-ray"], keys: "xray x-ray x ray এক্সরে এক্স-রে", icon: "bone" },
  { id: "usg", l: ["আলট্রাসনোগ্রাম (পেট)", "Ultrasound (abdomen)"], keys: "ultrasound usg sonogram আলট্রাসনো আল্ট্রাসনো", icon: "waves" },
  { id: "usgpreg", l: ["গর্ভাবস্থার আলট্রাসনো", "Pregnancy ultrasound"], keys: "pregnancy ultrasound usg scan anomaly গর্ভ আলট্রাসনো আল্ট্রাসনো", icon: "baby" },
  { id: "ecg", l: ["ইসিজি", "ECG"], keys: "ecg ekg heart ইসিজি", icon: "activity" },
  { id: "echo", l: ["ইকোকার্ডিওগ্রাম", "Echocardiogram"], keys: "echo echocardiogram heart ইকো", icon: "heart" },
  { id: "ct", l: ["সিটি স্ক্যান (মাথা)", "CT scan (head)"], keys: "ct scan ct-scan সিটি স্ক্যান", icon: "brain" },
  { id: "mri", l: ["এমআরআই (মাথা)", "MRI (head)"], keys: "mri এমআরআই", icon: "brain" },
  { id: "eeg", l: ["ইইজি (মস্তিষ্কের তরঙ্গ)", "EEG (brain waves)"], keys: "eeg epilepsy seizure ইইজি মৃগী খিঁচুনি", icon: "brain" },
  { id: "hearing", l: ["শ্রবণ পরীক্ষা", "Hearing test"], keys: "hearing audiometry oae ear শ্রবণ কান", icon: "volume" },
  { id: "eye", l: ["চোখ পরীক্ষা", "Eye test"], keys: "eye vision glasses চোখ চশমা", icon: "eye" },
];

export type Place = { id: string; name: L; place: L; km: number; govt: boolean; kind: "hospital" | "lab"; hours: L; phone: string; tags: string[]; tests: Record<string, number>; home?: boolean };

const H24: L = ["২৪ ঘণ্টা", "24 hours"];
const EXTRA: Record<string, { hours: L; tests: Record<string, number> }> = {
  h1: { hours: H24, tests: { ct: 5000, mri: 10000, eeg: 3000, cbc: 450, ecg: 500, xray: 700, creat: 450, fbs: 180 } },
  h2: { hours: H24, tests: { cbc: 600, ns1: 300, fbs: 180, hba1c: 1300, lipid: 1600, creat: 550, sgpt: 400, tsh: 1200, urine: 250, culture: 1200, xray: 900, usg: 3000, usgpreg: 2800, ecg: 600, echo: 3500, ct: 6500, mri: 13000, eeg: 3500, hearing: 1500, eye: 600 } },
  h3: { hours: ["টেস্ট সকাল ৮টা থেকে দুপুর ২টা, জরুরি ২৪ ঘণ্টা", "Tests 8 am to 2 pm, emergency 24 hours"], tests: { cbc: 150, ns1: 100, fbs: 60, creat: 100, urine: 80, xray: 200, usg: 220, usgpreg: 220, ecg: 80, ct: 2000 } },
  h4: { hours: ["সকাল ৭টা থেকে রাত ১১টা", "7 am to 11 pm"], tests: { cbc: 450, ns1: 300, fbs: 150, hba1c: 1000, lipid: 1200, creat: 400, tsh: 900, urine: 200, xray: 600, usg: 1800, usgpreg: 1600, ecg: 400, echo: 2200, ct: 4500, mri: 9000 } },
  h5: { hours: ["সকাল ৮টা থেকে রাত ১০টা", "8 am to 10 pm"], tests: { cbc: 400, ns1: 300, fbs: 150, tsh: 900, urine: 200, usg: 1600, usgpreg: 1500, hearing: 1200 } },
  h6: { hours: H24, tests: { cbc: 550, hba1c: 1200, lipid: 1400, creat: 500, tsh: 1100, xray: 800, usg: 2500, ecg: 500, echo: 3000, ct: 5500, mri: 11000 } },
  h7: { hours: ["টেস্ট সকাল ৮টা থেকে দুপুর ২টা, জরুরি ২৪ ঘণ্টা", "Tests 8 am to 2 pm, emergency 24 hours"], tests: { cbc: 150, ns1: 100, urine: 80, xray: 200, usg: 220, echo: 400, eeg: 800, hearing: 300 } },
  h8: { hours: ["সকাল ৯টা থেকে রাত ৮টা", "9 am to 8 pm"], tests: { eye: 500 } },
  h9: { hours: ["সকাল ৮টা থেকে রাত ১০টা", "8 am to 10 pm"], tests: { cbc: 350, ns1: 300, hba1c: 800, lipid: 900, creat: 300, tsh: 700, xray: 450, usg: 1200, ecg: 300, echo: 1800, ct: 3800 } },
  h10: { hours: H24, tests: { cbc: 150, creat: 100, xray: 200 } },
  h11: { hours: ["সকাল ১০টা থেকে রাত ৮টা", "10 am to 8 pm"], tests: {} },
};

export const PLACES: Place[] = [
  ...HOSPITALS.map((h) => ({ id: h.id, name: h.name, place: h.place, km: h.km, govt: h.govt, kind: "hospital" as const, hours: EXTRA[h.id]?.hours ?? H24, phone: h.phone, tags: h.tags, tests: EXTRA[h.id]?.tests ?? {} })),
  { id: "l1", name: ["শান্তি ডায়াগনস্টিক", "Shanti Diagnostic"], place: ["মিরপুর", "Mirpur"], km: 1.8, govt: false, kind: "lab", hours: ["সকাল ৭টা থেকে রাত ৯টা", "7 am to 9 pm"], phone: "01000-000301", tags: [], home: true, tests: { cbc: 400, ns1: 300, fbs: 150, hba1c: 1000, lipid: 900, creat: 350, sgpt: 350, tsh: 800, urine: 200, culture: 1100, xray: 550, usg: 1500, usgpreg: 1400, ecg: 350 } },
  { id: "l3", name: ["পপুলার হোম ল্যাব", "Popular Home Lab"], place: ["মোহাম্মদপুর", "Mohammadpur"], km: 3.0, govt: false, kind: "lab", hours: ["সকাল ৬টা থেকে রাত ১০টা", "6 am to 10 pm"], phone: "01000-000303", tags: [], home: true, tests: { cbc: 380, ns1: 300, fbs: 140, hba1c: 950, lipid: 850, creat: 330, sgpt: 330, tsh: 750, urine: 180 } },
  { id: "l5", name: ["সিটি হেলথ ল্যাব", "City Health Lab"], place: ["পুরান ঢাকা", "Old Dhaka"], km: 10.5, govt: false, kind: "lab", hours: ["সকাল ৭টা থেকে সন্ধ্যা ৭টা", "7 am to 7 pm"], phone: "01000-000305", tags: [], home: true, tests: { cbc: 350, ns1: 280, fbs: 120, hba1c: 900, lipid: 800, creat: 300, sgpt: 300, urine: 150 } },
];

/** Rough road time for the demo: about 3 minutes a kilometre in city traffic, plus 4. */
export const etaMin = (km: number) => Math.round(km * 3 + 4);

export function searchPlaces(q: string) {
  const k = q.trim().toLowerCase();
  if (k.length < 2) return { tests: [] as HTest[], places: [] as Place[] };
  const tests = H_TESTS.filter((x) => (x.l.join(" ") + " " + x.keys).toLowerCase().includes(k));
  const places = PLACES.filter((p) => (p.name.join(" ") + " " + p.place.join(" ") + " " + p.tags.map((g) => TAG_L[g]?.join(" ") ?? g).join(" ")).toLowerCase().includes(k)).sort((a, b) => a.km - b.km);
  return { tests: tests.slice(0, 3), places };
}

export const placesFor = (testId: string) => PLACES.filter((p) => p.tests[testId] !== undefined).sort((a, b) => a.km - b.km);
