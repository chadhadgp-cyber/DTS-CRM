import { useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Field, FormGrid, Input, Select, Textarea } from "../../../components/ui/Input";
import { Button } from "../../../components/ui/Button";
import type { Reservation, PayStatus } from "../types";

interface Props {
  open: boolean;
  onClose: () => void;
  onCreate: (res: Reservation) => void;
}

export function AddResModal({ open, onClose, onCreate }: Props) {
  const [form, setForm] = useState({
    client: "",
    destination: "",
    voyageurs: "1",
    depart: "",
    retour: "",
    montant: "",
    payStatus: "Non payé" as PayStatus,
    detail: "",
  });
  const [error, setError] = useState("");

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = () => {
    if (!form.client.trim() || !form.destination.trim()) {
      setError("Client et destination sont requis.");
      return;
    }
    const idx = Math.floor(Math.random() * 10);
    const colors = ["#3B82F6", "#F59E0B", "#EC4899", "#10B981", "#8B5CF6"];
    const emojis = ["🇫🇷", "🇦🇪", "🇮🇹", "🇬🇷", "🇹🇷"];
    const grads = [
      "linear-gradient(135deg,#3B82F6,#1E40AF)",
      "linear-gradient(135deg,#F59E0B,#B45309)",
      "linear-gradient(135deg,#EC4899,#9D174D)",
    ];
    const names = form.client.trim().split(/\s+/);
    const montant = parseFloat(form.montant) || 0;
    const payMap: Record<PayStatus, number> = {
      "Non payé": 0,
      "Acompte versé": Math.round(montant * 0.5),
      "Payé intégralement": montant,
    };
    onCreate({
      id: `RES-2025-${String(140 + Math.floor(Math.random() * 900)).padStart(4, "0")}`,
      client: form.client.trim(),
      clientInitials: names.map((n) => n[0]).join("").toUpperCase().slice(0, 2),
      clientColor: colors[idx % colors.length],
      destination: form.destination.trim(),
      destinationEmoji: emojis[idx % emojis.length],
      destinationGradient: grads[idx % grads.length],
      dates: form.depart && form.retour ? `${form.depart} → ${form.retour}` : "Dates à définir",
      voyageurLabel: `${form.voyageurs} voyageur${+form.voyageurs > 1 ? "s" : ""}`,
      voyageurs: +form.voyageurs || 1,
      montant,
      montantPaye: payMap[form.payStatus],
      payStatus: form.payStatus,
      statut: form.payStatus === "Payé intégralement" ? "Confirmée" : "En attente",
      detail: form.detail.trim() || "Détails à compléter",
    });
    setForm({ client: "", destination: "", voyageurs: "1", depart: "", retour: "", montant: "", payStatus: "Non payé", detail: "" });
    setError("");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Nouvelle réservation" size="lg">
      <div className="space-y-4">
        {error && <p className="text-[13px] text-danger font-medium">{error}</p>}
        <FormGrid>
          <Field label="Client *">
            <Input value={form.client} onChange={set("client")} placeholder="Sélectionner un client" />
          </Field>
          <Field label="Destination *">
            <Input value={form.destination} onChange={set("destination")} placeholder="Paris, Dubai…" />
          </Field>
          <Field label="Nb voyageurs">
            <Input type="number" value={form.voyageurs} onChange={set("voyageurs")} min={1} />
          </Field>
          <Field label="Montant total (TND)">
            <Input type="number" value={form.montant} onChange={set("montant")} placeholder="0" />
          </Field>
          <Field label="Date de départ">
            <Input type="date" value={form.depart} onChange={set("depart")} />
          </Field>
          <Field label="Date de retour">
            <Input type="date" value={form.retour} onChange={set("retour")} />
          </Field>
          <Field label="Statut paiement">
            <Select value={form.payStatus} onChange={set("payStatus")}>
              <option>Non payé</option>
              <option>Acompte versé</option>
              <option>Payé intégralement</option>
            </Select>
          </Field>
        </FormGrid>
        <Field label="Détails (hôtel, vol, transferts…)">
          <Textarea value={form.detail} onChange={set("detail")} rows={3} />
        </Field>
      </div>
      <div className="flex justify-end gap-2 mt-5">
        <Button variant="secondary" onClick={onClose}>Annuler</Button>
        <Button variant="primary" onClick={submit}><i className="fas fa-save" /> Créer</Button>
      </div>
    </Modal>
  );
}
