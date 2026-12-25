import { useState } from "react";
import { KpiCard } from "../../components/ui/KpiCard";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { RESERVATIONS, RES_KPIS } from "./data";
import type { Reservation } from "./types";
import { ResTable } from "./components/ResTable";
import { AddResModal } from "./components/AddResModal";

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>(RESERVATIONS);
  const [filter, setFilter] = useState("all");
  const [addOpen, setAddOpen] = useState(false);

  useTopbarActions(
    <>
      <Button variant="secondary" size="sm"><i className="fas fa-download" /> Exporter</Button>
      <Button variant="primary" size="sm" onClick={() => setAddOpen(true)}>
        <i className="fas fa-plus" /> Réservation
      </Button>
    </>,
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {RES_KPIS.map((k) => (
          <KpiCard
            key={k.label}
            label={k.label}
            value={k.value}
            icon={k.icon}
            tone={k.color}
            trend={{ text: k.trend, direction: "down" in k && k.down ? "down" : "up" }}
          />
        ))}
      </div>

      <ResTable
        reservations={reservations}
        filter={filter}
        onFilterChange={setFilter}
      />

      <AddResModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreate={(r) => setReservations((prev) => [r, ...prev])}
      />
    </div>
  );
}
