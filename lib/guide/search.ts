import { errorDatabase } from "./data";
import type { BrandFilter, ErrorWithBrand } from "./types";

export function getAllErrors(): ErrorWithBrand[] {
  return (Object.keys(errorDatabase) as Array<keyof typeof errorDatabase>).flatMap(
    (brand) => errorDatabase[brand].map((err) => ({ ...err, brand }))
  );
}

export function getErrorsByBrand(filter: BrandFilter): ErrorWithBrand[] {
  if (filter === "all") return getAllErrors();
  return errorDatabase[filter].map((err) => ({ ...err, brand: filter }));
}

export function searchErrors(
  query: string,
  filter: BrandFilter
): { exact: ErrorWithBrand[]; similar: ErrorWithBrand[] } {
  const q = query.trim().toUpperCase();
  if (!q) return { exact: [], similar: [] };

  const source = getErrorsByBrand(filter);
  const exact = source.filter((e) => e.code === q);
  const similar = source.filter((e) => e.code.includes(q) && e.code !== q);

  return { exact, similar };
}

export function getSuggestions(query: string, filter: BrandFilter): string[] {
  if (!query.trim()) return [];
  const q = query.trim().toUpperCase();
  const source = getErrorsByBrand(filter);
  const unique = Array.from(new Set(source.map((e) => e.code)));
  return unique.filter((code) => code.includes(q)).slice(0, 8);
}

export function getBrandStats(): Record<string, number> {
  return Object.fromEntries(
    Object.entries(errorDatabase).map(([k, v]) => [k, v.length])
  );
}