"use client";

import { useState } from "react";
import { Phone, TopBack, useToast } from "@/components/Phone";
import { Pill3D, Tilt } from "@/components/Fx";
import { useLang } from "@/lib/i18n";
import { useAlarms, useFmtTime } from "@/lib/alarms";
import { I, SlotIcon } from "@/components/Icon";
import { Scene } from "@/components/Scene";
import { Guide } from "@/components/Guide";

const FOOD = [
  { bn: "খাবারের আগে", en: "Before food" },
  { bn: "খাবারের পরে", en: "After food" },
  { bn: "খাবারের সাথে", en: "With food" },
];

export default function Reminders() {
  return (
    <Phone tab={null}>
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n } = useLang();
  const toast = useToast();
  const fmt = useFmtTime();
  const { meds, taken, toggleOn, toggleTaken, addMed, removeMed, testAlarm, testCountdown, notifPerm, requestNotif } = useAlarms();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [time, setTime] = useState("09:00");
  const [food, setFood] = useState(1);

  const now = new Date();
  const nowKey = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const next = meds.filter((m) => m.on && !taken[m.id]).find((m) => m.time >= nowKey) || meds.find((m) => m.on && !taken[m.id]);
  const done = meds.filter((m) => m.on && taken[m.id]).length;
  const total = meds.filter((m) => m.on).length;

  return (
    <>
      <TopBack title={t("ওষুধের অ্যালার্ম", "Medicine alarms")} />
      <Scene kind="alarms" />
      <Guide id="reminders" />

      {/* Next dose hero */}
      <div style={{ margin: "0 14px 12px" }}>
        <Tilt max={10} className="card on-dark" style={{ margin: 0, background: "radial-gradient(120% 140% at 90% 10%, #1d8a68 0%, #0b3b2e 55%, #08201a 100%)", borderColor: "var(--ok-line)", overflow: "hidden" }}>
          <div className="row">
            <div className="z1" style={{ flex: 1 }}>
              <div className="small" style={{ color: "#9ff0d3", fontWeight: 600 }}>{t("পরের ডোজ", "Next dose")}</div>
              {next ? (
                <>
                  <div style={{ fontSize: 30, fontWeight: 700, lineHeight: 1.1 }}>{fmt(next.time)}</div>
                  <div style={{ fontSize: 16, fontWeight: 600 }}>{next.bn}</div>
                  <div className="small" style={{ opacity: 0.8 }}>{t(next.foodBn, next.foodEn)}</div>
                </>
              ) : (
                <div style={{ fontSize: 20, fontWeight: 700 }}>{t("আজকের সব ওষুধ খাওয়া হয়েছে ", "All done for today ")}</div>
              )}
            </div>
            <div className="z2"><Pill3D a={next?.abx ? "#FFB547" : "#22D39B"} /></div>
          </div>
          <div className="bar z1" style={{ marginTop: 12, background: "rgba(0,0,0,.3)" }}>
            <b style={{ width: `${total ? (done / total) * 100 : 0}%`, background: "linear-gradient(90deg,#9ff0d3,#22D39B)" }} />
          </div>
          <div className="small z1" style={{ marginTop: 4, opacity: 0.8 }}>{t(`আজ ${n(done)} / ${n(total)} টি খাওয়া হয়েছে`, `${done} of ${total} taken today`)}</div>
        </Tilt>
      </div>

      {/* Alarm setup */}
      <div className="card">
        <div className="row">
          <span className="ic tone-purple"><I n="bellring" /></span>
          <div style={{ flex: 1 }}>
            <b style={{ fontSize: 14 }}>{t("অ্যালার্ম কীভাবে বাজবে", "How alarms ring")}</b>
            <div className="small muted">{t("শব্দ + ভাইব্রেশন + নোটিফিকেশন", "Sound + vibration + notification")}</div>
          </div>
        </div>
        <div className="row" style={{ gap: 8, marginTop: 10 }}>
          <button className={"btn sm " + (notifPerm === "granted" ? "o" : "g")} style={{ flex: 1 }} disabled={notifPerm === "granted" || notifPerm === "unsupported"}
            onClick={requestNotif}>
            {notifPerm === "granted" ? t("✓ নোটিফিকেশন চালু", "✓ Notifications on") : notifPerm === "unsupported" ? t("নোটিফিকেশন নেই", "No notifications") : t("নোটিফিকেশন চালু করুন", "Allow notifications")}
          </button>
          <button className="btn o sm" style={{ flex: 1 }} onClick={() => { testAlarm(10); toast(t("১০ সেকেন্ড পরে অ্যালার্ম বাজবে", "Alarm will ring in 10 seconds")); }} disabled={testCountdown != null}>
            {testCountdown != null ? `⏳ ${n(testCountdown)}${t(" সেকেন্ড", "s")}` : t("▶ ১০ সেকেন্ডে টেস্ট", "▶ Test in 10 s")}
          </button>
        </div>
        <div className="muted" style={{ fontSize: 11, marginTop: 8 }}>{t("ডেমো: পেজ খোলা থাকলে অ্যালার্ম বাজে। পুরো অ্যাপে ফোন লক থাকলেও বাজবে।", "Demo: alarms ring while this page is open. The full app will ring even when the phone is locked.")}</div>
      </div>

      <div className="row" style={{ padding: "4px 18px 8px" }}>
        <b style={{ fontSize: 16 }}>{t("সময়সূচি", "Schedule")}</b>
        <div className="sp" />
        <button className="chip" onClick={() => setAdding(!adding)}>{adding ? t("✕ বাতিল", "✕ Cancel") : t("＋ নতুন অ্যালার্ম", "＋ New alarm")}</button>
      </div>

      {adding && (
        <div className="card fade-in">
          <label className="small muted">{t("ওষুধের নাম", "Medicine name")}</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Napa 500" style={{ margin: "4px 0 10px" }} />
          <div className="row" style={{ gap: 10, alignItems: "flex-start" }}>
            <div style={{ flex: 1 }}>
              <label className="small muted">{t("সময়", "Time")}</label>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} style={{ marginTop: 4 }} />
            </div>
            <div style={{ flex: 1 }}>
              <label className="small muted">{t("খাবার", "Food")}</label>
              <select value={food} onChange={(e) => setFood(Number(e.target.value))} style={{ marginTop: 4 }}>
                {FOOD.map((f, i) => <option key={i} value={i}>{t(f.bn, f.en)}</option>)}
              </select>
            </div>
          </div>
          <button className="btn g" style={{ marginTop: 12 }} onClick={() => {
            if (!name.trim()) { toast(t("ওষুধের নাম লিখুন", "Type the medicine name")); return; }
            addMed({ bn: name.trim(), forBn: "আপনার যোগ করা", forEn: "Added by you", time, dose: "1", foodBn: FOOD[food].bn, foodEn: FOOD[food].en });
            setAdding(false); setName("");
            toast(t(`${fmt(time)} এ অ্যালার্ম সেট হয়েছে`, `Alarm set for ${fmt(time)}`));
          }}>{t("অ্যালার্ম সেট করুন", "Set alarm")}</button>
        </div>
      )}

      <div className="stagger">
        {meds.map((m) => (
          <div key={m.id} className="card" style={{ padding: "12px 14px", opacity: m.on ? 1 : 0.55, borderColor: next?.id === m.id ? "var(--ok-line)" : undefined }}>
            <div className="row">
              <div style={{ textAlign: "center", minWidth: 62 }}>
                <div><SlotIcon time={m.time} size={22} /></div>
                <b style={{ fontSize: 13 }}>{fmt(m.time)}</b>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <b style={{ fontSize: 15 }}>{m.bn}</b>{" "}
                {m.abx && <span className="chip a" style={{ fontSize: 10, padding: "1px 7px" }}>{t("অ্যান্টিবায়োটিক", "Antibiotic")}</span>}
                <div className="small muted">{t(m.forBn, m.forEn)} · {t(m.foodBn, m.foodEn)}</div>
                <div className="row" style={{ gap: 6, marginTop: 6 }}>
                  <button className={"chip" + (taken[m.id] ? "" : " n")} onClick={() => toggleTaken(m.id)}>{taken[m.id] ? t("✓ খেয়েছি", "✓ Taken") : t("খেয়েছি?", "Taken?")}</button>
                  {m.id.startsWith("u") && <button className="chip r" onClick={() => removeMed(m.id)}>{t("মুছুন", "Delete")}</button>}
                </div>
              </div>
              <button className={"toggle" + (m.on ? "" : " off")} onClick={() => toggleOn(m.id)} aria-pressed={m.on} aria-label={`${m.bn} alarm`} />
            </div>
          </div>
        ))}
      </div>
      <div className="disclaimer">{t("ডাক্তার যেভাবে বলেছেন সেভাবেই খান · ডেমো ডেটা", "Take medicines as your doctor said · demo data")}</div>
    </>
  );
}
