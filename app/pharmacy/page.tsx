"use client";

/* Medicine Delivery: medicines from every pharmacy in one list, with each pharmacy's price and stock. Demo data. */

import { useMemo, useState } from "react";
import { Disclaimer, Phone, TopBack, useToast } from "@/components/Phone";
import { I } from "@/components/Icon";
import { DemoNote, Empty, PayPicker, Pills, SearchBox, Sheet, useT, type Pay } from "@/components/Dir";
import { AREAS, MEDS, MED_CATS, PHARMACIES, type Med, type MedCat } from "@/lib/demo";
import { Scene } from "@/components/Scene";
import { Guide } from "@/components/Guide";

type Item = { med: string; ph: string; qty: number };

export default function PharmacyPage() {
  return (
    <Phone tab="services">
      <Body />
    </Phone>
  );
}

function Body() {
  const { t, n, money, tt } = useT();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<MedCat | "all">("all");
  const [open, setOpen] = useState<Med | null>(null);
  const [cart, setCart] = useState<Item[]>([]);
  const [showCart, setShowCart] = useState(false);

  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return MEDS.filter((m) => (cat === "all" || m.cat === cat) && (!k || (m.name.join(" ") + m.use.join(" ") + m.strength).toLowerCase().includes(k)));
  }, [q, cat]);

  const add = (med: string, ph: string, d: number) =>
    setCart((c) => {
      const i = c.findIndex((x) => x.med === med && x.ph === ph);
      if (i < 0) return d > 0 ? [...c, { med, ph, qty: d }] : c;
      const copy = [...c];
      copy[i] = { ...copy[i], qty: copy[i].qty + d };
      return copy.filter((x) => x.qty > 0);
    });
  const count = cart.reduce((s, x) => s + x.qty, 0);
  const sub = cart.reduce((s, x) => s + (MEDS.find((m) => m.id === x.med)!.price[x.ph] ?? 0) * x.qty, 0);

  return (
    <>
      <TopBack title={t("ওষুধ বাসায়", "Medicine delivery")} back="/services/" />
      <SearchBox value={q} onChange={setQ} placeholder={t("ওষুধের নাম বা রোগ লিখুন", "Search medicine or condition")} />
      <Scene kind="pharmacy" />
      <Guide id="pharmacy" />
      <DemoNote />
      <Pills items={MED_CATS} value={cat} onChange={setCat} label={t("ধরন", "Category")} />
      <div className="small muted" style={{ padding: "0 18px 10px" }}>{t(`${n(list.length)}টি ওষুধ · ${n(PHARMACIES.length)}টি ফার্মেসি থেকে`, `${list.length} medicines · from ${PHARMACIES.length} pharmacies`)}</div>

      <div className="dir-list stagger" key={cat}>
        {list.map((m) => {
          const prices = Object.values(m.price).filter((p): p is number => p !== null);
          const inCart = cart.filter((x) => x.med === m.id).reduce((s, x) => s + x.qty, 0);
          return (
            <button key={m.id} className={"dept-row dir-row " + (m.rx ? "tone-amber" : "tone-green")} onClick={() => setOpen(m)}>
              <span className="ic"><I n={m.cat === "breath" ? "wind" : m.cold ? "snow" : "pill"} size={22} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row" style={{ gap: 6, alignItems: "flex-start" }}>
                  <b style={{ flex: 1 }}>{tt(m.name)} {m.strength && <span className="muted" style={{ fontWeight: 500, fontSize: 12.5 }}>{n(m.strength)}</span>}</b>
                  {inCart > 0 && <span className="chip">{n(inCart)} <I n="cart" size={12} /></span>}
                </div>
                <div className="small muted">{tt(m.form)} · {tt(m.pack)} · {tt(m.use)}</div>
                <div className="dir-meta">
                  <span>{t("দাম", "Price")} <b style={{ color: "var(--t)" }}>{money(Math.min(...prices))}</b>{Math.max(...prices) !== Math.min(...prices) && <> {t("থেকে", "to")} {money(Math.max(...prices))}</>}</span>
                  <span><I n="building" size={13} /> {t(`${n(prices.length)}টি ফার্মেসিতে আছে`, `In stock at ${prices.length}`)}</span>
                  {m.rx && <span className="chip a" style={{ fontSize: 10.5, padding: "2px 7px" }}>{t("প্রেসক্রিপশন লাগবে", "Prescription needed")}</span>}
                  {m.cold && <span className="chip b" style={{ fontSize: 10.5, padding: "2px 7px" }}>{t("ঠান্ডায় রাখুন", "Keep cold")}</span>}
                </div>
              </div>
            </button>
          );
        })}
      </div>
      {list.length === 0 && <Empty />}

      {count > 0 && (
        <div className="cartbar fade-in">
          <span className="ic tone-green"><I n="cart" size={20} /></span>
          <div style={{ flex: 1 }}>
            <b>{t(`${n(count)}টি আইটেম`, `${count} items`)}</b>
            <div className="small muted">{money(sub)} + {t("ডেলিভারি", "delivery")}</div>
          </div>
          <button className="btn g sm" style={{ width: "auto", paddingInline: 16 }} onClick={() => setShowCart(true)}>{t("অর্ডার করুন", "Checkout")}</button>
        </div>
      )}

      <div className="disclaimer">{t("অ্যান্টিবায়োটিক ও প্রেসক্রিপশনের ওষুধ শুধু ডাক্তারের প্রেসক্রিপশনে বিক্রি হবে। দাম আনুমানিক।", "Antibiotics and prescription medicines are sold only with a doctor's prescription. Prices are rough.")}</div>
      <Disclaimer source={["ফার্মেসি DGDA লাইসেন্স দিয়ে যাচাই করা হবে (বিল্ড ফেজ)", "Pharmacies will be checked against DGDA licences (build phase)"]} />

      {open && <MedSheet m={open} cart={cart} add={add} onClose={() => setOpen(null)} />}
      {showCart && <CartSheet cart={cart} add={add} onClose={() => setShowCart(false)} onDone={() => { setCart([]); setShowCart(false); toast(t("অর্ডার হয়েছে (ডেমো)। ফার্মেসি কল করে নিশ্চিত করবে।", "Order placed (demo). The pharmacy will call to confirm.")); }} />}
    </>
  );
}

