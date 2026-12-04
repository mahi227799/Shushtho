"use client";

/* Mother and child problem finder (search, then a sheet with danger signs first, when to see a doctor,
   home care, and a doctor to call or book), plus the Special child section. Never diagnoses (rules.md 2.1). */

import Link from "next/link";
import { useMemo, useState } from "react";
import { EmergencyCalls } from "@/components/Phone";
import { I } from "@/components/Icon";
import { DemoCall, DemoNote, Empty, Pills, SearchBox, Section, Sheet, useT, type L } from "@/components/Dir";
import { DOCTORS, type Doctor } from "@/lib/demo";
import { LEVEL, MILESTONES, PROBLEMS, SPECIAL_HELP, SPECIAL_RIGHTS, type Level, type Problem, type Who } from "@/lib/mch";

const RANK: Record<Level, number> = { now: 0, soon: 1, ok: 2 };
const TONE: Record<Level, string> = { now: "red", soon: "amber", ok: "green" };
const CARE: Record<string, string> = { gynae: "gynae", child: "child", neuro: "neuro" };

export function ProblemFinder({ who, initialQ = "" }: { who: Who; initialQ?: string }) {
  const { t, n, tt } = useT();
  const [q, setQ] = useState(initialQ);
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<Problem | null>(null);
  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return PROBLEMS.filter((p) => p.who === who && (!k || (p.l.join(" ") + " " + p.keys).toLowerCase().includes(k))).sort((a, b) => RANK[a.level] - RANK[b.level]);
  }, [q, who]);
  const shown = q.trim() || all ? list : list.slice(0, 6);
  const title: Record<Who, L> = {
    mother: ["মায়ের কোন সমস্যা? খুঁজুন", "What is worrying you? Search"],
    child: ["শিশুর কোন সমস্যা? খুঁজুন", "What is wrong with the child? Search"],
    special: ["লক্ষণ বা অবস্থা খুঁজুন", "Search a sign or condition"],
  };
  const ph: Record<Who, L> = {
    mother: ["যেমন: রক্তপাত, বমি, মাথাব্যথা", "e.g. bleeding, vomiting, headache"],
    child: ["যেমন: জ্বর, কাশি, পাতলা পায়খানা", "e.g. fever, cough, diarrhoea"],
    special: ["যেমন: কথা দেরি, অটিজম, খিঁচুনি", "e.g. late talking, autism, fits"],
  };

  return (
    <>
      <Section>{tt(title[who])}</Section>
      <SearchBox value={q} onChange={setQ} placeholder={tt(ph[who])} />
      <div className="small muted" style={{ padding: "0 18px 8px" }}>{t("সমস্যা আছে কি না, কখন ডাক্তার দেখাবেন, আর সরাসরি কল বা সিরিয়াল। এটি রোগ নির্ণয় নয়।", "Whether it is a worry, when to see a doctor, and a direct call or booking. This is not a diagnosis.")}</div>
      {list.length === 0 ? <Empty /> : (
        <div className="set-group">
          {shown.map((p) => (
            <button key={p.id} className="set-row" onClick={() => setOpen(p)}>
              <span className={"ic tone-" + TONE[p.level]}><I n={LEVEL[p.level].icon} size={18} /></span>
              <span style={{ flex: 1, minWidth: 0 }}>{tt(p.l)}<small><span className={"chip " + LEVEL[p.level].chip} style={{ fontSize: 10.5, padding: "1px 8px", marginTop: 3 }}>{tt(LEVEL[p.level].l)}</span></small></span>
              <I n="chevron" size={18} style={{ color: "var(--m)" }} />
            </button>
          ))}
        </div>
      )}
      {!q.trim() && list.length > 6 && (
        <div style={{ padding: "0 14px 12px" }}>
          <button className="btn o sm" style={{ minHeight: 48 }} onClick={() => setAll(!all)}>{all ? t("কম দেখান", "Show fewer") : t(`সবগুলো দেখুন (${n(list.length)})`, `See all ${list.length}`)}</button>
        </div>
      )}
      {open && <ProblemSheet p={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function DocRow({ d }: { d: Doctor }) {
  const { t, tt, money } = useT();
  return (
    <div className="row" style={{ padding: "10px 0", borderTop: "1px solid var(--line)", gap: 10 }}>
      <span className={"ic tone-" + (d.spec === "gynae" ? "pink" : d.spec === "neuro" ? "purple" : "blue")} style={{ width: 42, height: 42 }}><I n="steth" size={19} /></span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <b style={{ fontSize: 14 }}>{tt(d.name)}</b>
        <div className="small muted" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{tt(d.hosp)} · {money(d.video ?? d.chamber)}</div>
        <span className={"chip" + (d.online ? "" : " n")} style={{ fontSize: 10.5, padding: "1px 8px", marginTop: 3 }}>{tt(d.next)}</span>
      </div>
      <DemoCall num={d.phone} compact />
      <Link href={`/serial/?d=${d.id}`} className="btn g sm" style={{ width: "auto", minHeight: 48, paddingInline: 12 }}>{t("সিরিয়াল", "Book")}</Link>
    </div>
  );
}

function ProblemSheet({ p, onClose }: { p: Problem; onClose: () => void }) {
  const { t, tt } = useT();
  const docs = DOCTORS.filter((d) => d.spec === p.spec).sort((a, b) => Number(!!b.online) - Number(!!a.online)).slice(0, 2);
  const specName: L = p.spec === "gynae" ? ["গাইনি", "gynae"] : p.spec === "neuro" ? ["নিউরো", "neuro"] : ["শিশু", "child"];
  return (
    <Sheet onClose={onClose} icon={LEVEL[p.level].icon} tone={TONE[p.level]} title={tt(p.l)} sub={tt(LEVEL[p.level].l) + t(" · রোগ নির্ণয় নয়", " · not a diagnosis")}>
      {p.danger.length > 0 && (
        <div className="card redcard" style={{ margin: "0 0 10px", padding: 12 }}>
          <div className="row" style={{ marginBottom: 6, gap: 8 }}><I n="warn" size={18} style={{ color: "var(--r)" }} /><b style={{ flex: 1, fontSize: 14 }}>{t("এসব হলে এখনই হাসপাতালে যান", "Go to hospital now if")}</b></div>
          <ul className="info-list">{p.danger.map((x) => <li key={x[1]}>{tt(x)}</li>)}</ul>
        </div>
      )}
      <div style={{ margin: "0 -14px" }}><EmergencyCalls /></div>
      {p.soon.length > 0 && (
        <div className="card" style={{ margin: "0 0 10px", padding: 12, background: "rgba(255,181,71,.07)", borderColor: "rgba(255,181,71,.35)" }}>
          <div className="row" style={{ marginBottom: 6, gap: 8 }}><I n="steth" size={18} style={{ color: "var(--a)" }} /><b style={{ flex: 1, fontSize: 14 }}>{t("এসব হলে ডাক্তার দেখান", "See a doctor if")}</b></div>
          <ul className="info-list">{p.soon.map((x) => <li key={x[1]}>{tt(x)}</li>)}</ul>
        </div>
      )}
      {p.home.length > 0 && (
        <div className="card" style={{ margin: "0 0 10px", padding: 12, background: "rgba(34,211,155,.07)", borderColor: "rgba(34,211,155,.3)" }}>
          <div className="row" style={{ marginBottom: 6, gap: 8 }}><I n="home" size={18} style={{ color: "var(--g)" }} /><b style={{ flex: 1, fontSize: 14 }}>{t("সাধারণত যা স্বাভাবিক ও বাসায় যা করবেন", "What is often normal, and home care")}</b></div>
          <ul className="info-list">{p.home.map((x) => <li key={x[1]}>{tt(x)}</li>)}</ul>
        </div>
      )}
      {(p.mental || p.firstaid || p.level === "now") && (
        <div className="row" style={{ gap: 8, marginBottom: 10 }}>
          {p.level === "now" && <Link href={`/care/?c=${CARE[p.spec]}`} className="btn o sm" style={{ flex: 1, minHeight: 48 }}><I n="hospital" size={16} /> {t("ঠিক হাসপাতাল খুঁজুন", "Find the right hospital")}</Link>}
          {p.mental && <Link href="/mental/" className="btn o sm" style={{ flex: 1, minHeight: 48 }}><I n="brain" size={16} /> {t("মানসিক স্বাস্থ্য সেবা", "Mental health support")}</Link>}
          {p.firstaid && <Link href="/first-aid/" className="btn o sm" style={{ flex: 1, minHeight: 48 }}><I n="firstaid" size={16} /> {t("প্রাথমিক চিকিৎসা", "First aid")}</Link>}
        </div>
      )}
      <div className="card" style={{ margin: "0 0 10px", padding: "12px 12px 4px" }}>
        <b style={{ fontSize: 14 }}>{t(`${tt(specName)} ডাক্তারের সাথে কথা বলুন`, `Talk to a ${tt(specName)} doctor`)}</b>
        <div className="small muted" style={{ marginBottom: 4 }}>{t("কল করুন বা সিরিয়াল নিন (ডেমো)", "Call now or book an appointment (demo)")}</div>
        {docs.map((d) => <DocRow key={d.id} d={d} />)}
        <Link href={`/serial/?spec=${p.spec}`} className="row small" style={{ justifyContent: "center", padding: "10px 0", minHeight: 44, color: "var(--g)", fontWeight: 600, borderTop: "1px solid var(--line)" }}>{t("সব ডাক্তার দেখুন ›", "See all doctors ›")}</Link>
      </div>
      <div className="disclaimer">এটি তথ্যের জন্য, ডাক্তারের পরামর্শের বিকল্প নয়</div>
    </Sheet>
  );
}

/* ---------- Special child ---------- */
const AGES = MILESTONES.map((m, i) => ({ id: i, l: m.age }));

export function SpecialChild() {
  const { t, n, tt } = useT();
  const [age, setAge] = useState(3);
  const [ans, setAns] = useState<Record<number, boolean>>({});
  const asked = MILESTONES.slice(0, age + 1);
  const notYet = asked.filter((_, i) => ans[i] === false).length;
  const done = asked.every((_, i) => ans[i] !== undefined);

  return (
    <>
      <div className="card tone-purple" style={{ background: "linear-gradient(160deg, var(--tb), rgba(17,28,25,.9) 75%)", borderColor: "var(--tl)" }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <span className="ic"><I n="handheart" size={22} /></span>
          <div style={{ flex: 1, fontSize: 13.5 }}>
            <b style={{ fontSize: 15 }}>{t("বিশেষ চাহিদাসম্পন্ন শিশু", "Children with special needs")}</b>
            <div className="muted" style={{ marginTop: 2 }}>{t("প্রতিটি শিশু শিখতে ও বড় হতে পারে। তাড়াতাড়ি চেক আর থেরাপি অনেক বদল আনে। এখানে লক্ষণ, যত্ন, ডাক্তার আর সাহায্যের জায়গা।", "Every child can learn and grow. Early checks and therapy make a big difference. Here are signs, care tips, doctors and places that help.")}</div>
          </div>
        </div>
      </div>
      <div className="card redcard" style={{ padding: 12 }}>
        <div className="row" style={{ marginBottom: 6, gap: 8 }}><I n="warn" size={18} style={{ color: "var(--r)" }} /><b style={{ flex: 1, fontSize: 14 }}>{t("এসব হলে এখনই হাসপাতালে নিন", "Take the child to hospital now if")}</b></div>
        <ul className="info-list">
          <li>{t("খিঁচুনি ৫ মিনিটের বেশি, বা একটার পর একটা", "A fit longer than 5 minutes, or one after another")}</li>
          <li>{t("শ্বাসকষ্ট, ঠোঁট নীল, বা খাবার আটকে শ্বাস নিতে পারছে না", "Breathing trouble, blue lips, or choking on food and cannot breathe")}</li>
          <li>{t("হঠাৎ খুব ঝিমানো বা জাগানো যাচ্ছে না", "Suddenly very drowsy or cannot be woken")}</li>
        </ul>
      </div>
      <EmergencyCalls />

      <Section>{t("বেড়ে ওঠা ঠিক আছে কি না দেখুন", "Check your child's development")}</Section>
      <Pills items={AGES} value={age} onChange={(v) => { setAge(v); }} label={t("শিশুর বয়স", "Child's age")} />
      <div className="set-group">
        {asked.map((m, i) => (
          <div key={i} className="set-row" style={{ gap: 10 }}>
            <span style={{ flex: 1, minWidth: 0 }}><small style={{ marginBottom: 2 }}>{t(`${tt(m.age)} বয়সে বেশিরভাগ শিশু`, `By ${tt(m.age)} most children`)}</small>{tt(m.can)}</span>
            <div className="row" style={{ gap: 6 }}>
              <button className={"pill" + (ans[i] === true ? " on" : "")} style={{ minHeight: 44 }} onClick={() => setAns({ ...ans, [i]: true })} aria-pressed={ans[i] === true}>{t("পারে", "Yes")}</button>
              <button className={"pill" + (ans[i] === false ? " on-a" : "")} style={{ minHeight: 44 }} onClick={() => setAns({ ...ans, [i]: false })} aria-pressed={ans[i] === false}>{t("এখনো না", "Not yet")}</button>
            </div>
          </div>
        ))}
      </div>
      {notYet > 0 ? (
        <div className="card fade-in" style={{ background: "rgba(255,181,71,.07)", borderColor: "rgba(255,181,71,.35)" }}>
          <b style={{ fontSize: 14 }}>{t(`${n(notYet)}টি এখনো পারে না`, `${notYet} not yet`)}</b>
          <div className="small" style={{ margin: "4px 0 10px" }}>{t("এর মানেই সমস্যা নয়, শিশুরা নিজের গতিতে শেখে। তবু একজন শিশু বিশেষজ্ঞকে দেখিয়ে নিন, তাড়াতাড়ি সাহায্য সবচেয়ে কাজে দেয়।", "This does not always mean a problem; children learn at their own pace. Still, show a child specialist: early help works best.")}</div>
          <Link href="/serial/?spec=child" className="btn g sm" style={{ minHeight: 48 }}><I n="calendar" size={16} /> {t("শিশু বিশেষজ্ঞের সিরিয়াল নিন", "Book a child specialist")}</Link>
        </div>
      ) : done ? (
        <div className="card fade-in" style={{ background: "rgba(34,211,155,.07)", borderColor: "rgba(34,211,155,.3)" }}>
          <b style={{ fontSize: 14 }}>{t("ঠিকঠাক এগোচ্ছে", "On track")}</b>
          <div className="small" style={{ marginTop: 4 }}>{t("খেলুন, কথা বলুন, বই দেখান। কোনো চিন্তা থাকলে ডাক্তারকে জিজ্ঞেস করুন।", "Keep playing, talking and showing books. Ask a doctor if anything worries you.")}</div>
        </div>
      ) : null}

      <ProblemFinder who="special" />

      <Section>{t("কোথায় সাহায্য পাবেন", "Where to get help")}</Section>
      <DemoNote what={["ডেমো ডেটা: নাম ও নম্বর বানানো। আসল তালিকা আসবে যাচাই করা পার্টনার থেকে।", "Demo data: names and numbers are made up. Real lists come from verified partners."]} />
      {SPECIAL_HELP.map((h) => (
        <div key={h.num} className="card">
          <div className="row" style={{ alignItems: "flex-start" }}>
            <span className="ic tone-purple"><I n={h.icon} size={18} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <b style={{ fontSize: 14.5 }}>{tt(h.l)}</b>
              <div className="small muted">{tt(h.type)} · {n(h.km)} {t("কিমি", "km")}</div>
              <div className="small" style={{ marginTop: 3 }}>{tt(h.note)}</div>
            </div>
            <DemoCall num={h.num} compact />
          </div>
        </div>
      ))}
      <div className="card">
        <div className="row" style={{ marginBottom: 6 }}><span className="ic tone-blue"><I n="shieldok" size={18} /></span><b style={{ flex: 1 }}>{t("অধিকার ও সরকারি সহায়তা", "Rights and government support")}</b></div>
        <ul className="info-list">{SPECIAL_RIGHTS.map((x) => <li key={x[1]}>{tt(x)}</li>)}</ul>
      </div>
    </>
  );
}
