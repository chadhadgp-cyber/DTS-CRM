import type { Activity, Perm, Role, User } from "./types";

export const ROLES: Role[] = [
  { name: "Admin", icon: "fa-crown", color: "#7C3AED", count: 1, desc: "Accès total" },
  { name: "Manager", icon: "fa-user-tie", color: "#0284C7", count: 2, desc: "Gestion équipe + rapports" },
  { name: "Agent", icon: "fa-headset", color: "#059669", count: 5, desc: "Clients & réservations" },
  { name: "Lecture seule", icon: "fa-eye", color: "#6B7C93", count: 1, desc: "Consultation uniquement" },
];

export const USERS: User[] = [
  { nom: "Hatem Ben Brahim", email: "sami@dtscrm.tn", role: "Admin", color: "#00B4D8", init: "SM", ventes: 312, conn: "En ligne", online: true },
  { nom: "Rym Khalsi", email: "rym@dtscrm.tn", role: "Manager", color: "#7C3AED", init: "RK", ventes: 248, conn: "En ligne", online: true },
  { nom: "Nizar Ben Ali", email: "nizar@dtscrm.tn", role: "Manager", color: "#059669", init: "NB", ventes: 204, conn: "En ligne", online: true },
  { nom: "Yassine Hajri", email: "yassine@dtscrm.tn", role: "Agent", color: "#B45309", init: "YH", ventes: 148, conn: "En ligne", online: true },
  { nom: "Amira Trabelsi", email: "amira.t@dtscrm.tn", role: "Agent", color: "#F72585", init: "AT", ventes: 96, conn: "En ligne", online: true },
  { nom: "Karim Sassi", email: "karim@dtscrm.tn", role: "Agent", color: "#0F2B4C", init: "KS", ventes: 87, conn: "Il y a 2h", online: false },
  { nom: "Hela Bouaziz", email: "hela@dtscrm.tn", role: "Agent", color: "#EF4444", init: "HB", ventes: 64, conn: "Hier", online: false },
  { nom: "Walid Cherni", email: "walid@dtscrm.tn", role: "Agent", color: "#F0A500", init: "WC", ventes: 52, conn: "Il y a 3j", online: false },
  { nom: "Fatma Ayari", email: "fatma@dtscrm.tn", role: "Lecture seule", color: "#6B7C93", init: "FA", ventes: 0, conn: "Il y a 1 sem.", online: false },
];

export const PERMS: Perm[] = [
  { label: "Voir tableau de bord", admin: 1, manager: 1, agent: 1, readonly: 1 },
  { label: "Gérer les clients", admin: 1, manager: 1, agent: 1, readonly: 0 },
  { label: "Créer des devis/factures", admin: 1, manager: 1, agent: 1, readonly: 0 },
  { label: "Voir les rapports financiers", admin: 1, manager: 1, agent: 0, readonly: 0 },
  { label: "Gérer les campagnes marketing", admin: 1, manager: 1, agent: 0, readonly: 0 },
  { label: "Gérer les utilisateurs", admin: 1, manager: 0, agent: 0, readonly: 0 },
  { label: "Modifier les paramètres agence", admin: 1, manager: 0, agent: 0, readonly: 0 },
  { label: "Supprimer des enregistrements", admin: 1, manager: 0, agent: 0, readonly: 0 },
];

export const ACTIVITY_LOG: Activity[] = [
  { who: "Rym Khalsi", action: "a confirmé la réservation RES-2025-187", time: "Il y a 12 min", icon: "fa-check-circle", color: "#059669" },
  { who: "Hatem Ben Brahim", action: 'a ajouté un nouveau rôle "Agent senior"', time: "Il y a 45 min", icon: "fa-user-shield", color: "#7C3AED" },
  { who: "Nizar Ben Ali", action: "a envoyé un devis à Mme. Trabelsi", time: "Il y a 1h", icon: "fa-file-invoice", color: "#0284C7" },
  { who: "Yassine Hajri", action: "s'est connecté", time: "Il y a 2h", icon: "fa-sign-in-alt", color: "#6B7C93" },
  { who: "Hatem Ben Brahim", action: "a invité fatma@dtscrm.tn", time: "Il y a 1 jour", icon: "fa-envelope", color: "#F0A500" },
];

export const KPIS = [
  { label: "Utilisateurs actifs", value: "9", icon: "fa-user-shield", tone: "blue" as const },
  { label: "En ligne maintenant", value: "5", icon: "fa-circle", tone: "teal" as const },
  { label: "Rôles définis", value: "4", icon: "fa-shield-alt", tone: "gold" as const },
  { label: "Invitations en attente", value: "2", icon: "fa-user-clock", tone: "rose" as const },
];

export const USER_FILTERS = [
  { key: "all", label: "Tous (9)" },
  { key: "Admin", label: "🟣 Admin" },
  { key: "Manager", label: "🔵 Manager" },
  { key: "Agent", label: "🟢 Agent" },
  { key: "online", label: "● En ligne" },
];

export const ROLE_BADGE: Record<string, string> = {
  Admin: "bg-violet/10 text-violet", Manager: "bg-info/10 text-info",
  Agent: "bg-success/10 text-success-dark", "Lecture seule": "bg-sand text-muted",
};
