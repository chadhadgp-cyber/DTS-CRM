import { apiFetch } from "../../lib/api";
import type { Paginated } from "../../lib/types";

export type LeadStage = "prospect" | "contact" | "proposal" | "negotiation" | "confirmed";

export interface ApiLead {
  id: number;
  prenom: string;
  nom: string;
  name: string;
  email: string | null;
  tel: string | null;
  phone: string | null;
  stage: LeadStage;
  stage_label: string;
  estimated_amount: number | null;
  destination: string | null;
  probability: number | null;
  expected_date: string | null;
  notes: string | null;
  source: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  marketing_consent: boolean;
  converted_client_id: number | null;
  converted_at: string | null;
  agent: { id: number; name: string } | null;
  created_at: string;
}

export interface LeadPayload {
  first_name: string;
  last_name: string;
  email?: string | null;
  phone?: string | null;
  stage?: LeadStage;
  estimated_amount?: number | null;
  destination?: string | null;
  probability?: number | null;
  expected_date?: string | null;
  notes?: string | null;
  user_id?: number | null;
  source?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
}

export function fetchLeads(params: Record<string, string | number | undefined> = {}) {
  return apiFetch<Paginated<ApiLead>>("/leads", { params: { per_page: 200, ...params } });
}

export function createLead(payload: LeadPayload) {
  return apiFetch<{ message: string; lead: ApiLead }>("/leads", {
    method: "POST",
    body: payload,
  });
}

export function updateLead(id: number, payload: Partial<LeadPayload>) {
  return apiFetch<{ message: string; lead: ApiLead }>(`/leads/${id}`, {
    method: "PUT",
    body: payload,
  });
}

export function moveLeadStage(id: number, stage: LeadStage) {
  return apiFetch<{ message: string; lead: ApiLead }>(`/leads/${id}/stage`, {
    method: "POST",
    body: { stage },
  });
}

export function convertLead(id: number) {
  return apiFetch<{ message: string; client: unknown; lead: ApiLead }>(`/leads/${id}/convert`, {
    method: "POST",
  });
}

export function deleteLead(id: number) {
  return apiFetch<{ message: string }>(`/leads/${id}`, { method: "DELETE" });
}
