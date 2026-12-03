"use client";

/* Demo account, kept only in this browser. There is no server before Dec 11, so sign in is a mock:
   no code is sent by SMS, no password is stored, nothing leaves the phone. */

import { useCallback, useEffect, useState } from "react";

export type Account = {
  name: string;
  phone?: string; // 10 digits after +880, e.g. 1XXXXXXXXX
  email?: string;
  method: "phone" | "email" | "google";
  gender?: "f" | "m" | "o";
  dob?: string;
  blood?: string;
  district?: string;
  emName?: string;
  emPhone?: string;
  since: number;
};

const KEY = "shushtho-account";
const EVT = "shushtho-account";

export function readAccount(): Account | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Account) : null;
  } catch {
    return null;
  }
}

export function saveAccount(a: Account | null) {
  if (a) localStorage.setItem(KEY, JSON.stringify(a));
  else localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVT));
}

export function useAccount() {
  const [acc, setAcc] = useState<Account | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const read = () => { setAcc(readAccount()); setReady(true); };
    read();
    window.addEventListener(EVT, read);
    window.addEventListener("storage", read);
    return () => { window.removeEventListener(EVT, read); window.removeEventListener("storage", read); };
  }, []);
  const save = useCallback((a: Account | null) => saveAccount(a), []);
  return { acc, ready, save };
}

/** First letter (or two for Latin names) for the avatar. */
export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (/^[A-Za-z]/.test(parts[0])) return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase();
  return Array.from(parts[0])[0] ?? "?";
}

export const validBdPhone = (d: string) => /^1[3-9]\d{8}$/.test(d);
export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());
