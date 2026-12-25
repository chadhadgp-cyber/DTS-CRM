import type { PassportExpiry, VisaCase } from "./types";

export const VISA_DATA: VisaCase[] = [
  { client: "Leila Bousbia", dest: "France", type: "Schengen", docs: ["Passeport", "Photos", "Relevé bancaire"], docsOk: 3, docsTotal: 5, depart: "22 juin", jours: 6, statut: "urgent", color: "#7C3AED" },
  { client: "Kamel Mbarki", dest: "États-Unis", type: "B1/B2", docs: ["Passeport"], docsOk: 1, docsTotal: 6, depart: "15 juil", jours: 29, statut: "collecte", color: "#0284C7" },
  { client: "Famille Hamdi", dest: "Maroc", type: "Tourisme", docs: ["Passeport", "Photos"], docsOk: 5, docsTotal: 5, depart: "18 juin", jours: 2, statut: "accorde", color: "#00B4D8" },
  { client: "Amira Ferchichi", dest: "Maldives", type: "Arrivée", docs: ["Passeport"], docsOk: 2, docsTotal: 2, depart: "30 juin", jours: 14, statut: "accorde", color: "#0F2B4C" },
  { client: "M. Boughdiri", dest: "Italie", type: "Schengen", docs: ["Passeport", "Photos", "Assurance"], docsOk: 3, docsTotal: 5, depart: "25 juin", jours: 9, statut: "attente", color: "#B45309" },
  { client: "Société Tunair", dest: "Émirats", type: "Affaires", docs: ["Passeport", "Lettre"], docsOk: 4, docsTotal: 4, depart: "28 juin", jours: 12, statut: "depot", color: "#F0A500" },
  { client: "Salma Azzabi", dest: "Canada", type: "Tourisme", docs: ["Passeport"], docsOk: 1, docsTotal: 7, depart: "10 août", jours: 55, statut: "collecte", color: "#F72585" },
  { client: "Ramzi Haddad", dest: "Bali", type: "Arrivée", docs: ["Passeport"], docsOk: 1, docsTotal: 1, depart: "10 juin", jours: -5, statut: "accorde", color: "#059669" },
  { client: "Nadia Gharbi", dest: "France", type: "Schengen", docs: ["Passeport"], docsOk: 2, docsTotal: 5, depart: "5 juil", jours: 19, statut: "refuse", color: "#EF4444" },
];

export const PASSPORTS: PassportExpiry[] = [
  { client: "M. Cherif", expire: "15 août 2025", jours: 60, color: "#B45309" },
  { client: "Youssef Tlili", expire: "3 sept 2025", jours: 79, color: "#0284C7" },
  { client: "Hela Bouaziz", expire: "22 nov 2025", jours: 159, color: "#0F2B4C" },
  { client: "Fatma Ayari", expire: "1 jan 2026", jours: 199, color: "#6B7C93" },
];

export const VISA_TIMELINE = [
  { label: "Collecte docs", count: 11, active: true },
  { label: "Vérification", count: 7 },
  { label: "Dépôt ambassade", count: 12 },
  { label: "En traitement", count: 6 },
  { label: "Accordé", count: 24 },
  { label: "Refusé", count: 2 },
];

export const VISA_KPIS: { label: string; value: string; icon: string; tone: "blue" | "gold" | "teal" | "rose"; badge?: string }[] = [
  { label: "Dossiers en cours", value: "38", icon: "fa-passport", tone: "blue" },
  { label: "Délai < 7 jours", value: "5", icon: "fa-exclamation-triangle", tone: "rose", badge: "🚨 Urgent" },
  { label: "En attente ambassade", value: "12", icon: "fa-clock", tone: "gold" },
  { label: "Taux d'obtention", value: "94%", icon: "fa-check-circle", tone: "teal" },
];

export const VISA_FILTERS = [
  { key: "all", label: "Tous (38)" },
  { key: "urgent", label: "🚨 Urgents" },
  { key: "attente", label: "⏳ En attente" },
  { key: "accorde", label: "✅ Accordés" },
  { key: "refuse", label: "❌ Refusés" },
] as const;
