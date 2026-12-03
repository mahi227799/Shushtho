"use client";

/* Manual location picker: tap the chip, then pick division > district > area, search by name,
   reuse a recent place, or try the phone's location (nearest district, approximate). Saved in this browser only. */

import { useMemo, useState } from "react";
import { I } from "@/components/Icon";
import { useToast } from "@/components/Phone";
import { Sheet, useT } from "@/components/Dir";
import { LOCS, locLabels, nearestLoc, readRecent, sameLoc, useLocation, type Loc } from "@/lib/location";

export function LocationChip({ label, sheetSub }: { label?: string; sheetSub?: string }) {
  const { t, tt } = useT();
  const { loc, setLoc } = useLocation();
  const [open, setOpen] = useState(false);
  const lab = locLabels(loc);
  return (
    <>
      <button className="loc-chip" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span className="ic tone-green" style={{ width: 38, height: 38 }}><I n="pin" size={18} /></span>
        <span style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
          <small>{label ?? t("আপনার অবস্থান", "Your location")}</small>
          <b>{tt(lab.short)}</b>
          <small>{tt(lab.div)} {t("বিভাগ", "Division")}</small>
        </span>
        <span className="loc-change">{t("বদলান", "Change")} <I n="chevron" size={14} /></span>
      </button>
      {open && <LocationSheet value={loc} sub={sheetSub} onPick={(l) => { setLoc(l); setOpen(false); }} onClose={() => setOpen(false)} />}
    </>
  );
}

function LocationSheet({ value, sub, onPick, onClose }: { value: Loc; sub?: string; onPick: (l: Loc) => void; onClose: () => void }) {
  const { t, tt } = useT();
  const toast = useToast();
  const [d, setD] = useState(value.d);
  const [z, setZ] = useState(value.z);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const recent = useMemo(() => readRecent().filter((r) => !sameLoc(r, value)), [value]);

  const results = useMemo(() => {
    const k = q.trim().toLowerCase();
    if (!k) return [];
    const out: Loc[] = [];
    LOCS.forEach((div, di) => div.districts.forEach((dist, zi) => dist.areas.forEach((_, ai) => {
      const l = { d: di, z: zi, a: ai };
      const lab = locLabels(l);
      if ((lab.area.join(" ") + " " + lab.dist.join(" ") + " " + lab.div.join(" ")).toLowerCase().includes(k)) out.push(l);
    })));
    return out.slice(0, 12);
  }, [q]);

  const useGps = () => {
    if (!navigator.geolocation) { toast(t("এই ব্রাউজারে লোকেশন নেই, হাতে বেছে নিন", "No location in this browser, pick by hand")); return; }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setBusy(false);
        const l = nearestLoc(p.coords.latitude, p.coords.longitude);
        if (!l) { toast(t("আপনি বাংলাদেশের বাইরে মনে হচ্ছে, হাতে বেছে নিন", "You seem to be outside Bangladesh, pick by hand")); return; }
        toast(t(`কাছের জেলা: ${tt(locLabels(l).dist)} (আনুমানিক)`, `Nearest district: ${tt(locLabels(l).dist)} (approximate)`));
        onPick(l);
      },
      () => { setBusy(false); toast(t("লোকেশনের অনুমতি পাওয়া যায়নি, হাতে বেছে নিন", "Location permission not given, pick by hand")); },
      { timeout: 8000, maximumAge: 600000 }
    );
  };

  const Place = ({ l }: { l: Loc }) => {
    const lab = locLabels(l);
    return (
      <button className="check-row" onClick={() => onPick(l)}>
        <I n="pin" size={17} style={{ color: "var(--g)" }} />
        <span style={{ flex: 1 }}><b style={{ fontSize: 14 }}>{tt(lab.area)}</b><div className="small muted">{tt(lab.dist)}, {tt(lab.div)}</div></span>
        <I n="chevron" size={16} style={{ color: "var(--m)" }} />
      </button>
    );
  };

  return (
    <Sheet onClose={onClose} icon="pin" tone="green" title={t("আপনার অবস্থান বেছে নিন", "Choose your location")} sub={sub}>
      <button className="btn o sm" onClick={useGps} disabled={busy} style={{ marginBottom: 10 }}>
        <I n="pin" size={16} /> {busy ? t("খোঁজা হচ্ছে…", "Finding…") : t("ফোনের লোকেশন ব্যবহার করুন", "Use my phone's location")}
      </button>
      <div style={{ position: "relative", marginBottom: 10 }}>
        <I n="search" size={17} style={{ position: "absolute", left: 14, top: 13, color: "var(--m)" }} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("এলাকা বা জেলার নাম লিখুন", "Type an area or district")} aria-label={t("এলাকা খুঁজুন", "Search area")} style={{ paddingLeft: 40 }} />
      </div>

      {q.trim() ? (
        <div className="card" style={{ margin: 0, background: "var(--s2)", padding: "0 12px" }}>
          {results.length ? results.map((l) => <Place key={`${l.d}-${l.z}-${l.a}`} l={l} />) : <div className="muted small" style={{ padding: 14, textAlign: "center" }}>{t("পাওয়া যায়নি। নিচের তালিকা থেকে বেছে নিন।", "Not found. Pick from the list instead.")}</div>}
        </div>
      ) : (
        <>
          {recent.length > 0 && (
            <>
              <div className="small muted" style={{ marginBottom: 6 }}>{t("সাম্প্রতিক", "Recent")}</div>
              <div className="slots">{recent.map((l) => <button key={`${l.d}-${l.z}-${l.a}`} className="pill" onClick={() => onPick(l)}><I n="clock" size={13} /> {tt(locLabels(l).short)}</button>)}</div>
            </>
          )}
          <div className="small muted" style={{ marginBottom: 6 }}>{t("১. বিভাগ", "1. Division")}</div>
          <div className="slots">
            {LOCS.map((div, i) => <button key={i} className={"pill" + (d === i ? " on" : "")} onClick={() => { setD(i); setZ(0); }} aria-pressed={d === i}>{tt(div.l)}</button>)}
          </div>
          <div className="small muted" style={{ marginBottom: 6 }}>{t("২. জেলা", "2. District")}</div>
          <div className="slots">
            {LOCS[d].districts.map((dist, i) => <button key={i} className={"pill" + (z === i ? " on" : "")} onClick={() => setZ(i)} aria-pressed={z === i}>{tt(dist.l)}</button>)}
          </div>
          <div className="small muted" style={{ marginBottom: 6 }}>{t("৩. এলাকা বা উপজেলা", "3. Area or upazila")}</div>
          <div className="loc-grid">
            {LOCS[d].districts[z].areas.map((_, i) => {
              const l = { d, z, a: i };
              const on = sameLoc(l, value);
              return (
                <button key={i} className={"loc-area" + (on ? " on" : "")} onClick={() => onPick(l)} aria-pressed={on}>
                  {on && <I n="check" size={14} />} {tt(locLabels(l).area)}
                </button>
              );
            })}
          </div>
        </>
      )}
    </Sheet>
  );
}
