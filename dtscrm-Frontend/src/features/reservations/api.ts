import { apiFetch } from "../../lib/api";
import type { Paginated } from "../../lib/types";
import type { Reservation } from "./types";

export interface ReservationPayload {
  client_id: number;
  invoice_id?: number | null;
  package_id?: number | null;
  destination_id?: number | null;
  user_id?: number | null;
  destination?: string | null;
  departure_date?: string | null;
  return_date?: string | null;
  travelers_count?: number;
  travel_type?: string | null;
  total_amount?: number;
  notes?: string | null;
}

export interface ReservationStats {
  by_status: Record<string, { count: number; amount: number }>;
  total: number;
  upcoming: number;
  total_amount: number;
  total_paid: number;
}

export function fetchReservations(params: { search?: string; status?: string; client_id?: number; page?: number; per_page?: number } = {}) {
  return apiFetch<Paginated<Reservation>>("/reservations", {
    params: params as Record<string, string | number | undefined>,
  });
}

export function fetchReservationStats() {
  return apiFetch<ReservationStats>("/reservations/stats");
}

export function createReservation(payload: ReservationPayload) {
  return apiFetch<{ message: string; reservation: Reservation }>("/reservations", {
    method: "POST",
    body: payload,
  });
}

export function updateReservation(id: number, payload: Partial<ReservationPayload>) {
  return apiFetch<{ message: string; reservation: Reservation }>(`/reservations/${id}`, {
    method: "PUT",
    body: payload,
  });
}

export function updateReservationStatus(id: number, status: string) {
  return apiFetch<{ message: string; reservation: Reservation }>(`/reservations/${id}/status`, {
    method: "POST",
    body: { status },
  });
}

export function deleteReservation(id: number) {
  return apiFetch<{ message: string }>(`/reservations/${id}`, { method: "DELETE" });
}
