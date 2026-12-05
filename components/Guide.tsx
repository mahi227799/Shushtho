"use client";

/* Top of every feature screen, laid out like a clean booking app:
   1. A green banner: a short question, what the feature is, one button that jumps to it, and the scene art.
   2. "How to use it": numbered steps as round pastel icon tiles.
   3. "Why it helps" as two short lines.
   Emergency screens skip the banner and keep a one-tap bar, so the main button stays on top.
   The steps can be hidden; the choice is remembered per screen on this phone. */

import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";
import { GUIDES, HEROES, TONES } from "@/lib/guides";
import { I } from "@/components/Icon";
import { Scene, type Kind } from "@/components/Scene";

export function Guide({ id, scene }: { id: keyof typeof GUIDES; scene?: Kind }) {
  const { t, n } = useLang();
  const g = GUIDES[id];
  const hero = HEROES[id];
  const tone = TONES[id] ?? "green";
  const urgent = !!g?.urgent || !hero;
  const key = "sustho-guide-" + id;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const s = localStorage.getItem(key);
    if (s === "open") setOpen(true);
    if (s === "closed") setOpen(false);
  }, [key]);

  if (!g) return null;
  const set = (v: boolean) => {
    setOpen(v);
    localStorage.setItem(key, v ? "open" : "closed");
  };
  const jump = () => document.getElementById("feature-start")?.scrollIntoView({ behavior: "smooth", block: "start" });

  const steps = (
    <>
      <ol className="steps2">
        {g.how.map((s, i) => (
          <li key={i}>
            <span className={"step-circle tone-" + tone}>
              <I n={s.icon} size={26} />
              <span className="step-no">{n(i + 1)}</span>
            </span>
            <span className="step-t">{t(...s.l)}</span>
          </li>
        ))}
      </ol>
      <div className="why2">
        <div className="why2-h"><I n="heart" size={15} /> {t("কেন দরকার?", "Why it helps")}</div>
        {g.why.map((w, i) => (
          <div key={i} className="why2-i"><I n="check" size={15} /> <span>{t(...w)}</span></div>
        ))}
      </div>
    </>
  );

  if (urgent) {
    return (
      <>
        {!open ? (
          <div className="guide-bar">
            <span className="guide-ic tone-green"><I n="help" size={18} /></span>
            <span className="guide-bar-t">
              <b>{t("এটা কী, কীভাবে ব্যবহার করবেন?", "What is this, and how do I use it?")}</b>
              <span className="muted small">{t("সহজ গাইড দেখতে তীর চিহ্নে চাপুন", "Tap the arrow to see the easy guide")}</span>
            </span>
            <button className="guide-arrow" onClick={() => set(true)} aria-expanded={false} aria-label={t("সহজ গাইড খুলুন", "Open the easy guide")}>
              <I n="chevron" size={20} style={{ transform: "rotate(90deg)" }} />
            </button>
          </div>
        ) : (
          <section className="guide fade-in" aria-label={t("সহজ গাইড", "Easy guide")}>
            <div className="guide-head">
              <span className="guide-ic tone-green"><I n={g.icon} size={18} /></span>
              <b style={{ flex: 1, fontSize: 15, lineHeight: 1.35 }}>{t(...g.what)}</b>
              <button className="guide-x" onClick={() => set(false)} aria-expanded={true}>
                {t("লুকান", "Hide")} <I n="chevron" size={15} style={{ transform: "rotate(-90deg)" }} />
              </button>
            </div>
            {steps}
          </section>
        )}
        <div id="feature-start" />
      </>
    );
  }

  return (
    <>
      <section className="fhero" aria-label={t(...hero.q)}>
        <div className="fhero-top">
          <div className="fhero-txt">
            <h2>{t(...hero.q)}</h2>
            <p>{t(...g.what)}</p>
            <button className="fhero-cta" onClick={jump}>{t(...hero.cta)} <I n="arrow" size={16} /></button>
          </div>
          <span className={"fhero-art tone-" + tone} aria-hidden><I n={g.icon} size={40} stroke={1.7} /></span>
        </div>
        {scene && <div className="fhero-scene"><Scene kind={scene} /></div>}
      </section>

      <div className="sec-row">
        <span style={{ display: "grid", gap: 1 }}>
          <b>{t("কীভাবে ব্যবহার করবেন", "How to use it")}</b>
          {!open && <span className="muted small">{t("ধাপগুলো দেখতে তীর চিহ্নে চাপুন", "Tap the arrow to see the steps")}</span>}
        </span>
        <div className="sp" />
        <button className="guide-arrow" onClick={() => set(!open)} aria-expanded={open} aria-label={open ? t("ধাপগুলো লুকান", "Hide the steps") : t("ধাপগুলো দেখুন", "Show the steps")}>
          <I n="chevron" size={20} style={{ transform: open ? "rotate(-90deg)" : "rotate(90deg)" }} />
        </button>
      </div>
      {open && <div className="fade-in">{steps}</div>}
      <div id="feature-start" style={{ scrollMarginTop: 12 }} />
    </>
  );
}
