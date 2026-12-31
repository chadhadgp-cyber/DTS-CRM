import { useEffect, useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { Field, FormGrid, Input, Select, Textarea } from "../../../components/ui/Input";
import { useToast } from "../../../components/ui/Toast";
import { createSupplier, updateSupplier, SUPPLIER_TYPE_LABELS, type SupplierPayload, type SupplierType } from "../api";
import type { Fournisseur } from "../types";

interface Props {
  open: boolean;
  onClose: () => void;
  supplier?: Fournisseur | null;
  onSaved?: () => void;
}

const EMPTY: SupplierPayload = {
  name: "", type: "hotel", contact_name: "", email: "", phone: "", country: "", notes: "", is_active: true,
};

export function AddFournisseurModal({ open, onClose, supplier, onSaved }: Props) {
  const toast = useToast();
  const [form, setForm] = useState<SupplierPayload>(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      supplier
        ? {
            name: supplier.name,
            type: supplier.type,
            contact_name: supplier.contact_name ?? "",
            email: supplier.email ?? "",
            phone: supplier.phone ?? "",
            country: supplier.country ?? "",
            notes: supplier.notes ?? "",
            is_active: supplier.is_active,
          }
        : EMPTY,
    );
  }, [open, supplier]);

  const set = (k: keyof SupplierPayload) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async () => {
    if (!form.name?.trim()) {
      toast.error("Le nom est requis");
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, name: form.name.trim() };
      if (supplier) {
        await updateSupplier(supplier.id, payload);
        toast.success("Fournisseur mis à jour");
      } else {
        await createSupplier(payload);
        toast.success("Fournisseur créé");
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
      title={supplier ? "Modifier le fournisseur" : "Nouveau fournisseur"}
      size="lg"
      footer={
        <div className="flex justify-end gap-2 w-full">
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary" onClick={save} disabled={saving}>
            <i className="fas fa-save" /> {saving ? "Enregistrement…" : "Créer"}
          </Button>
        </div>
      }
    >
      <FormGrid>
        <Field label="Nom / Raison sociale *" required><Input value={form.name ?? ""} onChange={set("name")} placeholder="Marriott Dubai" /></Field>
        <Field label="Type *" required>
          <Select value={form.type ?? "hotel"} onChange={set("type")}>
            {(Object.keys(SUPPLIER_TYPE_LABELS) as SupplierType[]).map((t) => (
              <option key={t} value={t}>{SUPPLIER_TYPE_LABELS[t]}</option>
            ))}
          </Select>
        </Field>
        <Field label="Contact principal"><Input value={form.contact_name ?? ""} onChange={set("contact_name")} placeholder="Nom du responsable" /></Field>
        <Field label="Pays / Destination"><Input value={form.country ?? ""} onChange={set("country")} placeholder="Dubai, EAU" /></Field>
        <Field label="Email"><Input type="email" value={form.email ?? ""} onChange={set("email")} /></Field>
        <Field label="Téléphone"><Input value={form.phone ?? ""} onChange={set("phone")} /></Field>
        <Field label="Notes / Conditions tarifaires" full><Textarea value={form.notes ?? ""} onChange={set("notes")} rows={3} /></Field>
        {supplier && (
          <Field label="Actif">
            <label className="flex items-center gap-2 text-[13px]">
              <input type="checkbox" checked={form.is_active ?? true} onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))} />
              Fournisseur actif
            </label>
          </Field>
        )}
      </FormGrid>
    </Modal>
  );
}
