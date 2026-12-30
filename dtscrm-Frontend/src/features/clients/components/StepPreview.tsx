import { cn } from "../../../lib/utils";
import type { ImportPreviewRow } from "../api";

const STATUS_LABEL: Record<string, { icon: string; cls: string; row: string }> = {
  ok: { icon: "✓", cls: "text-success", row: "" },
  warn: { icon: "⚠", cls: "text-gold", row: "bg-[rgba(240,165,0,.04)]" },
  err: { icon: "✗", cls: "text-danger", row: "bg-[rgba(239,68,68,.04)]" },
};

function rowStatus(r: ImportPreviewRow): keyof typeof STATUS_LABEL {
  if (!r.first_name || !r.last_name) return "err";
  if (!r.email && !r.phone) return "err";
  if (r.duplicate) return "warn";
  return "ok";
}

interface StepPreviewProps {
  rows: ImportPreviewRow[];
  totalRows: number;
}

export function StepPreview({ rows, totalRows }: StepPreviewProps) {
  const shown = rows.slice(0, 50);
  const counts: Record<keyof typeof STATUS_LABEL, number> = { ok: 0, warn: 0, err: 0 };
  shown.forEach((r) => counts[rowStatus(r)]++);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-3.5">
        <div className="text-[13px] text-muted">Aperçu des premières lignes à importer</div>
        <div className="text-[13px] font-semibold text-navy">
          {totalRows} lignes · {shown.length} affichées
        </div>
      </div>
      <div className="overflow-x-auto rounded-lg border border-line max-h-[320px] overflow-y-auto">
        <table className="w-full border-collapse text-xs">
          <thead className="sticky top-0">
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
            {shown.map((r, i) => {
              const status = rowStatus(r);
              const s = STATUS_LABEL[status];
              return (
                <tr key={i} className={cn("odd:bg-[rgba(248,246,240,.6)]", s.row)}>
                  <td className={cn("px-2.5 py-[7px] font-bold", s.cls)}>{s.icon}</td>
                  <td className="px-2.5 py-[7px]">{r.first_name}</td>
                  <td className="px-2.5 py-[7px]">{r.last_name}</td>
                  <td className="px-2.5 py-[7px]">{r.email || <span className="text-muted">—</span>}</td>
                  <td className="px-2.5 py-[7px]">{r.phone || "—"}</td>
                  <td className="px-2.5 py-[7px]">{r.city || "—"}</td>
                  <td className="px-2.5 py-[7px]">{r.favorite_destination || "—"}</td>
                  <td className="px-2.5 py-[7px]">
                    {r.status || "—"}
                    {r.duplicate && <span className="text-gold-dark"> (doublon)</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex gap-4 flex-wrap text-[12.5px]">
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-success inline-block" /> Nouveau ({counts.ok})</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-gold inline-block" /> Doublon détecté ({counts.warn})</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-danger inline-block" /> Erreur données ({counts.err})</span>
      </div>
      <div className="mt-3 px-3.5 py-3 bg-sand rounded-lg text-[12.5px] text-muted">
        <i className="fas fa-info-circle" /> Les doublons (même email ou téléphone) et les lignes
        incomplètes seront ignorés automatiquement lors de l'import.
      </div>
    </div>
  );
}
