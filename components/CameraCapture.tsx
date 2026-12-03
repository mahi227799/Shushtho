"use client";

/* Reusable camera box: live back camera with a scan frame, shutter, photo upload and a demo fallback.
   Uses the browser camera only; the photo never leaves the phone. */

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/i18n";
import { I } from "@/components/Icon";

export function CameraCapture({ onCapture, onCancel, hint, demo }: { onCapture: (img: string | null) => void; onCancel: () => void; hint: string; demo: React.ReactNode }) {
  const { t } = useLang();
  const [err, setErr] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const file = useRef<HTMLInputElement>(null);

  const stop = () => {
    stream.current?.getTracks().forEach((tr) => tr.stop());
    stream.current = null;
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setErr(t("এই ব্রাউজারে ক্যামেরা নেই। ছবি দিন বা ডেমো দেখুন।", "No camera in this browser. Upload a photo or try the demo."));
        return;
      }
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
        if (cancelled) { s.getTracks().forEach((x) => x.stop()); return; }
        stream.current = s;
        if (video.current) {
          video.current.srcObject = s;
          video.current.play().catch(() => {});
        }
      } catch {
        setErr(t("ক্যামেরার অনুমতি পাওয়া যায়নি। ছবি দিন বা ডেমো দেখুন।", "Camera permission was not given. Upload a photo or try the demo."));
      }
    })();
    return () => { cancelled = true; stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    stop();
    onCapture(img);
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => { stop(); onCapture(String(rd.result)); };
    rd.readAsDataURL(f);
    e.target.value = "";
  };

  return (
    <>
      <div className="cam">
        {err ? (
          <div className="cam-placeholder">{demo}<div className="small" style={{ position: "absolute", top: 12, left: 12, right: 12, color: "var(--a)" }}>{err}</div></div>
        ) : (
          <video ref={video} playsInline muted autoPlay />
        )}
        <div className="frame"><b /><b /><b /><b /><div className="scanline" /></div>
        <div className="hint"><span className="chip glass" style={{ color: "var(--t)" }}>{hint}</span></div>
        {flash && <div className="flash" />}
      </div>
      <input ref={file} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
      <div style={{ padding: "4px 14px 12px" }}>
        <button className="shutter" onClick={capture} aria-label={t("ছবি তুলুন", "Take photo")}><span /></button>
        <div className="row" style={{ gap: 8, marginTop: 12 }}>
          <button className="btn o sm" style={{ flex: 1 }} onClick={() => file.current?.click()}><I n="image" /> {t("গ্যালারি থেকে", "From gallery")}</button>
          <button className="btn o sm" style={{ flex: 1 }} onClick={() => { stop(); onCapture(null); }}><I n="sparkles" /> {t("ডেমো", "Demo")}</button>
          <button className="btn o sm" style={{ flex: 1 }} onClick={() => { stop(); onCancel(); }}>{t("বাতিল", "Cancel")}</button>
        </div>
      </div>
    </>
  );
}
