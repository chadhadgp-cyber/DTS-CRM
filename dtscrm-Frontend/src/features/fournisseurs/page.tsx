import { useCallback, useEffect, useMemo, useState } from "react";
import { KpiCard } from "../../components/ui/KpiCard";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/ui/Toast";
import { fetchSuppliers, deleteSupplier, SUPPLIER_TYPE_LABELS, type SupplierType } from "./api";
import type { Fournisseur } from "./types";
import { FournisseurCard } from "./components/FournisseurCard";
import { AddFournisseurModal } from "./components/AddFournisseurModal";

export default function FournisseursPage() {
  const toast = useToast();
  const [items, setItems] = useState<Fournisseur[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<{ open: boolean; supplier: Fournisseur | null }>({ open: false, supplier: null });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchSuppliers({ per_page: 100 });
      setItems(res.data);
    } catch {
      toast.error("Erreur lors du chargement des fournisseurs");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    items.forEach((f) => { counts[f.type] = (counts[f.type] ?? 0) + 1; });
    return counts;
  }, [items]);

  const kpis = [
    { label: "Fournisseurs", value: String(items.length), icon: "fa-handshake", tone: "blue" as const },
    { label: "Actifs", value: String(items.filter((f) => f.is_active).length), icon: "fa-check-circle", tone: "teal" as const },
    { label: "Types couverts", value: String(new Set(items.map((f) => f.type)).size), icon: "fa-th", tone: "gold" as const },
    { label: "Packages liés", value: String(items.reduce((s, f) => s + (f.packages_count ?? 0), 0)), icon: "fa-box-open", tone: "rose" as const },
  ];

  const list = useMemo(() => {
    const q = search.toLowerCase();
    return items.filter(
      (f) => (filter === "all" || f.type === filter) && (f.name + (f.country ?? "")).toLowerCase().includes(q),
    );
  }, [items, filter, search]);

  useTopbarActions(
    <Button variant="primary" size="sm" onClick={() => setModal({ open: true, supplier: null })}>
      <i className="fas fa-plus" /> Ajouter
    </Button>,
  );

  const remove = async (f: Fournisseur) => {
    if (!confirm(`Supprimer le fournisseur « ${f.name} » ?`)) return;
    try {
      await deleteSupplier(f.id);
      toast.success("Fournisseur supprimé");
      load();
    } catch {
      toast.error("Suppression impossible (fournisseur lié à des packages)");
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
          <i className="fas fa-th text-teal text-sm" /> Catalogue fournisseurs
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
          {(Object.keys(SUPPLIER_TYPE_LABELS) as SupplierType[]).map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-3 py-1.5 rounded-lg text-[12.5px] font-semibold transition-colors border ${
                filter === t ? "bg-navy text-white border-navy" : "bg-white text-muted border-border hover:border-teal hover:text-teal"
              }`}
            >
              {SUPPLIER_TYPE_LABELS[t]} ({typeCounts[t] ?? 0})
            </button>
          ))}
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nom, pays…"
            className="ml-auto px-3 py-1.5 text-[13px] border-[1.5px] border-border rounded-lg focus:outline-none focus:border-teal w-64"
          />
        </div>
        {loading ? (
          <div className="py-10 text-center text-muted text-sm">Chargement…</div>
        ) : list.length === 0 ? (
          <div className="py-10 text-center text-muted text-sm">Aucun fournisseur. Ajoutez le premier !</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {list.map((f) => (
              <FournisseurCard key={f.id} f={f} onEdit={(x) => setModal({ open: true, supplier: x })} onDelete={remove} />
            ))}
          </div>
        )}
      </div>

      <AddFournisseurModal
        open={modal.open}
        supplier={modal.supplier}
        onClose={() => setModal({ open: false, supplier: null })}
        onSaved={load}
      />
    </div>
  );
}
