/* Data for the Mother & child tools: pregnancy weeks, ANC check-ups and child growth references.
   Baby sizes are rounded averages; growth lines are approximate WHO Child Growth Standards
   (median and 2 SD below), enough for an early "show a doctor" nudge, never a diagnosis. */

import { isoDay } from "@/lib/store";

type L = [string, string];

/* ---------- Pregnancy weeks ---------- */
export type PregWeek = { w: number; size: L; len: string; wt: string; baby: L; mum: L };
export const PREG_WEEKS: PregWeek[] = [
  { w: 4, size: ["একটি সরিষা দানা", "a mustard seed"], len: "0.2", wt: "<1", baby: ["গর্ভ শুরু হয়েছে। শিশুর প্রথম কোষগুলো জরায়ুতে বসে যাচ্ছে।", "Pregnancy has begun. The first cells are settling into the womb."], mum: ["ফলিক অ্যাসিড বড়ি শুরু করুন। মাসিক বন্ধ হলে টেস্ট করুন।", "Start folic acid tablets. Take a test if your period is late."] },
  { w: 8, size: ["একটি জাম", "a black plum (jam)"], len: "1.6", wt: "1", baby: ["হৃদপিণ্ড স্পন্দিত হচ্ছে, হাত পা তৈরি হচ্ছে।", "The heart is beating and arms and legs are forming."], mum: ["বমি ভাব স্বাভাবিক। অল্প অল্প করে বারবার খান।", "Nausea is normal. Eat small meals often."] },
  { w: 12, size: ["একটি লেবু", "a lime"], len: "5.4", wt: "14", baby: ["সব প্রধান অঙ্গ তৈরি হয়ে গেছে। শিশু নড়াচড়া শুরু করেছে, যদিও আপনি টের পাবেন না।", "All the main organs have formed. The baby moves, though you cannot feel it yet."], mum: ["১৬ সপ্তাহের মধ্যে প্রথম চেকআপ করান।", "Have your first check-up by week 16."] },
  { w: 16, size: ["একটি ডালিম", "a pomegranate"], len: "11.6", wt: "100", baby: ["শিশু হাই তোলে, আঙুল চোষে। মুখের পেশি কাজ শুরু করেছে।", "The baby yawns and sucks a thumb. The face muscles are working."], mum: ["আয়রন ও ফলিক অ্যাসিড বড়ি প্রতিদিন।", "Iron and folic acid tablet every day."] },
  { w: 20, size: ["একটি কলা", "a banana"], len: "25", wt: "300", baby: ["আপনি শিশুর নড়াচড়া টের পেতে শুরু করবেন। শিশু শব্দ শুনতে পায়।", "You start to feel the baby move. The baby can hear sounds."], mum: ["প্রতিদিন একবেলা বেশি খান, বাম কাত হয়ে ঘুমান।", "Eat one extra meal a day and sleep on your left side."] },
  { w: 24, size: ["একটি ভুট্টা", "an ear of corn"], len: "30", wt: "600", baby: ["ফুসফুস তৈরি হচ্ছে, শিশু ঘুম আর জাগার নিয়ম শুরু করেছে।", "The lungs are developing and the baby has sleep and wake times."], mum: ["২৪ থেকে ২৮ সপ্তাহে দ্বিতীয় চেকআপ ও সুগার টেস্ট।", "Second check-up and a sugar test at weeks 24 to 28."] },
  { w: 28, size: ["একটি বড় বেগুন", "a large eggplant"], len: "37", wt: "1000", baby: ["শিশু চোখ খোলে বন্ধ করে। প্রতিদিন নড়াচড়া খেয়াল করুন।", "The baby opens and closes the eyes. Notice the movements every day."], mum: ["শিশু কম নড়লে দেরি না করে ডাক্তার দেখান।", "If the baby moves less, see a doctor without delay."] },
  { w: 32, size: ["একটি বাঁধাকপি", "a cabbage"], len: "42", wt: "1700", baby: ["শিশুর ওজন দ্রুত বাড়ছে, হাড় শক্ত হচ্ছে।", "The baby is gaining weight fast and the bones are hardening."], mum: ["৩২ সপ্তাহে তৃতীয় চেকআপ। প্রসবের পরিকল্পনা শুরু করুন।", "Third check-up at week 32. Start your birth plan."] },
  { w: 36, size: ["একটি পেঁপে", "a papaya"], len: "47", wt: "2600", baby: ["শিশু সাধারণত মাথা নিচে করে প্রসবের জন্য তৈরি হয়।", "The baby usually turns head down, getting ready for birth."], mum: ["৩৬ সপ্তাহে চতুর্থ চেকআপ। হাসপাতালের ব্যাগ, টাকা ও যানবাহন ঠিক রাখুন।", "Fourth check-up at week 36. Keep the hospital bag, money and transport ready."] },
  { w: 40, size: ["একটি তরমুজ", "a watermelon"], len: "51", wt: "3400", baby: ["শিশু জন্মের জন্য তৈরি। যেকোনো দিন প্রসব হতে পারে।", "The baby is ready to be born. Birth can happen any day."], mum: ["প্রসব ব্যথা শুরু হলে বা পানি ভাঙলে হাসপাতালে যান।", "Go to hospital when labour pains start or your waters break."] },
];
export const weekInfo = (w: number) => [...PREG_WEEKS].reverse().find((x) => x.w <= w) ?? PREG_WEEKS[0];

/** Weeks pregnant from the due date (40 weeks at the due date). */
export function weeksFromDue(due: string) {
  const d = new Date(due + "T00:00:00").getTime();
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const daysLeft = Math.round((d - now.getTime()) / 864e5);
  return { week: Math.max(1, Math.min(42, Math.floor(40 - daysLeft / 7))), daysLeft };
}
/** The date when a given week of pregnancy starts. */
export const dateOfWeek = (due: string, w: number) => isoDay(-(40 - w) * 7, due);

