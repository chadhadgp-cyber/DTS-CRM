import { useMemo, useState } from "react";
import { KpiCard } from "../../components/ui/KpiCard";
import { Panel } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input, Select } from "../../components/ui/Input";
import { FilterPills } from "../../components/ui/FilterPills";
import { useToast } from "../../components/ui/Toast";
import { CLIENTS, CLIENT_STATUSES, FILTER_PILLS, filterClients, type ClientFilter } from "./data";
import type { Client } from "./types";
import { ClientsTable } from "./components/ClientsTable";
import { ClientDrawer } from "./components/ClientDrawer";
import { AddClientModal } from "./components/AddClientModal";
import { ImportWizard } from "./components/ImportWizard";
import { useTopbarActions } from "../../components/layout/topbarContext";

const KPIS = [
  { label: "Total clients", value: "248", icon: "fa-users", tone: "blue" as const, trend: { text: "+14%", direction: "up" as const } },
  { label: "Clients VIP", value: "42", icon: "fa-star", tone: "teal" as const, trend: { text: "+6", direction: "up" as const } },
  { label: "Nouveaux ce mois", value: "29", icon: "fa-user-plus", tone: "gold" as const, trend: { text: "+18%", direction: "up" as const } },
  { label: "Taux de fidélité", value: "84%", icon: "fa-heart", tone: "rose" as const, trend: { text: "+3%", direction: "up" as const } },
];

function exportClientsCsv(rows: Client[]) {
  const header = "Prénom,Nom,Email,Téléphone,Ville,Destination,Voyages,Total dépensé,Note,Statut";
  const lines = rows.map((c) =>
    [c.prenom, c.nom, c.email, c.tel, c.ville, c.dest, c.voyages, c.total, c.note, c.statut]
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
  const [clients, setClients] = useState<Client[]>(CLIENTS);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [pill, setPill] = useState<ClientFilter>("all");
  const [detail, setDetail] = useState<Client | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const toast = useToast();

  const filtered = useMemo(
    () => filterClients(clients, search, status, pill),
    [clients, search, status, pill],
  );

  const addClient = (client: Client) => setClients((prev) => [client, ...prev]);

  // Actions dans la topbar (comme le prototype)
  useTopbarActions(
    <div className="hidden sm:flex items-center gap-2">
      <Button
        variant="secondary"
        size="sm"
        icon="fa-download"
        onClick={() => {
          exportClientsCsv(filtered);
          toast.success("Export CSV généré");
        }}
      >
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
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        {KPIS.map((k) => (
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
                  <option key={s} value={s}>{s}</option>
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
              label: f.label === "Tous" ? `Tous (${clients.length})` : f.label,
            }))}
            value={pill}
            onChange={(k) => setPill(k as ClientFilter)}
          />
        </div>
        <ClientsTable clients={filtered} onOpenDetail={setDetail} />
      </Panel>

      <ClientDrawer client={detail} onClose={() => setDetail(null)} />
      <AddClientModal open={addOpen} onClose={() => setAddOpen(false)} onCreate={addClient} />
      <ImportWizard open={importOpen} onClose={() => setImportOpen(false)} />
    </>
  );
}
