import type { Payment } from "../payments/api";

export type ResStatus = "pending" | "confirmed" | "in_progress" | "completed" | "cancelled";

export const RES_STATUS_LABELS: Record<ResStatus, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  in_progress: "En cours",
  completed: "Terminée",
  cancelled: "Annulée",
};

export interface Reservation {
  id: number;
  number: string;
  status: ResStatus;
  status_label: string;
  destination: string | null;
  destination_id: number | null;
  departure_date: string | null;
  return_date: string | null;
  travelers_count: number;
  travel_type: string | null;
  total_amount: number;
  paid_amount: number;
  remaining: number;
  notes: string | null;
  client: { id: number; name: string; email: string | null; phone: string | null } | null;
  client_id: number;
  invoice: { id: number; number: string; status: string } | null;
  package: { id: number; name: string } | null;
  agent: { id: number; name: string } | null;
  payments: Payment[];
  created_at: string;
}
