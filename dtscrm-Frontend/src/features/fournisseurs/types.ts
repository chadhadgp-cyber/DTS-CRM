import type { SupplierType } from "./api";

export type { SupplierType };

export interface Fournisseur {
  id: number;
  name: string;
  type: SupplierType;
  type_label: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  country: string | null;
  notes: string | null;
  is_active: boolean;
  packages_count: number | null;
}

export const SUPPLIER_ICONS: Record<SupplierType, string> = {
  hotel: "fa-hotel",
  airline: "fa-plane",
  agency: "fa-building",
  transport: "fa-bus",
  activity: "fa-theater-masks",
  insurance: "fa-shield-alt",
  other: "fa-handshake",
};
