"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Disclaimer, Phone, TopBack, useToast } from "@/components/Phone";
import { Tilt } from "@/components/Fx";
import { useLang } from "@/lib/i18n";
import { I } from "@/components/Icon";

type Cat = "all" | "urgent" | "doctor" | "medicine" | "mother" | "care" | "govt";
const CATS: { id: Cat; bn: string; en: string }[] = [
  { id: "all", bn: "সব", en: "All" },
  { id: "urgent", bn: "জরুরি", en: "Urgent" },
  { id: "doctor", bn: "ডাক্তার", en: "Doctors" },
  { id: "medicine", bn: "ওষুধ ও টেস্ট", en: "Medicine & tests" },
  { id: "mother", bn: "মা ও শিশু", en: "Mother & child" },
  { id: "care", bn: "নিয়মিত যত্ন", en: "Ongoing care" },
  { id: "govt", bn: "সরকারি / ফ্রি", en: "Govt / free" },
];

type Row = [string, string, string, string]; // label bn, label en, value bn, value en
type Svc = { id: string; cat: Cat; icon: string; tone: string; bn: string; en: string; subBn: string; subEn: string; descBn: string; descEn: string; rows: Row[]; actBn: string; actEn: string; doneBn: string; doneEn: string; href?: string; src?: [string, string] };

