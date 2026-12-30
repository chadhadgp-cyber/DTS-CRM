import { Select } from "../../../components/ui/Input";

interface StepMappingProps {
  columns: string[];
  fields: Record<string, string>;
  mapping: Record<number, string>; // mapping[i] = champ CRM cible pour columns[i], "" = ignorer
  onChange: (index: number, field: string) => void;
}

export function StepMapping({ columns, fields, mapping, onChange }: StepMappingProps) {
  return (
    <div className="p-6">
      <p className="text-[13px] text-muted mb-4">
        Associez les colonnes de votre fichier aux champs DTS CRM
      </p>
      <div className="grid grid-cols-2 gap-2.5 mb-2 text-[11px] font-bold uppercase tracking-[0.5px] text-muted">
        <span>Colonne dans votre fichier</span>
        <span>Champ DTS CRM</span>
      </div>
      {columns.map((col, i) => (
        <div key={`${col}-${i}`} className="flex items-center gap-2.5 py-[7px] border-b border-sand last:border-0">
          <div className="text-[12.5px] font-semibold text-navy min-w-[130px] truncate" title={col}>
            📋 {col || `Colonne ${i + 1}`}
          </div>
          <div className="text-muted text-lg">→</div>
          <div className="flex-1">
            <Select
              value={mapping[i] ?? ""}
              onChange={(e) => onChange(i, e.target.value)}
              className="!py-1.5 !text-[12.5px]"
            >
              <option value="">-- Ignorer --</option>
              {Object.entries(fields).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
        </div>
      ))}
      <div className="mt-4 px-3.5 py-3 bg-[rgba(240,165,0,.08)] border border-[rgba(240,165,0,.3)] rounded-lg text-[12.5px] text-gold-dark">
        <i className="fas fa-info-circle" /> Les colonnes non mappées seront ignorées lors de
        l'import.
      </div>
    </div>
  );
}
