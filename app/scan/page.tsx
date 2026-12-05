"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Disclaimer, ListenButton, Phone, TopBack, useToast } from "@/components/Phone";
import { Pill3D } from "@/components/Fx";
import { useLang } from "@/lib/i18n";
import { Guide } from "@/components/Guide";
import { useAlarms } from "@/lib/alarms";
import { I } from "@/components/Icon";

/* Camera scan, demo only: the camera and photo capture are real (browser getUserMedia),
   but the "detection" returns a hard-coded result. Real recognition comes in the build phase. */
const RESULTS = [
  { brand: "Napa 500", generic: "Paracetamol 500 mg", maker: "Beximco Pharma", forBn: "জ্বর ও ব্যথা", forEn: "Fever and pain", mrp: 12, per: "10", conf: 96, color: ["#22D39B", "#ECF4F1"],
    howBn: "৬ ঘণ্টা পর পর ১-২টি, খাবারের পরে। দিনে ৮টার বেশি নয়।", howEn: "1-2 tablets every 6 hours after food. No more than 8 a day.",
    warnBn: "লিভারের রোগ থাকলে ডাক্তারকে জিজ্ঞেস করুন।", warnEn: "With liver disease, ask a doctor first.", alt: null as null | { brand: string; save: number } },
  { brand: "Seclo 20", generic: "Omeprazole 20 mg", maker: "Square Pharma", forBn: "গ্যাস ও অম্বল", forEn: "Gas and acidity", mrp: 60, per: "10", conf: 91, color: ["#5AB8FF", "#B38CFF"],
    howBn: "দিনে ১-২ বার, খাবারের ৩০ মিনিট আগে।", howEn: "1-2 times a day, 30 minutes before food.",
    warnBn: "১৪ দিনের বেশি খেলে ডাক্তারের সাথে কথা বলুন।", warnEn: "Talk to a doctor before taking it for more than 14 days.", alt: { brand: "Omenix 20", save: 15 } },
];

type Phase = "idle" | "live" | "analyzing" | "result";

