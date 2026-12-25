import { useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { Field, FormGrid, Input, Select, Textarea } from "../../../components/ui/Input";
import { useToast } from "../../../components/ui/Toast";
import { AGENTS, AVATAR_PALETTE, CLIENT_STATUSES } from "../data";
import type { Client, ClientStatus } from "../types";

interface AddClientModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (client: Client) => void;
}

interface FormState {
  prenom: string;
  nom: string;
  email: string;
  tel: string;
  ville: string;
  statut: ClientStatus;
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
  statut: "Prospect",
  dest: "",
  agent: AGENTS[0] ?? "",
  notes: "",
};

export function AddClientModal({ open, onClose, onCreate }: AddClientModalProps) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const toast = useToast();

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const errs: typeof errors = {};
    if (!form.prenom.trim()) errs.prenom = "Prénom requis";
    if (!form.nom.trim()) errs.nom = "Nom requis";
    if (!form.email.trim()) errs.email = "Email requis";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Email invalide";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const client: Client = {
      id: Date.now(),
      prenom: form.prenom.trim(),
      nom: form.nom.trim(),
      email: form.email.trim(),
      tel: form.tel.trim() || "—",
      ville: form.ville.trim() || "—",
      dest: form.dest.trim() || "—",
      voyages: 0,
      total: 0,
      note: 0,
      statut: form.statut,
      color: AVATAR_PALETTE[Math.floor(Math.random() * AVATAR_PALETTE.length)]!,
      date: new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }),
      notes: form.notes.trim() || `Assigné à ${form.agent}.`,
    };
    onCreate(client);
    setForm(EMPTY);
    setErrors({});
    toast.success(`${client.prenom} ${client.nom} ajouté aux clients`);
    onClose();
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
          <Button icon="fa-save" onClick={submit}>Créer le client</Button>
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
        <Field label="Email" required error={errors.email}>
          <Input type="email" placeholder="leila@email.com" value={form.email} onChange={(e) => set("email", e.target.value)} />
        </Field>
        <Field label="Téléphone">
          <Input placeholder="+216 xx xxx xxx" value={form.tel} onChange={(e) => set("tel", e.target.value)} />
        </Field>
        <Field label="Ville">
          <Input placeholder="Tunis" value={form.ville} onChange={(e) => set("ville", e.target.value)} />
        </Field>
        <Field label="Statut">
          <Select value={form.statut} onChange={(e) => set("statut", e.target.value as ClientStatus)}>
            {CLIENT_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
        </Field>
        <Field label="Destination favorite">
          <Input placeholder="Paris, Dubai…" value={form.dest} onChange={(e) => set("dest", e.target.value)} />
        </Field>
        <Field label="Agent assigné">
          <Select value={form.agent} onChange={(e) => set("agent", e.target.value)}>
            {AGENTS.map((a) => (
              <option key={a} value={a}>{a}</option>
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