function Qty({ v, onAdd }: { v: number; onAdd: (d: number) => void }) {
  const { t, n } = useT();
  if (v === 0) return <button className="btn g sm" style={{ width: "auto", paddingInline: 14 }} onClick={() => onAdd(1)}><I n="plus" size={15} /> {t("যোগ", "Add")}</button>;
  return (
    <span className="stepper">
      <button onClick={() => onAdd(-1)} aria-label="−">−</button>
      <b style={{ minWidth: 20, textAlign: "center" }}>{n(v)}</b>
      <button onClick={() => onAdd(1)} aria-label="+">+</button>
    </span>
  );
}

function MedSheet({ m, cart, add, onClose }: { m: Med; cart: Item[]; add: (med: string, ph: string, d: number) => void; onClose: () => void }) {
  const { t, n, money, tt } = useT();
  const rows = PHARMACIES.map((p) => ({ p, price: m.price[p.id] })).sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9));
  return (
    <Sheet onClose={onClose} icon={m.cold ? "snow" : "pill"} tone={m.rx ? "amber" : "green"} title={`${tt(m.name)} ${n(m.strength)}`} sub={`${tt(m.form)} · ${tt(m.pack)}`}>
      <div style={{ fontSize: 14, marginBottom: 10 }}>{tt(m.use)}</div>
      {m.rx && <div className="card" style={{ margin: "0 0 12px", padding: 10, background: "var(--ad)", borderColor: "rgba(255,181,71,.35)", fontSize: 13 }}><I n="file" size={15} /> {t("এই ওষুধে প্রেসক্রিপশনের ছবি লাগবে। ডাক্তারের পরামর্শ ছাড়া খাবেন না।", "This medicine needs a prescription photo. Do not take it without a doctor's advice.")}</div>}
      <div className="small muted" style={{ marginBottom: 6 }}>{t("সব ফার্মেসির দাম", "Price at every pharmacy")}</div>
      <div className="card" style={{ margin: "0 0 12px", background: "var(--s2)", padding: "0 12px" }}>
        {rows.map(({ p, price }, i) => {
          const q = cart.find((x) => x.med === m.id && x.ph === p.id)?.qty ?? 0;
          return (
            <div key={p.id} className="check-row" style={{ opacity: price === null ? 0.5 : 1 }}>
              <span className="ic tone-green" style={{ width: 36, height: 36 }}><I n="building" size={17} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <b style={{ fontSize: 13.5 }}>{tt(p.name)}</b>
                <div className="small muted">{tt(AREAS[p.area])} · {tt(p.eta)}</div>
              </div>
              {price === null ? <span className="small muted">{t("স্টকে নেই", "Out of stock")}</span> : (
                <span className="row" style={{ gap: 8 }}>
                  <b style={{ color: i === 0 ? "var(--g)" : undefined }}>{money(price)}</b>
                  <Qty v={q} onAdd={(d) => add(m.id, p.id, d)} />
                </span>
              )}
            </div>
          );
        })}
      </div>
      <button className="btn o" onClick={onClose}>{t("ঠিক আছে", "Done")}</button>
    </Sheet>
  );
}

