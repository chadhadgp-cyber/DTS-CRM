import { useCallback, useEffect, useMemo, useState } from "react";
import { KpiCard } from "../../components/ui/KpiCard";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/ui/Toast";
import { formatTND } from "../../lib/format";
import { fetchPackages, deletePackage } from "./api";
import type { TravelPackage } from "./types";
import { PkgCard } from "./components/PkgCard";
import { CreatePkgModal } from "./components/CreatePkgModal";
import { fetchDestinations } from "../destinations/api";
import type { Destination } from "../destinations/types";

export default function PackagesPage() {
  const toast = useToast();
  const [items, setItems] = useState<TravelPackage[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<{ open: boolean; pkg: TravelPackage | null }>({ open: false, pkg: null });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchPackages({ per_page: 100 });
      setItems(res.data);
    } catch {
      toast.error("Erreur lors du chargement des packages");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
    fetchDestinations({ per_page: 100 }).then((r) => setDestinations(r.data)).catch(() => {});
  }, [load]);

  const kpis = useMemo(() => {
    const actifs = items.filter((p) => p.is_active);
    const avgSale = actifs.length ? actifs.reduce((s, p) => s + p.price_sale, 0) / actifs.length : 0;
    const margins = actifs.filter((p) => p.margin_percent !== null).map((p) => p.margin_percent!);
    const avgMargin = margins.length ? margins.reduce((a, b) => a + b, 0) / margins.length : 0;
    return [
      { label: "Packages", value: String(items.length), icon: "fa-box-open", tone: "blue" as const },
      { label: "Actifs", value: String(actifs.length), icon: "fa-check-circle", tone: "teal" as const },
      { label: "Prix de vente moyen", value: formatTND(avgSale, 0), icon: "fa-tag", tone: "gold" as const },
      { label: "Marge moyenne", value: `${avgMargin.toFixed(0)}%`, icon: "fa-chart-line", tone: "rose" as const },
    ];
  }, [items]);

  const list = useMemo(() => {
    const q = search.toLowerCase();
    return items.filter(
      (p) =>
        (filter === "all" || String(p.destination_id) === filter) &&
        (p.name + (p.destination?.name ?? "")).toLowerCase().includes(q),
    );
  }, [items, filter, search]);

  useTopbarActions(
    <Button variant="primary" size="sm" onClick={() => setModal({ open: true, pkg: null })}>
      <i className="fas fa-plus" /> Créer un package
    </Button>,
  );

  const remove = async (p: TravelPackage) => {
    if (!confirm(`Supprimer le package « ${p.name} » ?`)) return;
    try {
      await deletePackage(p.id);
      toast.success("Package supprimé");
      load();
    } catch {
      toast.error("Suppression impossible (package lié à des réservations)");
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <KpiCard key={k.label} label={k.label} value={k.value} icon={k.icon} tone={k.tone} />
        ))}
      </div>

      <div className="bg-white rounded-panel border border-line p-5">
        <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2 pb-4 border-b border-line">
          <i className="fas fa-box-open text-teal text-sm" /> Catalogue packages
        </h3>
        <div className="flex flex-wrap gap-2 py-4 items-center">
          <button
            onClick={() => setFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-[12.5px] font-semibold transition-colors border ${
              filter === "all" ? "bg-navy text-white border-navy" : "bg-white text-muted border-border hover:border-teal hover:text-teal"
            }`}
          >
            Tous ({items.length})
          </button>
          {destinations.map((d) => (
            <button
              key={d.id}
              onClick={() => setFilter(String(d.id))}
              className={`px-3 py-1.5 rounded-lg text-[12.5px] font-semibold transition-colors border ${
                filter === String(d.id) ? "bg-navy text-white border-navy" : "bg-white text-muted border-border hover:border-teal hover:text-teal"
              }`}
            >
              {d.name}
            </button>
          ))}
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nom, destination…"
            className="ml-auto px-3 py-1.5 text-[13px] border-[1.5px] border-border rounded-lg focus:outline-none focus:border-teal w-64"
          />
        </div>
        {loading ? (
          <div className="py-10 text-center text-muted text-sm">Chargement…</div>
        ) : list.length === 0 ? (
          <div className="py-10 text-center text-muted text-sm">Aucun package. Créez le premier !</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {list.map((p) => (
              <PkgCard key={p.id} p={p} onEdit={(x) => setModal({ open: true, pkg: x })} onDelete={remove} />
            ))}
          </div>
        )}
      </div>

      <CreatePkgModal
        open={modal.open}
        pkg={modal.pkg}
        onClose={() => setModal({ open: false, pkg: null })}
        onSaved={load}
      />
    </div>
  );
}
