import { useEffect, useRef, useState } from "react";
import { cn } from "../../lib/utils";

export interface AppNotification {
  id: string | number;
  icon: string;
  /** Classes Tailwind pour la pastille icône, ex: "bg-[rgba(239,68,68,.1)] text-danger" */
  tone?: string;
  title: string;
  description?: string;
  time: string;
  read?: boolean;
}

/** Données fictives — à brancher sur le backend (Inertia props / API) */
export const MOCK_NOTIFICATIONS: AppNotification[] = [
  { id: 1, icon: "fa-passport", tone: "bg-[rgba(239,68,68,.1)] text-danger", title: "Visa urgent", description: "5 dossiers expirent dans moins de 7 jours", time: "Il y a 12 min", read: false },
  { id: 2, icon: "fa-plane-slash", tone: "bg-[rgba(240,165,0,.12)] text-gold-dark", title: "Vol retardé", description: "EK751 +85 min — informer les passagers", time: "Il y a 1h", read: false },
  { id: 3, icon: "fa-file-invoice-dollar", tone: "bg-[rgba(2,132,199,.1)] text-teal-dark", title: "Factures impayées", description: "3 factures en attente de règlement", time: "Il y a 3h", read: false },
  { id: 4, icon: "fa-star", tone: "bg-[rgba(247,37,133,.08)] text-rose", title: "Nouvel avis client", description: "Leila Bousbia a laissé un avis 5★", time: "Il y a 5h", read: true },
  { id: 5, icon: "fa-user-plus", tone: "bg-[rgba(5,150,105,.1)] text-success-dark", title: "Nouveau client", description: "Amira Ferchichi a été ajoutée", time: "Hier", read: true },
];

interface NotificationsProps {
  notifications?: AppNotification[];
}

export function Notifications({ notifications = MOCK_NOTIFICATIONS }: NotificationsProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-9 h-9 rounded-lg border border-line bg-white flex items-center justify-center text-muted text-sm transition-all hover:border-teal hover:text-teal cursor-pointer relative"
        aria-label="Notifications"
      >
        <i className="fas fa-bell" />
        {unread > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-gold border-2 border-white" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+10px)] w-[340px] bg-white rounded-xl border border-line shadow-elevated z-[200] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-line">
            <span className="text-[13.5px] font-bold text-navy">Notifications</span>
            {unread > 0 && (
              <span className="text-[11px] font-semibold text-teal">{unread} non lue{unread > 1 ? "s" : ""}</span>
            )}
          </div>
          <div className="max-h-[360px] overflow-y-auto">
            {notifications.length === 0 && (
              <div className="px-4 py-8 text-center text-[12.5px] text-muted">
                Aucune notification
              </div>
            )}
            {notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                className={cn(
                  "w-full flex gap-3 px-4 py-3 text-left border-b border-line last:border-0 hover:bg-sand transition-colors cursor-pointer bg-transparent border-x-0 border-t-0",
                  !n.read && "bg-[rgba(0,180,216,.03)]",
                )}
              >
                <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center text-[13px] flex-shrink-0", n.tone ?? "bg-sand text-muted")}>
                  <i className={cn("fas", n.icon)} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-navy truncate">{n.title}</span>
                    <span className="text-[10.5px] text-muted flex-shrink-0">{n.time}</span>
                  </div>
                  {n.description && (
                    <div className="text-[11.5px] text-muted mt-0.5 line-clamp-2">{n.description}</div>
                  )}
                </div>
                {!n.read && <span className="w-2 h-2 rounded-full bg-teal flex-shrink-0 mt-1.5" />}
              </button>
            ))}
          </div>
          <div className="px-4 py-2.5 border-t border-line text-center">
            <button
              type="button"
              className="text-[12px] font-semibold text-teal hover:text-navy bg-transparent border-none cursor-pointer"
            >
              Tout marquer comme lu
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
