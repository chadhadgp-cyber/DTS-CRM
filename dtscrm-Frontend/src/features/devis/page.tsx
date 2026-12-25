import { useState } from "react";
import { KpiCard } from "../../components/ui/KpiCard";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Field, FormGrid, Input, Select } from "../../components/ui/Input";
import { useToast } from "../../components/ui/Toast";
import { DOCS, DOC_KPIS, nextDocId } from "./data";
import type { Doc } from "./types";
import { DocTable } from "./components/DocTable";
import { DocEditorModal, type DocDraft } from "./components/DocEditorModal";
import { DocPreview } from "./components/DocPreview";

export default function DevisPage() {
  const toast = useToast();
  const [docs, setDocs] = useState<Doc[]>(DOCS);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editor, setEditor] = useState<{ open: boolean; doc: Doc | null; key: number }>({ open: false, doc: null, key: 0 });
  const [preview, setPreview] = useState<Doc | null>(null);
  const [convertTarget, setConvertTarget] = useState<Doc | null>(null);
  const [convertForm, setConvertForm] = useState({ date: "", due: "", cond: "30 jours" });

  useTopbarActions(
    <Button variant="primary" size="sm" onClick={() => setEditor({ open: true, doc: null, key: Date.now() })}>
      <i className="fas fa-plus" /> Nouveau devis
    </Button>,
  );

  const openEdit = (d: Doc) => setEditor({ open: true, doc: d, key: Date.now() });

  const saveDoc = (draft: DocDraft) => {
    if (editor.doc) {
      setDocs((prev) =>
        prev.map((d) => (d.id === editor.doc!.id ? { ...d, ...draft } : d)),
      );
      toast.success("Document enregistré avec succès.");
    } else {
      const id = nextDocId(docs, "Devis");
      const newDoc: Doc = { ...draft, id, type: "Devis", statut: "En attente", convertedTo: null };
      setDocs((prev) => [newDoc, ...prev]);
      toast.success("Devis créé avec succès.");
      setEditor({ open: false, doc: newDoc, key: Date.now() });
    }
  };

  const previewDraft = (draft: DocDraft, baseId: string | null) => {
    const base = baseId ? docs.find((d) => d.id === baseId) : undefined;
    setPreview({
      id: base?.id ?? "APERÇU",
      type: base?.type ?? "Devis",
      statut: base?.statut ?? "En attente",
      convertedTo: base?.convertedTo ?? null,
      ...draft,
    });
  };

  const startConvert = (d: Doc) => {
    setConvertTarget(d);
    const today = new Date().toISOString().slice(0, 10);
    const due = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
    setConvertForm({ date: today, due, cond: "30 jours" });
  };

  const doConvert = () => {
    if (!convertTarget) return;
    const newId = nextDocId(docs, "Facture");
    const invoice: Doc = {
      ...convertTarget,
      id: newId,
      type: "Facture",
      date: convertForm.date,
      due: convertForm.due,
      statut: "Impayé",
      convertedTo: null,
      notes: `${convertTarget.notes ? convertTarget.notes + "\n" : ""}Converti depuis ${convertTarget.id}.`,
    };
    setDocs((prev) => [
      invoice,
      ...prev.map((d) =>
        d.id === convertTarget.id ? { ...d, statut: "Accepté" as const, convertedTo: newId } : d,
      ),
    ]);
    setConvertTarget(null);
    toast.success(`Devis converti — Facture ${newId} créée.`);
    setPreview(invoice);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {DOC_KPIS.map((k) => (
          <KpiCard key={k.label} label={k.label} value={k.value} icon={k.icon} tone={k.tone} />
        ))}
      </div>

      <DocTable
        docs={docs}
        filter={filter}
        search={search}
        onFilter={setFilter}
        onSearch={setSearch}
        onEdit={openEdit}
        onPreview={(d) => setPreview(d)}
        onConvert={(d) => { openEdit(d); }}
      />

      <DocEditorModal
        key={editor.key}
        open={editor.open}
        doc={editor.doc}
        onClose={() => setEditor((e) => ({ ...e, open: false }))}
        onSave={saveDoc}
        onPreview={previewDraft}
        onConvert={(d) => { setEditor((e) => ({ ...e, open: false })); startConvert(d); }}
      />

      <Modal
        open={preview !== null}
        onClose={() => setPreview(null)}
        title="Aperçu du document"
        size="xl"
        footer={
          <div className="flex justify-end gap-2 w-full">
            <Button variant="secondary" onClick={() => { if (preview) window.print(); }}>
              <i className="fas fa-print" /> Imprimer
            </Button>
            <Button variant="secondary" onClick={() => toast.info("Génération PDF en cours…")}>
              <i className="fas fa-file-pdf" /> PDF
            </Button>
          </div>
        }
      >
        {preview && <DocPreview doc={preview} />}
      </Modal>

      <Modal
        open={convertTarget !== null}
        onClose={() => setConvertTarget(null)}
        title="Convertir en facture"
        size="sm"
        footer={
          <div className="flex justify-end gap-2 w-full">
            <Button variant="secondary" onClick={() => setConvertTarget(null)}>Annuler</Button>
            <Button variant="success" onClick={doConvert}><i className="fas fa-check" /> Confirmer la conversion</Button>
          </div>
        }
      >
        <div className="text-center py-3 pb-5">
          <div className="text-[44px] mb-3">🧾</div>
          <div className="text-[15px] font-semibold text-navy mb-2">
            Convertir <span className="text-teal">{convertTarget?.id}</span> en facture ?
          </div>
          <div className="text-[13px] text-muted">
            Le devis sera marqué <b>Accepté</b> et une facture correspondante sera créée.
            Cette action est irréversible.
          </div>
        </div>
        <FormGrid>
          <Field label="Date de facturation">
            <Input type="date" value={convertForm.date} onChange={(e) => setConvertForm((f) => ({ ...f, date: e.target.value }))} />
          </Field>
          <Field label="Échéance paiement">
            <Input type="date" value={convertForm.due} onChange={(e) => setConvertForm((f) => ({ ...f, due: e.target.value }))} />
          </Field>
          <Field label="Conditions de paiement">
            <Select value={convertForm.cond} onChange={(e) => setConvertForm((f) => ({ ...f, cond: e.target.value }))}>
              <option>Paiement immédiat</option>
              <option>30 jours</option>
              <option>60 jours</option>
            </Select>
          </Field>
        </FormGrid>
      </Modal>
    </div>
  );
}
