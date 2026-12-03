"use client";

/* The place the user picked by hand (division > district > area), shared by every screen that lists
   hospitals, clinics or ambulances. Saved only in this browser. */

import { useCallback, useEffect, useState } from "react";

type L = [string, string];
type District = { l: L; ll: [number, number]; areas: L[] };
type Division = { l: L; districts: District[] };

const SADAR: L = ["সদর", "Sadar"];

export const LOCS: Division[] = [
  { l: ["ঢাকা", "Dhaka"], districts: [
    { l: ["ঢাকা", "Dhaka"], ll: [23.81, 90.41], areas: [["মিরপুর", "Mirpur"], ["ধানমন্ডি", "Dhanmondi"], ["উত্তরা", "Uttara"], ["মোহাম্মদপুর", "Mohammadpur"], ["গুলশান", "Gulshan"], ["বাড্ডা", "Badda"], ["পুরান ঢাকা", "Old Dhaka"], ["যাত্রাবাড়ী", "Jatrabari"], ["সাভার", "Savar"], ["কেরানীগঞ্জ", "Keraniganj"]] },
    { l: ["গাজীপুর", "Gazipur"], ll: [24.0, 90.42], areas: [["গাজীপুর সদর", "Gazipur Sadar"], ["টঙ্গী", "Tongi"], ["কালিয়াকৈর", "Kaliakair"], ["শ্রীপুর", "Sreepur"]] },
    { l: ["নারায়ণগঞ্জ", "Narayanganj"], ll: [23.62, 90.5], areas: [["নারায়ণগঞ্জ সদর", "Narayanganj Sadar"], ["রূপগঞ্জ", "Rupganj"], ["সোনারগাঁও", "Sonargaon"]] },
    { l: ["টাঙ্গাইল", "Tangail"], ll: [24.25, 89.92], areas: [["টাঙ্গাইল সদর", "Tangail Sadar"], ["মির্জাপুর", "Mirzapur"]] },
    { l: ["ফরিদপুর", "Faridpur"], ll: [23.61, 89.84], areas: [SADAR] },
  ] },
  { l: ["চট্টগ্রাম", "Chattogram"], districts: [
    { l: ["চট্টগ্রাম", "Chattogram"], ll: [22.36, 91.78], areas: [["পাঁচলাইশ", "Panchlaish"], ["আগ্রাবাদ", "Agrabad"], ["হালিশহর", "Halishahar"], ["পটিয়া", "Patiya"], ["হাটহাজারী", "Hathazari"]] },
    { l: ["কক্সবাজার", "Cox's Bazar"], ll: [21.43, 92.01], areas: [["কক্সবাজার সদর", "Cox's Bazar Sadar"], ["উখিয়া", "Ukhia"], ["টেকনাফ", "Teknaf"]] },
    { l: ["কুমিল্লা", "Cumilla"], ll: [23.46, 91.18], areas: [["কুমিল্লা সদর", "Cumilla Sadar"], ["দাউদকান্দি", "Daudkandi"]] },
    { l: ["নোয়াখালী", "Noakhali"], ll: [22.87, 91.1], areas: [["নোয়াখালী সদর", "Noakhali Sadar"], ["বেগমগঞ্জ", "Begumganj"]] },
    { l: ["ফেনী", "Feni"], ll: [23.02, 91.4], areas: [SADAR] },
  ] },
  { l: ["রাজশাহী", "Rajshahi"], districts: [
    { l: ["রাজশাহী", "Rajshahi"], ll: [24.37, 88.6], areas: [["বোয়ালিয়া", "Boalia"], ["পবা", "Paba"]] },
    { l: ["বগুড়া", "Bogura"], ll: [24.85, 89.37], areas: [["বগুড়া সদর", "Bogura Sadar"], ["শেরপুর", "Sherpur"]] },
    { l: ["পাবনা", "Pabna"], ll: [24.0, 89.24], areas: [["পাবনা সদর", "Pabna Sadar"], ["ঈশ্বরদী", "Ishwardi"]] },
    { l: ["নাটোর", "Natore"], ll: [24.41, 89.0], areas: [SADAR] },
  ] },
  { l: ["খুলনা", "Khulna"], districts: [
    { l: ["খুলনা", "Khulna"], ll: [22.85, 89.54], areas: [["সোনাডাঙ্গা", "Sonadanga"], ["খালিশপুর", "Khalishpur"], ["ডুমুরিয়া", "Dumuria"]] },
    { l: ["যশোর", "Jashore"], ll: [23.17, 89.21], areas: [["যশোর সদর", "Jashore Sadar"], ["শার্শা", "Sharsha"]] },
    { l: ["কুষ্টিয়া", "Kushtia"], ll: [23.9, 89.12], areas: [SADAR] },
    { l: ["সাতক্ষীরা", "Satkhira"], ll: [22.72, 89.07], areas: [SADAR] },
  ] },
  { l: ["সিলেট", "Sylhet"], districts: [
    { l: ["সিলেট", "Sylhet"], ll: [24.9, 91.87], areas: [["জিন্দাবাজার", "Zindabazar"], ["সিলেট সদর", "Sylhet Sadar"], ["বিয়ানীবাজার", "Beanibazar"]] },
    { l: ["মৌলভীবাজার", "Moulvibazar"], ll: [24.48, 91.77], areas: [["মৌলভীবাজার সদর", "Moulvibazar Sadar"], ["শ্রীমঙ্গল", "Sreemangal"]] },
    { l: ["হবিগঞ্জ", "Habiganj"], ll: [24.37, 91.42], areas: [SADAR] },
    { l: ["সুনামগঞ্জ", "Sunamganj"], ll: [25.07, 91.4], areas: [SADAR] },
  ] },
  { l: ["বরিশাল", "Barishal"], districts: [
    { l: ["বরিশাল", "Barishal"], ll: [22.7, 90.37], areas: [["বরিশাল সদর", "Barishal Sadar"], ["বাকেরগঞ্জ", "Bakerganj"]] },
    { l: ["পটুয়াখালী", "Patuakhali"], ll: [22.36, 90.33], areas: [["পটুয়াখালী সদর", "Patuakhali Sadar"], ["কলাপাড়া", "Kalapara"]] },
    { l: ["ভোলা", "Bhola"], ll: [22.69, 90.65], areas: [SADAR] },
  ] },
  { l: ["রংপুর", "Rangpur"], districts: [
    { l: ["রংপুর", "Rangpur"], ll: [25.74, 89.25], areas: [["রংপুর সদর", "Rangpur Sadar"], ["মিঠাপুকুর", "Mithapukur"]] },
    { l: ["দিনাজপুর", "Dinajpur"], ll: [25.63, 88.64], areas: [SADAR] },
    { l: ["কুড়িগ্রাম", "Kurigram"], ll: [25.81, 89.64], areas: [SADAR] },
    { l: ["গাইবান্ধা", "Gaibandha"], ll: [25.33, 89.53], areas: [SADAR] },
  ] },
  { l: ["ময়মনসিংহ", "Mymensingh"], districts: [
    { l: ["ময়মনসিংহ", "Mymensingh"], ll: [24.75, 90.41], areas: [["ময়মনসিংহ সদর", "Mymensingh Sadar"], ["ত্রিশাল", "Trishal"], ["ভালুকা", "Bhaluka"]] },
    { l: ["জামালপুর", "Jamalpur"], ll: [24.92, 89.95], areas: [SADAR] },
    { l: ["নেত্রকোনা", "Netrokona"], ll: [24.87, 90.73], areas: [SADAR] },
    { l: ["শেরপুর", "Sherpur"], ll: [25.02, 90.02], areas: [SADAR] },
  ] },
];

