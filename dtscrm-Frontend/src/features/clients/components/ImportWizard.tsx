import { useEffect, useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { cn } from "../../../lib/utils";
import { useToast } from "../../../components/ui/Toast";
import { IMPLEMENTED_FORMATS } from "./importData";
import { importCommit, importPreview, type ImportPreviewResponse, type ImportResult } from "../api";
import { StepUpload } from "./StepUpload";
import { StepMapping } from "./StepMapping";
import { StepPreview } from "./StepPreview";
import { StepResult } from "./StepResult";

const STEP_LABELS = ["1. Fichier", "2. Mapping", "3. Aperçu", "4. Résultat"];

interface ImportWizardProps {
  open: boolean;
  onClose: () => void;
  onDone?: () => void;
}

export function ImportWizard({ open, onClose, onDone }: ImportWizardProps) {
  const [step, setStep] = useState(1);
  const [maxStep, setMaxStep] = useState(1);
  const [format, setFormat] = useState("csv");
  const [file, setFile] = useState<File | null>(null);
  const [mapping, setMapping] = useState<Record<number, string>>({});
  const [preview, setPreview] = useState<ImportPreviewResponse | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  // Reset à l'ouverture
  useEffect(() => {
    if (open) {
      setStep(1);
      setMaxStep(1);
      setFile(null);
      setPreview(null);
      setResult(null);
      setMapping({});
      setFormat("csv");
    }
  }, [open]);

  const goTo = (s: number) => {
    if (s > maxStep || s < 1) return;
    setStep(s);
  };

  const handleClose = () => {
    onClose();
  };

  /** Étape 1 → 2 : upload + parsing + mapping automatique */
  const nextFromUpload = async () => {
    if (!file) {
      toast.error("Veuillez sélectionner un fichier");
      return;
    }
    if (!IMPLEMENTED_FORMATS.includes(format)) {
      toast.error("Ce format n'est pas encore supporté (CSV/Excel uniquement)");
      return;
    }
    setBusy(true);
    try {
      const res = await importPreview(file);
      setPreview(res);
      setMapping(
        Object.fromEntries(
          Object.entries(res.mapping).map(([k, v]) => [Number(k), v ?? ""]),
        ),
      );
      setStep(2);
      setMaxStep((m) => Math.max(m, 2));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Impossible de lire le fichier");
    } finally {
      setBusy(false);
    }
  };

  /** Étape 2 → 3 : re-parse avec le mapping choisi */
  const nextFromMapping = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const res = await importPreview(file, mapping);
      setPreview(res);
      setStep(3);
      setMaxStep((m) => Math.max(m, 3));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur lors de l'aperçu");
    } finally {
      setBusy(false);
    }
  };

  /** Étape 3 → 4 : commit réel */
  const nextFromPreview = async () => {
    if (!file) return;
    setStep(4);
    setMaxStep((m) => Math.max(m, 4));
    setResult(null);
    setBusy(true);
    try {
      const res = await importCommit(file, mapping);
      setResult(res);
      onDone?.();
      if (res.created > 0) toast.success(`${res.created} client(s) importé(s)`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Échec de l'import");
      setResult({ message: "", created: 0, skipped: 0, errors: [e instanceof Error ? e.message : "Erreur inconnue"] });
    } finally {
      setBusy(false);
    }
  };

  const prev = () => setStep((s) => Math.max(1, s - 1));

  return (
    <Modal
      open={open}
      onClose={handleClose}
      size="lg"
      title={
        <span className="flex items-center gap-2">
          <i className="fas fa-file-import text-teal" /> Importer une base de clients
        </span>
      }
      footer={
        <>
          <Button variant="secondary" onClick={handleClose}>Fermer</Button>
          {step > 1 && (
            <Button variant="secondary" icon="fa-arrow-left" onClick={prev} disabled={busy}>
              Précédent
            </Button>
          )}
          {step === 1 && (
            <Button icon="fa-arrow-right" iconPosition="right" onClick={nextFromUpload} disabled={busy}>
              {busy ? "Lecture…" : "Suivant"}
            </Button>
          )}
          {step === 2 && (
            <Button icon="fa-arrow-right" iconPosition="right" onClick={nextFromMapping} disabled={busy}>
              {busy ? "Aperçu…" : "Suivant"}
            </Button>
          )}
          {step === 3 && (
            <Button icon="fa-arrow-right" iconPosition="right" onClick={nextFromPreview} disabled={busy}>
              Importer
            </Button>
          )}
        </>
      }
    >
      {/* Step tabs */}
      <div className="flex gap-0 border-b border-line -mx-6 px-6 mb-4">
        {STEP_LABELS.map((label, i) => {
          const s = i + 1;
          const reachable = s <= maxStep;
          return (
            <button
              key={label}
              type="button"
              disabled={!reachable}
              onClick={() => goTo(s)}
              className={cn(
                "px-4 py-2.5 text-[13px] font-semibold cursor-pointer bg-transparent border-none border-b-2 -mb-px transition-all",
                step === s ? "text-teal border-teal" : reachable ? "text-muted border-transparent hover:text-navy" : "text-muted/50 border-transparent cursor-not-allowed",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      {step === 1 && <StepUpload format={format} onFormat={setFormat} file={file} onFile={setFile} />}
      {step === 2 && preview && (
        <StepMapping
          columns={preview.columns}
          fields={preview.fields}
          mapping={mapping}
          onChange={(i, field) => setMapping((m) => ({ ...m, [i]: field }))}
        />
      )}
      {step === 3 && preview && <StepPreview rows={preview.preview} totalRows={preview.total_rows} />}
      {step === 4 && <StepResult running={busy && !result} result={result} />}
    </Modal>
  );
}
