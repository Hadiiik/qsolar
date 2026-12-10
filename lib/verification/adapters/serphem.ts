// src/lib/brands/servim.ts
import type { BrandAdapter, VerificationResult } from "../types";

type SolarSerialRow = {
  id: number;
  serial_num: string | null;
  type: string | null;   // اسم اللوح
  power: string | null;  // الاستطاعة
};

export const servimAdapter: BrandAdapter = {
  id: "servim",
  name: { ar: "سيرفيم", en: "SERVIM" },
  icon: "Sun",
  productType: "panel",
  inputLabel: { ar: "الرقم التسلسلي", en: "Serial Number" },

  async verify(input, signal): Promise<VerificationResult> {
  const { supabase_server } = await import("@/lib/supabase-server");
  const serial = input.trim().toUpperCase();

  const base: VerificationResult = {
    status: "error",
    brand: "seraphim",
    brandId: "seraphim",
    serial,
    timestamp: Date.now(),
  };

  if (!serial) {
    return { ...base, status: "failed", message: "EMPTY_SERIAL" };
  }

  try {
    if (signal?.aborted) {
      return { ...base, status: "error", message: "ABORTED" };
    }

    const { data, error } = await supabase_server
      .from("solar_serial")
      .select("id, serial_num, type, power")
      .eq("serial_num", serial)
      .limit(1)
      .maybeSingle<SolarSerialRow>();

    if (signal?.aborted) {
      return { ...base, status: "error", message: "ABORTED" };
    }

    if (error) {
      console.error("[seraphim] supabase error:", error);
      return { ...base, status: "error", message: "NETWORK_ERROR" };
    }

    if (!data) {
      return { ...base, status: "failed", message: "SERIAL_NOT_FOUND" };
    }

    // الطراز = أول 3 محارف من السيريال + _ + الاستطاعة
    const prefix = serial.slice(0, 3);
    const model =
      prefix && data.power ? `${prefix}_${data.power}` : undefined;

    return {
      ...base,
      status: "success",
      model,
      grade: undefined,
      specs: {
        "اسم اللوح": data.type ?? "-",
        "الاستطاعة": data.power ?? "-",
      },
    };
  } catch (err) {
    if ((err as Error).name === "AbortError") {
      return { ...base, status: "error", message: "ABORTED" };
    }
    console.error("[seraphim] unexpected:", err);
    return { ...base, status: "error", message: "NETWORK_ERROR" };
  }
}
};