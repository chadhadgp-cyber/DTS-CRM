import { useEffect, useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { apiFetch } from "../../lib/api";
import type { ApiUser } from "../../lib/types";
import { initials } from "../../lib/utils";

const ROLE_BADGE: Record<string, "gold" | "info" | "prospect" | "muted" | "pending"> = {
  superadmin: "gold",
  admin: "info",
  manager: "prospect",
  agent: "muted",
  readonly: "pending",
};

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 border-b border-line last:border-0">
      <span className="text-[12.5px] text-muted">{label}</span>
      <span className="text-[13px] font-medium text-ink text-right">{children}</span>
    </div>
  );
}

/**
 * Modale profil utilisateur — charge les données fraîches via GET /auth/me.
 */
export function UserProfileModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError(null);
    apiFetch<{ user: ApiUser }>("/auth/me")
      .then((res) => setUser(res.user))
      .catch((err) => setError(err instanceof Error ? err.message : "Erreur de chargement"))
      .finally(() => setLoading(false));
  }, [open]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Mon profil"
      icon="fa-id-card"
      size="sm"
      footer={<Button variant="secondary" onClick={onClose}>Fermer</Button>}
    >
      {loading ? (
        <div className="text-center py-8 text-muted text-[13px]">Chargement…</div>
      ) : error ? (
        <div className="text-center py-8 text-danger text-[13px]">{error}</div>
      ) : user ? (
        <>
          <div className="flex items-center gap-3 pb-4 mb-2 border-b border-line">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-teal to-gold flex items-center justify-center text-lg font-bold text-white">
              {initials(user.name)}
            </div>
            <div>
              <div className="font-display font-bold text-navy text-[15px]">{user.name}</div>
              <div className="text-[12px] text-muted">{user.email}</div>
            </div>
            <Badge tone={ROLE_BADGE[user.role] ?? "muted"} className="ml-auto">
              {user.role_label}
            </Badge>
          </div>

          <Row label="ID">#{user.id}</Row>
          <Row label="Nom">{user.name}</Row>
          <Row label="Email">{user.email}</Row>
          <Row label="Rôle">{user.role_label}</Row>
          <Row label="Agence">
            {user.agence ? `${user.agence.name} (${user.agence.code})` : "—"}
          </Row>
          <Row label="Membre depuis">
            {new Date(user.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
          </Row>
        </>
      ) : null}
    </Modal>
  );
}