/* ---------- ANC check-ups (4 visits, WHO and DGHS) ---------- */
export const ANC_VISITS: { id: string; from: number; to: number; l: L; what: L }[] = [
  { id: "anc1", from: 8, to: 16, l: ["১ম চেকআপ", "1st check-up"], what: ["ওজন, প্রেশার, রক্ত ও প্রস্রাব পরীক্ষা, আয়রন ও ফলিক অ্যাসিড", "Weight, blood pressure, blood and urine tests, iron and folic acid"] },
  { id: "anc2", from: 24, to: 28, l: ["২য় চেকআপ", "2nd check-up"], what: ["প্রেশার, সুগার টেস্ট, শিশুর বৃদ্ধি, টিডি টিকা", "Blood pressure, sugar test, baby's growth, Td vaccine"] },
  { id: "anc3", from: 32, to: 32, l: ["৩য় চেকআপ", "3rd check-up"], what: ["প্রেশার, রক্তস্বল্পতা, শিশুর অবস্থান, প্রসবের পরিকল্পনা", "Blood pressure, anaemia, baby's position, birth plan"] },
  { id: "anc4", from: 36, to: 36, l: ["৪র্থ চেকআপ", "4th check-up"], what: ["শিশুর মাথা নিচে কি না, কোথায় প্রসব হবে ঠিক করা", "Is the baby head down, and where you will give birth"] },
];

/* ---------- Child growth (approximate WHO standards, 0 to 60 months) ---------- */
export const G_MONTHS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 18, 21, 24, 30, 36, 42, 48, 54, 60];
type Ref = { med: number[]; low: number[] };
export const GROWTH: Record<"boy" | "girl", { wt: Ref; ht: Ref }> = {
  boy: {
    wt: { med: [3.3, 4.5, 5.6, 6.4, 7.0, 7.5, 7.9, 8.3, 8.6, 8.9, 9.2, 9.4, 9.6, 10.3, 10.9, 11.5, 12.2, 13.3, 14.3, 15.3, 16.3, 17.3, 18.3], low: [2.5, 3.4, 4.3, 5.0, 5.6, 6.0, 6.4, 6.7, 6.9, 7.1, 7.4, 7.6, 7.7, 8.3, 8.8, 9.2, 9.7, 10.5, 11.3, 12.0, 12.7, 13.4, 14.1] },
    ht: { med: [49.9, 54.7, 58.4, 61.4, 63.9, 65.9, 67.6, 69.2, 70.6, 72.0, 73.3, 74.5, 75.7, 79.1, 82.3, 85.1, 87.8, 91.9, 96.1, 99.9, 103.3, 106.7, 110.0], low: [46.1, 50.8, 54.4, 57.3, 59.7, 61.7, 63.3, 64.8, 66.2, 67.5, 68.7, 69.9, 71.0, 74.1, 76.9, 79.4, 81.7, 85.1, 88.7, 91.9, 94.9, 97.8, 100.7] },
  },
  girl: {
    wt: { med: [3.2, 4.2, 5.1, 5.8, 6.4, 6.9, 7.3, 7.6, 7.9, 8.2, 8.5, 8.7, 8.9, 9.6, 10.2, 10.9, 11.5, 12.7, 13.9, 15.0, 16.1, 17.2, 18.2], low: [2.4, 3.2, 3.9, 4.5, 5.0, 5.4, 5.7, 6.0, 6.3, 6.5, 6.7, 6.9, 7.0, 7.6, 8.1, 8.6, 9.0, 10.0, 10.8, 11.6, 12.3, 13.0, 13.7] },
    ht: { med: [49.1, 53.7, 57.1, 59.8, 62.1, 64.0, 65.7, 67.3, 68.7, 70.1, 71.5, 72.8, 74.0, 77.5, 80.7, 83.7, 86.4, 90.7, 95.1, 99.0, 102.7, 106.2, 109.4], low: [45.4, 49.8, 53.0, 55.6, 57.8, 59.6, 61.2, 62.7, 64.0, 65.3, 66.5, 67.7, 68.9, 72.0, 74.9, 77.5, 80.0, 83.6, 87.4, 90.9, 94.1, 97.1, 99.9] },
  },
};
/** Reference value at an age in months, by straight-line interpolation between table points. */
export function refAt(arr: number[], m: number) {
  if (m <= 0) return arr[0];
  for (let i = 1; i < G_MONTHS.length; i++) {
    if (m <= G_MONTHS[i]) { const a = G_MONTHS[i - 1], b = G_MONTHS[i]; return arr[i - 1] + ((arr[i] - arr[i - 1]) * (m - a)) / (b - a); }
  }
  return arr[arr.length - 1];
}
export const monthsBetween = (from: string, to: string) => (new Date(to + "T00:00:00").getTime() - new Date(from + "T00:00:00").getTime()) / (864e5 * 30.4375);

export type GEntry = { d: string; wt?: number; ht?: number };
/** Demo measurements for the demo child (Ayaan): healthy weight, height drifting low, to show the early flag. */
export function demoGrowth(dob: string): GEntry[] {
  return [
    { d: dob, wt: 3.1, ht: 49.5 },
    { d: isoDay(45, dob), wt: 4.4, ht: 54.0 },
    { d: isoDay(105, dob), wt: 5.9, ht: 58.6 },
    { d: isoDay(165, dob), wt: 6.9, ht: 62.0 },
    { d: isoDay(225, dob), wt: 7.5, ht: 64.0 },
  ];
}
