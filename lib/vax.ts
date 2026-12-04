/* Vaccine schedule helpers shared by the Vaccine schedule screen and the Child tab of Mother & child care.
   The EPI schedule from a child's birth date, and Td for women. Stored only in this browser. */

import { EPI, TD } from "@/lib/demo2";
import { daysSince, isoDay } from "@/lib/store";

type L = [string, string];

export type Person = { id: string; name: string; kind: "child" | "woman"; dob: string; girl?: boolean; given: Record<string, string>; demo?: boolean };
export type Remind = { on: boolean; before: 1 | 3 | 7 };
export type Row = { id: string; l: L; what: L; due: string; visit: string; visitL: L };

export const DEMO_DOB = isoDay(-235);
export const DEMO: Person = {
  id: "demo", name: "আয়ান (ডেমো)", kind: "child", dob: DEMO_DOB, demo: true,
  given: { bcg: isoDay(1, DEMO_DOB), penta1: isoDay(43, DEMO_DOB), opv1: isoDay(43, DEMO_DOB), pcv1: isoDay(43, DEMO_DOB), ipv1: isoDay(43, DEMO_DOB), penta2: isoDay(72, DEMO_DOB), opv2: isoDay(72, DEMO_DOB), pcv2: isoDay(72, DEMO_DOB), penta3: isoDay(101, DEMO_DOB), opv3: isoDay(101, DEMO_DOB), ipv2: isoDay(101, DEMO_DOB) },
};

export function addAt(iso: string, at: { w?: number; m?: number; y?: number }) {
  const d = new Date(iso + "T00:00:00");
  if (at.w) d.setDate(d.getDate() + at.w * 7);
  if (at.m) d.setMonth(d.getMonth() + at.m);
  if (at.y) d.setFullYear(d.getFullYear() + at.y);
  return isoDay(0, `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
}

/** Every dose for a person with its due date. Td doses count from the date the previous one was given. */
export function schedule(p: Person): Row[] {
  if (p.kind === "woman") {
    let prev = p.dob;
    return TD.map((d, i) => {
      const due = i === 0 ? p.dob : addAt(prev, d.after);
      prev = p.given[d.id] ?? due;
      return { id: d.id, l: d.l, what: d.note, due, visit: d.id, visitL: d.l };
    });
  }
  return EPI.filter((v) => !v.girls || p.girl).flatMap((v) => v.doses.map((d) => ({ id: d.id, l: d.l, what: d.what, due: addAt(p.dob, v.at), visit: v.id, visitL: v.l })));
}

export type Status = "given" | "late" | "soon" | "later";
export const status = (p: Person, r: Row): Status => (p.given[r.id] ? "given" : daysSince(r.due) > 0 ? "late" : daysSince(r.due) >= -14 ? "soon" : "later");

