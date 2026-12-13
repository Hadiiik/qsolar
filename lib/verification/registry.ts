    
import { trinaAdapter } from "./adapters/trina";
import { aikoAdapter } from "./adapters/aiko";
import { BrandAdapter } from "./types";
import { longiAdapter } from "./adapters/longi";
import { jinkoAdapter } from "./adapters/jinko";
import { servimAdapter } from "./adapters/serphem";
import { evePowerAdapter } from "./adapters/lifepo4";


/**
 * سجل الماركات — نقطة الإضافة الوحيدة.
 * لإضافة ماركة: استورد الـ adapter وأضفه إلى المصفوفة.
 */
export const adapters: BrandAdapter[] = [trinaAdapter, aikoAdapter, longiAdapter,jinkoAdapter,servimAdapter,evePowerAdapter];

export const adaptersById = new Map<string, BrandAdapter>(
  adapters.map((a) => [a.id, a])
);

export function getAdapter(id: string): BrandAdapter | undefined {
  return adaptersById.get(id);
}