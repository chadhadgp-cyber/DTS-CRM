import { apiFetch } from "../../lib/api";
import type { Paginated } from "../../lib/types";
import type { Client } from "./types";

export interface ClientStats {
  total: number;
  vip: number;
  new_this_month: number;
  corporate: number;
  cancelled: number;
  loyalty_rate: number;
}

export interface ClientFilters {
  search?: string;
  status?: string;
  type?: string;
  agent_id?: number;
  pill?: string;
  page?: number;
  per_page?: number;
}

export interface ClientPayload {
  first_name: string;
  last_name: string;
  email?: string | null;
  phone?: string | null;
  birth_date?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  client_type?: "individual" | "company";
  company_name?: string | null;
  favorite_destination?: string | null;
  status?: string;
  notes?: string | null;
  user_id?: number | null;
  source?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_term?: string | null;
  utm_content?: string | null;
  marketing_consent?: boolean;
}

export function fetchClients(filters: ClientFilters = {}) {
  return apiFetch<Paginated<Client>>("/clients", {
    params: { ...filters } as Record<string, string | number | boolean | undefined>,
  });
}

export function fetchClientStats() {
  return apiFetch<ClientStats>("/clients/stats");
}

export function createClient(payload: ClientPayload) {
  return apiFetch<{ message: string; client: Client }>("/clients", {
    method: "POST",
    body: payload,
  });
}

export function updateClient(id: number, payload: Partial<ClientPayload>) {
  return apiFetch<{ message: string; client: Client }>(`/clients/${id}`, {
    method: "PUT",
    body: payload,
  });
}

export function deleteClient(id: number) {
  return apiFetch<{ message: string }>(`/clients/${id}`, { method: "DELETE" });
}

/* ------------------------------------------------------------------ */
/* Import                                                              */
/* ------------------------------------------------------------------ */

export interface ImportPreviewRow {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  city: string;
  favorite_destination: string;
  status: string;
  notes: string;
  duplicate: boolean;
}

export interface ImportPreviewResponse {
  columns: string[];
  mapping: Record<number, string>;
  fields: Record<string, string>;
  preview: ImportPreviewRow[];
  total_rows: number;
  duplicates_in_db: { emails: string[]; phones: string[] };
}

export interface ImportResult {
  message: string;
  created: number;
  skipped: number;
  errors: string[];
}

export function importPreview(file: File, mapping?: Record<number, string>) {
  const form = new FormData();
  form.append("file", file);
  if (mapping) {
    Object.entries(mapping).forEach(([i, field]) => {
      form.append(`mapping[${i}]`, field);
    });
  }
  return apiFetch<ImportPreviewResponse>("/clients/import/preview", {
    method: "POST",
    body: form,
  });
}

export function importCommit(file: File, mapping: Record<number, string>) {
  const form = new FormData();
  form.append("file", file);
  Object.entries(mapping).forEach(([i, field]) => {
    form.append(`mapping[${i}]`, field);
  });
  return apiFetch<ImportResult>("/clients/import", {
    method: "POST",
    body: form,
  });
}
