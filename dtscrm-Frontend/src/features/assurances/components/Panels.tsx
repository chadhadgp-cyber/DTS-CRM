import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { formatTND } from "../../../lib/format";
import type { Police, Sinistre } from "../types";

const POLICE_STATUS: Record<Police["statut"], { label: string; tone: "confirmed" | "cancelled" }> = {
  active: { label: "Active", tone: "confirmed" },
  sinistre: { label: "⚠ Sinistre", tone: "cancelled" },
};

const SINISTRE_STATUS: Record<Sinistre["statut"], "pending" | "confirmed" | "cancelled"> = {
  "En instruction": "pending",
  Remboursé: "confirmed",
  "En attente pièces": "cancelled",
};

export function InsProducts({ onSubscribe }: { onSubscribe: () => void }) {
  const products = [
    { nom: "Annulation voyage", icon: "✈️", color: "#0284C7", desc: "Remboursement en cas d'annulation", prime: "Dès 45 TND", commission: "12%" },
    { nom: "Multirisque voyage", icon: "🌍", color: "#059669", desc: "Couverture complète : santé, bagages, retard", prime: "Dès 85 TND", commission: "15%" },
    { nom: "Rapatriement", icon: "🚑", color: "#EF4444", desc: "Rapatriement médical d'urgence", prime: "Dès 35 TND", commission: "10%" },
    { nom: "Bagages", icon: "🧳", color: "#F0A500", desc: "Perte, vol ou détérioration bagages", prime: "Dès 25 TND", commission: "12%" },
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {products.map((p) => (
        <div key={p.nom} className="bg-white border-[1.5px] border-line rounded-panel p-4 text-center hover:border-teal transition-colors">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center text-[22px] mx-auto mb-3" style={{ background: `${p.color}18`, color: p.color }}>
            {p.icon}
          </div>
          <div className="font-bold text-navy text-[13.5px] mb-1">{p.nom}</div>
          <div className="text-[12px] text-muted mb-2.5">{p.desc}</div>
          <div className="flex justify-between text-[12px] mb-2.5">
            <span className="text-teal font-semibold">{p.prime}</span>
            <span className="text-muted">Com. {p.commission}</span>
          </div>
          <Button variant="primary" size="sm" className="w-full !px-1" onClick={onSubscribe}>Souscrire</Button>
        </div>
      ))}
    </div>
  );
}

export function InsTable({ list }: { list: Police[] }) {
  return (
    <div className="bg-white rounded-panel border border-line flex flex-col">
      <div className="px-5 py-3.5 border-b border-line">
        <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2">
          <i className="fas fa-list text-teal text-sm" /> Polices souscrites
        </h3>
      </div>
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11.5px] uppercase tracking-wide text-muted border-b border-line">
              {["Police", "Client", "Type", "Prime", "Statut"].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className="border-b border-line/60 last:border-0 hover:bg-sand/40">
                <td className="px-4 py-3 font-mono text-[11.5px] text-teal font-semibold">{p.id}</td>
                <td className="px-4 py-3 font-semibold text-navy">{p.client}</td>
                <td className="px-4 py-3 text-[12.5px]">{p.type}</td>
                <td className="px-4 py-3 font-semibold">{formatTND(p.prime, 0)}</td>
                <td className="px-4 py-3"><Badge tone={POLICE_STATUS[p.statut].tone} dot>{POLICE_STATUS[p.statut].label}</Badge></td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-muted text-sm">Aucune police</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SinistreList({ list }: { list: Sinistre[] }) {
  return (
    <div className="bg-white rounded-panel border border-line flex flex-col">
      <div className="px-5 py-3.5 border-b border-line">
        <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2">
          <i className="fas fa-exclamation-triangle text-danger text-sm" /> Sinistres en cours
        </h3>
      </div>
      <div className="px-5 py-1.5 flex-1">
        {list.map((s) => (
          <div key={s.police + s.client} className="flex items-center gap-3 py-3 border-b border-line/60 last:border-0">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${s.color}18`, color: s.color }}>
              <i className="fas fa-exclamation-triangle text-[14px]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-navy text-[13.5px]">{s.client}</div>
              <div className="text-[12px] text-muted">{s.type} · {s.police} · {s.date}</div>
            </div>
            <div className="text-right">
              <div className="font-bold text-danger">{formatTND(s.montant, 0)}</div>
              <Badge tone={SINISTRE_STATUS[s.statut]} className="!text-[10px] mt-0.5">{s.statut}</Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
