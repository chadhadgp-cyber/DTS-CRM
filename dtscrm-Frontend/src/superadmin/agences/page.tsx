import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Panel } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Field, FormGrid, Input } from "../../components/ui/Input";
import { Badge } from "../../components/ui/Badge";
import { useToast } from "../../components/ui/Toast";
import { apiFetch, ApiError } from "../../lib/api";
import type { ApiAgence, Paginated } from "../../lib/types";

interface AgenceForm {
  name: string;
  code: string;
  legal_name: string;
  registration_number: string;
  tva_number: string;
  tva_rate: string;
  currency: string;
  logo: string;
  logoFile: File | null;
  removeLogo: boolean;
  quote_prefix: string;
  quote_counter: string;
  invoice_prefix: string;
  invoice_counter: string;
  address: string;
  phone: string;
  email: string;
  is_active: boolean;
}

const emptyForm: AgenceForm = {
  name: "", code: "", legal_name: "", registration_number: "", tva_number: "",
  tva_rate: "19", currency: "TND", logo: "", logoFile: null, removeLogo: false,
  quote_prefix: "DEV-", quote_counter: "1",
  invoice_prefix: "FAC-", invoice_counter: "1", address: "", phone: "", email: "", is_active: true,
};

function AgenceModal({
  open,
  onClose,
  onSaved,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  editing: ApiAgence | null;
}) {
  const toast = useToast();
  const [form, setForm] = useState<AgenceForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(
      editing
        ? {
            name: editing.name,
            code: editing.code,
            legal_name: editing.legal_name ?? "",
            registration_number: editing.registration_number ?? "",
            tva_number: editing.tva_number ?? "",
            tva_rate: editing.tva_rate ?? "19",
            currency: editing.currency ?? "TND",
            logo: editing.logo ?? "",
            logoFile: null,
            removeLogo: false,
            quote_prefix: editing.quote_prefix ?? "DEV-",
            quote_counter: String(editing.quote_counter ?? 1),
            invoice_prefix: editing.invoice_prefix ?? "FAC-",
            invoice_counter: String(editing.invoice_counter ?? 1),
            address: editing.address ?? "",
            phone: editing.phone ?? "",
            email: editing.email ?? "",
            is_active: editing.is_active,
          }
        : emptyForm,
    );
  }, [open, editing]);

  const set = (key: keyof AgenceForm) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    const body = {
      name: form.name,
      code: form.code,
      legal_name: form.legal_name || null,
      registration_number: form.registration_number || null,
      tva_number: form.tva_number || null,
      tva_rate: form.tva_rate === "" ? null : Number(form.tva_rate),
      currency: form.currency || null,
      // logo : null uniquement si suppression demandée, sinon inchangé
      ...(form.removeLogo ? { logo: null } : {}),
      quote_prefix: form.quote_prefix || null,
      quote_counter: form.quote_counter === "" ? null : Number(form.quote_counter),
      invoice_prefix: form.invoice_prefix || null,
      invoice_counter: form.invoice_counter === "" ? null : Number(form.invoice_counter),
      address: form.address || null,
      phone: form.phone || null,
      email: form.email || null,
      is_active: form.is_active,
    };
    try {
      let agenceId = editing?.id;
      if (editing) {
        await apiFetch(`/agences/${editing.id}`, { method: "PUT", body });
        toast.success("Agence mise à jour.");
      } else {
        const res = await apiFetch<{ agence: { id: number } }>("/agences", { method: "POST", body });
        agenceId = res.agence.id;
        toast.success("Agence créée.");
      }

      // Upload du logo si un fichier a été choisi
      if (form.logoFile && agenceId) {
        const fd = new FormData();
        fd.append("logo", form.logoFile);
        await apiFetch(`/agences/${agenceId}/logo`, { method: "POST", body: fd });
      }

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
      title={editing ? "Modifier l'agence" : "Nouvelle agence"}
      icon={editing ? "fa-building" : "fa-plus-circle"}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button type="submit" form="agence-form" icon="fa-save" disabled={saving}>
            {saving ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </>
      }
    >
      <form id="agence-form" onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div>
          <div className="text-[12px] font-bold uppercase tracking-wide text-muted mb-3">Informations générales</div>
          <FormGrid>
            <Field label="Nom de l'agence" required error={errors.name}>
              <Input value={form.name} onChange={set("name")} placeholder="Agence Sousse" required />
            </Field>
            <Field label="Code" required hint="Identifiant court unique" error={errors.code}>
              <Input value={form.code} onChange={set("code")} placeholder="SOS" required />
            </Field>
            <Field label="Adresse" error={errors.address}>
              <Input value={form.address} onChange={set("address")} placeholder="Rue, ville" />
            </Field>
            <Field label="Téléphone" error={errors.phone}>
              <Input value={form.phone} onChange={set("phone")} placeholder="+216 …" />
            </Field>
            <Field label="Email" error={errors.email}>
              <Input type="email" value={form.email} onChange={set("email")} placeholder="contact@agence.tn" />
            </Field>
            <Field label="Statut">
              <label className="flex items-center gap-2 text-[13px] text-ink cursor-pointer mt-2">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
                  className="accent-navy"
                />
                Agence active
              </label>
            </Field>
          </FormGrid>
        </div>

        <div>
          <div className="text-[12px] font-bold uppercase tracking-wide text-muted mb-3">Informations légales & fiscales</div>
          <FormGrid>
            <Field label="Raison sociale" error={errors.legal_name}>
              <Input value={form.legal_name} onChange={set("legal_name")} placeholder="DTS Voyages Sousse SARL" />
            </Field>
            <Field label="N° RC / MF" error={errors.registration_number}>
              <Input value={form.registration_number} onChange={set("registration_number")} placeholder="0001234A/M/000" />
            </Field>
            <Field label="N° TVA" error={errors.tva_number}>
              <Input value={form.tva_number} onChange={set("tva_number")} placeholder="TN12345678" />
            </Field>
            <Field label="Taux TVA (%)" error={errors.tva_rate}>
              <Input type="number" min="0" max="100" step="0.01" value={form.tva_rate} onChange={set("tva_rate")} />
            </Field>
            <Field label="Devise" error={errors.currency}>
              <select
                value={form.currency}
                onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
                className="w-full px-3 py-[9px] border-[1.5px] border-line rounded-lg bg-white text-[13.5px] text-ink outline-none focus:border-teal cursor-pointer"
              >
                <option value="TND">TND — Dinar tunisien</option>
                <option value="EUR">EUR — Euro</option>
                <option value="USD">USD — Dollar US</option>
              </select>
            </Field>
            <Field label="Logo" hint="Image JPG, PNG ou WebP — 2 Mo max" error={errors.logo} className="sm:col-span-2">
              <div className="flex items-center gap-4">
                {(form.logoFile ? URL.createObjectURL(form.logoFile) : form.logo) && !form.removeLogo && (
                  <img
                    src={form.logoFile ? URL.createObjectURL(form.logoFile) : form.logo}
                    alt="Logo"
                    className="w-14 h-14 rounded-xl object-cover border border-line bg-sand"
                  />
                )}
                <div className="flex-1 flex flex-col gap-2">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => setForm((f) => ({ ...f, logoFile: e.target.files?.[0] ?? null, removeLogo: false }))}
                    className="text-[12.5px] text-muted file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-navy file:text-white file:text-[12px] file:font-semibold file:cursor-pointer hover:file:bg-navy-light"
                  />
                  {form.logo && !form.logoFile && (
                    <label className="flex items-center gap-2 text-[12px] text-muted cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.removeLogo}
                        onChange={(e) => setForm((f) => ({ ...f, removeLogo: e.target.checked }))}
                        className="accent-navy"
                      />
                      Supprimer le logo actuel
                    </label>
                  )}
                </div>
              </div>
            </Field>
          </FormGrid>
        </div>

        <div>
          <div className="text-[12px] font-bold uppercase tracking-wide text-muted mb-3">Numérotation devis & factures</div>
          <FormGrid>
            <Field label="Préfixe devis" error={errors.quote_prefix}>
              <Input value={form.quote_prefix} onChange={set("quote_prefix")} placeholder="DEV-" />
            </Field>
            <Field label="Prochain n° devis" error={errors.quote_counter}>
              <Input type="number" min="0" value={form.quote_counter} onChange={set("quote_counter")} />
            </Field>
            <Field label="Préfixe facture" error={errors.invoice_prefix}>
              <Input value={form.invoice_prefix} onChange={set("invoice_prefix")} placeholder="FAC-" />
            </Field>
            <Field label="Prochain n° facture" error={errors.invoice_counter}>
              <Input type="number" min="0" value={form.invoice_counter} onChange={set("invoice_counter")} />
            </Field>
          </FormGrid>
        </div>
      </form>
    </Modal>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 border-b border-line last:border-0">
      <span className="text-[12.5px] text-muted">{label}</span>
      <span className="text-[13px] font-medium text-ink text-right">{children}</span>
    </div>
  );
}

