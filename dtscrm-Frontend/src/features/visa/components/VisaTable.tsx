import { Avatar } from "../../../components/ui/Avatar";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import type { VisaCase, VisaStatus } from "../types";

const DOC_LABELS = ["Passeport", "Photos", "Relevé bancaire", "Billet", "Hôtel", "Assurance", "Lettre"];

const STATUS_META: Record<VisaStatus, { label: string; tone: "confirmed" | "pending" | "prospect" | "cancelled" }> = {
  accorde: { label: "✅ Accordé", tone: "confirmed" },
  urgent: { label: "🚨 Urgent", tone: "cancelled" },
  collecte: { label: "📋 Collecte", tone: "prospect" },
  attente: { label: "⏳ Ambassade", tone: "pending" },
  depot: { label: "📬 Déposé", tone: "pending" },
  refuse: { label: "❌ Refusé", tone: "cancelled" },
};

export function DocChips({ v }: { v: VisaCase }) {
  return (
    <div className="flex flex-wrap gap-1 max-w-[280px]">
      {DOC_LABELS.slice(0, v.docsTotal).map((l, i) => {
        const cls =
          i < v.docsOk
            ? "bg-success/10 text-success-dark"
            : v.statut === "refuse"
              ? "bg-danger/10 text-danger"
              : "bg-gold/15 text-gold-dark";
        return (
          <span key={l + i} className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${cls}`}>
            {l}
          </span>
        );
      })}
    </div>
  );
}

export function DaysBadge({ jours }: { jours: number }) {
  if (jours < 0) return <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-success/10 text-success-dark">Parti</span>;
  const cls = jours <= 7 ? "bg-danger/10 text-danger" : jours <= 21 ? "bg-gold/15 text-gold-dark" : "bg-success/10 text-success-dark";
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${cls}`}>
      {jours <= 7 ? `⚠ ${jours}j` : `${jours}j`}
    </span>
  );
}

export function VisaTable({ list }: { list: VisaCase[] }) {
  return (
    <div className="bg-white rounded-panel border border-line">
      <div className="px-5 py-3.5 border-b border-line">
        <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2">
          <i className="fas fa-list text-teal text-sm" /> Dossiers visa & documents
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11.5px] uppercase tracking-wide text-muted border-b border-line">
              {["Client", "Destination", "Type visa", "Documents", "Départ", "Délai restant", "Statut", "Actions"].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((v) => (
              <tr key={v.client} className="border-b border-line/60 last:border-0 hover:bg-sand/40 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={v.client} size="sm" />
                    <span className="font-semibold text-navy text-[13.5px]">{v.client}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-[13px]"><i className="fas fa-map-marker-alt text-gold mr-1 text-[11px]" />{v.dest}</td>
                <td className="px-4 py-3 text-[12.5px]">{v.type}</td>
                <td className="px-4 py-3"><DocChips v={v} /></td>
                <td className="px-4 py-3 text-[12.5px]">{v.depart}</td>
                <td className="px-4 py-3"><DaysBadge jours={v.jours} /></td>
                <td className="px-4 py-3"><Badge tone={STATUS_META[v.statut].tone} dot>{STATUS_META[v.statut].label}</Badge></td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" title="Voir dossier"><i className="fas fa-folder-open" /></Button>
                    <Button variant="ghost" size="sm" title="Envoyer rappel"><i className="fas fa-bell" /></Button>
                    <Button variant="ghost" size="sm" title="Changer statut"><i className="fas fa-edit" /></Button>
                  </div>
                </td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-muted text-sm">Aucun dossier</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
