import { apiFetch } from "../../lib/api";
import type { Paginated } from "../../lib/types";
import type { Destination } from "./types";

export interface DestinationPayload {
  name: string;
  country?: string | null;
  description?: string | null;
  best_season?: string | null;
  min_duration_days?: number | null;
  is_active?: boolean;
}

export function fetchDestinations(params: { search?: string; page?: number; per_page?: number } = {}) {
  return apiFetch<Paginated<Destination>>("/destinations", {
    params: params as Record<string, string | number | undefined>,
  });
}

export function createDestination(payload: DestinationPayload) {
  return apiFetch<{ message: string; destination: Destination }>("/destinations", {
    method: "POST",
    body: payload,
  });
}

export function updateDestination(id: number, payload: Partial<DestinationPayload>) {
  return apiFetch<{ message: string; destination: Destination }>(`/destinations/${id}`, {
    method: "PUT",
    body: payload,
  });
}

export function deleteDestination(id: number) {
  return apiFetch<{ message: string }>(`/destinations/${id}`, { method: "DELETE" });
}
