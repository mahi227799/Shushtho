/* Health Vault storage: documents are kept only in this browser (IndexedDB). Nothing is uploaded. */

export type VaultCat = "report" | "rx" | "scan" | "bill" | "vaccine" | "other";
export type VaultDoc = { id: string; title: string; cat: VaultCat; person: string; date: string; data?: string; mime?: string; size?: number; demo?: boolean; added: number };

import { NEW_PREFIX, OLD_PREFIX } from "./legacy";

const DB = NEW_PREFIX + "vault";
const OLD_DB = OLD_PREFIX + "vault";
const MOVED = NEW_PREFIX + "vault-moved";
const STORE = "docs";

function openNew(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "id" });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

/** One time: copy documents saved before the rename (old database name) into the new database. */
async function moveOldVault(db: IDBDatabase) {
  if (localStorage.getItem(MOVED)) return;
  const old = await new Promise<IDBDatabase | null>((res) => {
    const r = indexedDB.open(OLD_DB);
    r.onsuccess = () => res(r.result);
    r.onerror = () => res(null);
  });
  if (old && old.objectStoreNames.contains(STORE)) {
    const docs = await new Promise<VaultDoc[]>((res) => {
      const q = old.transaction(STORE, "readonly").objectStore(STORE).getAll();
      q.onsuccess = () => res(q.result as VaultDoc[]);
      q.onerror = () => res([]);
    });
    if (docs.length) {
      await new Promise<void>((res) => {
        const t = db.transaction(STORE, "readwrite");
        docs.forEach((d) => t.objectStore(STORE).put(d));
        t.oncomplete = () => res();
        t.onerror = () => res();
      });
    }
  }
  old?.close();
  try { indexedDB.deleteDatabase(OLD_DB); } catch { /* ignore */ }
  localStorage.setItem(MOVED, "1");
}

let ready: Promise<IDBDatabase> | null = null;
function open(): Promise<IDBDatabase> {
  if (!ready) {
    ready = openNew().then(async (db) => {
      db.onversionchange = () => { db.close(); ready = null; };
      try { await moveOldVault(db); } catch { /* keep going with the new database */ }
      return db;
    });
    ready.catch(() => { ready = null; });
  }
  return ready;
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((res, rej) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}

export const listDocs = async () => ((await tx("readonly", (s) => s.getAll())) as VaultDoc[]).sort((a, b) => b.added - a.added);
export const putDoc = (d: VaultDoc) => tx("readwrite", (s) => s.put(d));
export const delDoc = (id: string) => tx("readwrite", (s) => s.delete(id));

/** Shrink a photo so many documents fit on the phone: longest side 1400 px, JPEG. */
export function compressImage(dataUrl: string, max = 1400): Promise<string> {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
      res(c.toDataURL("image/jpeg", 0.78));
    };
    img.onerror = () => res(dataUrl);
    img.src = dataUrl;
  });
}

/** A drawn sample report, used when the camera is not available (demo button). */
export function demoReportImage(): string {
  const c = document.createElement("canvas");
  c.width = 600; c.height = 800;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fbfaf6"; g.fillRect(0, 0, 600, 800);
  g.fillStyle = "#0f8f6a"; g.fillRect(0, 0, 600, 90);
  g.fillStyle = "#fff"; g.font = "bold 30px sans-serif"; g.fillText("Sample Diagnostic Lab", 30, 55);
  g.fillStyle = "#222"; g.font = "bold 26px sans-serif"; g.fillText("Complete Blood Count (CBC)", 30, 150);
  g.font = "18px sans-serif"; g.fillStyle = "#666"; g.fillText("Patient: Demo patient    Date: 02/12/2026", 30, 185);
  const rows = [["Haemoglobin", "12.8 g/dL", "12 to 16"], ["WBC", "7,400 /uL", "4,000 to 11,000"], ["Platelets", "1,90,000 /uL", "1.5 to 4.5 lakh"], ["RBC", "4.5 m/uL", "4.2 to 5.4"], ["ESR", "18 mm/hr", "0 to 20"]];
  g.strokeStyle = "#ddd";
  rows.forEach((r, i) => {
    const y = 250 + i * 60;
    g.beginPath(); g.moveTo(30, y + 20); g.lineTo(570, y + 20); g.stroke();
    g.fillStyle = "#222"; g.font = "20px sans-serif"; g.fillText(r[0], 30, y);
    g.font = "bold 20px sans-serif"; g.fillText(r[1], 250, y);
    g.font = "16px sans-serif"; g.fillStyle = "#888"; g.fillText(r[2], 430, y);
  });
  g.fillStyle = "#c33"; g.font = "bold 22px sans-serif"; g.fillText("DEMO, NOT A REAL REPORT", 140, 720);
  return c.toDataURL("image/jpeg", 0.8);
}