function CartSheet({ cart, add, onClose, onDone }: { cart: Item[]; add: (med: string, ph: string, d: number) => void; onClose: () => void; onDone: () => void }) {
  const { t, n, money, tt } = useT();
  const phIds = [...new Set(cart.map((x) => x.ph))];
  const needsRx = cart.some((x) => MEDS.find((m) => m.id === x.med)!.rx);
  const [rx, setRx] = useState(false);
  const methods = (["bKash", "Nagad", "Rocket", "Card", "COD"] as Pay[]).filter((p) => phIds.every((id) => PHARMACIES.find((x) => x.id === id)!.pay.includes(p)));
  const [pay, setPay] = useState<Pay>(methods[0] ?? "COD");
  const total = cart.reduce((s, x) => s + (MEDS.find((m) => m.id === x.med)!.price[x.ph] ?? 0) * x.qty, 0) + phIds.reduce((s, id) => s + PHARMACIES.find((p) => p.id === id)!.fee, 0);

  return (
    <Sheet onClose={onClose} icon="cart" tone="green" title={t("আপনার অর্ডার", "Your order")} sub={t(`${n(phIds.length)}টি ফার্মেসি থেকে`, `From ${phIds.length} pharmacies`)}>
      {phIds.map((id) => {
        const p = PHARMACIES.find((x) => x.id === id)!;
        return (
          <div key={id} className="card" style={{ margin: "0 0 10px", background: "var(--s2)", padding: "8px 12px" }}>
            <div className="row" style={{ marginBottom: 4 }}><I n="building" size={16} style={{ color: "var(--g)" }} /><b style={{ flex: 1 }}>{tt(p.name)}</b><span className="small muted">{tt(p.eta)}</span></div>
            {cart.filter((x) => x.ph === id).map((x) => {
              const m = MEDS.find((mm) => mm.id === x.med)!;
              return (
                <div key={x.med} className="check-row">
                  <span style={{ flex: 1 }}>{tt(m.name)} <span className="muted">{n(m.strength)}</span><div className="small muted">{money(m.price[id]!)} × {n(x.qty)}</div></span>
                  <Qty v={x.qty} onAdd={(d) => add(x.med, id, d)} />
                </div>
              );
            })}
            <div className="row small muted" style={{ paddingTop: 6 }}><span>{t("ডেলিভারি চার্জ", "Delivery")}</span><div className="sp" />{money(p.fee)}</div>
          </div>
        );
      })}
      {needsRx && (
        <button className={"btn sm " + (rx ? "g" : "o")} style={{ marginBottom: 12 }} onClick={() => setRx(true)}>
          <I n={rx ? "check" : "camera"} size={16} /> {rx ? t("প্রেসক্রিপশন যুক্ত হয়েছে (ডেমো)", "Prescription attached (demo)") : t("প্রেসক্রিপশনের ছবি দিন", "Add prescription photo")}
        </button>
      )}
      <div className="row" style={{ padding: "4px 2px 12px", fontSize: 16 }}><b>{t("মোট", "Total")}</b><div className="sp" /><b style={{ color: "var(--g)" }}>{money(total)}</b></div>
      <PayPicker methods={methods.length ? methods : ["COD"]} value={pay} onChange={setPay} />
      <button className="btn g" disabled={needsRx && !rx} style={{ opacity: needsRx && !rx ? 0.5 : 1 }} onClick={onDone}><I n="bike" /> {t("অর্ডার নিশ্চিত করুন", "Place order")}</button>
      {needsRx && !rx && <div className="small" style={{ color: "var(--a)", textAlign: "center", marginTop: 6 }}>{t("প্রেসক্রিপশনের ওষুধ আছে, আগে ছবি দিন", "Has prescription medicine, add the photo first")}</div>}
    </Sheet>
  );
}
