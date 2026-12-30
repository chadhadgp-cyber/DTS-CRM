import { useEffect, useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { Field, FormGrid, Input, Select, Textarea } from "../../../components/ui/Input";
import { useToast } from "../../../components/ui/Toast";
import { apiFetch } from "../../../lib/api";
import { STAGES } from "../data";
import type { LeadPayload, LeadStage } from "../api";
import type { ApiUser, Paginated } from "../../../lib/types";

interface AddOppModalProps {
  open: boolean;
  defaultStage?: LeadStage;
  onClose: () => void;
  onCreate: (payload: LeadPayload) => void | Promise<void>;
}

const EMPTY = {
  prenom: "",
  nom: "",
  email: "",
  tel: "",
  dest: "",
  amount: "",
  stage: "prospect" as LeadStage,
  prob: "50",
  date: "",
  agent: "",
  source: "",
  notes: "",
};

export function AddOppModal({ open, defaultStage = "prospect", onClose, onCreate }: AddOppModalProps) {
  const [form, setForm] = useState({ ...EMPTY, stage: defaultStage });
  const [agents, setAgents] = useState<ApiUser[]>([]);
  const [errors, setErrors] = useState<{ prenom?: string; nom?: string; dest?: string }>({});
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (!open) return;
    setForm({ ...EMPTY, stage: defaultStage });
    setErrors({});
    apiFetch<Paginated<ApiUser>>("/users", { params: { per_page: 100 } })
      .then((res) => setAgents(res.data.filter((u) => u.role !== "readonly")))
      .catch(() => setAgents([]));
  }, [open, defaultStage]);

  const set = <K extends keyof typeof EMPTY>(key: K, value: (typeof EMPTY)[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = async () => {
    const errs: typeof errors = {};
    if (!form.prenom.trim()) errs.prenom = "Prénom requis";
    if (!form.nom.trim()) errs.nom = "Nom requis";
    if (!form.dest.trim()) errs.dest = "Destination requise";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      await onCreate({
        first_name: form.prenom.trim(),
        last_name: form.nom.trim(),
        email: form.email.trim() || null,
        phone: form.tel.trim() || null,
        destination: form.dest.trim(),
        estimated_amount: form.amount ? Number(form.amount) : null,
        probability: Math.min(100, Math.max(0, Number(form.prob) || 0)),
        expected_date: form.date || null,
        stage: form.stage,
        user_id: form.agent ? Number(form.agent) : null,
        source: form.source.trim() || null,
        notes: form.notes.trim() || null,
      });
      toast.success("Lead créé");
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Nouveau lead"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button icon="fa-save" disabled={saving} onClick={submit}>Créer</Button>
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
        <Field label="Email">
          <Input type="email" placeholder="leila@email.com" value={form.email} onChange={(e) => set("email", e.target.value)} />
        </Field>
        <Field label="Téléphone">
          <Input placeholder="+216 xx xxx xxx" value={form.tel} onChange={(e) => set("tel", e.target.value)} />
        </Field>
        <Field label="Destination" required error={errors.dest}>
          <Input placeholder="Paris, Dubai…" value={form.dest} onChange={(e) => set("dest", e.target.value)} />
        </Field>
        <Field label="Montant estimé (TND)">
          <Input type="number" placeholder="0" value={form.amount} onChange={(e) => set("amount", e.target.value)} />
        </Field>
        <Field label="Étape">
          <Select value={form.stage} onChange={(e) => set("stage", e.target.value as LeadStage)}>
            {STAGES.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Probabilité %">
          <Input type="number" placeholder="50" value={form.prob} onChange={(e) => set("prob", e.target.value)} />
        </Field>
        <Field label="Date prévue">
          <Input type="date" value={form.date} onChange={(e) => set("date", e.target.value)} />
        </Field>
        <Field label="Agent">
          <Select value={form.agent} onChange={(e) => set("agent", e.target.value)}>
            <option value="">— Non assigné —</option>
            {agents.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Source">
          <Input placeholder="Facebook, WhatsApp, Site web…" value={form.source} onChange={(e) => set("source", e.target.value)} />
        </Field>
        <Field label="Notes" full>
          <Textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} />
        </Field>
      </FormGrid>
    </Modal>
  );
}
