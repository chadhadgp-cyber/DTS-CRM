import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Stars } from "../../../components/ui/Stars";
import { Textarea } from "../../../components/ui/Input";
import { Avatar } from "../../../components/ui/Avatar";
import { formatTND } from "../../../lib/format";
import { useToast } from "../../../components/ui/Toast";
import { statusTone } from "../data";
import { updateClient } from "../api";
import type { Client } from "../types";

interface ClientDrawerProps {
  client: Client | null;
  onClose: () => void;
  onUpdated?: () => void;
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-sand last:border-0">
      <span className="text-[12.5px] text-muted">{label}</span>
      <span className="text-[13px] font-semibold text-navy">{value}</span>
    </div>
  );
}

export function ClientDrawer({ client, onClose, onUpdated }: ClientDrawerProps) {
  const navigate = useNavigate();
  const toast = useToast();
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!client) return;
    setNote(client.notes ?? "");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [client, onClose]);

  if (!client) return null;
  const fullName = client.name;

  const saveNote = async () => {
    setSaving(true);
    try {
      await updateClient(client.id, { notes: note });
      toast.success("Note sauvegardée");
      onUpdated?.();
    } catch {
      toast.error("Échec de la sauvegarde");
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 bg-[rgba(15,43,76,.4)] z-[200] flex justify-end backdrop-blur-[2px]"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-[440px] bg-white h-full overflow-y-auto shadow-elevated">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-line relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-6 border-none bg-sand rounded-lg px-3 py-1.5 text-[13px] text-muted cursor-pointer hover:text-navy"
          >
            <i className="fas fa-times" /> Fermer
          </button>
          <div className="mb-3">
            <Avatar name={fullName} size="lg" className="!w-[60px] !h-[60px] !text-[22px]" />
          </div>
          <div className="font-display text-xl font-bold text-navy">{fullName}</div>
          <div className="text-[13px] text-muted mt-0.5">
            <i className="fas fa-map-marker-alt" /> {client.ville ?? "—"}
            <span className="mx-2">·</span>
            <i className="fas fa-envelope" /> {client.email ?? "—"}
          </div>
          {client.agent && (
            <div className="text-[12px] text-muted mt-1">
              <i className="fas fa-user-tie" /> Agent : {client.agent.name}
            </div>
          )}
          <div className="mt-2">
            <Badge tone={statusTone(client.statut)}>{client.statut}</Badge>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 px-6 py-4">
          <Button variant="secondary" icon="fa-phone" className="flex-1" disabled={!client.tel} onClick={() => toast.info(`Appel vers ${client.tel}`)}>
            Appeler
          </Button>
          <Button variant="secondary" icon="fa-envelope" className="flex-1" disabled={!client.email} onClick={() => toast.info(`Email à ${client.email}`)}>
            Email
          </Button>
          <Button
            icon="fa-plane"
            className="flex-1"
            onClick={() => {
              onClose();
              navigate("/devis");
            }}
          >
            Nouveau devis
          </Button>
        </div>

        {/* Infos */}
        <div className="px-6 py-4 border-b border-line">
          <div className="text-[11px] font-bold uppercase tracking-[0.8px] text-muted mb-2">Informations</div>
          <InfoRow label="Téléphone" value={client.tel ?? "—"} />
          <InfoRow label="Email" value={client.email ?? "—"} />
          <InfoRow label="Ville" value={client.ville ?? "—"} />
          <InfoRow label="Pays" value={client.country ?? "—"} />
          <InfoRow label="Type" value={client.client_type === "company" ? `Entreprise${client.company_name ? ` — ${client.company_name}` : ""}` : "Particulier"} />
          <InfoRow label="Destination favorite" value={client.dest ? `✈️ ${client.dest}` : "—"} />
          <InfoRow label="Source" value={client.source ?? client.utm_source ?? "—"} />
          <InfoRow label="Nombre de voyages" value={`${client.voyages} voyages`} />
          <InfoRow label="Total dépensé" value={<span className="text-teal">{formatTND(client.total, 0)}</span>} />
          {client.satisfaction !== null && (
            <InfoRow label="Satisfaction" value={<span className="inline-flex items-center gap-1.5"><Stars value={client.satisfaction} size="sm" /><span className="text-[11px] text-muted">({client.satisfaction.toFixed(1)})</span></span>} />
          )}
          <InfoRow label="Dernier contact" value={client.date} />
        </div>

        {/* Voyages — alimenté par le module Réservations (phase 1, étape 4) */}
        <div className="px-6 py-4 border-b border-line">
          <div className="text-[11px] font-bold uppercase tracking-[0.8px] text-muted mb-3">Historique voyages</div>
          {client.voyages === 0 ? (
            <div className="text-[12.5px] text-muted bg-sand rounded-lg p-3">
              Aucun voyage pour le moment. L'historique apparaîtra avec les réservations.
            </div>
          ) : (
            <div className="text-[12.5px] text-muted bg-sand rounded-lg p-3">
              {client.voyages} voyage(s) — détail disponible dans le module Réservations.
            </div>
          )}
        </div>

        {/* Notes */}
        <div className="px-6 py-4">
          <div className="text-[11px] font-bold uppercase tracking-[0.8px] text-muted mb-2">Notes</div>
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ajouter une note…"
            className="min-h-20"
          />
          <Button size="sm" icon="fa-save" className="mt-2 !text-xs" disabled={saving} onClick={saveNote}>
            Sauvegarder
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
