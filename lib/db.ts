import { openDB, DBSchema, IDBPDatabase } from "idb";
import type { VerificationResult } from "@/lib/verification/types";
import type { ComponentSettings, Device, SystemSettings } from "@/lib/designer";

// --- سجل التحقق (الألواح) ---
export interface HistoryRecord extends VerificationResult {
  id?: number;
  createdAt: number;
}

// --- سجل تصميم الأنظمة ---
export interface DesignRecord {
  id?: number;
  createdAt: number;
  inputs: {
    components: ComponentSettings;
    devices: Device[];
    system: SystemSettings;
  };
  outputs: {
    estimatedPV: number;
    recPanel: number;
    recVoltage: number;
  };
}

// --- سجل وقت الشحن ---
export interface ChargeRecord {
  id?: number;
  createdAt: number;
  inputs: {
    voltage: number;
    capacity: number;
    currentPct: number;
    targetPct: number;
    bmsMax: number;
    invMaxCurr: number;
    invMaxPow: number;
    efficiency: number;
    slowdown: number;
  };
  outputs: any;
}

// --- سجل حاسبة الكابلات ---
export interface CableRecord {
  id?: number;
  createdAt: number;
  inputs: {
    current: number;
    distance: number;
    voltage: number;
    material: "copper" | "aluminum";
    temp: number;
    dropPercent: number;
  };
  outputs: any;
}

// --- هيكل قاعدة البيانات ---
interface MyDB extends DBSchema {
  "verification-history": {
    key: number;
    value: HistoryRecord;
    indexes: { "by-date": number };
  };
  "design-history": {
    key: number;
    value: DesignRecord;
    indexes: { "by-date": number };
  };
  "charge-history": {
    key: number;
    value: ChargeRecord;
    indexes: { "by-date": number };
  };
  "cable-history": {
    key: number;
    value: CableRecord;
    indexes: { "by-date": number };
  };
}

let dbPromise: Promise<IDBPDatabase<MyDB>> | null = null;

export function getDB() {
  if (typeof window === "undefined") return null;

  if (!dbPromise) {
    dbPromise = openDB<MyDB>("QsolarDB", 4, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          const store = db.createObjectStore("verification-history", {
            keyPath: "id",
            autoIncrement: true,
          });
          store.createIndex("by-date", "createdAt");
        }
        if (oldVersion < 2) {
          const store = db.createObjectStore("design-history", {
            keyPath: "id",
            autoIncrement: true,
          });
          store.createIndex("by-date", "createdAt");
        }
        if (oldVersion < 3) {
          const store = db.createObjectStore("charge-history", {
            keyPath: "id",
            autoIncrement: true,
          });
          store.createIndex("by-date", "createdAt");
        }
        if (oldVersion < 4) {
          const store = db.createObjectStore("cable-history", {
            keyPath: "id",
            autoIncrement: true,
          });
          store.createIndex("by-date", "createdAt");
        }
      },
    });
  }
  return dbPromise;
}

// ==========================================
// دوال سجل التحقق
// ==========================================
export async function saveVerificationToHistory(result: VerificationResult) {
  const db = await getDB();
  if (!db) return;
  try {
    const record: HistoryRecord = { ...result, createdAt: Date.now() };
    await db.add("verification-history", record);
  } catch (error) {
    console.error("Failed to save verification history:", error);
  }
}

export async function getVerificationHistory(): Promise<HistoryRecord[]> {
  const db = await getDB();
  if (!db) return [];
  try {
    const allRecords = await db.getAll("verification-history");
    return allRecords.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    console.error("Failed to get verification history:", error);
    return [];
  }
}

export async function clearVerificationHistory() {
  const db = await getDB();
  if (!db) return;
  await db.clear("verification-history");
}

// ==========================================
// دوال سجل التصميم
// ==========================================
export async function saveDesignToHistory(
  inputs: DesignRecord["inputs"],
  outputs: DesignRecord["outputs"]
) {
  const db = await getDB();
  if (!db) return;
  try {
    const record: DesignRecord = { inputs, outputs, createdAt: Date.now() };
    await db.add("design-history", record);
  } catch (error) {
    console.error("Failed to save design history:", error);
  }
}

export async function getDesignHistory(): Promise<DesignRecord[]> {
  const db = await getDB();
  if (!db) return [];
  try {
    const allRecords = await db.getAll("design-history");
    return allRecords.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    console.error("Failed to get design history:", error);
    return [];
  }
}

export async function clearDesignHistory() {
  const db = await getDB();
  if (!db) return;
  await db.clear("design-history");
}

// ==========================================
// دوال سجل وقت الشحن
// ==========================================
export async function saveChargeToHistory(
  inputs: ChargeRecord["inputs"],
  outputs: ChargeRecord["outputs"]
) {
  const db = await getDB();
  if (!db) return;
  try {
    const record: ChargeRecord = { inputs, outputs, createdAt: Date.now() };
    await db.add("charge-history", record);
  } catch (error) {
    console.error("Failed to save charge history:", error);
  }
}

export async function getChargeHistory(): Promise<ChargeRecord[]> {
  const db = await getDB();
  if (!db) return [];
  try {
    const allRecords = await db.getAll("charge-history");
    return allRecords.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    console.error("Failed to get charge history:", error);
    return [];
  }
}

export async function clearChargeHistory() {
  const db = await getDB();
  if (!db) return;
  await db.clear("charge-history");
}

// ==========================================
// دوال سجل الكابلات
// ==========================================
export async function saveCableToHistory(
  inputs: CableRecord["inputs"],
  outputs: CableRecord["outputs"]
) {
  const db = await getDB();
  if (!db) return;
  try {
    const record: CableRecord = { inputs, outputs, createdAt: Date.now() };
    await db.add("cable-history", record);
  } catch (error) {
    console.error("Failed to save cable history:", error);
  }
}

export async function getCableHistory(): Promise<CableRecord[]> {
  const db = await getDB();
  if (!db) return [];
  try {
    const allRecords = await db.getAll("cable-history");
    return allRecords.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    console.error("Failed to get cable history:", error);
    return [];
  }
}

export async function clearCableHistory() {
  const db = await getDB();
  if (!db) return;
  await db.clear("cable-history");
}