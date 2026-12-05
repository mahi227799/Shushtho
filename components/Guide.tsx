"use client";

/* "Easy guide" card at the top of every feature screen:
   What is it? · Why it helps · How to use (numbered steps with icons).
   It can be folded; the choice is remembered per screen on this phone. */

import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";
import { GUIDES } from "@/lib/guides";
import { I } from "@/components/Icon";

export function Guide({ id }: { id: keyof typeof GUIDES }) {
  const { t, n } = useLang();
  const g = GUIDES[id];
  const key = "sustho-guide-" + id;
  const [open, setOpen] = useState(!g?.urgent);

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

  if (!open) {
    return (
      <button className="guide-bar" onClick={() => set(true)} aria-expanded={false}>
        <span className="guide-ic tone-green"><I n="help" size={18} /></span>
        <span className="guide-bar-t">
          <b>{t("এটা কী, কীভাবে ব্যবহার করবেন?", "What is this, and how do I use it?")}</b>
          <span className="muted small">{t("সহজ গাইড দেখতে চাপুন", "Tap to see the easy guide")}</span>
        </span>
        <I n="chevron" size={18} style={{ transform: "rotate(90deg)", color: "var(--m)" }} />
      </button>
    );
  }

  return (
    <section className="guide fade-in" aria-label={t("সহজ গাইড", "Easy guide")}>
      <div className="guide-head">
        <span className="guide-badge"><I n="sparkles" size={14} /> {t("সহজ গাইড", "Easy guide")}</span>
        <div className="sp" />
        <button className="guide-x" onClick={() => set(false)} aria-expanded={true}>
          {t("লুকান", "Hide")} <I n="chevron" size={15} style={{ transform: "rotate(-90deg)" }} />
        </button>
      </div>

      <div className="guide-what">
        <span className="guide-ic big tone-green"><I n={g.icon} size={24} /></span>
        <div>
          <div className="guide-lbl">{t("এটা কী?", "What is it?")}</div>
          <div className="guide-what-t">{t(...g.what)}</div>
        </div>
      </div>

      <div className="guide-why">
        <div className="guide-lbl"><I n="heart" size={15} /> {t("কেন দরকার?", "Why it helps")}</div>
        <ul>
          {g.why.map((w, i) => (
            <li key={i}><I n="check" size={15} /> <span>{t(...w)}</span></li>
          ))}
        </ul>
      </div>

      <div className="guide-how">
        <div className="guide-lbl"><I n="hand" size={15} /> {t("কীভাবে ব্যবহার করবেন", "How to use it")}</div>
        <ol>
          {g.how.map((s, i) => (
            <li key={i}>
              <span className="guide-num">{n(i + 1)}</span>
              <span className="guide-step">{t(...s.l)}</span>
              <span className="guide-ic tone-blue"><I n={s.icon} size={18} /></span>
            </li>
          ))}
        </ol>
      </div>

      <button className="btn g sm guide-ok" onClick={() => set(false)}>
        <I n="check" size={17} /> {t("বুঝেছি, শুরু করি", "Got it, let's start")}
      </button>
    </section>
  );
}
