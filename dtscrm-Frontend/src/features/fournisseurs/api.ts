import { apiFetch } from "../../lib/api";
import type { Paginated } from "../../lib/types";
import type { Fournisseur } from "./types";

export type SupplierType = "hotel" | "airline" | "agency" | "transport" | "activity" | "insurance" | "other";

export const SUPPLIER_TYPE_LABELS: Record<SupplierType, string> = {
  hotel: "Hôtel",
  airline: "Compagnie aérienne",
  agency: "Agence réceptive",
  transport: "Transport",
  activity: "Activité",
  insurance: "Assurance",
  other: "Autre",
};

export interface SupplierPayload {
  name: string;
  type?: SupplierType;
  contact_name?: string | null;
  email?: string | null;
  phone?: string | null;
  country?: string | null;
  notes?: string | null;
  is_active?: boolean;
}

export function fetchSuppliers(params: { search?: string; type?: string; page?: number; per_page?: number } = {}) {
  return apiFetch<Paginated<Fournisseur>>("/suppliers", {
    params: params as Record<string, string | number | undefined>,
  });
}

export function createSupplier(payload: SupplierPayload) {
  return apiFetch<{ message: string; supplier: Fournisseur }>("/suppliers", {
    method: "POST",
    body: payload,
  });
}

export function updateSupplier(id: number, payload: Partial<SupplierPayload>) {
  return apiFetch<{ message: string; supplier: Fournisseur }>(`/suppliers/${id}`, {
    method: "PUT",
    body: payload,
  });
}

export function deleteSupplier(id: number) {
  return apiFetch<{ message: string }>(`/suppliers/${id}`, { method: "DELETE" });
}
