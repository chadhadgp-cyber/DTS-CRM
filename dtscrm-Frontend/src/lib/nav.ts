import type { UserRole } from "./types";

export interface NavAction {
  label: string;
  icon: string;
}

export interface NavItem {
  to: string;
  label: string;
  /** Titre affiché dans la topbar (souvent plus long que le label sidebar) */
  title?: string;
  icon: string;
  badge?: number;
  badgeTone?: "gold" | "red";
  action?: NavAction;
  /** Rôles autorisés à voir cet item (tous les rôles si absent) */
  roles?: UserRole[];
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    label: "Principal",
    items: [
      { to: "/", label: "Tableau de bord", title: "Tableau de bord", icon: "fa-th-large", action: { label: "Nouveau client", icon: "fa-plus" } },
      { to: "/clients", label: "Clients", title: "Clients", icon: "fa-users", badge: 248, action: { label: "Nouveau client", icon: "fa-plus" } },
      { to: "/pipeline", label: "Pipeline", title: "Pipeline des ventes", icon: "fa-chart-line", badge: 12, action: { label: "Opportunité", icon: "fa-plus" } },
      { to: "/reservations", label: "Réservations", title: "Réservations", icon: "fa-plane-departure", action: { label: "Réservation", icon: "fa-plus" } },
      { to: "/destinations", label: "Destinations", title: "Destinations", icon: "fa-map-marked-alt", action: { label: "Destination", icon: "fa-plus" } },
    ],
  },
  {
    label: "Opérations",
    items: [
      { to: "/devis", label: "Devis & Factures", title: "Devis & Factures", icon: "fa-file-invoice-dollar", action: { label: "Nouveau devis", icon: "fa-plus" } },
      { to: "/packages", label: "Packages voyages", title: "Packages & Offres voyages", icon: "fa-box-open", action: { label: "Créer un package", icon: "fa-plus" } },
      { to: "/fournisseurs", label: "Fournisseurs", title: "Fournisseurs & Partenaires", icon: "fa-handshake", action: { label: "Ajouter", icon: "fa-plus" } },
      { to: "/visa", label: "Visa & Documents", title: "Visa & Documents voyageurs", icon: "fa-passport", badge: 5, badgeTone: "red", action: { label: "Nouvelle demande", icon: "fa-plus" } },
      { to: "/groupes", label: "Groupes & Événements", title: "Groupes & Événements", icon: "fa-users-cog", action: { label: "Nouveau groupe", icon: "fa-plus" } },
      { to: "/operationnel", label: "Centre opérationnel", title: "Centre opérationnel", icon: "fa-satellite-dish", action: { label: "Actualiser", icon: "fa-sync-alt" } },
      { to: "/assurances", label: "Assurances", title: "Assurances voyages", icon: "fa-shield-alt" },
      { to: "/remboursements", label: "Remboursements", title: "Annulations & Remboursements", icon: "fa-undo", badge: 6, action: { label: "Nouvelle demande", icon: "fa-plus" } },
      { to: "/calendrier", label: "Calendrier", title: "Calendrier", icon: "fa-calendar-alt", action: { label: "Nouvel événement", icon: "fa-plus" } },
      { to: "/campagnes", label: "Campagnes", title: "Campagnes marketing", icon: "fa-envelope", action: { label: "Nouvelle campagne", icon: "fa-plus" } },
      { to: "/fidelite", label: "Fidélité", title: "Programme Fidélité", icon: "fa-gem" },
      { to: "/integration-web", label: "Site web & Canaux", title: "Site web & Canaux de distribution", icon: "fa-globe", action: { label: "Synchroniser", icon: "fa-sync-alt" } },
      { to: "/support", label: "Support", title: "Support client", icon: "fa-headset", badge: 3, badgeTone: "red", action: { label: "Nouveau ticket", icon: "fa-plus" } },
    ],
  },
  {
    label: "Finance & RH",
    items: [
      { to: "/comptabilite", label: "Comptabilité", title: "Comptabilité & Finance", icon: "fa-calculator", action: { label: "Nouvelle transaction", icon: "fa-plus" } },
      { to: "/rh", label: "Ressources humaines", title: "Ressources humaines", icon: "fa-user-tie", action: { label: "Nouvel agent", icon: "fa-plus" } },
    ],
  },
  {
    label: "Administration",
    items: [
      { to: "/agence", label: "Agence", title: "Mon agence", icon: "fa-building", action: { label: "Actualiser", icon: "fa-sync-alt" }, roles: ["admin", "manager", "agent", "readonly"] },
      { to: "/utilisateurs", label: "Utilisateurs", title: "Utilisateurs & Permissions", icon: "fa-user-shield", action: { label: "Inviter", icon: "fa-user-plus" }, roles: ["admin"] },
      { to: "/analytique", label: "Analytique", title: "Analytique", icon: "fa-chart-bar" },
      { to: "/parametres", label: "Paramètres", title: "Paramètres", icon: "fa-cog" },
    ],
  },
];

const FLAT_ITEMS = NAV_SECTIONS.flatMap((s) => s.items);

export function findNavItem(pathname: string): NavItem | undefined {
  if (pathname === "/") return FLAT_ITEMS[0];
  return FLAT_ITEMS.find((item) => item.to === pathname);
}
