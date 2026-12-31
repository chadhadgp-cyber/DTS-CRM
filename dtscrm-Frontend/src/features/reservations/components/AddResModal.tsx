import { useEffect, useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { Field, FormGrid, Input, Select, Textarea } from "../../../components/ui/Input";
import { useToast } from "../../../components/ui/Toast";
import { apiFetch } from "../../../lib/api";
import type { Paginated } from "../../../lib/types";
import { createReservation, type ReservationPayload } from "../api";
import type { Client } from "../../clients/types";
import { fetchPackages } from "../../packages/api";
import type { TravelPackage } from "../../packages/types";
import { fetchDestinations } from "../../destinations/api";
import type { Destination } from "../../destinations/types";

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

const TRAVEL_TYPES = [
  { value: "", label: "—" },
  { value: "individual", label: "Individuel" },
  { value: "couple", label: "Couple" },
  { value: "family", label: "Famille" },
  { value: "group", label: "Groupe" },
];

export function AddResModal({ open, onClose, onCreated }: Props) {
  const toast = useToast();
  const [clients, setClients] = useState<Client[]>([]);
  const [packages, setPackages] = useState<TravelPackage[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [form, setForm] = useState<ReservationPayload>({
    client_id: 0, package_id: null, destination_id: null, destination: "",
    departure_date: "", return_date: "", travelers_count: 1, travel_type: null,
    total_amount: 0, notes: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({ client_id: 0, package_id: null, destination_id: null, destination: "", departure_date: "", return_date: "", travelers_count: 1, travel_type: null, total_amount: 0, notes: "" });
    apiFetch<Paginated<Client>>("/clients", { params: { per_page: 200 } }).then((r) => setClients(r.data)).catch(() => {});
    fetchPackages({ per_page: 100 }).then((r) => setPackages(r.data.filter((p) => p.is_active))).catch(() => {});
    fetchDestinations({ per_page: 100 }).then((r) => setDestinations(r.data.filter((d) => d.is_active))).catch(() => {});
  }, [open]);

  const set = (k: keyof ReservationPayload) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value === "" ? (k === "client_id" ? 0 : null) : e.target.value }));

  const num = (k: keyof ReservationPayload) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value === "" ? 0 : +e.target.value }));

  const pickPackage = (id: number | null) => {
    const pkg = packages.find((p) => p.id === id) ?? null;
    setForm((f) => ({
      ...f,
      package_id: id,
      destination_id: pkg?.destination_id ?? f.destination_id,
      destination: pkg?.destination ? `${pkg.destination.name}${pkg.destination.country ? `, ${pkg.destination.country}` : ""}` : f.destination,
      total_amount: pkg ? pkg.price_sale * (f.travelers_count || 1) : f.total_amount,
    }));
  };

  const save = async () => {
    if (!form.client_id) {
      toast.error("Sélectionnez un client");
      return;
    }
    setSaving(true);
    try {
      const res = await createReservation({
        ...form,
        client_id: form.client_id,
        departure_date: form.departure_date || null,
        return_date: form.return_date || null,
        travel_type: form.travel_type || null,
        notes: form.notes || null,
      });
      toast.success(`Réservation ${res.reservation.number} créée`);
      onCreated?.();
      onClose();
    } catch {
      toast.error("Échec de la création");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Nouvelle réservation" size="lg"
      footer={
        <div className="flex justify-end gap-2 w-full">
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary" onClick={save} disabled={saving}>
            <i className="fas fa-save" /> {saving ? "Création…" : "Créer"}
          </Button>
        </div>
      }
    >
      <FormGrid>
        <Field label="Client *" required>
          <Select value={form.client_id || ""} onChange={(e) => setForm((f) => ({ ...f, client_id: +e.target.value }))}>
            <option value="">— Sélectionner —</option>
            {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </Field>
        <Field label="Package">
          <Select value={form.package_id ?? ""} onChange={(e) => pickPackage(e.target.value ? +e.target.value : null)}>
            <option value="">— Aucun —</option>
            {packages.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.duration ?? "—"})</option>)}
          </Select>
        </Field>
        <Field label="Destination">
          <Select
            value={form.destination_id ?? ""}
            onChange={(e) => {
              const id = e.target.value ? +e.target.value : null;
              const dest = destinations.find((d) => d.id === id);
              setForm((f) => ({ ...f, destination_id: id, destination: dest ? `${dest.name}${dest.country ? `, ${dest.country}` : ""}` : f.destination }));
            }}
          >
            <option value="">— Sélectionner —</option>
            {destinations.map((d) => <option key={d.id} value={d.id}>{d.name}{d.country ? ` (${d.country})` : ""}</option>)}
          </Select>
        </Field>
        <Field label="Destination (libre)">
          <Input value={form.destination ?? ""} onChange={set("destination")} placeholder="Paris, Dubai…" />
        </Field>
        <Field label="Date de départ"><Input type="date" value={form.departure_date ?? ""} onChange={set("departure_date")} /></Field>
        <Field label="Date de retour"><Input type="date" value={form.return_date ?? ""} onChange={set("return_date")} /></Field>
        <Field label="Nb voyageurs"><Input type="number" min={1} value={form.travelers_count ?? 1} onChange={num("travelers_count")} /></Field>
        <Field label="Type de voyage">
          <Select value={form.travel_type ?? ""} onChange={set("travel_type")}>
            {TRAVEL_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Select>
        </Field>
        <Field label="Montant total (TND)">
          <Input type="number" step="0.01" value={form.total_amount ?? 0} onChange={num("total_amount")} />
        </Field>
        <Field label="Notes / Détails" full>
          <Textarea value={form.notes ?? ""} onChange={set("notes")} rows={2} placeholder="Hôtel, vol, transferts…" />
        </Field>
      </FormGrid>
    </Modal>
  );
}
