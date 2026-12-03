"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type Lang = "bn" | "en";
const D = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** t("বাংলা", "English") returns the string for the current language */
  t: (bn: string, en: string) => string;
  /** n(18) returns "১৮" in Bangla and "18" in English */
  n: (v: number | string) => string;
  /** money(8000) returns "৳৮,০০০" or "Tk 8,000" */
  money: (v: number) => string;
};

const LangCtx = createContext<Ctx | null>(null);

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("bn");

  useEffect(() => {
    const saved = localStorage.getItem("shushtho-lang");
    if (saved === "en" || saved === "bn") setLangState(saved);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem("shushtho-lang", l);
  }, []);

  const n = useCallback(
    (v: number | string) => (lang === "bn" ? String(v).replace(/[0-9]/g, (d) => D[Number(d)]) : String(v)),
    [lang]
  );
  const t = useCallback((bn: string, en: string) => (lang === "bn" ? bn : en), [lang]);
  const money = useCallback(
    (v: number) => (lang === "bn" ? "৳" + n(v.toLocaleString("en-IN")) : "Tk " + v.toLocaleString("en-IN")),
    [lang, n]
  );

  return <LangCtx.Provider value={{ lang, setLang, t, n, money }}>{children}</LangCtx.Provider>;
}

export function useLang() {
  const c = useContext(LangCtx);
  if (!c) throw new Error("useLang must be used inside LangProvider");
  return c;
}
