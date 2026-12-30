import { useRef, useState } from "react";
import { cn } from "../../../lib/utils";
import { Button } from "../../../components/ui/Button";
import { IMPLEMENTED_FORMATS, IMPORT_FORMATS, TEMPLATE_CSV } from "./importData";

interface StepUploadProps {
  format: string;
  onFormat: (key: string) => void;
  file: File | null;
  onFile: (file: File | null) => void;
}

export function StepUpload({ format, onFormat, file, onFile }: StepUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const pick = (f: File | null | undefined) => {
    if (f) onFile(f);
  };

  const downloadTemplate = () => {
    const blob = new Blob([TEMPLATE_CSV], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "modele-import-dtscrm.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6">
      {/* Formats */}
      <div className="flex gap-2.5 mb-5 flex-wrap">
        {IMPORT_FORMATS.map((f) => {
          const implemented = IMPLEMENTED_FORMATS.includes(f.key);
          return (
          <button
            key={f.key}
            type="button"
            disabled={!implemented}
            onClick={() => implemented && onFormat(f.key)}
            className={cn(
              "flex-1 min-w-[120px] rounded-[10px] p-3 text-center transition-all border-2",
              !implemented && "opacity-50 cursor-not-allowed",
              implemented && "cursor-pointer",
              format === f.key && implemented
                ? "border-teal bg-[rgba(0,180,216,.06)]"
                : "border-line bg-white hover:border-teal/50",
            )}
          >
            <div className="text-2xl mb-1">{f.icon}</div>
            <div className="font-bold text-[13px] text-navy">{f.label}</div>
            <div className="text-[11px] text-muted">{f.hint}</div>
          </button>
          );
        })}
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          pick(e.dataTransfer.files[0]);
        }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "border-2 border-dashed rounded-xl py-9 px-6 text-center cursor-pointer transition-all bg-sand",
          dragOver ? "border-teal bg-[rgba(0,180,216,.04)]" : "border-line hover:border-teal",
        )}
      >
        <div className="text-[38px] text-teal mb-3">
          <i className="fas fa-cloud-upload-alt" />
        </div>
        <div className="text-[15px] font-bold text-navy mb-1.5">Glissez votre fichier ici</div>
        <div className="text-[13px] text-muted mb-3.5">ou cliquez pour parcourir</div>
        <Button
          icon="fa-folder-open"
          onClick={(e) => {
            e.stopPropagation();
            inputRef.current?.click();
          }}
        >
          Parcourir
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.xlsx,.xls,.vcf,.json"
          className="hidden"
          onChange={(e) => pick(e.target.files?.[0])}
        />
      </div>

      {file && (
        <div className="mt-3 flex items-center gap-2.5 px-4 py-3 bg-[rgba(6,214,160,.08)] border border-[rgba(6,214,160,.3)] rounded-lg">
          <i className="fas fa-file-check text-success text-lg" />
          <div className="flex-1">
            <div className="font-semibold text-[13.5px] text-navy">{file.name}</div>
            <div className="text-xs text-muted">{(file.size / 1024).toFixed(1)} Ko · {file.type || "fichier"}</div>
          </div>
          <Button variant="secondary" size="sm" icon="fa-times" onClick={() => onFile(null)} />
        </div>
      )}

      {/* Instructions */}
      <div className="mt-5">
        <div className="text-xs font-bold uppercase tracking-[0.6px] text-muted mb-2.5">
          Format attendu (colonnes CSV)
        </div>
        {[
          { n: 1, title: "Colonnes obligatoires", sub: "Prénom, Nom, Email" },
          { n: 2, title: "Colonnes optionnelles", sub: "Téléphone, Ville, Destination, Statut, Notes" },
          { n: 3, title: "Doublons", sub: "Les doublons (même email) seront détectés automatiquement" },
        ].map((s) => (
          <div key={s.n} className="flex items-start gap-3 py-3 border-b border-sand last:border-0">
            <div className="w-[26px] h-[26px] rounded-full bg-navy text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-px">
              {s.n}
            </div>
            <div>
              <div className="text-[13px] font-semibold text-navy">{s.title}</div>
              <div className="text-xs text-muted mt-0.5">{s.sub}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3">
        <Button variant="secondary" size="sm" icon="fa-download" onClick={downloadTemplate}>
          Télécharger le modèle CSV
        </Button>
      </div>
    </div>
  );
}
