import type { Alert, Flight, Pax } from "./types";

export const FLIGHTS: Flight[] = [
  { num: "TK714", compagnie: "Turkish Airlines", from: "Tunis", to: "Istanbul", heure: "06:45", statut: "ontime", pax: ["Famille Benali (4)", "M. Cherif (1)"] },
  { num: "EK751", compagnie: "Emirates", from: "Tunis", to: "Dubai", heure: "09:20", statut: "delayed", retard: "+85min", pax: ["Leila Bousbia (1)", "Société Tunair (6)"] },
  { num: "AF1714", compagnie: "Air France", from: "Tunis", to: "Paris CDG", heure: "11:00", statut: "boarding", pax: ["Kamel Mbarki (1)"] },
  { num: "TU324", compagnie: "Tunisair", from: "Tunis", to: "Marrakech", heure: "14:30", statut: "ontime", pax: ["Famille Hamdi (4)"] },
  { num: "LH1444", compagnie: "Lufthansa", from: "Tunis", to: "Francfort", heure: "16:15", statut: "cancelled", pax: ["M. Boughdiri (2)"] },
  { num: "TK715", compagnie: "Turkish Airlines", from: "Istanbul", to: "Tunis", heure: "18:45", statut: "ontime", pax: ["Retour groupe Istanbul (8)"] },
];

export const ALERTS: Alert[] = [
  { type: "urgent", icon: "fa-times-circle", color: "var(--color-danger)", msg: "Vol LH1444 annulé — Relogement urgent M. Boughdiri", time: "Il y a 45 min" },
  { type: "warn", icon: "fa-clock", color: "var(--color-gold)", msg: "EK751 retardé +85 min — Informer Leila Bousbia & Tunair", time: "Il y a 1h" },
  { type: "info", icon: "fa-passport", color: "var(--color-teal)", msg: "Dossier visa Salma Azzabi — document manquant", time: "Ce matin" },
  { type: "warn", icon: "fa-credit-card", color: "var(--color-gold)", msg: "Facture FAC-2025-297 impayée — Société Tunair — échéance demain", time: "Hier" },
  { type: "info", icon: "fa-check-circle", color: "var(--color-success)", msg: "Confirmation reçue Marriott Dubai — Réservation OK", time: "Il y a 2h" },
];

export const CHECKLIST = [
  "Confirmer transferts aéroport départs du jour",
  "Vérifier bagages enregistrés — Famille Benali",
  "Envoyer docs de voyage — Kamel Mbarki",
  "Appeler hôtel Marrakech — chambre familiale confirmée",
  "Reloger M. Boughdiri (vol annulé LH1444)",
  "Informer clients retard vol EK751",
  "Préparer welcome pack — arrivées demain",
  "Vérifier visas groupe Istanbul",
  "Rappel paiement — Famille Hamdi",
  "Envoyer itinéraire final — Société Tunair",
  "Commander transferts retour groupe Bali",
  "Mise à jour statut vols — système",
  "Rapport fin de journée",
  "Préparer dossiers départs demain",
];

export const PAX: Pax[] = [
  { nom: "Famille Benali", vol: "TK714 06:45 → Istanbul", pax: 4, statut: "Confirmé", color: "#7C3AED" },
  { nom: "Leila Bousbia", vol: "EK751 09:20+85min → Dubai", pax: 1, statut: "Retard", color: "#0284C7" },
  { nom: "Kamel Mbarki", vol: "AF1714 11:00 → Paris", pax: 1, statut: "En salle", color: "#F72585" },
  { nom: "Société Tunair (groupe)", vol: "EK751 09:20+85min → Dubai", pax: 6, statut: "Retard", color: "#B45309" },
  { nom: "Famille Hamdi", vol: "TU324 14:30 → Marrakech", pax: 4, statut: "Confirmé", color: "#00B4D8" },
  { nom: "M. Boughdiri", vol: "LH1444 ANNULÉ → Francfort", pax: 2, statut: "À reloger", color: "#EF4444" },
];

export const OPS_KPIS = [
  { label: "Départs aujourd'hui", value: "8", icon: "fa-plane-departure", tone: "blue" as const },
  { label: "Retours aujourd'hui", value: "5", icon: "fa-plane-arrival", tone: "teal" as const },
  { label: "Vols retardés", value: "2", icon: "fa-exclamation-triangle", tone: "gold" as const },
  { label: "Tâches opérationnelles", value: "14", icon: "fa-tasks", tone: "rose" as const },
];
