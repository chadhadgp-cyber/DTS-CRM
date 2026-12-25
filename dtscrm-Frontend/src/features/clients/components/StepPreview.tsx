import { cn } from "../../../lib/utils";
import { PREVIEW_ROWS } from "./importData";

const STATUS_ICON = { ok: "✓", warn: "⚠", err: "✗" } as const;
const STATUS_STYLE = {
  ok: { icon: "text-success", row: "" },
  warn: { icon: "text-gold", row: "bg-[rgba(240,165,0,.04)]" },
  err: { icon: "text-danger", row: "bg-[rgba(239,68,68,.04)]" },
} as const;

export function StepPreview() {
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-3.5">
        <div className="text-[13px] text-muted">Aperçu des premières lignes à importer</div>
        <div className="text-[13px] font-semibold text-navy">201 lignes · Aperçu des 5 premières</div>
      </div>
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className="bg-navy text-white px-2.5 py-[7px] text-left font-semibold"> </th>
              {["Prénom", "Nom", "Email", "Téléphone", "Ville", "Destination", "Statut"].map((h) => (
                <th key={h} className="bg-navy text-white px-2.5 py-[7px] text-left font-semibold whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PREVIEW_ROWS.map((r, i) => {
              const s = STATUS_STYLE[r.status];
              return (
                <tr key={i} className={cn("odd:bg-[rgba(248,246,240,.6)]", s.row)}>
                  <td className={cn("px-2.5 py-[7px] font-bold", s.icon)}>{STATUS_ICON[r.status]}</td>
                  <td className="px-2.5 py-[7px]">{r.prenom}</td>
                  <td className="px-2.5 py-[7px]">{r.nom}</td>
                  <td className="px-2.5 py-[7px]">{r.email || <span className="text-danger">—</span>}</td>
                  <td className="px-2.5 py-[7px]">{r.tel || "—"}</td>
                  <td className="px-2.5 py-[7px]">{r.ville}</td>
                  <td className="px-2.5 py-[7px]">{r.dest}</td>
                  <td className="px-2.5 py-[7px]">{r.statut}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex gap-4 flex-wrap text-[12.5px]">
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-success inline-block" /> Nouveau (186)</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-gold inline-block" /> Doublon détecté (12)</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-danger inline-block" /> Erreur données (3)</span>
      </div>
      <div className="mt-3 flex items-center gap-4 flex-wrap">
        {[
          { label: "Ignorer les doublons", checked: true },
          { label: "Ignorer les lignes en erreur", checked: true },
          { label: "Mettre à jour les doublons", checked: false },
        ].map((o) => (
          <label key={o.label} className="flex items-center gap-1.5 text-[13px] cursor-pointer">
            <input type="checkbox" defaultChecked={o.checked} className="accent-navy" /> {o.label}
          </label>
        ))}
      </div>
    </div>
  );
}
