import { apiFetch } from "../../lib/api";
import type { Paginated } from "../../lib/types";
import type { TravelPackage } from "./types";

export interface PackagePayload {
  name: string;
  description?: string | null;
  duration?: string | null;
  duration_days?: number | null;
  price_cost?: number | null;
  price_sale?: number | null;
  includes?: string | null;
  is_active?: boolean;
  destination_id?: number | null;
  supplier_id?: number | null;
}

export function fetchPackages(params: { search?: string; destination_id?: number; page?: number; per_page?: number } = {}) {
  return apiFetch<Paginated<TravelPackage>>("/packages", {
    params: params as Record<string, string | number | undefined>,
  });
}

export function createPackage(payload: PackagePayload) {
  return apiFetch<{ message: string; package: TravelPackage }>("/packages", {
    method: "POST",
    body: payload,
  });
}

export function updatePackage(id: number, payload: Partial<PackagePayload>) {
  return apiFetch<{ message: string; package: TravelPackage }>(`/packages/${id}`, {
    method: "PUT",
    body: payload,
  });
}

export function deletePackage(id: number) {
  return apiFetch<{ message: string }>(`/packages/${id}`, { method: "DELETE" });
}
