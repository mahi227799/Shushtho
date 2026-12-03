"use client";

/* Medicine alarms, fully in the browser (no backend):
   - schedule is saved in localStorage
   - a timer checks every few seconds and rings at the set time
   - ringing = full-screen alarm + beeping (Web Audio) + vibration + system notification if allowed
   Browsers only run this while the page is open; real background alarms come with the installable app later. */

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useLang } from "./i18n";

export type Med = {
  id: string;
  bn: string; // brand name as shown (brand names stay in English letters)
  forBn: string;
  forEn: string;
  time: string; // "HH:MM" 24h
  dose: string; // e.g. "১টি" handled by UI
  foodBn: string;
  foodEn: string;
  on: boolean;
  abx?: boolean;
};

const DEFAULT_MEDS: Med[] = [
  { id: "m1", bn: "Gastroril 20", forBn: "গ্যাস ও অম্বল", forEn: "Gas and acidity", time: "08:00", dose: "1", foodBn: "খাবারের আগে", foodEn: "Before food", on: true },
  { id: "m2", bn: "Napa 500", forBn: "জ্বর ও ব্যথা", forEn: "Fever and pain", time: "14:00", dose: "1", foodBn: "খাবারের পরে", foodEn: "After food", on: true },
  { id: "m3", bn: "Gastroril 20", forBn: "গ্যাস ও অম্বল", forEn: "Gas and acidity", time: "20:00", dose: "1", foodBn: "খাবারের আগে", foodEn: "Before food", on: true },
  { id: "m4", bn: "Azicin 500", forBn: "অ্যান্টিবায়োটিক, ৫ দিনের কোর্স", forEn: "Antibiotic, 5-day course", time: "21:00", dose: "1", foodBn: "খাবারের ১ ঘণ্টা আগে", foodEn: "1 hour before food", on: true, abx: true },
  { id: "m5", bn: "Amdocal 5", forBn: "উচ্চ রক্তচাপ", forEn: "High blood pressure", time: "22:00", dose: "1", foodBn: "খাবারের পরে", foodEn: "After food", on: true },
];

type Ctx = {
  meds: Med[];
  taken: Record<string, boolean>;
  ringing: Med | null;
  notifPerm: NotificationPermission | "unsupported";
  toggleTaken: (id: string) => void;
  toggleOn: (id: string) => void;
  addMed: (m: Omit<Med, "id" | "on">) => void;
  removeMed: (id: string) => void;
  testAlarm: (seconds: number) => void;
  requestNotif: () => void;
  dismiss: (took: boolean) => void;
  snooze: () => void;
  testCountdown: number | null;
};

const AlarmCtx = createContext<Ctx | null>(null);
const today = () => new Date().toISOString().slice(0, 10);
const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