export type Loc = { d: number; z: number; a: number };
export const DEFAULT_LOC: Loc = { d: 0, z: 0, a: 0 };
const KEY = "shushtho-loc";
const RECENT = "shushtho-loc-recent";
const EVT = "shushtho-loc";

const valid = (l: Loc | null | undefined): l is Loc => !!l && !!LOCS[l.d]?.districts[l.z]?.areas[l.a];
export const sameLoc = (a: Loc, b: Loc) => a.d === b.d && a.z === b.z && a.a === b.a;

/** Labels for a place: area "Sadar" is shown with its district name, e.g. "Feni Sadar". */
export function locLabels(l: Loc) {
  const div = LOCS[l.d], dist = div.districts[l.z], ar = dist.areas[l.a];
  const area: L = ar === SADAR ? [`${dist.l[0]} সদর`, `${dist.l[1]} Sadar`] : ar;
  return { div: div.l, dist: dist.l, area, short: [`${area[0]}, ${dist.l[0]}`, `${area[1]}, ${dist.l[1]}`] as L };
}

/** A stable 0.75 to 1.45 multiplier per place, so demo distances change when the place changes. The default place keeps 1. */
export function placeFactor(l: Loc) {
  if (sameLoc(l, DEFAULT_LOC)) return 1;
  const s = locLabels(l).short[1];
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return 0.75 + (h % 8) / 10;
}

export function readRecent(): Loc[] {
  try { return (JSON.parse(localStorage.getItem(RECENT) || "[]") as Loc[]).filter(valid); } catch { return []; }
}

export function useLocation() {
  const [loc, setLocState] = useState<Loc>(DEFAULT_LOC);
  useEffect(() => {
    const read = () => { try { const l = JSON.parse(localStorage.getItem(KEY) || "null"); setLocState(valid(l) ? l : DEFAULT_LOC); } catch { setLocState(DEFAULT_LOC); } };
    read();
    window.addEventListener(EVT, read);
    return () => window.removeEventListener(EVT, read);
  }, []);
  const setLoc = useCallback((l: Loc) => {
    localStorage.setItem(KEY, JSON.stringify(l));
    const rec = [l, ...readRecent().filter((x) => !sameLoc(x, l))].slice(0, 4);
    localStorage.setItem(RECENT, JSON.stringify(rec));
    window.dispatchEvent(new Event(EVT));
  }, []);
  return { loc, setLoc };
}

/** Nearest district to a GPS point (rough, by straight-line distance to the district centre). Null if far outside Bangladesh. */
export function nearestLoc(lat: number, lng: number): Loc | null {
  let best: Loc | null = null, bestD = Infinity;
  LOCS.forEach((div, d) => div.districts.forEach((dist, z) => {
    const dd = (dist.ll[0] - lat) ** 2 + ((dist.ll[1] - lng) * Math.cos((lat * Math.PI) / 180)) ** 2;
    if (dd < bestD) { bestD = dd; best = { d, z, a: 0 }; }
  }));
  return Math.sqrt(bestD) * 111 > 250 ? null : best;
}

/** Rough road distance in km from the picked place to a facility in the main district of a division.
    Same district: the facility's local demo distance scaled per area. Other district: straight line between
    district centres times 1.3 for roads, plus the local distance. */
export function roadKm(l: Loc, facilityDiv: number, localKm: number) {
  const here = LOCS[l.d].districts[l.z].ll;
  const hq = LOCS[facilityDiv].districts[0].ll;
  if (l.d === facilityDiv && l.z === 0) return Math.round(localKm * placeFactor(l) * 10) / 10;
  const dy = (here[0] - hq[0]) * 111;
  const dx = (here[1] - hq[1]) * 111 * Math.cos((here[0] * Math.PI) / 180);
  return Math.round(Math.sqrt(dx * dx + dy * dy) * 1.3 + localKm);
}
