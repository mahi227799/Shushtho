"use client";

/* Tiny localStorage-backed state for the mockup. Everything stays on this phone; nothing is sent anywhere. */

import { useEffect, useState } from "react";

export function useStored<T>(key: string, init: T) {
  const [v, setV] = useState<T>(init);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setV(JSON.parse(raw) as T);
    } catch {}
    setReady(true);
  }, [key]);
  const set = (next: T | ((p: T) => T)) =>
    setV((p) => {
      const val = typeof next === "function" ? (next as (p: T) => T)(p) : next;
      try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
      return val;
    });
  return [v, set, ready] as const;
}

/** Whole days from an ISO date (yyyy-mm-dd) to today. Positive when the date is in the past. */
export function daysSince(iso: string) {
  const d = new Date(iso + "T00:00:00");
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.round((now.getTime() - d.getTime()) / 86400000);
}

/** ISO date (yyyy-mm-dd) for today plus `off` days, in local time. */
export function isoDay(off = 0, from?: string) {
  const d = from ? new Date(from + "T00:00:00") : new Date();
  d.setDate(d.getDate() + off);
  const p = (x: number) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
