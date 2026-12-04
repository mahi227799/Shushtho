"use client";

/* Mother and child problems: a list per tab with one short "see a doctor" warning, search results across
   all three groups, and a sheet with when to see a doctor, what is often normal, and a doctor to call or book.
   Plus the Special child section. Never diagnoses (rules.md 2.1). */

import Link from "next/link";
import { useMemo, useState } from "react";
import { I } from "@/components/Icon";
import { DemoCall, DemoNote, Empty, Pills, Section, Sheet, useT, type L } from "@/components/Dir";
import { Anchor } from "@/components/MchTools";
import { DOCTORS, type Doctor } from "@/lib/demo";
import { MILESTONES, PROBLEMS, SPECIAL_HELP, SPECIAL_RIGHTS, type Problem, type Who } from "@/lib/mch";

const GROUP: Record<Who, { icon: string; tone: string; l: L; warn: L }> = {
  mother: { icon: "heart", tone: "pink", l: ["মা", "Mother"], warn: ["এই সমস্যাগুলোর কোনোটি হলে দেরি না করে ডাক্তার দেখান বা কাছের হাসপাতালে যান।", "If any of these problems happen, see a doctor or go to the nearest hospital without delay."] },
  child: { icon: "baby", tone: "blue", l: ["শিশু", "Child"], warn: ["শিশুর এসবের কোনোটি হলে দেরি না করে ডাক্তার দেখান বা কাছের হাসপাতালে যান।", "If your child has any of these, see a doctor or go to the nearest hospital without delay."] },
  special: { icon: "handheart", tone: "purple", l: ["বিশেষ শিশু", "Special child"], warn: ["এসব লক্ষণ দেখলে ডাক্তার দেখান। তাড়াতাড়ি সাহায্য সবচেয়ে কাজে দেয়।", "If you notice any of these signs, see a doctor. Early help works best."] },
};

/** One short warning: if these happen, see a doctor. */
export function SeeDoctorNote({ who }: { who: Who }) {
  const { tt } = useT();
  return (
    <div className="demo-note" style={{ fontSize: 13, color: "var(--note-t)" }}>
      <I n="warn" size={16} />
      <span>{tt(GROUP[who].warn)}</span>
    </div>
  );
}

function Row({ p, onOpen, showGroup }: { p: Problem; onOpen: (p: Problem) => void; showGroup?: boolean }) {
  const { tt } = useT();
  const g = GROUP[p.who];
  return (
    <button className="set-row" onClick={() => onOpen(p)}>
      <span className={"ic tone-" + g.tone}><I n={g.icon} size={18} /></span>
      <span style={{ flex: 1, minWidth: 0 }}>{tt(p.l)}{showGroup && <small>{tt(g.l)}</small>}</span>
      <I n="chevron" size={18} style={{ color: "var(--m)" }} />
    </button>
  );
}

/** The problems for one tab, with the short warning on top. */
export function ProblemList({ who }: { who: Who }) {
  const { t, n, tt } = useT();
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<Problem | null>(null);
  const list = PROBLEMS.filter((p) => p.who === who);
  const title: Record<Who, L> = { mother: ["মায়ের সাধারণ সমস্যা", "Common problems for mothers"], child: ["শিশুর সাধারণ সমস্যা", "Common problems in children"], special: ["লক্ষণ ও অবস্থা", "Signs and conditions"] };
  return (
    <>
      <Section>{tt(title[who])}</Section>
      <SeeDoctorNote who={who} />
      <div className="set-group">
        {(all ? list : list.slice(0, 8)).map((p) => <Row key={p.id} p={p} onOpen={setOpen} />)}
      </div>
      {list.length > 8 && (
        <div style={{ padding: "0 14px 12px" }}>
          <button className="btn o sm" style={{ minHeight: 48 }} onClick={() => setAll(!all)}>{all ? t("কম দেখান", "Show fewer") : t(`সবগুলো দেখুন (${n(list.length)})`, `See all ${list.length}`)}</button>
        </div>
      )}
      {open && <ProblemSheet p={open} onClose={() => setOpen(null)} />}
    </>
  );
}

/** Search results across mother, child and special child. */
export function ProblemResults({ q }: { q: string }) {
  const { t, n } = useT();
  const [open, setOpen] = useState<Problem | null>(null);
  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return PROBLEMS.filter((p) => (p.l.join(" ") + " " + p.keys).toLowerCase().includes(k));
  }, [q]);
  return (
    <>
      <div className="small muted" style={{ padding: "0 18px 8px" }}>{t(`${n(list.length)}টি পাওয়া গেছে · এটি রোগ নির্ণয় নয়`, `${list.length} found · this is not a diagnosis`)}</div>
      {list.length === 0 ? <Empty /> : (
        <div className="set-group">
          {list.map((p) => <Row key={p.id} p={p} onOpen={setOpen} showGroup />)}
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
  const warn = [...p.danger, ...p.soon];
  const g = GROUP[p.who];
  return (
    <Sheet onClose={onClose} icon={g.icon} tone={g.tone} title={tt(p.l)} sub={t("রোগ নির্ণয় নয়", "Not a diagnosis")}>
      {warn.length > 0 && (
        <div className="card" style={{ margin: "0 0 10px", padding: 12, background: "rgba(255,181,71,.07)", borderColor: "rgba(255,181,71,.35)" }}>
          <div className="row" style={{ marginBottom: 6, gap: 8 }}><I n="warn" size={18} style={{ color: "var(--a)" }} /><b style={{ flex: 1, fontSize: 14 }}>{t("এসব হলে ডাক্তার দেখান", "See a doctor if")}</b></div>
          <ul className="info-list">{warn.map((x) => <li key={x[1]}>{tt(x)}</li>)}</ul>
        </div>
      )}
      {p.home.length > 0 && (
        <div className="card" style={{ margin: "0 0 10px", padding: 12, background: "rgba(34,211,155,.07)", borderColor: "rgba(34,211,155,.3)" }}>
          <div className="row" style={{ marginBottom: 6, gap: 8 }}><I n="home" size={18} style={{ color: "var(--g)" }} /><b style={{ flex: 1, fontSize: 14 }}>{t("সাধারণত যা স্বাভাবিক ও বাসায় যা করবেন", "What is often normal, and home care")}</b></div>
          <ul className="info-list">{p.home.map((x) => <li key={x[1]}>{tt(x)}</li>)}</ul>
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
      <div className="small muted" style={{ padding: "2px 18px 4px" }}>{t("অটিজম, ডাউন সিনড্রোম, দেরিতে কথা বলা বা বিকাশের অন্য চাহিদা আছে এমন শিশুর জন্য: লক্ষণ, থেরাপি কেন্দ্র ও অধিকার।", "For children with autism, Down syndrome, late talking or other developmental needs: signs, therapy centres and rights.")}</div>
      <Anchor id="s-dev">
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
      </Anchor>

      <Anchor id="s-signs"><ProblemList who="special" /></Anchor>

      <Anchor id="s-help">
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
      </Anchor>
    </>
  );
}
