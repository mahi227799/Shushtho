"use client";

/* First-open welcome: pick language, who the app is for, and allow alarm notifications.
   Saved in localStorage so it shows once. "Replay welcome" in the side panel shows it again. */

import { useEffect, useState } from "react";
import { useLang, type Lang } from "@/lib/i18n";
import { AiTag } from "@/components/AiTag";
import { useAlarms } from "@/lib/alarms";
import { I } from "@/components/Icon";

export const WHO = [
  { id: "me", icon: "user", bn: "নিজের জন্য", en: "Myself" },
  { id: "amma", icon: "userround", bn: "আম্মার জন্য", en: "My mother" },
  { id: "abba", icon: "userround", bn: "আব্বার জন্য", en: "My father" },
  { id: "child", icon: "baby", bn: "সন্তানের জন্য", en: "My child" },
];

export const ONBOARD_EVENT = "sustho-onboard";

export function Onboarding() {
  const { t, setLang, lang } = useLang();
  const { requestNotif, notifPerm } = useAlarms();
  const [show, setShow] = useState(false);
  const [step, setStep] = useState(0);
  const [who, setWho] = useState("amma");

  useEffect(() => {
    if (!localStorage.getItem("sustho-onboarded")) setShow(true);
    const replay = () => { setStep(0); setShow(true); };
    window.addEventListener(ONBOARD_EVENT, replay);
    return () => window.removeEventListener(ONBOARD_EVENT, replay);
  }, []);

  if (!show) return null;

  const pickLang = (l: Lang) => { setLang(l); setStep(1); };
  const finish = () => {
    localStorage.setItem("sustho-onboarded", "1");
    localStorage.setItem("sustho-for", who);
    window.dispatchEvent(new Event("sustho-for"));
    setShow(false);
  };

  return (
    <div className="overlay onboard" role="dialog" aria-label={t("স্বাগতম", "Welcome")}>
      <div className="dots" aria-hidden>
        {[0, 1, 2].map((i) => <i key={i} className={i === step ? "on" : ""} />)}
      </div>

      {step === 0 && (
        <div className="ob-step" key="s0">
          <div className="logo-card"><img src="/logo-full.png" alt="Sustho: Heal, Connect, Thrive" /></div>
          <AiTag both style={{ marginTop: 10 }} />
          <div style={{ fontSize: 26, fontWeight: 700, marginTop: 18 }}>সুস্থ · Sustho</div>
          <div className="muted" style={{ marginTop: 4 }}>সঠিক হাসপাতাল, সঠিক ওষুধ, সহজ বাংলায়</div>
          <div className="muted small">The right hospital, the right medicine</div>
          <div style={{ fontWeight: 700, margin: "30px 0 12px" }}>ভাষা বেছে নিন · Choose your language</div>
          <div style={{ display: "grid", gap: 10, width: "100%" }}>
            <button className="ob-choice" onClick={() => pickLang("bn")}><span className="ob-ic">অ</span><span><b>বাংলা</b><small>সব লেখা ও কথা বাংলায়</small></span><span className="sp" />›</button>
            <button className="ob-choice" onClick={() => pickLang("en")}><span className="ob-ic">A</span><span><b>English</b><small>Text and audio in English</small></span><span className="sp" />›</button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="ob-step" key="s1">
          <div style={{ fontSize: 44 }}><I n="users" /></div>
          <div style={{ fontSize: 24, fontWeight: 700, marginTop: 8 }}>{t("কার জন্য ব্যবহার করবেন?", "Who is this for?")}</div>
          <div className="muted" style={{ margin: "4px 0 20px" }}>{t("পরে পরিবারের আরও সদস্য যোগ করতে পারবেন", "You can add more family members later")}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, width: "100%" }}>
            {WHO.map((w) => (
              <button key={w.id} className={"ob-card" + (who === w.id ? " on" : "")} onClick={() => setWho(w.id)} aria-pressed={who === w.id}>
                <span className={"ic tone-" + ({ me: "green", amma: "pink", abba: "blue", child: "amber" } as Record<string, string>)[w.id]} style={{ width: 54, height: 54, borderRadius: 18 }}><I n={w.icon} size={28} /></span>
                <b>{t(w.bn, w.en)}</b>
                {who === w.id && <span className="ob-check">✓</span>}
              </button>
            ))}
          </div>
          <button className="btn g big" style={{ marginTop: 22 }} onClick={() => setStep(2)}>{t("পরের ধাপ", "Next")} →</button>
          <button className="small muted" style={{ marginTop: 12 }} onClick={() => setStep(0)}>‹ {lang === "bn" ? "ভাষা বদলান" : "Change language"}</button>
        </div>
      )}

      {step === 2 && (
        <div className="ob-step" key="s2">
          <div style={{ fontSize: 44 }}><I n="alarm" /></div>
          <div style={{ fontSize: 24, fontWeight: 700, marginTop: 8 }}>{t("ওষুধের সময় মনে করিয়ে দেব", "We'll remind you of medicines")}</div>
          <div className="muted" style={{ margin: "4px 0 18px" }}>{t("নোটিফিকেশন চালু করলে ওষুধের সময় অ্যালার্ম বাজবে", "Allow notifications so alarms can ring at medicine time")}</div>
          <div className="card" style={{ margin: "0 0 16px", width: "100%", textAlign: "left" }}>
            {[
              ["siren", t("এক চাপে জরুরি সাহায্য ও সঠিক হাসপাতাল", "One tap for emergency help and the right hospital")],
              ["camera", t("ক্যামেরায় ওষুধ চিনুন", "Identify medicines with your camera")],
              ["volume", t("সব কিছু পড়ে শোনাবে", "Everything can be read aloud")],
            ].map(([i, s]) => (
              <div key={s} className="row" style={{ padding: "7px 0", fontSize: 14 }}><span className="ic tone-green" style={{ width: 34, height: 34, borderRadius: 11 }}><I n={i} size={18} /></span>{s}</div>
            ))}
          </div>
          <button className="btn o" disabled={notifPerm === "granted" || notifPerm === "unsupported"} onClick={requestNotif}>
            {notifPerm === "granted" ? t("✓ নোটিফিকেশন চালু", "✓ Notifications on") : notifPerm === "unsupported" ? t("এই ব্রাউজারে নোটিফিকেশন নেই", "No notifications in this browser") : t("নোটিফিকেশন চালু করুন", "Allow notifications")}
          </button>
          <button className="btn g big" style={{ marginTop: 10 }} onClick={finish}>{t("শুরু করুন", "Get started")}</button>
          <div className="disclaimer" style={{ marginTop: 10 }}>{t("এটি তথ্যের জন্য, ডাক্তারের পরামর্শের বিকল্প নয়। জরুরি হলে ৯৯৯।", "For information, not a substitute for a doctor. Emergency: 999.")}</div>
        </div>
      )}

      {step > 0 && step < 2 && <button className="ob-skip small muted" onClick={finish}>{t("এড়িয়ে যান", "Skip")}</button>}
    </div>
  );
}
