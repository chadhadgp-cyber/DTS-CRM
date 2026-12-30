import { useCallback, useEffect, useRef, useState } from "react";
import { KpiCard } from "../../components/ui/KpiCard";
import { Panel } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input, Select } from "../../components/ui/Input";
import { FilterPills } from "../../components/ui/FilterPills";
import { useToast } from "../../components/ui/Toast";
import { CLIENT_STATUSES, FILTER_PILLS } from "./data";
import type { Client, ClientFilter } from "./types";
import { fetchClients, fetchClientStats, type ClientStats } from "./api";
import { ClientsTable } from "./components/ClientsTable";
import { ClientDrawer } from "./components/ClientDrawer";
import { AddClientModal } from "./components/AddClientModal";
import { ImportWizard } from "./components/ImportWizard";
import { useTopbarActions } from "../../components/layout/topbarContext";
import type { Paginated } from "../../lib/types";

const PER_PAGE = 10;

function exportClientsCsv(rows: Client[]) {
  const header = "Prénom,Nom,Email,Téléphone,Ville,Destination,Voyages,Total dépensé,Note,Statut";
  const lines = rows.map((c) =>
    [c.prenom, c.nom, c.email ?? "", c.tel ?? "", c.ville ?? "", c.dest ?? "", c.voyages, c.total, c.note, c.statut]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(","),
  );
  const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "clients-dtscrm.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [pagination, setPagination] = useState<Paginated<Client> | null>(null);
  const [stats, setStats] = useState<ClientStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [pill, setPill] = useState<ClientFilter>("all");
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<Client | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const toast = useToast();
  const searchTimer = useRef<number | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce recherche
  useEffect(() => {
    if (searchTimer.current) window.clearTimeout(searchTimer.current);
    searchTimer.current = window.setTimeout(() => setDebouncedSearch(search), 350);
    return () => {
      if (searchTimer.current) window.clearTimeout(searchTimer.current);
    };
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [res, st] = await Promise.all([
        fetchClients({
          search: debouncedSearch || undefined,
          status: status || undefined,
          pill: pill === "all" ? undefined : pill,
          page,
          per_page: PER_PAGE,
        }),
        fetchClientStats(),
      ]);
      setClients(res.data);
      setPagination(res);
      setStats(st);
    } catch {
      toast.error("Impossible de charger les clients");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, pill, page, toast]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, pill]);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = () => load();

  const addClient = async () => {
    await refresh();
  };

  const handleExport = async () => {
    try {
      const res = await fetchClients({
        search: debouncedSearch || undefined,
        status: status || undefined,
        pill: pill === "all" ? undefined : pill,
        per_page: 500,
      });
      exportClientsCsv(res.data);
      toast.success("Export CSV généré");
    } catch {
      toast.error("Échec de l'export");
    }
  };

  const kpis = stats
    ? [
        { label: "Total clients", value: String(stats.total), icon: "fa-users", tone: "blue" as const, trend: undefined },
        { label: "Clients VIP", value: String(stats.vip), icon: "fa-star", tone: "teal" as const, trend: undefined },
        { label: "Nouveaux ce mois", value: String(stats.new_this_month), icon: "fa-user-plus", tone: "gold" as const, trend: undefined },
        { label: "Taux de fidélité", value: `${stats.loyalty_rate}%`, icon: "fa-heart", tone: "rose" as const, trend: undefined },
      ]
    : [];

  // Actions dans la topbar (comme le prototype)
  useTopbarActions(
    <div className="hidden sm:flex items-center gap-2">
      <Button variant="secondary" size="sm" icon="fa-download" onClick={handleExport}>
        Exporter
      </Button>
      <Button
        variant="secondary"
        size="sm"
        icon="fa-file-import"
        className="!border-teal !text-teal"
        onClick={() => setImportOpen(true)}
      >
        Importer base
      </Button>
      <Button size="sm" icon="fa-plus" onClick={() => setAddOpen(true)}>
        Nouveau client
      </Button>
    </div>,
  );

  return (
    <>
      {/* KPIs */}
      {kpis.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
          {kpis.map((k) => (
            <KpiCard
              key={k.label}
              label={k.label}
              value={k.value}
              icon={k.icon}
              tone={k.tone}
              trend={k.trend}
            />
          ))}
        </div>
      )}

      {/* Table */}
      <Panel
        title="Liste des clients"
        icon="fa-list"
        action={
          <div className="flex gap-2 items-center">
            <div className="w-[220px]">
              <Input
                placeholder="Rechercher…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="!py-1.5 !text-xs"
              />
            </div>
            <div className="w-[160px]">
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="!py-1.5 !px-2.5 !text-xs"
              >
                <option value="">Tous les statuts</option>
                {CLIENT_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </Select>
            </div>
          </div>
        }
        flush
      >
        <div className="px-5 py-3.5 border-b border-line">
          <FilterPills
            options={FILTER_PILLS.map((f) => ({
              ...f,
              label: f.label === "Tous" ? `Tous (${pagination?.total ?? 0})` : f.label,
            }))}
            value={pill}
            onChange={(k) => setPill(k as ClientFilter)}
          />
        </div>
        <ClientsTable
          clients={clients}
          loading={loading}
          pagination={pagination}
          onPageChange={setPage}
          onOpenDetail={setDetail}
        />
      </Panel>

      <ClientDrawer client={detail} onClose={() => setDetail(null)} onUpdated={refresh} />
      <AddClientModal open={addOpen} onClose={() => setAddOpen(false)} onCreated={addClient} />
      <ImportWizard open={importOpen} onClose={() => setImportOpen(false)} onDone={refresh} />
    </>
  );
}
