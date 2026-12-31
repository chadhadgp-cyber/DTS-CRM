import { formatDate, formatTND } from "../../../lib/format";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import type { Doc } from "../types";

const STATUS_TONE: Record<string, "confirmed" | "pending" | "cancelled" | "muted"> = {
  draft: "muted",
  brouillon: "muted",
  sent: "pending",
  envoyé: "pending",
  accepted: "confirmed",
  accepté: "confirmed",
  refused: "cancelled",
  refusé: "cancelled",
  expired: "cancelled",
  expiré: "cancelled",
  partially_paid: "pending",
  paid: "confirmed",
  payée: "confirmed",
  cancelled: "cancelled",
  annulée: "cancelled",
};

interface Props {
  docs: Doc[];
  filter: string;
  search: string;
  onFilter: (f: string) => void;
  onSearch: (q: string) => void;
  onEdit: (d: Doc) => void;
  onPreview: (d: Doc) => void;
  onConvert: (d: Doc) => void;
  onPay: (d: Doc) => void;
  onDelete: (d: Doc) => void;
}

export function DocTable({ docs, filter, search, onFilter, onSearch, onEdit, onPreview, onConvert, onPay, onDelete }: Props) {
  const filtered = docs.filter((d) => {
    const okF =
      filter === "all"
        ? true
        : filter === "Devis" || filter === "Facture"
          ? d.type === filter
          : d.statusValue === filter || d.statut === filter;
    const q = search.toLowerCase();
    const okQ = !q || (d.number + d.client).toLowerCase().includes(q);
    return okF && okQ;
  });

  const total = filtered.reduce((s, d) => s + d.totals.ttc, 0);

  return (
    <div className="bg-white rounded-panel border border-line">
      <div className="px-5 py-3.5 border-b border-line flex items-center justify-between">
        <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2">
          <i className="fas fa-file-invoice-dollar text-teal text-sm" /> Documents
        </h3>
      </div>
      <div className="px-5 py-3.5 border-b border-line">
        <div className="flex flex-wrap gap-2">
          {[
            { key: "all", label: "Tous" },
            { key: "Devis", label: "📋 Devis" },
            { key: "Facture", label: "🧾 Factures" },
            { key: "draft", label: "Brouillons" },
            { key: "sent", label: "Envoyés" },
            { key: "accepted", label: "Acceptés" },
            { key: "partially_paid", label: "Partiels" },
            { key: "paid", label: "Payés" },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => onFilter(f.key)}
              className={`px-3 py-1.5 rounded-lg text-[12.5px] font-semibold transition-colors border ${
                filter === f.key ? "bg-navy text-white border-navy" : "bg-white text-muted border-border hover:border-teal hover:text-teal"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="N° document, client…"
          className="mt-3 w-full max-w-xs px-3 py-2 text-[13px] border-[1.5px] border-border rounded-lg focus:outline-none focus:border-teal"
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11.5px] uppercase tracking-wide text-muted border-b border-line">
              {["N°", "Type", "Client", "Date", "Montant TTC", "Statut", "Actions"].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((d) => {
              const isDevis = d.type === "Devis";
              const canConvert = isDevis && d.statusValue === "accepted" && !d.convertedTo;
              const canPay = !isDevis && (d.totals.remaining ?? 0) > 0 && d.statusValue !== "cancelled" && d.statusValue !== "draft";
              const canDelete = d.statusValue === "draft" && (d.totals.paid ?? 0) === 0;
              return (
                <tr key={d.key} className="border-b border-line/60 last:border-0 hover:bg-sand/40 transition-colors">
                  <td className="px-4 py-3">
                    <span className={`text-[11.5px] font-bold px-2 py-1 rounded-md ${isDevis ? "text-teal bg-teal/10" : "text-success-dark bg-success/10"}`}>
                      {d.number}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-[14px] ${isDevis ? "bg-teal/10 text-teal" : "bg-success/10 text-success-dark"}`}>
                        <i className={`fas ${isDevis ? "fa-file-alt" : "fa-file-invoice"}`} />
                      </div>
                      {d.type}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-navy">{d.client}</td>
                  <td className="px-4 py-3 text-[12.5px]">{formatDate(d.date)}</td>
                  <td className="px-4 py-3 font-bold text-navy whitespace-nowrap">
                    {formatTND(d.totals.ttc, 2)}
                    {!isDevis && (d.totals.paid ?? 0) > 0 && (
                      <span className="block text-[10.5px] font-normal text-muted">
                        payé {formatTND(d.totals.paid ?? 0, 0)}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={STATUS_TONE[d.statusValue] ?? STATUS_TONE[d.statut.toLowerCase()] ?? "muted"}>{d.statut}</Badge>
                    {d.convertedTo && <span className="block text-[10px] text-teal mt-1">→ {d.convertedTo}</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 items-center">
                      <Button variant="ghost" size="sm" title="Voir / Modifier" onClick={() => onEdit(d)}><i className="fas fa-edit" /></Button>
                      <Button variant="ghost" size="sm" title="Aperçu" onClick={() => onPreview(d)}><i className="fas fa-eye" /></Button>
                      {canPay && (
                        <Button variant="success" size="sm" onClick={() => onPay(d)} title="Encaisser">
                          <i className="fas fa-money-bill-wave" />
                        </Button>
                      )}
                      {canConvert && (
                        <Button variant="success" size="sm" onClick={() => onConvert(d)}>
                          <i className="fas fa-exchange-alt" /> Facture
                        </Button>
                      )}
                      {canDelete && (
                        <Button variant="ghost" size="sm" title="Supprimer" onClick={() => onDelete(d)}>
                          <i className="fas fa-trash text-danger" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-muted text-sm">Aucun document trouvé</td></tr>
            )}
          </tbody>
          <tfoot>
            <tr className="border-t border-line bg-sand/50">
              <td colSpan={4} className="px-4 py-3 text-[12.5px] font-semibold text-navy">
                Total ({filtered.length} documents)
              </td>
              <td className="px-4 py-3 font-bold text-navy whitespace-nowrap">{formatTND(total, 2)}</td>
              <td colSpan={2} />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
