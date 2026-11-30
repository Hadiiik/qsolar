export type BrandKey = "deye" | "sinexcel" | "voltronic";

export interface ErrorEntry {
  code: string;
  description: string;
  solution: string;
  tip?: string;
}

export interface BrandConfig {
  name: string;
  icon: string; // Phosphor icon name
  color: string;
}

export interface ErrorWithBrand extends ErrorEntry {
  brand: BrandKey;
}

export type BrandFilter = BrandKey | "all";