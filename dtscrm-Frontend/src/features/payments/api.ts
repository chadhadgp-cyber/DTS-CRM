import { apiFetch } from "../../lib/api";
import type { Paginated } from "../../lib/types";

export type PayableType = "invoice" | "reservation";

export type PaymentMethod = "cash" | "card" | "transfer" | "check" | "other";

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: "Espèces",
  card: "Carte",
  transfer: "Virement",
  check: "Chèque",
  other: "Autre",
};

export interface Payment {
  id: number;
  amount: number;
  method: PaymentMethod;
  method_label: string;
  paid_at: string | null;
  reference: string | null;
  notes: string | null;
  payable_type: string;
  receiver: { id: number; name: string } | null;
  created_at: string;
}

export interface PaymentPayload {
  payable_type: PayableType;
  payable_id: number;
  amount: number;
  method: PaymentMethod;
  paid_at?: string;
  reference?: string | null;
  notes?: string | null;
}

export function fetchPayments(params: { payable_type?: PayableType; payable_id?: number; page?: number; per_page?: number } = {}) {
  return apiFetch<Paginated<Payment>>("/payments", {
    params: params as Record<string, string | number | undefined>,
  });
}

export function createPayment(payload: PaymentPayload) {
  return apiFetch<{ message: string; payment: Payment }>("/payments", {
    method: "POST",
    body: payload,
  });
}

export function deletePayment(id: number) {
  return apiFetch<{ message: string }>(`/payments/${id}`, { method: "DELETE" });
}
