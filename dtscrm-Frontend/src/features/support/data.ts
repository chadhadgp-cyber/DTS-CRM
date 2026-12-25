import type { Ticket } from "./types";

export const TICKETS: Ticket[] = [
  { id: "TK-301", subj: "Annulation Dubai - remboursement", client: "Oussama Nasr", prio: "Urgent", color: "#EF4444", time: "Il y a 1h", statut: "En cours" },
  { id: "TK-300", subj: "Erreur sur facture FAC-2025-297", client: "Mme Gharbi", prio: "Urgent", color: "#EF4444", time: "Il y a 2h", statut: "En cours" },
  { id: "TK-299", subj: "Visa refusé - changement de dates", client: "M. Boughdiri", prio: "Urgent", color: "#EF4444", time: "Il y a 3h", statut: "En cours" },
  { id: "TK-298", subj: "Question sur bagages supplémentaires", client: "Leila Bousbia", prio: "Moyenne", color: "#F0A500", time: "Il y a 5h", statut: "En cours" },
  { id: "TK-297", subj: "Demande de facture détaillée", client: "Société Tunair", prio: "Basse", color: "#0284C7", time: "Hier", statut: "Résolu" },
  { id: "TK-296", subj: "Problème de connexion espace client", client: "Ramzi Haddad", prio: "Basse", color: "#0284C7", time: "Hier", statut: "Résolu" },
  { id: "TK-295", subj: "Modification nom passager", client: "Amira Ferchichi", prio: "Moyenne", color: "#F0A500", time: "Il y a 2j", statut: "Résolu" },
];

export const KPIS = [
  { label: "Tickets urgents", value: "3", icon: "fa-exclamation-triangle", tone: "rose" as const },
  { label: "En cours", value: "11", icon: "fa-clock", tone: "gold" as const },
  { label: "Résolus < 24h", value: "89%", icon: "fa-check-circle", tone: "teal" as const },
  { label: "Satisfaction support", value: "4.6/5", icon: "fa-star", tone: "blue" as const },
];
