import { useMemo, useState } from "react";
import { KpiCard } from "../../components/ui/KpiCard";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { PACKAGES, PKG_KPIS } from "./data";
import { PKG_TYPE_LABELS, type PkgType } from "./types";
import { PkgCard } from "./components/PkgCard";
import { CreatePkgModal } from "./components/CreatePkgModal";

const FILTERS: { key: string; label: string }[] = [
  { key: "all", label: "Tous (34)" },
  ...Object.entries(PKG_TYPE_LABELS).map(([k, v]) => ({ key: k, label: v })),
];

export default function PackagesPage() {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  useTopbarActions(
    <>
      <Button variant="secondary" size="sm"><i className="fas fa-copy" /> Dupliquer</Button>
      <Button variant="primary" size="sm" onClick={() => setOpen(true)}><i className="fas fa-plus" /> Créer un package</Button>
    </>,
  );

  const list = useMemo(() => {
    const q = search.toLowerCase();
    return PACKAGES.filter(
      (p) => (filter === "all" || p.type === (filter as PkgType)) && (p.nom + p.dest).toLowerCase().includes(q),
    );
  }, [filter, search]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {PKG_KPIS.map((k) => (
          <KpiCard key={k.label} label={k.label} value={k.value} icon={k.icon} tone={k.tone} />
        ))}
      </div>

      <div className="bg-white rounded-panel border border-line p-5">
        <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2 pb-4 border-b border-line">
          <i className="fas fa-box-open text-teal text-sm" /> Catalogue packages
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
          placeholder="Destination, type…"
          className="mb-4 w-full max-w-xs px-3 py-2 text-[13px] border-[1.5px] border-border rounded-lg focus:outline-none focus:border-teal"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {list.map((p) => (
            <PkgCard key={p.nom} p={p} />
          ))}
        </div>
      </div>

      <CreatePkgModal open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
