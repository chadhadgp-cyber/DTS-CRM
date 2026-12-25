import { useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { Field, FormGrid, Input, Select, Textarea } from "../../../components/ui/Input";

export function AddFournisseurModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState({
    raison: "", type: "Hôtel", pays: "", contact: "", email: "", tel: "", commission: "", fin: "", notes: "",
  });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <Modal open={open} onClose={onClose} title="Nouveau fournisseur" size="lg"
      footer={
        <div className="flex justify-end gap-2 w-full">
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary" onClick={onClose}><i className="fas fa-save" /> Créer</Button>
        </div>
      }
    >
      <FormGrid>
        <Field label="Raison sociale *" required><Input value={form.raison} onChange={set("raison")} placeholder="Marriott Dubai" /></Field>
        <Field label="Type *" required>
          <Select value={form.type} onChange={set("type")}>
            <option>Hôtel</option><option>Compagnie aérienne</option><option>Transfert</option><option>Activité</option><option>Assurance</option>
          </Select>
        </Field>
        <Field label="Pays / Destination"><Input value={form.pays} onChange={set("pays")} placeholder="Dubai, EAU" /></Field>
        <Field label="Contact principal"><Input value={form.contact} onChange={set("contact")} placeholder="Nom du responsable" /></Field>
        <Field label="Email"><Input type="email" value={form.email} onChange={set("email")} /></Field>
        <Field label="Téléphone"><Input value={form.tel} onChange={set("tel")} /></Field>
        <Field label="Commission (%)"><Input type="number" value={form.commission} onChange={set("commission")} placeholder="10" /></Field>
        <Field label="Fin de contrat"><Input type="date" value={form.fin} onChange={set("fin")} /></Field>
        <Field label="Conditions tarifaires / Notes" full><Textarea value={form.notes} onChange={set("notes")} rows={3} /></Field>
      </FormGrid>
    </Modal>
  );
}
