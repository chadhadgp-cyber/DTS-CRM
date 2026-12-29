import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Panel } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Field, FormGrid, Input } from "../../components/ui/Input";
import { KpiCard } from "../../components/ui/KpiCard";
import { useToast } from "../../components/ui/Toast";
import { useAuth } from "../../lib/auth";
import { apiFetch, ApiError } from "../../lib/api";
import type { ApiAgence } from "../../lib/types";

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 border-b border-line last:border-0">
      <span className="text-[12.5px] text-muted">{label}</span>
      <span className="text-[13px] font-medium text-ink text-right">{children}</span>
    </div>
  );
}

interface AgenceForm {
  name: string;
  code: string;
  legal_name: string;
  registration_number: string;
  tva_number: string;
  tva_rate: string;
  currency: string;
  address: string;
  phone: string;
  email: string;
  quote_prefix: string;
  invoice_prefix: string;
}

function toForm(a: ApiAgence): AgenceForm {
  return {
    name: a.name ?? "",
    code: a.code ?? "",
    legal_name: a.legal_name ?? "",
    registration_number: a.registration_number ?? "",
    tva_number: a.tva_number ?? "",
    tva_rate: a.tva_rate ?? "",
    currency: a.currency ?? "",
    address: a.address ?? "",
    phone: a.phone ?? "",
    email: a.email ?? "",
    quote_prefix: a.quote_prefix ?? "",
    invoice_prefix: a.invoice_prefix ?? "",
  };
}

function AgenceEditModal({
  open,
  onClose,
  agence,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  agence: ApiAgence | null;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [form, setForm] = useState<AgenceForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open && agence) {
      setErrors({});
      setForm(toForm(agence));
    }
  }, [open, agence]);

  const set = (key: keyof AgenceForm) => (e: { target: { value: string } }) =>
    setForm((f) => (f ? { ...f, [key]: e.target.value } : f));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!agence || !form) return;
    setSaving(true);
    setErrors({});

    const body: Record<string, unknown> = {
      name: form.name,
      code: form.code,
      legal_name: form.legal_name || null,
      registration_number: form.registration_number || null,
      tva_number: form.tva_number || null,
      tva_rate: form.tva_rate === "" ? null : Number(form.tva_rate),
      currency: form.currency || null,
      address: form.address || null,
      phone: form.phone || null,
      email: form.email || null,
      quote_prefix: form.quote_prefix || null,
      invoice_prefix: form.invoice_prefix || null,
    };

    try {
      await apiFetch(`/agences/${agence.id}`, { method: "PUT", body });
      toast.success("Agence mise à jour.");
      onSaved();
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        const flat: Record<string, string> = {};
        Object.entries(err.errors).forEach(([k, v]) => (flat[k] = v[0]));
        setErrors(flat);
      }
      toast.error(err instanceof Error ? err.message : "Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Modifier mon agence"
      icon="fa-building"
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button type="submit" form="agence-form" icon="fa-save" disabled={saving || !form}>
            {saving ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </>
      }
    >
      {form && (
        <form id="agence-form" onSubmit={handleSubmit}>
          <FormGrid>
            <Field label="Nom de l'agence" required error={errors.name}>
              <Input value={form.name} onChange={set("name")} required />
            </Field>
            <Field label="Code" required error={errors.code}>
              <Input value={form.code} onChange={set("code")} required />
            </Field>
            <Field label="Raison sociale" error={errors.legal_name}>
              <Input value={form.legal_name} onChange={set("legal_name")} />
            </Field>
            <Field label="N° d'enregistrement" error={errors.registration_number}>
              <Input value={form.registration_number} onChange={set("registration_number")} />
            </Field>
            <Field label="N° TVA" error={errors.tva_number}>
              <Input value={form.tva_number} onChange={set("tva_number")} />
            </Field>
            <Field label="Taux TVA (%)" error={errors.tva_rate}>
              <Input type="number" step="0.01" min="0" max="100" value={form.tva_rate} onChange={set("tva_rate")} />
            </Field>
            <Field label="Devise" error={errors.currency}>
              <Input value={form.currency} onChange={set("currency")} placeholder="TND" maxLength={3} />
            </Field>
            <Field label="Préfixe devis" error={errors.quote_prefix}>
              <Input value={form.quote_prefix} onChange={set("quote_prefix")} />
            </Field>
            <Field label="Préfixe facture" error={errors.invoice_prefix}>
              <Input value={form.invoice_prefix} onChange={set("invoice_prefix")} />
            </Field>
            <Field label="Téléphone" error={errors.phone}>
              <Input value={form.phone} onChange={set("phone")} />
            </Field>
            <Field label="Email" error={errors.email}>
              <Input type="email" value={form.email} onChange={set("email")} />
            </Field>
            <Field label="Adresse" error={errors.address} full>
              <Input value={form.address} onChange={set("address")} />
            </Field>
          </FormGrid>
        </form>
      )}
    </Modal>
  );
}

