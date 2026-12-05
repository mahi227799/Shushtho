"use client";

/* Community Clinic: nearby government community clinics, their hours, services and free medicines. Demo data. */

import { useEffect, useMemo, useState } from "react";
import { Disclaimer, Phone, TopBack, useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { DAYS, DemoCall, DemoNote, KV, Pills, Sheet, todayIdx, useT, type L } from "@/components/Dir";
import { CLINICS, UHC, UPAZILAS, type Clinic } from "@/lib/demo";
import { Scene } from "@/components/Scene";
import { Guide } from "@/components/Guide";

const SERVICES: { icon: string; l: L }[] = [
  { icon: "steth", l: ["সাধারণ রোগের চিকিৎসা ও পরামর্শ", "Treatment and advice for common illness"] },
  { icon: "heart", l: ["গর্ভবতী মায়ের চেকআপ (ANC) ও প্রসব পরবর্তী সেবা", "Pregnancy check-ups (ANC) and after-birth care"] },
  { icon: "syringe", l: ["শিশু ও মায়ের টিকা (EPI)", "Child and mother vaccines (EPI)"] },
  { icon: "users", l: ["পরিবার পরিকল্পনা", "Family planning"] },
  { icon: "food", l: ["পুষ্টি পরামর্শ ও শিশুর ওজন মাপা", "Nutrition advice and child growth checks"] },
  { icon: "activity", l: ["প্রেশার ও ডায়াবেটিস স্ক্রিনিং", "BP and diabetes screening"] },
  { icon: "hospital", l: ["জটিল হলে উপজেলা হাসপাতালে রেফার", "Referral to the upazila hospital when needed"] },
];
const FREE_MEDS: L = [
  "প্যারাসিটামল, ওরস্যালাইন, জিংক, আয়রন ও ফলিক অ্যাসিড, ক্যালসিয়াম, কৃমির ওষুধ, অ্যান্টাসিড, কিছু অ্যান্টিবায়োটিক (প্রোভাইডারের পরামর্শে), জন্মনিয়ন্ত্রণ বড়ি ও কনডম",
  "Paracetamol, ORS, zinc, iron and folic acid, calcium, deworming tablets, antacids, some antibiotics (as the provider advises), birth control pills and condoms",
];

function openNow() {
  const d = new Date();
  const h = d.getHours();
  return d.getDay() !== 5 && h >= 9 && h < 15;
}

export default function ClinicsPage() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n, tt } = useT();
  const [up, setUp] = useState(0);
  const [open, setOpen] = useState<Clinic | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => setIsOpen(openNow()), []);
  const list = useMemo(() => CLINICS.filter((c) => c.up === up).sort((a, b) => a.km - b.km), [up]);

  return (
    <>
      <TopBack title={t("কমিউনিটি ক্লিনিক", "Community clinic")} back="/services/" />
      <Scene kind="clinic" />
      <Guide id="clinics" />
      <div className="card" style={{ background: "linear-gradient(135deg, rgba(34,211,155,.14), rgba(var(--fade-rgb),.9))", borderColor: "rgba(34,211,155,.3)" }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <span className="ic tone-green"><I n="landmark" size={20} /></span>
          <div style={{ flex: 1, fontSize: 13.5 }}>
            <b style={{ fontSize: 15 }}>{t("সরকারি, সেবা ও ওষুধ ফ্রি", "Government run, care and medicine are free")}</b>
            <div className="muted" style={{ marginTop: 2 }}>{t("শনি থেকে বৃহস্পতিবার, সকাল ৯টা থেকে বিকাল ৩টা। শুক্রবার বন্ধ।", "Saturday to Thursday, 9 am to 3 pm. Closed on Friday.")}</div>
          </div>
        </div>
      </div>
      <DemoNote />
      <div style={{ padding: "0 18px 6px", fontWeight: 700 }}>{t("আপনার উপজেলা", "Your upazila")}</div>
      <Pills items={UPAZILAS.map((u, i) => ({ id: i, l: u, icon: "pin" }))} value={up} onChange={setUp} label={t("উপজেলা", "Upazila")} />
      <div className="small muted" style={{ padding: "0 18px 10px" }}>{t(`কাছে ${n(list.length)}টি কমিউনিটি ক্লিনিক`, `${list.length} community clinics nearby`)}</div>

      <div className="dir-list stagger" key={up}>
        {list.map((c) => (
          <div key={c.id} className="dept-row dir-row tone-green">
            <button className="row" style={{ flex: 1, minWidth: 0, textAlign: "left", alignItems: "flex-start", gap: 12 }} onClick={() => setOpen(c)}>
              <span className="ic"><I n="landmark" size={22} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <b>{tt(c.name)}</b>
                <div className="small muted">{tt(c.union)}, {tt(UPAZILAS[c.up])}</div>
                <div className="dir-meta">
                  <span><I n="pin" size={13} /> {t(`${n(c.km)} কিমি`, `${c.km} km`)}</span>
                  <span style={{ color: isOpen ? "var(--g)" : "var(--a)", fontWeight: 700 }}>● {isOpen ? t("এখন খোলা", "Open now") : t("এখন বন্ধ", "Closed now")}</span>
                  <span><I n="syringe" size={13} /> {t("টিকা: ", "Vaccines: ")}{tt(DAYS[c.epiDay])}</span>
                </div>
                <div className="dir-meta"><span><I n="user" size={13} /> CHCP: {tt(c.chcp)}</span><span><I n="phone" size={13} /> {n(c.phone)}</span></div>
              </div>
            </button>
            <DemoCall num={c.phone} compact />
          </div>
        ))}
      </div>

      <div className="card" style={{ fontSize: 13 }}>
        <div className="row"><span className="ic tone-blue"><I n="hospital" size={20} /></span><div style={{ flex: 1 }}><b>{t("বড় সমস্যায়", "For serious problems")}</b><div className="muted">{tt(UHC[up])}</div></div></div>
      </div>
      <Disclaimer source={["কমিউনিটি ক্লিনিক হেলথ সাপোর্ট ট্রাস্ট ও DGHS", "Community Clinic Health Support Trust and DGHS"]} />
      {open && <ClinicSheet c={open} isOpen={isOpen} onClose={() => setOpen(null)} />}
    </>
  );
}

