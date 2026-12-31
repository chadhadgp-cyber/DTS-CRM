import { apiFetch } from "../../lib/api";
import type { Paginated } from "../../lib/types";
import type { Doc, DocKind, DocLine } from "./types";

/* ------------------------------------------------------------------ */
/* Types backend                                                       */
/* ------------------------------------------------------------------ */

interface ApiLine {
  id: number;
  description: string;
  quantity: number;
  unit: string | null;
  unit_price_ht: number;
  discount_percent: number;
  total_ht: number;
  sort_order: number;
}

interface ApiClientRef {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
}

interface ApiQuote {
  id: number;
  number: string;
  status: string;
  status_label: string;
  issue_date: string | null;
  valid_until: string | null;
  currency: string;
  discount_percent: number;
  tva_rate: number;
  subtotal_ht: number;
  discount_amount: number;
  tva_amount: number;
  total_ttc: number;
  notes: string | null;
  terms: string | null;
  client: ApiClientRef | null;
  client_id: number;
  agent: { id: number; name: string } | null;
  lines: ApiLine[];
  created_at: string;
}

interface ApiInvoice extends ApiQuote {
  due_date: string | null;
  paid_amount: number;
  remaining: number;
  quote: { id: number; number: string } | null;
  quote_id: number | null;
  payments: unknown[];
}

interface ApiQuoteSummary extends Omit<ApiQuote, "lines"> {
  lines_count: number;
}

interface ApiInvoiceSummary extends Omit<ApiInvoice, "lines" | "payments"> {
  lines_count: number;
}

export interface DocStats {
  by_status: Record<string, { count: number; amount: number; paid?: number }>;
  total_amount?: number;
  total_billed?: number;
  total_paid?: number;
  total_remaining?: number;
}

export interface DocLinePayload {
  description: string;
  quantity: number;
  unit?: string | null;
  unit_price_ht: number;
  discount_percent?: number;
  sort_order?: number;
}

export interface DocPayload {
  client_id: number;
  issue_date?: string;
  valid_until?: string;
  due_date?: string;
  currency?: string;
  discount_percent?: number;
  tva_rate?: number;
  notes?: string | null;
  terms?: string | null;
  user_id?: number | null;
  lines?: DocLinePayload[];
}

/* ------------------------------------------------------------------ */
/* Fetch                                                               */
/* ------------------------------------------------------------------ */

export async function fetchDocs(kind?: DocKind, perPage = 100): Promise<Doc[]> {
  const [quotes, invoices] = await Promise.all([
    apiFetch<Paginated<ApiQuoteSummary>>("/quotes", { params: { per_page: perPage } }),
    apiFetch<Paginated<ApiInvoiceSummary>>("/invoices", { params: { per_page: perPage } }),
  ]);

  const docs: Doc[] = [];

  if (!kind || kind === "quote") {
    docs.push(...quotes.data.map(quoteSummaryToDoc));
  }
  if (!kind || kind === "invoice") {
    docs.push(...invoices.data.map(invoiceSummaryToDoc));
  }

  return docs.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
}

export async function fetchDoc(kind: DocKind, id: number): Promise<Doc> {
  if (kind === "quote") {
    const res = await apiFetch<{ quote: ApiQuote }>(`/quotes/${id}`);
    return quoteToDoc(res.quote);
  }
  const res = await apiFetch<{ invoice: ApiInvoice }>(`/invoices/${id}`);
  return invoiceToDoc(res.invoice);
}

export function fetchQuoteStats() {
  return apiFetch<DocStats>("/quotes/stats");
}

export function fetchInvoiceStats() {
  return apiFetch<DocStats>("/invoices/stats");
}

/* ------------------------------------------------------------------ */
/* Mutations                                                           */
/* ------------------------------------------------------------------ */

export function createQuote(payload: DocPayload) {
  return apiFetch<{ message: string; quote: ApiQuote }>("/quotes", { method: "POST", body: payload });
}

export function updateQuote(id: number, payload: Partial<DocPayload>) {
  return apiFetch<{ message: string; quote: ApiQuote }>(`/quotes/${id}`, { method: "PUT", body: payload });
}

