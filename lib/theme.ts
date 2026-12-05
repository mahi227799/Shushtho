"use client";

/* Dark or light (light green) look. Light is the default. The choice is saved in this browser as sustho-theme and
   applied to <html data-theme> before the page paints (THEME_INIT runs in <head>), so there is no flash. */

import { useEffect, useState } from "react";

export type Theme = "dark" | "light";
export const THEME_KEY = "sustho-theme";
const BAR: Record<Theme, string> = { dark: "#08110F", light: "#E8F5EE" };

/** Runs in <head> before the app starts. */
export const THEME_INIT = `try{var d=localStorage.getItem(${JSON.stringify(THEME_KEY)})==="dark";var el=document.documentElement;if(d)el.removeAttribute("data-theme");else el.setAttribute("data-theme","light");var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",d?${JSON.stringify(BAR.dark)}:${JSON.stringify(BAR.light)});}catch(e){}`;

const read = (): Theme => (typeof document !== "undefined" && document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");

export function applyTheme(t: Theme) {
  const el = document.documentElement;
  if (t === "light") el.setAttribute("data-theme", "light");
  else el.removeAttribute("data-theme");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BAR[t]);
  try { localStorage.setItem(THEME_KEY, t); } catch {}
  window.dispatchEvent(new Event("sustho-theme"));
}

export function useTheme(): [Theme, (t: Theme) => void] {
  const [theme, setTheme] = useState<Theme>("light");
  useEffect(() => {
    const sync = () => setTheme(read());
    sync();
    window.addEventListener("sustho-theme", sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("sustho-theme", sync); window.removeEventListener("storage", sync); };
  }, []);
  return [theme, applyTheme];
}