function ClinicSheet({ c, isOpen, onClose }: { c: Clinic; isOpen: boolean; onClose: () => void }) {
  const { t, n, tt } = useT();
  const toast = useToast();
  const vaccineToday = todayIdx() === c.epiDay;
  return (
    <Sheet onClose={onClose} icon="landmark" tone="green" title={tt(c.name)} sub={`${tt(c.union)}, ${tt(UPAZILAS[c.up])}`}>
      <KV rows={[
        [t("সময়", "Hours"), t("শনি থেকে বৃহঃ, সকাল ৯টা থেকে বিকাল ৩টা", "Sat to Thu, 9 am to 3 pm")],
        [t("এখন", "Now"), isOpen ? t("খোলা", "Open") : t("বন্ধ", "Closed")],
        [t("দূরত্ব", "Distance"), t(`${n(c.km)} কিমি`, `${c.km} km`)],
        [t("দায়িত্বে (CHCP)", "In charge (CHCP)"), tt(c.chcp)],
        [t("টিকা দেওয়ার দিন", "Vaccine day"), tt(DAYS[c.epiDay]) + (vaccineToday ? t(" (আজ)", " (today)") : "")],
        [t("রেফার করা হয়", "Refers to"), tt(UHC[c.up])],
      ]} />
      <div className="small muted" style={{ marginBottom: 6 }}>{t("যেসব সেবা পাবেন", "Services")}</div>
      <div className="card" style={{ margin: "0 0 12px", background: "var(--s2)", padding: "4px 12px" }}>
        {[...SERVICES.map((s) => ({ icon: s.icon, l: s.l })), ...c.extra.map((e) => ({ icon: "sparkles", l: e }))].map((s, i) => (
          <div key={i} className="row" style={{ padding: "7px 0", fontSize: 13.5 }}><I n={s.icon} size={16} style={{ color: "var(--g)" }} /> {tt(s.l)}</div>
        ))}
      </div>
      <div className="small muted" style={{ marginBottom: 4 }}>{t("ফ্রি ওষুধ (প্রায় ৩০ রকমের মধ্যে কয়েকটি)", "Free medicines (some of about 30 kinds)")}</div>
      <div style={{ fontSize: 13.5, marginBottom: 12 }}>{tt(FREE_MEDS)}</div>
      <button className="btn g" onClick={() => toast(t("ম্যাপে পথ দেখানো হবে বিল্ড ফেজে", "Directions on the map come in the build phase"))}><I n="map" /> {t("পথ দেখুন", "Get directions")}</button>
      <div style={{ marginTop: 8 }}><DemoCall num={c.phone} /></div>
    </Sheet>
  );
}
