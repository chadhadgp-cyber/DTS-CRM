import { useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { Field, FormGrid, Input, Select, Textarea } from "../../../components/ui/Input";
import { useToast } from "../../../components/ui/Toast";

export function AddTxnModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  const [type, setType] = useState("recette");
  return (
    <Modal open={open} onClose={onClose} title="Nouvelle transaction" size="md"
      footer={<><Button variant="secondary" onClick={onClose}>Annuler</Button><Button icon="fa-save" onClick={() => { toast.success("Transaction enregistrée"); onClose(); }}>Enregistrer</Button></>}>
      <FormGrid>
        <Field label="Type *">
          <Select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="recette">💰 Recette</option>
            <option value="depense">💳 Dépense</option>
            <option value="virement">🔄 Virement</option>
          </Select>
        </Field>
        <Field label="Date *"><Input type="date" /></Field>
        <Field label="Description *" full><Input placeholder="Ex: Paiement Leila Bousbia — Dubai" /></Field>
        <Field label="Montant (TND) *"><Input type="number" placeholder="0.00" /></Field>
        <Field label="Catégorie">
          <Select defaultValue="0">
            <option>Vente package</option><option>Commission fournisseur</option><option>Remboursement</option>
            <option>Achat hôtel</option><option>Achat vol</option><option>Salaires</option>
            <option>Marketing</option><option>Loyer</option><option>Divers</option>
          </Select>
        </Field>
        <Field label="Référence"><Input placeholder="RES-2025-187" /></Field>
        <Field label="Notes" full><Textarea rows={3} /></Field>
      </FormGrid>
    </Modal>
  );
}
