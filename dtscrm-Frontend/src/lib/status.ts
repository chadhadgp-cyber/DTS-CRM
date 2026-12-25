import type { BadgeTone } from "../components/ui/Badge";

/** Mapping statut → tone de Badge, partagé entre les modules */
export const STATUS_TONES: Record<string, BadgeTone> = {
  // Clients
  VIP: "vip",
  Confirmé: "confirmed",
  "En attente": "pending",
  Prospect: "prospect",
  Annulé: "cancelled",
  Terminé: "muted",
  // Réservations
  Confirmée: "confirmed",
  "Départ imminent": "prospect",
  Annulée: "cancelled",
  // Devis
  Brouillon: "muted",
  Envoyé: "info",
  Accepté: "confirmed",
  Refusé: "cancelled",
  // Visa
  "En cours": "info",
  "Documents requis": "gold",
  "Prêt à dépose": "info",
  Déposé: "prospect",
  "En instruction": "pending",
  "Visa accordé": "confirmed",
  // Assurances / Sinistres
  Active: "confirmed",
  Expirée: "muted",
  "En instruction sinistre": "pending",
  "Sinistre clos": "muted",
  // Remboursements
  Demandé: "pending",
  "En examen": "info",
  Approuvé: "confirmed",
  Rejeté: "cancelled",
  Payé: "confirmed",
  // Support
  Ouvert: "pending",
  Résolu: "confirmed",
  Fermé: "muted",
  // RH
  "En poste": "confirmed",
  "En congé": "info",
  "Objectif atteint": "confirmed",
  // Utilisateurs
  Actif: "confirmed",
  Inactif: "muted",
  Invité: "pending",
  // Campagnes
  Planifiée: "pending",
  Envoyée: "confirmed",
  // Groupes
  "Inscription ouverte": "prospect",
  Complet: "confirmed",
};

export function statusTone(status: string): BadgeTone {
  return STATUS_TONES[status] ?? "muted";
}
