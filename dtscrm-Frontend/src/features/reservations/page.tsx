import { useCallback, useEffect, useState } from "react";
import { KpiCard } from "../../components/ui/KpiCard";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/ui/Toast";
import { formatTND } from "../../lib/format";
import { fetchReservations, fetchReservationStats, type ReservationStats } from "./api";
import type { Reservation } from "./types";
import { ResTable } from "./components/ResTable";
import { AddResModal } from "./components/AddResModal";
import { ResDetailModal } from "./components/ResDetailModal";
import { PaymentModal } from "../payments/components/PaymentModal";

export default function ReservationsPage() {
  const toast = useToast();
  const [items, setItems] = useState<Reservation[]>([]);
  const [stats, setStats] = useState<ReservationStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [addOpen, setAddOpen] = useState(false);
  const [detail, setDetail] = useState<Reservation | null>(null);
  const [payTarget, setPayTarget] = useState<Reservation | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [res, st] = await Promise.all([
        fetchReservations({ per_page: 100 }),
        fetchReservationStats().catch(() => null),
      ]);
      setItems(res.data);
      setStats(st);
    } catch {
      toast.error("Erreur lors du chargement des réservations");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const kpis = [
    { label: "Réservations", value: String(stats?.total ?? items.length), icon: "fa-plane-departure", tone: "blue" as const },
    { label: "À venir", value: String(stats?.upcoming ?? 0), icon: "fa-calendar-check", tone: "teal" as const },
    { label: "Montant total", value: formatTND(stats?.total_amount ?? 0, 0), icon: "fa-coins", tone: "gold" as const },
    { label: "Encaissé", value: formatTND(stats?.total_paid ?? 0, 0), icon: "fa-money-bill-wave", tone: "rose" as const },
  ];

  useTopbarActions(
    <Button variant="primary" size="sm" onClick={() => setAddOpen(true)}>
      <i className="fas fa-plus" /> Réservation
    </Button>,
  );

  const openPay = (r: Reservation) => {
    setDetail(null);
    setPayTarget(r);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <KpiCard key={k.label} label={k.label} value={k.value} icon={k.icon} tone={k.tone} />
        ))}
      </div>

      {loading ? (
        <div className="bg-white rounded-panel border border-line py-10 text-center text-muted text-sm">Chargement…</div>
      ) : (
        <ResTable
          reservations={items}
          filter={filter}
          onFilterChange={setFilter}
          onView={setDetail}
          onPay={openPay}
        />
      )}

      <AddResModal open={addOpen} onClose={() => setAddOpen(false)} onCreated={load} />

      <ResDetailModal
        reservation={detail}
        onClose={() => setDetail(null)}
        onChanged={load}
        onPay={openPay}
      />

      {payTarget && (
        <PaymentModal
          open
          payableType="reservation"
          payableId={payTarget.id}
          remaining={payTarget.remaining}
          payableLabel={payTarget.number}
          onClose={() => setPayTarget(null)}
          onSaved={load}
        />
      )}
    </div>
  );
}