/* Demo data. Prices are rough Dhaka ranges for illustration only. */
const SERVICES: Svc[] = [
  { id: "doctor", cat: "doctor", icon: "steth", tone: "teal", bn: "ডাক্তার", en: "Doctor", subBn: "ভিডিও · অডিও · চেম্বার", subEn: "Video · audio · chamber",
    descBn: "সব ডাক্তারের তালিকা। ভিডিও, অডিও নাকি চেম্বারে, কীভাবে দেখাবেন আপনি ঠিক করুন।", descEn: "Every doctor in one list. You choose how to see them: video, audio or at the chamber.",
    rows: [], actBn: "ডাক্তার খুঁজুন", actEn: "Find a doctor", doneBn: "", doneEn: "", href: "/doctors/" },
  { id: "ambulance", cat: "urgent", icon: "ambulance", tone: "red", bn: "অ্যাম্বুলেন্স", en: "Ambulance", subBn: "৯৯৯ ফ্রি · প্রাইভেট", subEn: "999 free · private",
    descBn: "৯৯৯ এ ফ্রি সরকারি অ্যাম্বুলেন্স, অথবা যাচাই করা প্রাইভেট AC / ICU অ্যাম্বুলেন্স ভাড়ার আনুমানিক দাম সহ।", descEn: "Free government ambulance on 999, or verified private AC / ICU ambulances with a fare estimate.",
    rows: [["কাছাকাছি", "Nearby", "৩টি যাচাই করা", "3 verified"], ["পৌঁছাবে", "Arrives in", "৯ থেকে ১৫ মিনিট", "9 to 15 min"], ["AC ভাড়া", "AC fare", "৳১,৫০০ থেকে ৳২,৫০০", "Tk 1,500 to 2,500"], ["ICU ভাড়া", "ICU fare", "৳৫,০০০ থেকে ৳৮,০০০", "Tk 5,000 to 8,000"]],
    actBn: "অ্যাম্বুলেন্স ডাকুন", actEn: "Call an ambulance", doneBn: "নিকটতম অ্যাম্বুলেন্সে অনুরোধ গেছে (ডেমো)", doneEn: "Request sent to the nearest ambulance (demo)", href: "/ambulance/" },
  { id: "serial", cat: "doctor", icon: "calendar", tone: "purple", bn: "ডাক্তারের সিরিয়াল", en: "Doctor serial", subBn: "চেম্বার বুকিং", subEn: "Chamber booking",
    descBn: "বিশেষজ্ঞ ডাক্তারের চেম্বারে সিরিয়াল দিন, লাইনে না দাঁড়িয়ে। SMS এ কনফার্মেশন।", descEn: "Book a specialist's chamber serial without standing in line. Confirmation by SMS.",
    rows: [["ডা. নাসরিন (মেডিসিন)", "Dr. Nasrin (Medicine)", "আজ ৫:৩০, ৭:০০", "Today 5:30, 7:00"], ["ডা. হাসান (শিশু)", "Dr. Hasan (Child)", "কাল ১০:০০", "Tomorrow 10:00"], ["ফি", "Fee", "৳৬০০ থেকে ৳১,০০০", "Tk 600 to 1,000"]],
    actBn: "সিরিয়াল নিন", actEn: "Book serial", doneBn: "✓ সিরিয়াল নং ১৪, আজ ৫:৩০ (ডেমো)", doneEn: "✓ Serial no. 14, today 5:30 (demo)", href: "/serial/" },
  { id: "lab", cat: "medicine", icon: "flask", tone: "blue", bn: "বাসায় টেস্ট", en: "Home lab test", subBn: "স্যাম্পল বাসা থেকে", subEn: "Sample from home",
    descBn: "টেকনোলজিস্ট বাসায় এসে রক্তের স্যাম্পল নেবেন। রিপোর্ট অ্যাপে আসবে, সহজ বাংলায় বোঝানো সহ।", descEn: "A technologist collects the blood sample at home. The report arrives in the app, explained in simple words.",
    rows: [["CBC", "CBC", "৳৪০০", "Tk 400"], ["ডেঙ্গু NS1", "Dengue NS1", "৳৩০০", "Tk 300"], ["সুগার (HbA1c)", "Sugar (HbA1c)", "৳১,০০০", "Tk 1,000"], ["রিপোর্ট", "Report", "২৪ ঘণ্টায়", "In 24 hours"]],
    actBn: "স্যাম্পল কালেকশন বুক করুন", actEn: "Book sample collection", doneBn: "কাল সকাল ৮টায় আসবে (ডেমো)", doneEn: "Coming tomorrow 8 AM (demo)", href: "/lab/" },
  { id: "pharmacy", cat: "medicine", icon: "bike", tone: "green", bn: "ওষুধ বাসায়", en: "Medicine delivery", subBn: "bKash · Nagad · ক্যাশ", subEn: "bKash · Nagad · cash",
    descBn: "প্রেসক্রিপশনের ছবি দিন, কাছের নিবন্ধিত ফার্মেসি ওষুধ বাসায় পৌঁছে দেবে। সরকারি MRP দামে।", descEn: "Send a photo of your prescription and a registered pharmacy nearby delivers at the official MRP.",
    rows: [["পৌঁছাবে", "Delivery", "১ থেকে ২ ঘণ্টা", "1 to 2 hours"], ["ডেলিভারি চার্জ", "Delivery fee", "৳৪০", "Tk 40"], ["ফার্মেসি", "Pharmacy", "নিবন্ধিত ফার্মেসি, মিরপুর ১০ (ডেমো)", "Registered pharmacy, Mirpur 10 (demo)"]],
    actBn: "অর্ডার করুন", actEn: "Place order", doneBn: "অর্ডার নেওয়া হয়েছে (ডেমো)", doneEn: "Order placed (demo)", href: "/pharmacy/" },
  { id: "blood", cat: "urgent", icon: "droplet", tone: "red", bn: "রক্তদাতা খুঁজুন", en: "Find blood donor", subBn: "রক্ত বন্ধু", subEn: "Rokto Bondhu",
    descBn: "কাছের যাচাই করা রক্তদাতাদের কাছে একসাথে অনুরোধ যাবে। থ্যালাসেমিয়া রোগীদের নিয়মিত অনুরোধও রাখা যায়।", descEn: "Your request goes to verified donors nearby at once. Thalassemia patients can keep a standing request.",
    rows: [["হাসপাতাল", "Hospital", "ঢাকা মেডিকেল", "Dhaka Medical"], ["কখন দরকার", "Needed by", "আজ সন্ধ্যা ৬টা", "Today 6 PM"], ["রাজি হয়েছেন", "Agreed", "৩ জন দাতা", "3 donors"]],
    actBn: "অনুরোধ পাঠান", actEn: "Send request", doneBn: "২৪ জন দাতার কাছে অনুরোধ গেছে (ডেমো)", doneEn: "Request sent to 24 donors (demo)" },
  { id: "maternal", cat: "mother", icon: "baby", tone: "pink", bn: "মা ও শিশুর যত্ন", en: "Pregnancy care", subBn: "মা ও শিশুর সব তথ্য", subEn: "Mother & child info",
    descBn: "গর্ভকালীন ৪টি চেকআপের তারিখ মনে করিয়ে দেবে, বিপদ চিহ্ন দেখাবে আর কাছের প্রসূতি সেবা কেন্দ্র খুঁজে দেবে।", descEn: "Reminds you of the 4 antenatal check-ups, shows danger signs and finds the nearest maternity centre.",
    rows: [["সপ্তাহ", "Week", "২৮ সপ্তাহ", "Week 28"], ["পরের চেকআপ", "Next check-up", "১৫ ডিসেম্বর", "15 December"], ["বিপদ চিহ্ন", "Danger signs", "রক্তপাত, খিঁচুনি, তীব্র মাথাব্যথা", "Bleeding, fits, severe headache"]],
    src: ["DGHS মাতৃস্বাস্থ্য নির্দেশিকা ও WHO", "DGHS maternal health guidance and WHO"], actBn: "চেকআপ রিমাইন্ডার চালু", actEn: "Turn on check-up reminders", doneBn: "রিমাইন্ডার চালু হয়েছে (ডেমো)", doneEn: "Reminders on (demo)", href: "/pregnancy/" },
  { id: "vaccine", cat: "mother", icon: "syringe", tone: "blue", bn: "টিকার সময়সূচি", en: "Vaccine schedule", subBn: "EPI · শিশুর টিকা", subEn: "EPI · child vaccines",
    descBn: "সরকারি EPI সময়সূচি অনুযায়ী শিশুর টিকার তারিখ মনে করিয়ে দেবে। কাছের টিকা কেন্দ্র দেখাবে।", descEn: "Reminds you of your child's vaccines on the national EPI schedule and shows the nearest centre.",
    rows: [["জন্মের পর", "At birth", "BCG ✓", "BCG ✓"], ["৬, ১০, ১৪ সপ্তাহ", "6, 10, 14 weeks", "পেন্টা, PCV, OPV ✓", "Penta, PCV, OPV ✓"], ["৯ মাস", "9 months", "MR (হাম-রুবেলা) · ১০ দিন পরে", "MR (measles-rubella) · in 10 days"], ["১৫ মাস", "15 months", "MR ২য় ডোজ", "MR 2nd dose"]],
    src: ["EPI, DGHS", "EPI, DGHS"], actBn: "টিকা রিমাইন্ডার চালু", actEn: "Turn on vaccine reminders", doneBn: "MR টিকার রিমাইন্ডার সেট (ডেমো)", doneEn: "MR vaccine reminder set (demo)" },
  { id: "ncd", cat: "care", icon: "heart", tone: "red", bn: "সুগার ও প্রেশার", en: "Sugar & BP", subBn: "রোজকার রিডিং", subEn: "Daily readings",
    descBn: "ডায়াবেটিস আর উচ্চ রক্তচাপের রিডিং লিখে রাখুন। বিপজ্জনক রিডিং হলে সতর্ক করবে, ডাক্তারকে রিপোর্ট দেখাতে পারবেন।", descEn: "Log diabetes and blood pressure readings. Get a warning for dangerous readings and share a report with your doctor.",
    rows: [["প্রেশার আজ", "BP today", "১৩৮/৮৮", "138/88"], ["সুগার (খালি পেটে)", "Fasting sugar", "৭.২ mmol/L", "7.2 mmol/L"], ["৭ দিনের গড়", "7-day average", "ভালোর দিকে ↓", "Improving ↓"]],
    actBn: "নতুন রিডিং লিখুন", actEn: "Add a reading", doneBn: "✓ রিডিং সেভ হয়েছে (ডেমো)", doneEn: "✓ Reading saved (demo)" },
  { id: "homecare", cat: "care", icon: "handheart", tone: "amber", bn: "বাসায় নার্স", en: "Home nurse", subBn: "বয়স্ক ও রোগীর যত্ন", subEn: "Elderly & patient care",
    descBn: "প্রশিক্ষিত নার্স বা ফিজিওথেরাপিস্ট বাসায় এসে সেবা দেবেন: ইনজেকশন, ড্রেসিং, ক্যাথেটার, ফিজিওথেরাপি।", descEn: "A trained nurse or physiotherapist visits at home: injections, dressing, catheter care, physiotherapy.",
    rows: [["প্রতি ভিজিট", "Per visit", "৳৮০০ থেকে ৳১,৫০০", "Tk 800 to 1,500"], ["১২ ঘণ্টা", "12-hour shift", "৳১,৫০০ থেকে ৳২,৫০০", "Tk 1,500 to 2,500"]],
    actBn: "নার্স বুক করুন", actEn: "Book a nurse", doneBn: "অনুরোধ গেছে, ফোন আসবে (ডেমো)", doneEn: "Request sent, you'll get a call (demo)" },
  { id: "mental", cat: "care", icon: "brain", tone: "purple", bn: "মানসিক স্বাস্থ্য", en: "Mental health", subBn: "সাইকোলজিস্ট ও সময়সূচি", subEn: "Psychologists & times",
    descBn: "গোপনে প্রশিক্ষিত কাউন্সেলরের সাথে কথা বলুন। নিজের ক্ষতির চিন্তা এলে এখনই ৯৯৯ এ কল করুন।", descEn: "Talk privately with a trained counsellor. If you think of harming yourself, call 999 now.",
    rows: [["সময়", "Hours", "প্রতিদিন সকাল ৯টা থেকে রাত ১১টা", "Daily 9 AM to 11 PM"], ["গোপনীয়তা", "Privacy", "নাম ছাড়াই কথা বলা যায়", "You can stay anonymous"]],
    src: ["WHO", "WHO"], actBn: "কথা বলুন", actEn: "Start talking", doneBn: "কাউন্সেলর সংযুক্ত হচ্ছেন (ডেমো)", doneEn: "Connecting to a counsellor (demo)", href: "/mental/" },
  { id: "clinic", cat: "govt", icon: "landmark", tone: "green", bn: "কমিউনিটি ক্লিনিক", en: "Community clinic", subBn: "সরকারি · ফ্রি ওষুধ", subEn: "Govt · free medicine",
    descBn: "কাছের কমিউনিটি ক্লিনিক, উপজেলা স্বাস্থ্য কমপ্লেক্স আর সরকারি হাসপাতাল খুঁজুন। খোলার সময় আর ফ্রি সেবা দেখুন।", descEn: "Find the nearest community clinic, upazila health complex or government hospital, with hours and free services.",
    rows: [["কাছের ক্লিনিক", "Nearest clinic", "১.২ কিমি", "1.2 km"], ["খোলা", "Open", "শনি থেকে বৃহস্পতি, ৯টা থেকে ৩টা", "Sat to Thu, 9 AM to 3 PM"], ["ফ্রি", "Free", "৩০ ধরনের ওষুধ, টিকা, প্রসূতি সেবা", "30 medicines, vaccines, maternal care"]],
    actBn: "দিক দেখান", actEn: "Show directions", doneBn: "ম্যাপে দেখানো হচ্ছে (ডেমো)", doneEn: "Showing on map (demo)", href: "/clinics/" },
  { id: "burn", cat: "urgent", icon: "flame", tone: "amber", bn: "জরুরি বার্ন ইউনিট", en: "Burn unit", subBn: "খালি বেড ও বিশেষজ্ঞ", subEn: "Free beds & specialists",
    descBn: "", descEn: "", rows: [], actBn: "", actEn: "", doneBn: "", doneEn: "", href: "/burn/" },
  { id: "firstaid", cat: "urgent", icon: "firstaid", tone: "red", bn: "প্রাথমিক চিকিৎসা", en: "First aid", subBn: "পোড়া, কাটা, মচকানো, সাপ", subEn: "Burns, cuts, sprains, snakes",
    descBn: "হঠাৎ আঘাত বা অসুস্থতায় ডাক্তার আসার আগে কী করবেন, ধাপে ধাপে: পোড়া, কাটা ও রক্তপাত, মচকানো, সাপে কামড়, পানিতে ডোবা, বিদ্যুৎস্পৃষ্ট, অজ্ঞান, গলায় আটকানো, হিট স্ট্রোক।", descEn: "Step-by-step help for sudden injury or illness before medical help arrives: burns, cuts and bleeding, sprains, snakebite, drowning, electric shock, fainting, choking, heatstroke.",
    rows: [["গাইড", "Guides", "৯টি, বাংলা ও ইংরেজিতে", "9, in Bangla and English"], ["ইন্টারনেট ছাড়া", "Offline", "বিল্ড ফেজে", "Build phase"]],
    src: ["IFRC ও রেড ক্রিসেন্ট প্রাথমিক চিকিৎসা নির্দেশিকা, WHO, DGHS", "IFRC / Red Crescent first aid guidelines, WHO, DGHS"], actBn: "প্রাথমিক চিকিৎসা খুলুন", actEn: "Open first aid", doneBn: "", doneEn: "", href: "/first-aid/" },
  { id: "vault", cat: "care", icon: "folder", tone: "slate", bn: "হেলথ ভল্ট", en: "Health vault", subBn: "রিপোর্ট ও প্রেসক্রিপশন", subEn: "Reports & prescriptions",
    descBn: "পরিবারের সবার রিপোর্ট, প্রেসক্রিপশন আর টিকার কার্ড এক জায়গায়। ডাক্তারকে QR কোড দিয়ে দেখান।", descEn: "Every family member's reports, prescriptions and vaccine cards in one place. Show them to a doctor with a QR code.",
    rows: [["সেভ করা", "Saved", "২৩টি ডকুমেন্ট", "23 documents"], ["জরুরি কার্ড", "Emergency card", "রক্তের গ্রুপ, অ্যালার্জি, ওষুধ", "Blood group, allergies, medicines"]],
    actBn: "QR কোড দেখান", actEn: "Show QR code", doneBn: "QR কোড তৈরি হয়েছে (ডেমো)", doneEn: "QR code ready (demo)", href: "/vault/" },
  { id: "probashi", cat: "care", icon: "plane", tone: "blue", bn: "প্রবাসী কেয়ার", en: "Probashi care", subBn: "বিদেশ থেকে বাবা-মার যত্ন", subEn: "Care for parents from abroad",
    descBn: "বিদেশে থাকা সন্তান দেখতে পাবেন বাবা-মা ওষুধ খেলেন কি না, পরের অ্যাপয়েন্টমেন্ট কবে, আর বিদেশ থেকেই বুক ও পেমেন্ট করতে পারবেন।", descEn: "Children abroad can see if parents took their medicines and when the next appointment is, and book and pay from abroad.",
    rows: [["আম্মা আজ", "Mother today", "৪টির মধ্যে ২টি ওষুধ খেয়েছেন", "Took 2 of 4 medicines"], ["পরের অ্যাপয়েন্টমেন্ট", "Next appointment", "১০ ডিসেম্বর", "10 December"]],
    actBn: "পরিবারকে যুক্ত করুন", actEn: "Link a family member", doneBn: "লিংক পাঠানো হয়েছে (ডেমো)", doneEn: "Invite link sent (demo)" },
  { id: "cost", cat: "medicine", icon: "wallet", tone: "amber", bn: "খরচ তুলনা", en: "Compare costs", subBn: "টেস্ট ও ভর্তির দাম", subEn: "Test & admission prices",
    descBn: "কোন হাসপাতালে কোন টেস্ট বা ভর্তির আনুমানিক খরচ কত, আগে থেকেই জেনে নিন।", descEn: "Know the rough cost of tests and admission at each hospital before you go.",
    rows: [["CT স্ক্যান (মাথা)", "CT scan (head)", "৳৩,০০০ থেকে ৳৬,০০০", "Tk 3,000 to 6,000"], ["সাধারণ বেড / দিন", "General bed / day", "৳১,৫০০ থেকে ৳৪,০০০", "Tk 1,500 to 4,000"], ["সরকারি হাসপাতাল", "Govt hospital", "অনেক কম বা ফ্রি", "Much lower or free"]],
    actBn: "হাসপাতাল তুলনা করুন", actEn: "Compare hospitals", doneBn: "তুলনা দেখানো হবে বিল্ড ফেজে", doneEn: "Comparison comes in the build phase" },
  { id: "radar", cat: "urgent", icon: "radar", tone: "teal", bn: "রোগ রাডার", en: "Rog Radar", subBn: "এখন কোন রোগ ছড়াচ্ছে", subEn: "What is spreading now",
    descBn: "আপনার বিভাগে এখন কোন রোগ বাড়ছে দেখুন, আর নিজের লক্ষণ মিলিয়ে দেখুন। এটি রোগ নির্ণয় নয়।", descEn: "See which diseases are rising in your division and compare your symptoms. This is not a diagnosis.",
    rows: [], actBn: "রোগ রাডার খুলুন", actEn: "Open Rog Radar", doneBn: "", doneEn: "", href: "/radar/" },
];

const GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

export default function Services() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t } = useLang();
  const toast = useToast();
  const [cat, setCat] = useState<Cat>("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Svc | null>(null);
  const [group, setGroup] = useState("B+");

  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("s");
    const found = SERVICES.find((x) => x.id === (s === "telemed" ? "doctor" : s));
    if (found?.href) window.location.replace(found.href);
    else if (found) setOpen(found);
  }, []);

  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return SERVICES.filter((s) => (cat === "all" || s.cat === cat) && (!k || (s.bn + s.en + s.subBn + s.subEn).toLowerCase().includes(k)));
  }, [cat, q]);

  return (
    <>
      <TopBack title={t("সব সেবা", "All services")} />
      <div style={{ padding: "0 14px 10px" }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("সেবা খুঁজুন: টিকা, নার্স, টেস্ট…", "Search: vaccine, nurse, test…")} aria-label={t("সেবা খুঁজুন", "Search services")} />
      </div>
      <div className="seg">
        {CATS.map((c) => (
          <button key={c.id} className={"pill" + (cat === c.id ? " on" : "")} onClick={() => setCat(c.id)}>{t(c.bn, c.en)}</button>
        ))}
      </div>

      <div className="svc-grid stagger" key={cat + q}>
        {list.map((s) => (
          s.href ? (
            <Link key={s.id} href={s.href} style={{ display: "block", textAlign: "center" }}>
              <Tilt max={14} className={"svc tinted tone-" + s.tone}>
                <span className={"ic z1 tone-" + s.tone}><I n={s.icon} size={22} /></span>
                <b className="z1" style={{ fontSize: 12.5 }}>{t(s.bn, s.en)}</b>
                <small className="z1">{t(s.subBn, s.subEn)}</small>
              </Tilt>
            </Link>
          ) : (
          <button key={s.id} onClick={() => setOpen(s)} style={{ display: "block", textAlign: "center" }}>
            <Tilt max={14} className={"svc tinted tone-" + s.tone}>
              <span className={"ic z1 tone-" + s.tone}><I n={s.icon} size={22} /></span>
              <b className="z1" style={{ fontSize: 12.5 }}>{t(s.bn, s.en)}</b>
              <small className="z1">{t(s.subBn, s.subEn)}</small>
            </Tilt>
          </button>
          )
        ))}
      </div>
      {list.length === 0 && <div className="muted" style={{ textAlign: "center", padding: 20 }}>{t("কিছু পাওয়া যায়নি", "Nothing found")}</div>}

      <div className="card" style={{ background: "linear-gradient(135deg,#3A1219,#1A0D10)", borderColor: "#6A1E2A" }}>
        <div className="row">
          <span className="ic tone-red"><I n="phonecall" /></span>
          <div style={{ flex: 1 }}>
            <b>{t("জরুরি নম্বর", "Emergency numbers")}</b>
            <div className="small muted">{t("৯৯৯ জরুরি · ১৬২৬৩ স্বাস্থ্য বাতায়ন · ১০৯ নারী ও শিশু", "999 emergency · 16263 health line · 109 women & children")}</div>
          </div>
        </div>
        <div className="row" style={{ gap: 8, marginTop: 10 }}>
          <a href="tel:999" className="btn r sm" style={{ flex: 1 }}>৯৯৯</a>
          <a href="tel:16263" className="btn o sm" style={{ flex: 1 }}>১৬২৬৩</a>
          <a href="tel:109" className="btn o sm" style={{ flex: 1 }}>১০৯</a>
        </div>
      </div>
      <div className="disclaimer">{t("দাম আনুমানিক", "Prices are rough estimates")}</div>
      <Disclaimer />

      {open && <div className="scrim" onClick={() => setOpen(null)} />}
      {open && (
        <div className="sheet" role="dialog" aria-label={t(open.bn, open.en)} style={{ maxHeight: "85%", overflowY: "auto" }}>
          <div className="grab" />
          <div className="row" style={{ marginBottom: 8 }}>
            <span className={"ic tone-" + open.tone} style={{ width: 48, height: 48 }}><I n={open.icon} size={24} /></span>
            <div style={{ flex: 1 }}>
              <b style={{ fontSize: 19 }}>{t(open.bn, open.en)}</b>
              <div className="small muted">{t(open.subBn, open.subEn)}</div>
            </div>
            <button className="back" onClick={() => setOpen(null)} aria-label={t("বন্ধ করুন", "Close")}>✕</button>
          </div>
          <div style={{ fontSize: 14, marginBottom: 10 }}>{t(open.descBn, open.descEn)}</div>
          {open.src && <div className="small muted" style={{ marginTop: -4, marginBottom: 10 }}>{t("সূত্র: ", "Source: ")}{t(open.src[0], open.src[1])}</div>}

          {open.id === "blood" && (
            <div style={{ marginBottom: 10 }}>
              <div className="small muted" style={{ marginBottom: 6 }}>{t("রক্তের গ্রুপ", "Blood group")}</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6 }}>
                {GROUPS.map((g) => <button key={g} className={"pill" + (group === g ? " on-r" : "")} onClick={() => setGroup(g)}>{g}</button>)}
              </div>
            </div>
          )}

          {open.rows.length > 0 && (
            <div className="card" style={{ margin: "0 0 12px", background: "var(--s2)", padding: "6px 12px" }}>
              {open.rows.map((r, i) => (
                <div key={i} className="row" style={{ padding: "7px 0", fontSize: 13.5, borderBottom: i < open.rows.length - 1 ? "1px solid var(--line)" : "none" }}>
                  <span className="muted">{t(r[0], r[1])}</span><div className="sp" /><b style={{ textAlign: "right" }}>{t(r[2], r[3])}</b>
                </div>
              ))}
            </div>
          )}

          {open.href ? (
            <a href={open.href} className="btn g">{t(open.actBn, open.actEn)} →</a>
          ) : (
            <button className="btn g" onClick={() => {
              const extra = open.id === "blood" ? ` · ${group}` : "";
              toast(t(open.doneBn, open.doneEn) + extra);
              setOpen(null);
            }}>{t(open.actBn, open.actEn)}</button>
          )}
        </div>
      )}
    </>
  );
}
