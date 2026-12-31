import { useEffect, useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { Field, FormGrid, Input, Select, Textarea } from "../../../components/ui/Input";
import { formatTND } from "../../../lib/format";
import { useToast } from "../../../components/ui/Toast";
import { apiFetch } from "../../../lib/api";
import type { Paginated } from "../../../lib/types";
import { createPackage, updatePackage, type PackagePayload } from "../api";
import type { TravelPackage } from "../types";
import type { Destination } from "../../destinations/types";
import type { Fournisseur as Supplier } from "../../fournisseurs/types";

interface Props {
  open: boolean;
  onClose: () => void;
  pkg?: TravelPackage | null;
  onSaved?: () => void;
}

export function CreatePkgModal({ open, onClose, pkg, onSaved }: Props) {
  const toast = useToast();
  const [form, setForm] = useState<PackagePayload>({
    name: "", description: "", duration: "", duration_days: null,
    price_cost: 0, price_sale: 0, includes: "", is_active: true,
    destination_id: null, supplier_id: null,
  });
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [marge, setMarge] = useState(30);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (pkg) {
      setForm({
        name: pkg.name,
        description: pkg.description ?? "",
        duration: pkg.duration ?? "",
        duration_days: pkg.duration_days,
        price_cost: pkg.price_cost,
        price_sale: pkg.price_sale,
        includes: pkg.includes ?? "",
        is_active: pkg.is_active,
        destination_id: pkg.destination_id,
        supplier_id: pkg.supplier_id,
      });
      if (pkg.price_cost > 0) {
        setMarge(Math.round(((pkg.price_sale - pkg.price_cost) / pkg.price_cost) * 100));
      }
    } else {
      setForm({
        name: "", description: "", duration: "", duration_days: null,
        price_cost: 0, price_sale: 0, includes: "", is_active: true,
        destination_id: null, supplier_id: null,
      });
      setMarge(30);
    }
    apiFetch<Paginated<Destination>>("/destinations", { params: { per_page: 100 } })
      .then((r) => setDestinations(r.data.filter((d) => d.is_active))).catch(() => {});
    apiFetch<Paginated<Supplier>>("/suppliers", { params: { per_page: 100 } })
      .then((r) => setSuppliers(r.data.filter((s) => s.is_active))).catch(() => {});
  }, [open, pkg]);

  const cout = form.price_cost ?? 0;
  const prixSuggere = cout > 0 ? Math.round((cout / (1 - marge / 100)) * 100) / 100 : 0;

  const set = (k: keyof PackagePayload) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value === "" ? null : e.target.value }));

  const num = (k: keyof PackagePayload) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value === "" ? null : +e.target.value }));

  const save = async () => {
    if (!form.name?.trim()) {
      toast.error("Le nom du package est requis");
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, price_cost: form.price_cost ?? 0, price_sale: form.price_sale ?? 0 };
      if (pkg) {
        await updatePackage(pkg.id, payload);
        toast.success("Package mis à jour");
      } else {
        await createPackage(payload);
        toast.success("Package créé");
      }
      onSaved?.();
      onClose();
    } catch {
      toast.error("Échec de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={pkg ? "Modifier le package" : "Créer un package voyage"}
      size="xl"
      footer={
        <div className="flex justify-end gap-2 w-full">
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary" onClick={save} disabled={saving}>
            <i className="fas fa-save" /> {saving ? "Enregistrement…" : pkg ? "Enregistrer" : "Publier le package"}
          </Button>
        </div>
      }
    >
      <FormGrid>
        <Field label="Nom du package *" required><Input value={form.name ?? ""} onChange={set("name")} placeholder="Dubai All Inclusive 7N" /></Field>
        <Field label="Destination">
          <Select value={form.destination_id ?? ""} onChange={(e) => setForm((f) => ({ ...f, destination_id: e.target.value ? +e.target.value : null }))}>
            <option value="">— Aucune —</option>
            {destinations.map((d) => <option key={d.id} value={d.id}>{d.name}{d.country ? ` (${d.country})` : ""}</option>)}
          </Select>
        </Field>
        <Field label="Fournisseur">
          <Select value={form.supplier_id ?? ""} onChange={(e) => setForm((f) => ({ ...f, supplier_id: e.target.value ? +e.target.value : null }))}>
            <option value="">— Aucun —</option>
            {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
        </Field>
        <Field label="Durée"><Input value={form.duration ?? ""} onChange={set("duration")} placeholder="7 nuits / 8 jours" /></Field>
        <Field label="Durée (jours)"><Input type="number" value={form.duration_days ?? ""} onChange={num("duration_days")} /></Field>
        <Field label="Prix d'achat (coût) TND"><Input type="number" step="0.01" value={form.price_cost ?? ""} onChange={num("price_cost")} /></Field>
        <Field label="Prix de vente TND"><Input type="number" step="0.01" value={form.price_sale ?? ""} onChange={num("price_sale")} /></Field>
        <Field label="Prestations incluses" full>
          <Textarea
            value={form.includes ?? ""}
            onChange={set("includes")}
            rows={3}
            placeholder={"Une prestation par ligne :\nVol aller-retour\nHôtel 5★\nTransferts aéroport"}
          />
        </Field>
        <Field label="Description" full><Textarea value={form.description ?? ""} onChange={set("description")} rows={2} /></Field>
      </FormGrid>

      <div className="bg-sand rounded-xl p-4 mt-4 space-y-2">
        <div className="flex justify-between text-[13px]"><span>Coût total</span><span className="font-semibold">{formatTND(cout, 0)}</span></div>
        <div className="flex justify-between text-[13px] items-center">
          <span>Marge souhaitée</span>
          <div className="flex items-center gap-2">
            <input type="range" min={0} max={60} value={marge} onChange={(e) => setMarge(+e.target.value)} className="w-28 accent-teal" />
            <span className="font-bold text-teal min-w-9">{marge}%</span>
          </div>
        </div>
        <div className="flex justify-between text-[16px] font-bold text-navy border-t-2 border-border pt-2.5 mt-1">
          <span>Prix de vente suggéré</span>
          <span className="text-teal">{prixSuggere > 0 ? formatTND(prixSuggere, 0) : "—"}</span>
        </div>
        <Button
          variant="secondary"
          size="sm"
          disabled={prixSuggere <= 0}
          onClick={() => setForm((f) => ({ ...f, price_sale: prixSuggere }))}
        >
          <i className="fas fa-magic" /> Appliquer le prix suggéré
        </Button>
      </div>
    </Modal>
  );
}
