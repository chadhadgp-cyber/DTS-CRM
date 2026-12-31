import { useCallback, useEffect, useState } from "react";
import { KpiCard } from "../../components/ui/KpiCard";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Field, FormGrid, Input, Textarea } from "../../components/ui/Input";
import { useToast } from "../../components/ui/Toast";
import { createDestination, deleteDestination, fetchDestinations, updateDestination, type DestinationPayload } from "./api";
import type { Destination } from "./types";
import { DestCard } from "./components/DestCard";

const EMPTY: DestinationPayload = { name: "", country: "", best_season: "", min_duration_days: null, description: "" };

export default function DestinationsPage() {
  const toast = useToast();
  const [items, setItems] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<{ open: boolean; dest: Destination | null }>({ open: false, dest: null });
  const [form, setForm] = useState<DestinationPayload>(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async (q = "") => {
    setLoading(true);
    try {
      const res = await fetchDestinations({ search: q || undefined, per_page: 100 });
      setItems(res.data);
    } catch {
      toast.error("Erreur lors du chargement des destinations");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
    const t = setTimeout(() => load(search), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const kpis = [
    { label: "Destinations", value: String(items.length), icon: "fa-globe", tone: "blue" as const },
    { label: "Actives", value: String(items.filter((d) => d.is_active).length), icon: "fa-check-circle", tone: "teal" as const },
    { label: "Pays couverts", value: String(new Set(items.map((d) => d.country).filter(Boolean)).size), icon: "fa-flag", tone: "gold" as const },
    { label: "Packages liés", value: String(items.reduce((s, d) => s + (d.packages_count ?? 0), 0)), icon: "fa-box-open", tone: "rose" as const },
  ];

  useTopbarActions(
    <Button variant="primary" size="sm" onClick={() => { setForm(EMPTY); setModal({ open: true, dest: null }); }}>
      <i className="fas fa-plus" /> Destination
    </Button>,
  );

  const openEdit = (d: Destination) => {
    setForm({
      name: d.name,
      country: d.country ?? "",
      best_season: d.best_season ?? "",
      min_duration_days: d.min_duration_days,
      description: d.description ?? "",
      is_active: d.is_active,
    });
    setModal({ open: true, dest: d });
  };

  const save = async () => {
    if (!form.name?.trim()) {
      toast.error("Le nom est requis");
      return;
    }
    setSaving(true);
    try {
      if (modal.dest) {
        await updateDestination(modal.dest.id, form);
        toast.success("Destination mise à jour");
      } else {
        await createDestination(form);
        toast.success("Destination créée");
      }
      setModal({ open: false, dest: null });
      load(search);
    } catch {
      toast.error("Échec de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (d: Destination) => {
    if (!confirm(`Supprimer la destination « ${d.name} » ?`)) return;
    try {
      await deleteDestination(d.id);
      toast.success("Destination supprimée");
      load(search);
    } catch {
      toast.error("Suppression impossible (destination utilisée)");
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
        <div className="flex items-center justify-between pb-4 border-b border-line">
          <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2">
            <i className="fas fa-map-marked-alt text-teal text-sm" /> Catalogue destinations
          </h3>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher une destination…"
            className="px-3 py-1.5 text-[13px] border-[1.5px] border-border rounded-lg focus:outline-none focus:border-teal w-64"
          />
        </div>
        {loading ? (
          <div className="py-10 text-center text-muted text-sm">Chargement…</div>
        ) : items.length === 0 ? (
          <div className="py-10 text-center text-muted text-sm">Aucune destination. Créez la première !</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 pt-4">
            {items.map((d) => (
              <div key={d.id} className="relative group">
                <DestCard d={d} onEdit={openEdit} />
                <button
                  onClick={() => remove(d)}
                  title="Supprimer"
                  className="absolute top-2 left-2 w-7 h-7 rounded-lg bg-white/90 text-danger opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                >
                  <i className="fas fa-trash text-[11px]" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={modal.open}
        onClose={() => setModal({ open: false, dest: null })}
        title={modal.dest ? "Modifier la destination" : "Nouvelle destination"}
        size="md"
        footer={
          <div className="flex justify-end gap-2 w-full">
            <Button variant="secondary" onClick={() => setModal({ open: false, dest: null })}>Annuler</Button>
            <Button variant="primary" onClick={save} disabled={saving}>
              <i className="fas fa-save" /> {saving ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </div>
        }
      >
        <FormGrid>
          <Field label="Nom *" required><Input value={form.name ?? ""} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Dubaï" /></Field>
          <Field label="Pays"><Input value={form.country ?? ""} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))} placeholder="EAU" /></Field>
          <Field label="Meilleure saison"><Input value={form.best_season ?? ""} onChange={(e) => setForm((f) => ({ ...f, best_season: e.target.value }))} placeholder="Nov - Mars" /></Field>
          <Field label="Durée min. (jours)"><Input type="number" value={form.min_duration_days ?? ""} onChange={(e) => setForm((f) => ({ ...f, min_duration_days: e.target.value ? +e.target.value : null }))} /></Field>
          <Field label="Description" full><Textarea value={form.description ?? ""} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} /></Field>
          {modal.dest && (
            <Field label="Active">
              <label className="flex items-center gap-2 text-[13px]">
                <input type="checkbox" checked={form.is_active ?? true} onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))} />
                Destination visible
              </label>
            </Field>
          )}
        </FormGrid>
      </Modal>
    </div>
  );
}