export function AlarmProvider({ children }: { children: React.ReactNode }) {
  const { t } = useLang();
  const [meds, setMeds] = useState<Med[]>(DEFAULT_MEDS);
  const [taken, setTaken] = useState<Record<string, boolean>>({ m1: true, m2: true });
  const [ringing, setRinging] = useState<Med | null>(null);
  const [notifPerm, setNotifPerm] = useState<NotificationPermission | "unsupported">("default");
  const [testAt, setTestAt] = useState<{ at: number; med: Med } | null>(null);
  const [testCountdown, setTestCountdown] = useState<number | null>(null);
  const fired = useRef<Record<string, string>>({});
  const audio = useRef<AudioContext | null>(null);
  const beepTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const loaded = useRef(false);

  // load / save
  useEffect(() => {
    try {
      const m = localStorage.getItem("shushtho-meds");
      if (m) setMeds(JSON.parse(m));
      const tk = JSON.parse(localStorage.getItem("shushtho-taken") || "null");
      if (tk && tk.day === today()) setTaken(tk.v);
    } catch {}
    setNotifPerm(typeof Notification === "undefined" ? "unsupported" : Notification.permission);
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (loaded.current) localStorage.setItem("shushtho-meds", JSON.stringify(meds));
  }, [meds]);
  useEffect(() => {
    if (loaded.current) localStorage.setItem("shushtho-taken", JSON.stringify({ day: today(), v: taken }));
  }, [taken]);

  // Unlock audio on the first tap anywhere (browsers block sound until the user interacts)
  useEffect(() => {
    const unlock = () => {
      if (!audio.current) {
        try {
          audio.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        } catch {}
      }
      audio.current?.resume();
    };
    window.addEventListener("pointerdown", unlock);
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);

  const stopSound = useCallback(() => {
    if (beepTimer.current) clearInterval(beepTimer.current);
    beepTimer.current = null;
    navigator.vibrate?.(0);
  }, []);

  const ring = useCallback(
    (m: Med) => {
      setRinging(m);
      const ctx = audio.current;
      const beep = () => {
        if (!ctx) return;
        [0, 0.18, 0.36].forEach((d, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = "sine";
          o.frequency.value = i === 2 ? 1175 : 880;
          g.gain.setValueAtTime(0.0001, ctx.currentTime + d);
          g.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + d + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + d + 0.16);
          o.connect(g).connect(ctx.destination);
          o.start(ctx.currentTime + d);
          o.stop(ctx.currentTime + d + 0.18);
        });
        navigator.vibrate?.([300, 150, 300]);
      };
      beep();
      if (beepTimer.current) clearInterval(beepTimer.current);
      beepTimer.current = setInterval(beep, 1400);
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        try {
          new Notification(t("ওষুধ খাওয়ার সময়", "Time for your medicine"), {
            body: `${m.bn} · ${t(m.foodBn, m.foodEn)}`,
            icon: "/icon.svg",
            tag: m.id,
          });
        } catch {}
      }
    },
    [t]
  );

  // the clock
  useEffect(() => {
    const iv = setInterval(() => {
      const now = new Date();
      if (testAt) {
        const left = Math.ceil((testAt.at - now.getTime()) / 1000);
        setTestCountdown(left > 0 ? left : null);
        if (left <= 0) {
          setTestAt(null);
          ring(testAt.med);
        }
      }
      if (ringing) return;
      const key = hhmm(now);
      for (const m of meds) {
        if (m.on && m.time === key && fired.current[m.id] !== today() + key && !taken[m.id]) {
          fired.current[m.id] = today() + key;
          ring(m);
          break;
        }
      }
    }, 1000);
    return () => clearInterval(iv);
  }, [meds, ringing, taken, testAt, ring]);

  const dismiss = (took: boolean) => {
    if (ringing && took && meds.some((m) => m.id === ringing.id)) setTaken((x) => ({ ...x, [ringing.id]: true }));
    setRinging(null);
    stopSound();
  };
  const snooze = () => {
    if (ringing) setTestAt({ at: Date.now() + 60_000, med: ringing });
    setRinging(null);
    stopSound();
  };

  const value: Ctx = {
    meds,
    taken,
    ringing,
    notifPerm,
    testCountdown,
    toggleTaken: (id) => setTaken((x) => ({ ...x, [id]: !x[id] })),
    toggleOn: (id) => setMeds((ms) => ms.map((m) => (m.id === id ? { ...m, on: !m.on } : m))),
    addMed: (m) => setMeds((ms) => (ms.some((x) => x.bn === m.bn && x.time === m.time) ? ms : [...ms, { ...m, id: "u" + Date.now() + Math.random().toString(36).slice(2, 6), on: true }].sort((a, b) => a.time.localeCompare(b.time)))),
    removeMed: (id) => setMeds((ms) => ms.filter((m) => m.id !== id)),
    testAlarm: (s) => {
      audio.current?.resume();
      const next = meds.find((m) => m.on && !taken[m.id]) || meds[0];
      setTestAt({ at: Date.now() + s * 1000, med: next });
      setTestCountdown(s);
    },
    requestNotif: () => {
      if (typeof Notification === "undefined") return;
      Notification.requestPermission().then(setNotifPerm);
    },
    dismiss,
    snooze,
  };

  return <AlarmCtx.Provider value={value}>{children}</AlarmCtx.Provider>;
}

export function useAlarms() {
  const c = useContext(AlarmCtx);
  if (!c) throw new Error("useAlarms must be used inside AlarmProvider");
  return c;
}

/** "20:00" -> "রাত ৮:০০" / "8:00 PM" */
export function useFmtTime() {
  const { lang, n } = useLang();
  return (time: string) => {
    const [h, m] = time.split(":").map(Number);
    if (lang === "en") return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
    const part = h < 5 ? "রাত" : h < 12 ? "সকাল" : h < 16 ? "দুপুর" : h < 18 ? "বিকেল" : h < 20 ? "সন্ধ্যা" : "রাত";
    return `${part} ${n(((h + 11) % 12) + 1)}:${n(String(m).padStart(2, "0"))}`;
  };
}

export function slotIcon(time: string) {
  const h = Number(time.split(":")[0]);
  return h < 11 ? "☀️" : h < 17 ? "🌤️" : "🌙";
}