export function updateQuoteStatus(id: number, status: string) {
  return apiFetch<{ message: string; quote: ApiQuote }>(`/quotes/${id}/status`, {
    method: "POST",
    body: { status },
  });
}

export function convertQuote(id: number) {
  return apiFetch<{ message: string; invoice: ApiInvoice }>(`/quotes/${id}/convert`, { method: "POST" });
}

export function deleteQuote(id: number) {
  return apiFetch<{ message: string }>(`/quotes/${id}`, { method: "DELETE" });
}

export function createInvoice(payload: DocPayload) {
  return apiFetch<{ message: string; invoice: ApiInvoice }>("/invoices", { method: "POST", body: payload });
}

export function updateInvoice(id: number, payload: Partial<DocPayload>) {
  return apiFetch<{ message: string; invoice: ApiInvoice }>(`/invoices/${id}`, { method: "PUT", body: payload });
}

export function updateInvoiceStatus(id: number, status: string) {
  return apiFetch<{ message: string; invoice: ApiInvoice }>(`/invoices/${id}/status`, {
    method: "POST",
    body: { status },
  });
}

export function deleteInvoice(id: number) {
  return apiFetch<{ message: string }>(`/invoices/${id}`, { method: "DELETE" });
}

/* ------------------------------------------------------------------ */
/* Mappers                                                             */
/* ------------------------------------------------------------------ */

function mapLines(lines: ApiLine[]): DocLine[] {
  return (lines ?? []).map((l) => ({
    id: l.id,
    desc: l.description,
    qty: l.quantity,
    pu: l.unit_price_ht,
    unit: l.unit,
    discount: l.discount_percent,
  }));
}

function baseDoc(q: ApiQuote, kind: DocKind): Doc {
  const isInvoice = kind === "invoice";
  const inv = q as ApiInvoice;
  const clientName = q.client ? q.client.name : "—";

  return {
    key: `${kind}-${q.id}`,
    kind,
    type: isInvoice ? "Facture" : "Devis",
    id: q.id,
    number: q.number,
    client: clientName,
    clientId: q.client_id,
    clientEmail: q.client?.email ?? null,
    clientPhone: q.client?.phone ?? null,
    date: q.issue_date ?? "",
    due: (isInvoice ? inv.due_date : q.valid_until) ?? "",
    tva: q.tva_rate,
    remise: q.discount_percent,
    statut: q.status_label,
    statusValue: q.status,
    convertedTo: inv.quote ? inv.quote.number : null,
    lines: mapLines(q.lines ?? []),
    notes: q.notes ?? "",
    terms: q.terms ?? null,
    totals: {
      ht: q.subtotal_ht,
      discount: q.discount_amount,
      tva: q.tva_amount,
      ttc: q.total_ttc,
      paid: isInvoice ? inv.paid_amount : undefined,
      remaining: isInvoice ? inv.remaining : undefined,
    },
    agent: q.agent ?? null,
    createdAt: q.created_at ?? null,
  };
}

function quoteToDoc(q: ApiQuote): Doc {
  return baseDoc(q, "quote");
}

function invoiceToDoc(i: ApiInvoice): Doc {
  return baseDoc(i, "invoice");
}

// Les listes paginées n'incluent pas les lignes : on les charge à l'ouverture
function quoteSummaryToDoc(q: ApiQuoteSummary): Doc {
  const doc = baseDoc({ ...q, lines: [] } as ApiQuote, "quote");
  (doc as Doc & { linesCount?: number }).linesCount = q.lines_count;
  return doc;
}

function invoiceSummaryToDoc(i: ApiInvoiceSummary): Doc {
  const doc = baseDoc({ ...i, lines: [], payments: [] } as unknown as ApiInvoice, "invoice");
  (doc as Doc & { linesCount?: number }).linesCount = i.lines_count;
  return doc;
}

/** Charge le détail complet (lignes incluses) d'un document de la liste */
export async function fetchFullDoc(doc: Doc): Promise<Doc> {
  if (doc.lines.length > 0) return doc;
  return fetchDoc(doc.kind, doc.id);
}
