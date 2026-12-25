import { useEffect, useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { cn } from "../../../lib/utils";
import { CRM_FIELDS, IMPORT_STEPS } from "./importData";
import { StepUpload } from "./StepUpload";
import { StepMapping } from "./StepMapping";
import { StepPreview } from "./StepPreview";
import { StepResult } from "./StepResult";

const STEP_LABELS = ["1. Fichier", "2. Mapping", "3. Aperçu", "4. Résultat"];

interface ImportWizardProps {
  open: boolean;
  onClose: () => void;
}

export function ImportWizard({ open, onClose }: ImportWizardProps) {
  const [step, setStep] = useState(1);
  const [maxStep, setMaxStep] = useState(1);
  const [format, setFormat] = useState("csv");
  const [file, setFile] = useState<File | null>(null);
  const [mapping, setMapping] = useState<string[]>(() => CRM_FIELDS.map((f) => f));
  const [progress, setProgress] = useState(0);
  const [importDone, setImportDone] = useState(false);

  // Reset à l'ouverture
  useEffect(() => {
    if (open) {
      setStep(1);
      setMaxStep(1);
      setFile(null);
      setProgress(0);
      setImportDone(false);
      setMapping(CRM_FIELDS.map((f) => f));
    }
  }, [open]);

  // Simulation de l'import à l'étape 4
  useEffect(() => {
    if (step !== 4 || importDone) return;
    let i = 0;
    const iv = window.setInterval(() => {
      if (i >= IMPORT_STEPS.length) {
        window.clearInterval(iv);
        window.setTimeout(() => setImportDone(true), 400);
        return;
      }
      setProgress(IMPORT_STEPS[i]!.pct);
      i += 1;
    }, 600);
    return () => window.clearInterval(iv);
  }, [step, importDone]);

  const goTo = (s: number) => {
    if (s > maxStep || s < 1) return;
    setStep(s);
    if (s === 4) setImportDone(false);
  };

  const next = () => {
    const s = Math.min(step + 1, 4);
    setStep(s);
    setMaxStep((m) => Math.max(m, s));
  };

  const prev = () => setStep((s) => Math.max(1, s - 1));

  const handleClose = () => {
    onClose();
  };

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
            <Button variant="secondary" icon="fa-arrow-left" onClick={prev}>
              Précédent
            </Button>
          )}
          {step < 4 && (
            <Button icon="fa-arrow-right" iconPosition="right" onClick={next}>
              Suivant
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
      {step === 2 && (
        <StepMapping
          mapping={mapping}
          onChange={(i, field) =>
            setMapping((m) => m.map((v, idx) => (idx === i ? field : v)))
          }
        />
      )}
      {step === 3 && <StepPreview />}
      {step === 4 && <StepResult done={importDone} progress={progress} />}
    </Modal>
  );
}
