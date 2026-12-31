import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "../../../components/ui/Badge";
import { DataTable, type DataTableProps } from "../../../components/ui/DataTable";
import { Button } from "../../../components/ui/Button";
import { Stars } from "../../../components/ui/Stars";
import { Avatar } from "../../../components/ui/Avatar";
import { formatTND } from "../../../lib/format";
import { useToast } from "../../../components/ui/Toast";
import { statusTone } from "../data";
import type { Client } from "../types";
import type { Paginated } from "../../../lib/types";

type Column<T> = DataTableProps<T>["columns"][number];

/** Normalise un numéro pour wa.me : chiffres uniquement, +216 par défaut (Tunisie) */
function whatsappUrl(phone: string | null): string | null {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = `216${digits.slice(1)}`;
  if (!digits.startsWith("216") && digits.length === 8) digits = `216${digits}`;
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}`;
}

interface ClientsTableProps {
  clients: Client[];
  loading?: boolean;
  pagination: Paginated<Client> | null;
  onPageChange: (page: number) => void;
  onOpenDetail: (client: Client) => void;
}

export function ClientsTable({ clients, loading, pagination, onPageChange, onOpenDetail }: ClientsTableProps) {
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const navigate = useNavigate();
  const toast = useToast();

  const currentPage = pagination?.current_page ?? 1;
  const lastPage = pagination?.last_page ?? 1;
  const total = pagination?.total ?? 0;
  const from = pagination?.from ?? 0;
  const to = pagination?.to ?? 0;

  const columns = useMemo<Column<Client>[]>(
    () => [
      {
        key: "client",
        header: "Client",
        render: (c) => (
          <div className="flex items-center gap-2.5">
            <Avatar name={c.name} size="md" className="!rounded-full" />
            <div>
              <div className="text-sm font-semibold text-navy">{c.name}</div>
              <div className="text-xs text-muted">{c.ville ?? "—"}</div>
            </div>
          </div>
        ),
      },
      {
        key: "contact",
        header: "Contact",
        render: (c) => (
          <div>
            <div className="text-xs text-muted">{c.email ?? "—"}</div>
            <div className="text-xs text-muted">{c.tel ?? "—"}</div>
          </div>
        ),
      },
      {
        key: "dest",
        header: "Destination favorite",
        render: (c) => (
          <span className="text-[13px]">
            <i className="fas fa-map-marker-alt text-gold text-[11px] mr-1" />
            {c.dest ?? "—"}
          </span>
        ),
      },
      { key: "voyages", header: "Voyages", render: (c) => <span className="font-semibold text-center block">{c.voyages}</span>, align: "center" },
      {
        key: "total",
        header: "Total dépensé",
        render: (c) => <span className="font-bold text-navy">{formatTND(c.total, 0)}</span>,
      },
      {
        key: "note",
        header: "Satisfaction",
        render: (c) =>
          c.satisfaction ? (
            <span className="inline-flex items-center gap-1.5">
              <Stars value={c.satisfaction} size="sm" />
              <span className="text-[11px] text-muted">({c.satisfaction.toFixed(1)})</span>
            </span>
          ) : (
            <span className="text-xs text-muted">—</span>
          ),
      },
      {
        key: "statut",
        header: "Statut",
        render: (c) => <Badge tone={statusTone(c.statut)}>{c.statut}</Badge>,
      },
      {
        key: "actions",
        header: "Actions",
        render: (c) => (
          <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
            <Button
              variant="secondary"
              size="sm"
              icon="fa-phone"
              className="!px-0 w-[30px] h-[30px] !rounded-lg"
              title="Appeler"
              disabled={!whatsappUrl(c.tel)}
              onClick={() => {
                const url = whatsappUrl(c.tel);
                if (url) window.open(url, "_blank", "noopener,noreferrer");
              }}
            />
            <Button
              variant="secondary"
              size="sm"
              icon="fa-envelope"
              className="!px-0 w-[30px] h-[30px] !rounded-lg"
              title="Email"
              disabled={!c.email}
              onClick={() => {
                if (c.email) window.location.href = `mailto:${c.email}`;
              }}
            />
            <Button
              variant="secondary"
              size="sm"
              icon="fa-file-alt"
              className="!px-0 w-[30px] h-[30px] !rounded-lg"
              title="Devis"
              onClick={() => navigate("/devis")}
            />
          </div>
        ),
      },
    ],
    [navigate, toast],
  );

  return (
    <DataTable
      columns={columns}
      rows={clients}
      rowKey={(c) => c.id}
      onRowClick={onOpenDetail}
      selectable
      selected={selected}
      onSelectionChange={(s) =>
        setSelected(new Set([...s].filter((k): k is number => typeof k === "number")))
      }
      emptyMessage={loading ? "Chargement…" : "Aucun client trouvé"}
      footer={
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-line">
          <span className="text-[12.5px] text-muted">
            Affichage {from}–{to} sur {total} client{total > 1 ? "s" : ""}
          </span>
          <div className="flex gap-1">
            <Button
              variant="secondary"
              size="sm"
              icon="fa-chevron-left"
              className="!px-2.5"
              disabled={currentPage <= 1 || loading}
              onClick={() => onPageChange(currentPage - 1)}
            />
            {Array.from({ length: Math.min(lastPage, 7) }, (_, i) => {
              // Fenêtre de pages autour de la page courante
              const start = Math.max(1, Math.min(currentPage - 3, lastPage - 6));
              return start + i;
            }).map((p) => (
              <Button
                key={p}
                variant="secondary"
                size="sm"
                className={p === currentPage ? "!bg-navy !text-white !border-navy" : "!px-2.5"}
                onClick={() => onPageChange(p)}
              >
                {p}
              </Button>
            ))}
            <Button
              variant="secondary"
              size="sm"
              icon="fa-chevron-right"
              className="!px-2.5"
              disabled={currentPage >= lastPage || loading}
              onClick={() => onPageChange(currentPage + 1)}
            />
          </div>
        </div>
      }
    />
  );
}
