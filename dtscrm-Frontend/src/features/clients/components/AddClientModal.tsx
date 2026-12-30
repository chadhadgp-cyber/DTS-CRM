import { useEffect, useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { Field, FormGrid, Input, Select, Textarea } from "../../../components/ui/Input";
import { useToast } from "../../../components/ui/Toast";
import { apiFetch } from "../../../lib/api";
import { CLIENT_STATUSES } from "../data";
import { createClient } from "../api";
import type { ApiUser, Paginated } from "../../../lib/types";

interface AddClientModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

interface FormState {
  prenom: string;
  nom: string;
  email: string;
  tel: string;
  ville: string;
  statut: string;
  dest: string;
  agent: string;
  notes: string;
}

const EMPTY: FormState = {
  prenom: "",
  nom: "",
  email: "",
  tel: "",
  ville: "",
  statut: "prospect",
  dest: "",
  agent: "",
  notes: "",
};

export function AddClientModal({ open, onClose, onCreated }: AddClientModalProps) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [agents, setAgents] = useState<ApiUser[]>([]);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (!open) return;
    apiFetch<Paginated<ApiUser>>("/users", { params: { per_page: 100 } })
      .then((res) => setAgents(res.data.filter((u) => u.role !== "readonly")))
      .catch(() => setAgents([]));
  }, [open]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = async () => {
    const errs: typeof errors = {};
    if (!form.prenom.trim()) errs.prenom = "Prénom requis";
    if (!form.nom.trim()) errs.nom = "Nom requis";
    if (!form.email.trim() && !form.tel.trim()) errs.email = "Email ou téléphone requis";
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Email invalide";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      await createClient({
        first_name: form.prenom.trim(),
        last_name: form.nom.trim(),
        email: form.email.trim() || null,
        phone: form.tel.trim() || null,
        city: form.ville.trim() || null,
        favorite_destination: form.dest.trim() || null,
        status: form.statut,
        notes: form.notes.trim() || null,
        user_id: form.agent ? Number(form.agent) : null,
      });
      toast.success(`${form.prenom.trim()} ${form.nom.trim()} ajouté aux clients`);
      setForm(EMPTY);
      setErrors({});
      onCreated();
      onClose();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Échec de la création");
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setForm(EMPTY);
    setErrors({});
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Nouveau client"
      footer={
        <>
          <Button variant="secondary" onClick={handleClose}>Annuler</Button>
          <Button icon="fa-save" disabled={saving} onClick={submit}>Créer le client</Button>
        </>
      }
    >
      <FormGrid>
        <Field label="Prénom" required error={errors.prenom}>
          <Input placeholder="Leila" value={form.prenom} onChange={(e) => set("prenom", e.target.value)} />
        </Field>
        <Field label="Nom" required error={errors.nom}>
          <Input placeholder="Bousbia" value={form.nom} onChange={(e) => set("nom", e.target.value)} />
        </Field>
        <Field label="Email" error={errors.email}>
          <Input type="email" placeholder="leila@email.com" value={form.email} onChange={(e) => set("email", e.target.value)} />
        </Field>
        <Field label="Téléphone">
          <Input placeholder="+216 xx xxx xxx" value={form.tel} onChange={(e) => set("tel", e.target.value)} />
        </Field>
        <Field label="Ville">
          <Input placeholder="Tunis" value={form.ville} onChange={(e) => set("ville", e.target.value)} />
        </Field>
        <Field label="Statut">
          <Select value={form.statut} onChange={(e) => set("statut", e.target.value)}>
            {CLIENT_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </Select>
        </Field>
        <Field label="Destination favorite">
          <Input placeholder="Paris, Dubai…" value={form.dest} onChange={(e) => set("dest", e.target.value)} />
        </Field>
        <Field label="Agent assigné">
          <Select value={form.agent} onChange={(e) => set("agent", e.target.value)}>
            <option value="">— Non assigné —</option>
            {agents.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Notes" full>
          <Textarea placeholder="Informations supplémentaires…" value={form.notes} onChange={(e) => set("notes", e.target.value)} />
        </Field>
      </FormGrid>
    </Modal>
  );
}
