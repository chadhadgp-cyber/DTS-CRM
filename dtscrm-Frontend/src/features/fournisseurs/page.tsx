import { useMemo, useState } from "react";
import { KpiCard } from "../../components/ui/KpiCard";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { FOURNISSEURS, FOUR_KPIS } from "./data";
import { FOUR_TYPE_LABELS, type FournType } from "./types";
import { FournisseurCard } from "./components/FournisseurCard";
import { AddFournisseurModal } from "./components/AddFournisseurModal";

const FILTERS = [
  { key: "all", label: "Tous (47)" },
  ...Object.entries(FOUR_TYPE_LABELS).map(([k, v], i) => ({
    key: k,
    label: `${v} (${[18, 8, 7, 9, 5][i]})`,
  })),
];

export default function FournisseursPage() {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  useTopbarActions(
    <>
      <Button variant="secondary" size="sm"><i className="fas fa-download" /> Exporter</Button>
      <Button variant="primary" size="sm" onClick={() => setOpen(true)}><i className="fas fa-plus" /> Ajouter</Button>
    </>,
  );

  const list = useMemo(() => {
    const q = search.toLowerCase();
    return FOURNISSEURS.filter(
      (f) => (filter === "all" || f.type === (filter as FournType)) && (f.nom + f.dest).toLowerCase().includes(q),
    );
  }, [filter, search]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {FOUR_KPIS.map((k) => (
          <KpiCard key={k.label} label={k.label} value={k.value} icon={k.icon} tone={k.tone} />
        ))}
      </div>

      <div className="bg-white rounded-panel border border-line p-5">
        <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2 pb-4 border-b border-line">
          <i className="fas fa-th text-teal text-sm" /> Catalogue fournisseurs
        </h3>
        <div className="flex flex-wrap gap-2 py-4">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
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
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Nom, type, destination…"
          className="mb-4 w-full max-w-xs px-3 py-2 text-[13px] border-[1.5px] border-border rounded-lg focus:outline-none focus:border-teal"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {list.map((f) => (
            <FournisseurCard key={f.nom} f={f} />
          ))}
        </div>
      </div>

      <AddFournisseurModal open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