export default function AgencePage() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [agence, setAgence] = useState<ApiAgence | null>(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);

  const load = useCallback(async () => {
    if (!me?.agence_id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch<{ agence: ApiAgence }>(`/agences/${me.agence_id}`);
      setAgence(res.agence);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, [me?.agence_id, toast]);

  useEffect(() => {
    load();
  }, [load]);

  if (!me) return null;

  const canEdit = me.role === "admin";

  const KPIS = agence
    ? [
        { label: "Membres", value: String(agence.users_count ?? "—"), icon: "fa-users", tone: "blue" as const, trend: { text: "dans cette agence", direction: "flat" as const } },
        { label: "Devise", value: agence.currency ?? "—", icon: "fa-coins", tone: "gold" as const, trend: { text: "facturation", direction: "flat" as const } },
        { label: "Taux TVA", value: agence.tva_rate ? `${agence.tva_rate} %` : "—", icon: "fa-percent", tone: "teal" as const, trend: { text: agence.tva_number ?? "sans n° TVA", direction: "flat" as const } },
        { label: "Statut", value: agence.is_active ? "Active" : "Inactive", icon: "fa-power-off", tone: agence.is_active ? ("green" as const) : ("rose" as const), trend: { text: agence.code ?? "", direction: "flat" as const } },
      ]
    : [];

  return (
    <>
      {KPIS.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
          {KPIS.map((k) => <KpiCard key={k.label} {...k} />)}
        </div>
      )}

      {loading ? (
        <Panel title={<span className="flex items-center gap-2"><i className="fas fa-building text-teal" /> Mon agence</span>}>
          <div className="text-center py-10 text-muted text-[13px]">Chargement…</div>
        </Panel>
      ) : !agence ? (
        <Panel title={<span className="flex items-center gap-2"><i className="fas fa-building text-teal" /> Mon agence</span>}>
          <div className="text-center py-10 text-muted text-[13px]">Agence introuvable</div>
        </Panel>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* Identité */}
          <Panel
            title={<span className="flex items-center gap-2"><i className="fas fa-id-card text-teal" /> Informations générales</span>}
            action={
              <div className="flex items-center gap-2">
                <Badge tone={agence.is_active ? "success" : "muted"}>{agence.is_active ? "Active" : "Inactive"}</Badge>
                {canEdit && (
                  <Button size="sm" variant="secondary" icon="fa-edit" onClick={() => setEditOpen(true)}>
                    Modifier
                  </Button>
                )}
              </div>
            }
          >
            <div className="flex items-center gap-3 pb-4 mb-2 border-b border-line">
              {agence.logo ? (
                <img src={agence.logo} alt={agence.name} className="w-14 h-14 rounded-xl object-cover border border-line" />
              ) : (
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-teal to-gold flex items-center justify-center text-white text-xl">
                  <i className="fas fa-building" />
                </div>
              )}
              <div>
                <div className="font-display font-bold text-navy text-[16px]">{agence.name}</div>
                <div className="text-[12.5px] text-muted">{agence.code}</div>
              </div>
            </div>
            <DetailRow label="Raison sociale">{agence.legal_name}</DetailRow>
            <DetailRow label="N° d'enregistrement">{agence.registration_number}</DetailRow>
            <DetailRow label="Adresse">{agence.address}</DetailRow>
            <DetailRow label="Téléphone">{agence.phone}</DetailRow>
            <DetailRow label="Email">{agence.email}</DetailRow>
            <DetailRow label="Membres">{agence.users_count ?? "—"}</DetailRow>
            <DetailRow label="Créée le">{new Date(agence.created_at).toLocaleDateString("fr-FR")}</DetailRow>
          </Panel>

          {/* Facturation & documents */}
          <Panel title={<span className="flex items-center gap-2"><i className="fas fa-file-invoice text-teal" /> Facturation & documents</span>}>
            <DetailRow label="N° TVA">{agence.tva_number}</DetailRow>
            <DetailRow label="Taux TVA">{agence.tva_rate ? `${agence.tva_rate} %` : "—"}</DetailRow>
            <DetailRow label="Devise">{agence.currency ?? "—"}</DetailRow>
            <DetailRow label="Préfixe devis">{agence.quote_prefix}</DetailRow>
            <DetailRow label="Compteur devis">{agence.quote_counter ?? "—"}</DetailRow>
            <DetailRow label="Préfixe facture">{agence.invoice_prefix}</DetailRow>
            <DetailRow label="Compteur facture">{agence.invoice_counter ?? "—"}</DetailRow>
          </Panel>
        </div>
      )}

      <AgenceEditModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        agence={agence}
        onSaved={load}
      />
    </>
  );
}
