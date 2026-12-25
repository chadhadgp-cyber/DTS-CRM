import type { Remboursement } from "./types";

export const REMBS: Remboursement[] = [
  { id: "RMB-2025-014", client: "Oussama Nasr", resa: "RES-2025-181", motif: "Raison personnelle", montant: 2900, demande: 2320, statut: "pending", date: "8 juin", color: "#B45309" },
  { id: "RMB-2025-013", client: "M. Boughdiri", resa: "RES-2025-180", motif: "Vol annulé compagnie", montant: 5800, demande: 5800, statut: "approved", date: "16 juin", color: "#EF4444" },
  { id: "RMB-2025-012", client: "Nadia Gharbi", resa: "RES-2025-179", motif: "Problème visa", montant: 6900, demande: 4830, statut: "pending", date: "14 juin", color: "#0284C7" },
  { id: "RMB-2025-011", client: "Salma Azzabi", resa: "RES-2025-178", motif: "Maladie", montant: 2100, demande: 1890, statut: "paid", date: "10 juin", color: "#F72585" },
  { id: "RMB-2025-010", client: "M. Cherif", resa: "RES-2025-177", motif: "Raison personnelle", montant: 1800, demande: 900, statut: "refused", date: "5 juin", color: "#6B7C93" },
  { id: "RMB-2025-009", client: "Famille Dridi", resa: "RES-2025-176", motif: "Catastrophe naturelle", montant: 9400, demande: 9400, statut: "approved", date: "2 juin", color: "#7C3AED" },
];

export const RMB_KPIS = [
  { label: "Demandes en cours", value: "14", icon: "fa-undo", tone: "blue" as const },
  { label: "Montant à rembourser", value: "38 400 TND", icon: "fa-coins", tone: "rose" as const },
  { label: "En attente validation", value: "6", icon: "fa-clock", tone: "gold" as const },
  { label: "Délai moyen traitement", value: "72h", icon: "fa-check-double", tone: "teal" as const },
];

export const RMB_FILTERS = [
  { key: "all", label: "Toutes (14)" },
  { key: "pending", label: "⏳ En attente" },
  { key: "approved", label: "✅ Approuvées" },
  { key: "paid", label: "💰 Payées" },
  { key: "refused", label: "❌ Refusées" },
] as const;

export const WORKFLOW_STEPS = [
  { title: "Demande reçue", desc: "Client soumet la demande", state: "done" as const },
  { title: "Vérification éligibilité", desc: "Conditions générales + police d'assurance", state: "done" as const },
  { title: "Validation manager", desc: "Approbation montant à rembourser", state: "active" as const },
  { title: "Récupération fournisseurs", desc: "Remboursement hôtel / compagnie", state: "todo" as const },
  { title: "Virement client", desc: "Remboursement effectué", state: "todo" as const },
];
