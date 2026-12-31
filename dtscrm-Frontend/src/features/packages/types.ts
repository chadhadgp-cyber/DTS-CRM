export interface PackageDestination {
  id: number;
  name: string;
  country: string | null;
}

export interface PackageSupplier {
  id: number;
  name: string;
  type: string;
  type_label: string;
}

export interface TravelPackage {
  id: number;
  name: string;
  description: string | null;
  duration: string | null;
  duration_days: number | null;
  price_cost: number;
  price_sale: number;
  margin: number;
  margin_percent: number | null;
  includes: string | null;
  is_active: boolean;
  destination: PackageDestination | null;
  supplier: PackageSupplier | null;
  destination_id: number | null;
  supplier_id: number | null;
}

/** Parse le champ `includes` (une prestation par ligne ou séparée par des virgules) */
export function parseIncludes(includes: string | null): string[] {
  if (!includes) return [];
  return includes
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 6);
}
