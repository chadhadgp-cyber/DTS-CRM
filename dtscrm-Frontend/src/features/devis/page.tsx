import { useCallback, useEffect, useState } from "react";
import { KpiCard } from "../../components/ui/KpiCard";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../components/ui/Toast";
import { apiFetch } from "../../lib/api";
import { formatTND } from "../../lib/format";
import type { ApiAgence, Paginated } from "../../lib/types";
import { useAuth } from "../../lib/auth";
import {
  convertQuote, createQuote, deleteInvoice, deleteQuote,
  fetchDoc, fetchDocs, fetchFullDoc, fetchInvoiceStats, fetchQuoteStats,
  updateInvoice, updateQuote, type DocPayload, type DocStats,
} from "./api";
import type { Doc } from "./types";
import { DocTable } from "./components/DocTable";
import { DocEditorModal, type DocDraft } from "./components/DocEditorModal";
import { DocPreview } from "./components/DocPreview";
import { PaymentModal } from "../payments/components/PaymentModal";
import type { Client } from "../clients/types";

export default function DevisPage() {
  const toast = useToast();
  const { user } = useAuth();
  const [docs, setDocs] = useState<Doc[]>([]);
  const [stats, setStats] = useState<{ quotes?: DocStats; invoices?: DocStats }>({});
  const [agence, setAgence] = useState<ApiAgence | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editor, setEditor] = useState<{ open: boolean; doc: Doc | null; key: number }>({ open: false, doc: null, key: 0 });
  const [preview, setPreview] = useState<Doc | null>(null);
  const [saving, setSaving] = useState(false);
  const [payTarget, setPayTarget] = useState<Doc | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [docsRes, qs, is] = await Promise.all([
        fetchDocs(),
        fetchQuoteStats().catch(() => undefined),
        fetchInvoiceStats().catch(() => undefined),
      ]);
      setDocs(docsRes);
      setStats({ quotes: qs, invoices: is });
    } catch {
      toast.error("Erreur lors du chargement des documents");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
    apiFetch<Paginated<Client>>("/clients", { params: { per_page: 200 } })
      .then((r) => setClients(r.data)).catch(() => {});
    if (user?.agence_id) {
      apiFetch<{ agence: ApiAgence }>(`/agences/${user.agence_id}`)
        .then((r) => setAgence(r.agence)).catch(() => {});
    }
  }, [load, user?.agence_id]);

  const kpis = [
    { label: "Devis envoyés", value: String(stats.quotes?.by_status?.sent?.count ?? 0), icon: "fa-file-alt", tone: "blue" as const },
    { label: "Devis acceptés", value: String(stats.quotes?.by_status?.accepted?.count ?? 0), icon: "fa-check-circle", tone: "teal" as const },
    { label: "Facturé TTC", value: formatTND(stats.invoices?.total_billed ?? 0, 0), icon: "fa-file-invoice-dollar", tone: "gold" as const },
    { label: "Reste à encaisser", value: formatTND(stats.invoices?.total_remaining ?? 0, 0), icon: "fa-money-bill-wave", tone: "rose" as const },
  ];

  useTopbarActions(
    <Button variant="primary" size="sm" onClick={() => setEditor({ open: true, doc: null, key: Date.now() })}>
      <i className="fas fa-plus" /> Nouveau devis
    </Button>,
  );

  const draftToPayload = (d: DocDraft): DocPayload => ({
    client_id: d.clientId!,
    issue_date: d.date || undefined,
    valid_until: d.due || undefined,
    due_date: d.due || undefined,
    discount_percent: d.remise,
    tva_rate: d.tva,
    notes: d.notes || null,
    terms: d.terms || null,
    lines: d.lines.map((l, i) => ({
      description: l.desc,
      quantity: l.qty,
      unit: l.unit ?? null,
      unit_price_ht: l.pu,
      discount_percent: l.discount ?? 0,
      sort_order: i,
    })),
  });

  const saveDoc = async (draft: DocDraft) => {
    setSaving(true);
    try {
      if (editor.doc) {
        const payload = draftToPayload(draft);
        if (editor.doc.kind === "quote") {
          const { valid_until, due_date, ...rest } = payload;
          await updateQuote(editor.doc.id, { ...rest, valid_until });
        } else {
          const { valid_until, ...rest } = payload;
          await updateInvoice(editor.doc.id, { ...rest, due_date: draft.due || undefined });
        }
        toast.success("Document enregistré");
      } else {
        const res = await createQuote(draftToPayload(draft));
        toast.success(`Devis ${res.quote.number} créé`);
        setEditor({ open: false, doc: null, key: Date.now() });
      }
      await load();
      if (editor.doc) {
        const fresh = await fetchDoc(editor.doc.kind, editor.doc.id);
        setEditor((e) => ({ ...e, doc: fresh }));
      }
    } catch {
      toast.error("Échec de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  const openEdit = async (d: Doc) => {
    const full = await fetchFullDoc(d).catch(() => d);
    setEditor({ open: true, doc: full, key: Date.now() });
  };

  const previewDraft = (draft: DocDraft, base: Doc | null) => {
    const client = clients.find((c) => c.id === draft.clientId);
    setPreview({
      key: base?.key ?? "preview",
      kind: base?.kind ?? "quote",
      type: base?.type ?? "Devis",
      id: base?.id ?? 0,
      number: base?.number ?? "APERÇU",
      client: client?.name ?? base?.client ?? "—",
      clientId: draft.clientId,
      clientEmail: client?.email ?? null,
      clientPhone: client?.phone ?? null,
      date: draft.date,
      due: draft.due,
      tva: draft.tva,
      remise: draft.remise,
      statut: base?.statut ?? "Brouillon",
      statusValue: base?.statusValue ?? "draft",
      convertedTo: base?.convertedTo ?? null,
      lines: draft.lines,
      notes: draft.notes,
      terms: draft.terms || null,
      totals: { ht: 0, discount: 0, tva: 0, ttc: 0 },
      agent: base?.agent ?? null,
      createdAt: null,
    });
  };

  const convert = async (d: Doc) => {
    if (!confirm(`Convertir le devis ${d.number} en facture ?`)) return;
    try {
      const res = await convertQuote(d.id);
      toast.success(`Facture ${res.invoice.number} créée`);
      setEditor((e) => ({ ...e, open: false }));
      await load();
    } catch {
      toast.error("Conversion impossible");
    }
  };

  const removeDoc = async (d: Doc) => {
    if (!confirm(`Supprimer ${d.type.toLowerCase()} ${d.number} ?`)) return;
    try {
      if (d.kind === "quote") await deleteQuote(d.id);
      else await deleteInvoice(d.id);
      toast.success("Document supprimé");
      setEditor((e) => ({ ...e, open: false }));
      await load();
    } catch {
      toast.error("Suppression impossible (document non brouillon ou avec paiements)");
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <KpiCard key={k.label} label={k.label} value={k.value} icon={k.icon} tone={k.tone} />
        ))}
      </div>

      {loading ? (
        <div className="bg-white rounded-panel border border-line py-10 text-center text-muted text-sm">Chargement…</div>
      ) : (
        <DocTable
          docs={docs}
          filter={filter}
          search={search}
          onFilter={setFilter}
          onSearch={setSearch}
          onEdit={openEdit}
          onPreview={(d) => setPreview(d)}
          onConvert={(d) => { void convert(d); }}
          onPay={(d) => setPayTarget(d)}
          onDelete={(d) => { void removeDoc(d); }}
        />
      )}

      <DocEditorModal
        key={editor.key}
        open={editor.open}
        doc={editor.doc}
        onClose={() => setEditor((e) => ({ ...e, open: false }))}
        onSave={saveDoc}
        onPreview={previewDraft}
        onConvert={(d) => { void convert(d); }}
        onChanged={load}
        saving={saving}
      />

      <Modal
        open={preview !== null}
        onClose={() => setPreview(null)}
        title="Aperçu du document"
        size="xl"
        footer={
          <div className="flex justify-end gap-2 w-full">
            <Button variant="secondary" onClick={() => { if (preview) window.print(); }}>
              <i className="fas fa-print" /> Imprimer
            </Button>
          </div>
        }
      >
        {preview && <DocPreview doc={preview} agence={agence} />}
      </Modal>

      {payTarget && (
        <PaymentModal
          open
          payableType="invoice"
          payableId={payTarget.id}
          remaining={payTarget.totals.remaining ?? payTarget.totals.ttc}
          payableLabel={payTarget.number}
          onClose={() => setPayTarget(null)}
          onSaved={load}
        />
      )}

    </div>
  );
}