function AgenceDetailModal({ agence, onClose }: { agence: ApiAgence | null; onClose: () => void }) {
  const [members, setMembers] = useState<{ id: number; name: string; email: string; role_label: string }[]>([]);

  useEffect(() => {
    if (!agence) return;
    apiFetch<import("../../lib/types").Paginated<import("../../lib/types").ApiUser>>("/users", {
      params: { agence_id: agence.id, per_page: 50 },
    })
      .then((res) => setMembers(res.data.map((u) => ({ id: u.id, name: u.name, email: u.email, role_label: u.role_label }))))
      .catch(() => setMembers([]));
  }, [agence]);

  if (!agence) return null;
  return (
    <Modal open={!!agence} onClose={onClose} title="Détail de l'agence" icon="fa-building" size="md"
      footer={<Button variant="secondary" onClick={onClose}>Fermer</Button>}>
      <div className="flex items-center gap-3 pb-4 mb-2 border-b border-line">
        {agence.logo ? (
          <img src={agence.logo} alt={agence.name} className="w-12 h-12 rounded-xl object-cover border border-line" />
        ) : (
          <div className="w-12 h-12 rounded-xl bg-navy flex items-center justify-center text-base font-bold text-gold">
            {agence.code.slice(0, 3)}
          </div>
        )}
        <div>
          <div className="font-display font-bold text-navy">{agence.name}</div>
          <div className="text-[12px] text-muted">Code : {agence.code}</div>
        </div>
        <Badge tone={agence.is_active ? "success" : "muted"} className="ml-auto">
          {agence.is_active ? "Active" : "Inactive"}
        </Badge>
      </div>

      <DetailRow label="Raison sociale">{agence.legal_name ?? "—"}</DetailRow>
      <DetailRow label="N° RC / MF">{agence.registration_number ?? "—"}</DetailRow>
      <DetailRow label="N° TVA">{agence.tva_number ?? "—"}</DetailRow>
      <DetailRow label="Taux TVA">{agence.tva_rate ? `${agence.tva_rate} %` : "—"}</DetailRow>
      <DetailRow label="Devise">{agence.currency ?? "—"}</DetailRow>
      <DetailRow label="Adresse">{agence.address ?? "—"}</DetailRow>
      <DetailRow label="Téléphone">{agence.phone ?? "—"}</DetailRow>
      <DetailRow label="Email">{agence.email ?? "—"}</DetailRow>
      <DetailRow label="Numérotation devis">
        {agence.quote_prefix ?? "DEV-"}{String(agence.quote_counter ?? 1).padStart(4, "0")}
      </DetailRow>
      <DetailRow label="Numérotation facture">
        {agence.invoice_prefix ?? "FAC-"}{String(agence.invoice_counter ?? 1).padStart(4, "0")}
      </DetailRow>
      <DetailRow label="Utilisateurs rattachés">{members.length > 0 ? members.length : (agence.users_count ?? 0)}</DetailRow>
      <DetailRow label="Créée le">{new Date(agence.created_at).toLocaleString("fr-FR")}</DetailRow>

      {members.length > 0 && (
        <div className="mt-4">
          <div className="text-[12.5px] font-semibold text-navy mb-2">Membres</div>
          <div className="border border-line rounded-lg divide-y divide-line max-h-48 overflow-y-auto">
            {members.map((m) => (
              <div key={m.id} className="flex items-center justify-between px-3 py-2">
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-navy truncate">{m.name}</div>
                  <div className="text-[11px] text-muted truncate">{m.email}</div>
                </div>
                <Badge tone="info">{m.role_label}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}

function DeleteModal({
  target,
  onClose,
  onDeleted,
}: {
  target: ApiAgence | null;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const toast = useToast();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!target) return;
    setDeleting(true);
    try {
      await apiFetch(`/agences/${target.id}`, { method: "DELETE" });
      toast.success("Agence supprimée.");
      onDeleted();
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur lors de la suppression");
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal
      open={!!target}
      onClose={onClose}
      title="Supprimer l'agence"
      icon="fa-trash"
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="danger" icon="fa-trash" onClick={handleDelete} disabled={deleting}>
            {deleting ? "Suppression…" : "Supprimer"}
          </Button>
        </>
      }
    >
      <p className="text-[13.5px] text-ink">
        Voulez-vous vraiment supprimer <b>{target?.name}</b> ? La suppression est impossible si des
        utilisateurs y sont rattachés.
      </p>
    </Modal>
  );
}

export default function SuperAdminAgencesPage() {
  const toast = useToast();
  const [agences, setAgences] = useState<ApiAgence[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ApiAgence | null>(null);
  const [deleting, setDeleting] = useState<ApiAgence | null>(null);
  const [viewing, setViewing] = useState<ApiAgence | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<Paginated<ApiAgence>>("/agences", {
        params: { per_page: 100, search: search || undefined },
      });
      setAgences(res.data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, [search, toast]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <>
      <Panel
        title={<span className="flex items-center gap-2"><i className="fas fa-building text-teal" /> Agences</span>}
        flush
        action={
          <Button size="sm" icon="fa-plus" onClick={() => { setEditing(null); setModalOpen(true); }}>
            Nouvelle agence
          </Button>
        }
      >
        <div className="px-5 py-3.5 border-b border-line">
          <Input
            placeholder="Nom, code…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="!w-64"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11.5px] uppercase tracking-wide text-muted border-b border-line">
                <th className="px-5 py-3 font-semibold">Agence</th>
                <th className="px-3 py-3 font-semibold">Code</th>
                <th className="px-3 py-3 font-semibold">Contact</th>
                <th className="px-3 py-3 font-semibold">Utilisateurs</th>
                <th className="px-3 py-3 font-semibold">Statut</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-10 text-muted">Chargement…</td></tr>
              ) : agences.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-10 text-muted">Aucune agence trouvée</td></tr>
              ) : (
                agences.map((a) => (
                  <tr key={a.id} className="border-b border-line last:border-0 hover:bg-sand/50">
                    <td className="px-5 py-3">
                      <div className="font-semibold text-navy text-[13.5px]">{a.name}</div>
                      <div className="text-[11.5px] text-muted">{a.address ?? "—"}</div>
                    </td>
                    <td className="px-3 py-3">
                      <span className="text-[11px] font-bold uppercase tracking-wide bg-sand text-navy px-2 py-1 rounded">
                        {a.code}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-[12.5px] text-muted">
                      {a.email ?? "—"}
                      {a.phone && <div>{a.phone}</div>}
                    </td>
                    <td className="px-3 py-3 text-[13px] font-semibold text-navy">{a.users_count ?? 0}</td>
                    <td className="px-3 py-3">
                      <Badge tone={a.is_active ? "success" : "muted"}>
                        {a.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex gap-1 justify-end">
                        <Button variant="ghost" size="sm" icon="fa-eye" className="!px-2" title="Voir le détail" onClick={() => setViewing(a)} />
                        <Button variant="ghost" size="sm" icon="fa-edit" className="!px-2" title="Modifier" onClick={() => { setEditing(a); setModalOpen(true); }} />
                        <Button variant="ghost" size="sm" icon="fa-trash" className="!px-2 text-danger" title="Supprimer" onClick={() => setDeleting(a)} />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      <AgenceModal open={modalOpen} onClose={() => setModalOpen(false)} onSaved={load} editing={editing} />
      <AgenceDetailModal agence={viewing} onClose={() => setViewing(null)} />
      <DeleteModal target={deleting} onClose={() => setDeleting(null)} onDeleted={load} />
    </>
  );
}