export default function Scan() {
  return (
    <Phone tab="scan">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n, money } = useLang();
  const toast = useToast();
  const { addMed } = useAlarms();
  const [phase, setPhase] = useState<Phase>("idle");
  const [err, setErr] = useState<string | null>(null);
  const [shot, setShot] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);
  const [idx, setIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const r = RESULTS[idx % RESULTS.length];

  const stop = () => {
    stream.current?.getTracks().forEach((tr) => tr.stop());
    stream.current = null;
  };
  useEffect(() => stop, []);

  const openCamera = async () => {
    setErr(null);
    setShot(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setErr(t("এই ব্রাউজারে ক্যামেরা নেই। ছবি আপলোড বা ডেমো ব্যবহার করুন।", "No camera in this browser. Upload a photo or use the demo."));
      setPhase("live");
      return;
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      stream.current = s;
      setPhase("live");
      requestAnimationFrame(() => {
        if (video.current) {
          video.current.srcObject = s;
          video.current.play().catch(() => {});
        }
      });
    } catch {
      setErr(t("ক্যামেরার অনুমতি পাওয়া যায়নি। ছবি আপলোড বা ডেমো ব্যবহার করুন।", "Camera permission was not given. Upload a photo or use the demo."));
      setPhase("live");
    }
  };

  const analyze = (img: string | null) => {
    setShot(img);
    stop();
    setPhase("analyzing");
    setProgress(0);
    let p = 0;
    const iv = setInterval(() => {
      p += 7;
      setProgress(Math.min(100, p));
      if (p >= 100) {
        clearInterval(iv);
        setPhase("result");
      }
    }, 90);
  };

  const capture = () => {
    setFlash(true);
    setTimeout(() => setFlash(false), 350);
    const v = video.current;
    let img: string | null = null;
    if (v && v.videoWidth) {
      const c = document.createElement("canvas");
      c.width = v.videoWidth;
      c.height = v.videoHeight;
      c.getContext("2d")?.drawImage(v, 0, 0);
      img = c.toDataURL("image/jpeg", 0.8);
    }
    analyze(img);
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => analyze(String(rd.result));
    rd.readAsDataURL(f);
    e.target.value = "";
  };

  const again = () => {
    setIdx((i) => i + 1);
    openCamera();
  };

  return (
    <>
      <TopBack title={t("ওষুধ স্ক্যান", "Scan medicine")} right={phase === "result" ? <ListenButton /> : undefined} />
      {phase === "idle" && <Guide id="scan" />}
      <div className="muted small" style={{ padding: "0 18px 10px" }}>
        {t("পাতা বা বাক্সটা ফ্রেমের মধ্যে ধরুন। নাম, মাত্রা আর ঠিক আছে কি না দেখাবো।", "Hold the strip or box inside the frame. We show the name, strength and whether it looks OK.")}
      </div>

      <div className="cam">
        {phase === "idle" && (
          <div className="cam-placeholder">
            <div>
              <div style={{ display: "grid", placeItems: "center", marginBottom: 6 }}><Pill3D size={1.1} /></div>
              <b style={{ fontSize: 18 }}>{t("ক্যামেরা দিয়ে ওষুধ চিনুন", "Identify a medicine with your camera")}</b>
              <div className="muted small" style={{ margin: "4px 0 16px" }}>{t("ইন্টারনেট ছাড়াও নাম পড়তে পারবে (বিল্ড ফেজে)", "Works with weak internet (build phase)")}</div>
              <button className="btn g" onClick={openCamera}><I n="camera" /> {t("ক্যামেরা চালু করুন", "Open camera")}</button>
              <div className="row" style={{ gap: 8, marginTop: 8 }}>
                <button className="btn o sm" style={{ flex: 1 }} onClick={() => file.current?.click()}><I n="image" /> {t("ছবি দিন", "Upload photo")}</button>
                <button className="btn o sm" style={{ flex: 1 }} onClick={() => analyze(null)}><I n="sparkles" /> {t("ডেমো দেখুন", "Try demo")}</button>
              </div>
            </div>
          </div>
        )}

        {phase === "live" && (
          <>
            {err ? (
              <div className="cam-placeholder"><DemoPack /><div className="small" style={{ position: "absolute", top: 12, left: 12, right: 12, color: "var(--a)" }}>{err}</div></div>
            ) : (
              <video ref={video} playsInline muted autoPlay />
            )}
            <div className="frame"><b /><b /><b /><b /><div className="scanline" /></div>
            <div className="hint"><span className="chip glass" style={{ color: "var(--t)" }}>{t("ফ্রেমে ধরুন, তারপর বোতাম চাপুন", "Fit it in the frame, then tap the button")}</span></div>
          </>
        )}

        {(phase === "analyzing" || phase === "result") && (
          <>
            {shot ? <img className="shot" src={shot} alt="" /> : <div className="cam-placeholder"><DemoPack /></div>}
            {phase === "analyzing" && (
              <div className="cam-placeholder" style={{ background: "rgba(0,0,0,.55)" }}>
                <div style={{ width: "70%" }}>
                  <div className="frame" style={{ position: "relative", inset: "auto", height: 4 }} />
                  <b>{t("পড়া হচ্ছে…", "Reading…")}</b>
                  <div className="bar" style={{ marginTop: 10 }}><b style={{ width: `${progress}%`, background: "var(--g)" }} /></div>
                  <div className="small muted" style={{ marginTop: 6 }}>{progress < 40 ? t("লেখা খোঁজা হচ্ছে", "Finding text") : progress < 75 ? t("ব্র্যান্ড মেলানো হচ্ছে", "Matching brand") : t("DGDA তালিকায় যাচাই", "Checking DGDA list")}</div>
                </div>
              </div>
            )}
            {phase === "result" && <div className="detect-box" style={{ left: "16%", top: "30%", width: "68%", height: "34%" }}><span>{r.brand} · {n(r.conf)}%</span></div>}
          </>
        )}
        {flash && <div className="flash" />}
      </div>

      <input ref={file} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />

      {phase === "live" && (
        <div style={{ padding: "4px 14px 12px" }}>
          <button className="shutter" onClick={capture} aria-label={t("স্ক্যান করুন", "Scan")}><span /></button>
          <div className="row" style={{ gap: 8, marginTop: 12 }}>
            <button className="btn o sm" style={{ flex: 1 }} onClick={() => file.current?.click()}><I n="image" /> {t("গ্যালারি থেকে", "From gallery")}</button>
            <button className="btn o sm" style={{ flex: 1 }} onClick={() => { stop(); setPhase("idle"); }}>{t("বাতিল", "Cancel")}</button>
          </div>
        </div>
      )}

      {phase === "result" && (
        <div className="fade-in">
          <div className="card" style={{ borderColor: "var(--ok-line)" }}>
            <div className="row">
              <Pill3D a={r.color[0]} b={r.color[1]} size={0.7} />
              <div style={{ flex: 1 }}>
                <b style={{ fontSize: 20 }}>{r.brand}</b>
                <div className="small muted">{r.generic} · {r.maker}</div>
                <div className="chip" style={{ marginTop: 6 }}>{t(r.forBn, r.forEn)}</div>
              </div>
            </div>
            <div className="row" style={{ gap: 8, marginTop: 12 }}>
              <div style={{ flex: 1, background: "var(--gd)", border: "1px solid var(--ok-line)", borderRadius: 14, padding: 10 }}>
                <div className="small" style={{ color: "var(--g)", fontWeight: 700 }}>✓ {t("ঠিক আছে মনে হচ্ছে", "Looks OK")}</div>
                <div className="muted" style={{ fontSize: 11 }}>{t("রেজিস্ট্রেশন নম্বর মিলেছে, মেয়াদ আছে। নিশ্চিত হতে ফার্মাসিস্টকে দেখান।", "Registration matches, not expired. Show a pharmacist to be sure.")}</div>
              </div>
              <div style={{ flex: 1, background: "var(--s2)", borderRadius: 14, padding: 10 }}>
                <div className="small muted">{t("সরকারি দাম (MRP)", "Govt. price (MRP)")}</div>
                <b style={{ fontSize: 16 }}>{money(r.mrp)}</b><span className="muted small"> / {n(r.per)} {t("টি", "tabs")}</span>
              </div>
            </div>
            <div style={{ marginTop: 10, background: "var(--s2)", borderRadius: 14, padding: "10px 12px", fontSize: 14 }}>
              <b>{t("কীভাবে খাবেন: ", "How to take: ")}</b>{t(r.howBn, r.howEn)}
              <div className="small" style={{ color: "var(--a)", marginTop: 4 }}><I n="warn" /> {t(r.warnBn, r.warnEn)}</div>
            </div>
            {r.alt && (
              <div style={{ marginTop: 10, background: "var(--ok-bg)", border: "1px solid var(--ok-line)", borderRadius: 14, padding: 10 }} className="row">
                <span style={{ fontSize: 18 }}><I n="wallet" /></span>
                <div style={{ flex: 1 }}>
                  <b style={{ color: "var(--g)", fontSize: 14 }}>{t("সস্তা বিকল্প: ", "Cheaper option: ")}{r.alt.brand}</b>
                  <div className="muted" style={{ fontSize: 11 }}>{t("একই জেনেরিক, একই মাত্রা। বদলানোর আগে ডাক্তার বা ফার্মাসিস্টকে জিজ্ঞেস করুন।", "Same generic and strength. Ask your doctor or pharmacist before switching.")}</div>
                </div>
                <b style={{ color: "var(--g)" }}>-{money(r.alt.save)}</b>
              </div>
            )}
          </div>
          <div className="row" style={{ padding: "0 14px", gap: 8 }}>
            <button className="btn g" style={{ flex: 1, fontSize: 14 }} onClick={() => {
              addMed({ bn: r.brand, forBn: r.forBn, forEn: r.forEn, time: "21:00", dose: "1", foodBn: "খাবারের পরে", foodEn: "After food" });
              toast(t("রাত ৯টায় অ্যালার্ম যোগ হয়েছে", "Alarm added for 9:00 PM"));
            }}><I n="alarm" /> {t("অ্যালার্ম যোগ করুন", "Add alarm")}</button>
            <button className="btn o" style={{ flex: 1, fontSize: 14 }} onClick={again}><I n="camera" /> {t("আরেকটা স্ক্যান", "Scan another")}</button>
          </div>
          <div className="row" style={{ padding: "8px 14px 0" }}>
            <Link href="/pharmacy/" className="btn o sm"><I n="bike" /> {t("ফার্মেসি থেকে বাসায় আনুন", "Order from a pharmacy")}</Link>
          </div>
        </div>
      )}
      <Disclaimer />
    </>
  );
}

/** Simple drawn medicine strip for the demo when no camera is available. */
function DemoPack() {
  return (
    <svg viewBox="0 0 240 150" width="78%" aria-hidden>
      <rect x="10" y="20" width="220" height="110" rx="14" fill="#C9D3D0" />
      <rect x="10" y="20" width="220" height="30" rx="14" fill="#1A8F6A" />
      <text x="24" y="41" fill="#fff" fontSize="15" fontWeight="700">Napa 500</text>
      <text x="150" y="41" fill="#E7FFF6" fontSize="9">Paracetamol</text>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <ellipse cx={42 + i * 40} cy="78" rx="15" ry="10" fill="#F4F7F6" stroke="#9AA8A4" />
          <ellipse cx={42 + i * 40} cy="108" rx="15" ry="10" fill="#F4F7F6" stroke="#9AA8A4" />
        </g>
      ))}
    </svg>
  );
}
