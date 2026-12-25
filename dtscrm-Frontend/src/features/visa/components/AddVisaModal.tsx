import { useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { Field, FormGrid, Input, Select, Textarea } from "../../../components/ui/Input";

const DOCS_REQ = ["Passeport", "Photos", "Relevé bancaire", "Lettre invitation", "Réservation hôtel", "Billet d'avion", "Assurance voyage"];

export function AddVisaModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState({ client: "", dest: "", type: "Tourisme", depart: "", passeport: "", expiration: "", notes: "" });
  const [docs, setDocs] = useState<Record<string, boolean>>({ Passeport: true, Photos: true });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <Modal open={open} onClose={onClose} title="Nouvelle demande de visa" size="lg"
      footer={
        <div className="flex justify-end gap-2 w-full">
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary" onClick={onClose}><i className="fas fa-save" /> Créer le dossier</Button>
        </div>
      }
    >
      <FormGrid>
        <Field label="Client *" required><Input value={form.client} onChange={set("client")} placeholder="Sélectionner un client" /></Field>
        <Field label="Destination *" required><Input value={form.dest} onChange={set("dest")} placeholder="France, Schengen…" /></Field>
        <Field label="Type de visa">
          <Select value={form.type} onChange={set("type")}>
            <option>Tourisme</option><option>Affaires</option><option>Transit</option><option>Étudiant</option><option>Schengen</option>
          </Select>
        </Field>
        <Field label="Date de départ prévue"><Input type="date" value={form.depart} onChange={set("depart")} /></Field>
        <Field label="N° Passeport"><Input value={form.passeport} onChange={set("passeport")} placeholder="AA1234567" /></Field>
        <Field label="Expiration passeport"><Input type="date" value={form.expiration} onChange={set("expiration")} /></Field>
        <Field label="Documents requis" full>
          <div className="flex flex-wrap gap-3 mt-1">
            {DOCS_REQ.map((d) => (
              <label key={d} className="flex items-center gap-1.5 text-[13px] cursor-pointer text-text">
                <input type="checkbox" checked={!!docs[d]} onChange={(e) => setDocs((s) => ({ ...s, [d]: e.target.checked }))} /> {d}
              </label>
            ))}
          </div>
        </Field>
        <Field label="Notes" full><Textarea value={form.notes} onChange={set("notes")} rows={2} /></Field>
      </FormGrid>
    </Modal>
  );
}
