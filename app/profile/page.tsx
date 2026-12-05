"use client";

/* Profile tab: the account card plus everything that used to sit in the home screen's three-dot menu
   (settings, privacy, help and helplines, bug and issue reports, sign in or sign out). Stored only in this browser. */

import Link from "next/link";
import { LangSwitch, Phone, ThemeSwitch, TopBack, useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { AiTag } from "@/components/AiTag";
import { useLang } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { initials, saveAccount, useAccount } from "@/lib/account";

const ITEMS = [
  { href: "/fund/", icon: "handcoins", tone: "green", bn: "দান ও আর্থিক সহায়তা", en: "Donation & Financial Support", subBn: "দান করুন, সহায়তার আবেদন, আমার রসিদ", subEn: "Donate, apply for help, my receipts" },
  { href: "/settings/", icon: "settings", tone: "teal", bn: "সেটিংস", en: "Settings", subBn: "ভাষা, থিম, নোটিফিকেশন, অ্যালার্ম", subEn: "Language, theme, notifications, alarms" },
  { href: "/settings/?s=privacy", icon: "lock", tone: "purple", bn: "গোপনীয়তা", en: "Privacy", subBn: "আপনার ডেটা, ডাউনলোড বা মুছে ফেলুন", subEn: "Your data, download or delete it" },
  { href: "/settings/?s=help", icon: "phonecall", tone: "green", bn: "সাহায্য ও হেল্পলাইন", en: "Help and helplines", subBn: "হেল্পলাইন নম্বর ও প্রশ্নোত্তর", subEn: "Helpline numbers and FAQ" },
  { href: "/settings/?s=bug", icon: "bug", tone: "amber", bn: "বাগ রিপোর্ট", en: "Report a bug", subBn: "অ্যাপে কিছু কাজ না করলে", subEn: "When something in the app does not work" },
  { href: "/settings/?s=issue", icon: "flag", tone: "red", bn: "সমস্যা জানান", en: "Report an issue", subBn: "ভুল তথ্য, বেশি টাকা, নকল ওষুধ", subEn: "Wrong info, overcharging, fake medicine" },
];

export default function ProfilePage() {
  return (
    <Phone tab="profile">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n } = useLang();
  const toast = useToast();
  const { acc, ready } = useAccount();
  const [theme] = useTheme();

  return (
    <>
      <TopBack title={t("প্রোফাইল", "Profile")} />

      <div className="card" style={{ background: "linear-gradient(135deg, rgba(34,211,155,.14), rgba(var(--fade-rgb),.9))", borderColor: "rgba(34,211,155,.3)" }}>
        {ready && acc ? (
          <div className="row">
            <div className="av" style={{ width: 56, height: 56, fontSize: 22 }}>{initials(acc.name)}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <b style={{ fontSize: 17 }}>{acc.name}</b>
              <div className="small muted">{acc.phone ? "+880 " + n(acc.phone) : acc.email}</div>
              {acc.blood && <span className="chip r" style={{ fontSize: 10.5, marginTop: 4 }}><I n="droplet" size={11} /> {acc.blood}</span>}
            </div>
            <Link href="/settings/?s=profile" className="btn o sm" style={{ width: "auto", paddingInline: 12 }}><I n="pencil" size={15} /> {t("এডিট", "Edit")}</Link>
          </div>
        ) : (
          <>
            <div className="row">
              <div className="av" style={{ width: 56, height: 56, background: "var(--s3)", color: "var(--m)" }}><I n="user" size={26} /></div>
              <div style={{ flex: 1 }}>
                <b>{t("আপনি সাইন ইন করেননি", "You are not signed in")}</b>
                <div className="small muted">{t("প্রোফাইল ও পরিবারের তথ্য রাখতে সাইন ইন করুন", "Sign in to keep your profile and family details")}</div>
              </div>
            </div>
            {ready && (
              <div className="row" style={{ gap: 8, marginTop: 12 }}>
                <Link href="/login/" className="btn g sm" style={{ flex: 1 }}><I n="login" size={16} /> {t("সাইন ইন", "Sign in")}</Link>
                <Link href="/login/?mode=signup" className="btn o sm" style={{ flex: 1 }}>{t("অ্যাকাউন্ট খুলুন", "Create account")}</Link>
              </div>
            )}
          </>
        )}
      </div>

      <div className="set-group">
        <div className="set-row">
          <span className={"ic tone-" + (theme === "light" ? "amber" : "blue")}><I n={theme === "light" ? "sun" : "moon"} size={18} /></span>
          <span style={{ flex: 1, minWidth: 0 }}>{t("থিম", "Theme")}<small>{t("ডার্ক বা হালকা সবুজ", "Dark or light green")}</small></span>
          <ThemeSwitch />
        </div>
        {/* Language switch lives here (moved from the Home header) */}
        <div className="set-row" style={{ borderTop: "1px solid var(--line)" }}>
          <span className="ic tone-teal"><I n="globe" size={18} /></span>
          <span style={{ flex: 1, minWidth: 0 }}>{t("ভাষা", "Language")}<small>{t("বাংলা বা ইংরেজি", "Bangla or English")}</small></span>
          <LangSwitch compact />
        </div>
      </div>

      <div className="set-group">
        {ITEMS.map((m) => (
          <Link key={m.href} href={m.href} className="set-row">
            <span className={"ic tone-" + m.tone}><I n={m.icon} size={18} /></span>
            <span style={{ flex: 1, minWidth: 0 }}>{t(m.bn, m.en)}<small>{t(m.subBn, m.subEn)}</small></span>
            <I n="chevron" size={18} style={{ color: "var(--m)" }} />
          </Link>
        ))}
        {ready && acc && (
          <button className="set-row" style={{ color: "var(--r)", borderTop: "1px solid var(--line)" }} onClick={() => { saveAccount(null); toast(t("সাইন আউট হয়েছে", "Signed out")); }}>
            <span className="ic tone-red"><I n="logout" size={18} /></span>
            <span style={{ flex: 1 }}>{t("সাইন আউট", "Sign out")}</span>
          </button>
        )}
      </div>

      <div className="row" style={{ justifyContent: "center", gap: 8, padding: "6px 14px 4px" }}>
        <span className="logo" style={{ width: 30, height: 30, borderRadius: 9, padding: 1, boxShadow: "none" }}><img src="/logo-mark.png" alt="Sustho" /></span>
        <b style={{ fontSize: 14 }}>Sustho</b>
        <AiTag />
      </div>
      <div className="row" style={{ justifyContent: "center", paddingBottom: 12 }}><span className="demo">{t("ডেমো ডেটা · স্ট্যাটিক প্রোটোটাইপ", "Demo data · Static prototype")}</span></div>
    </>
  );
}
