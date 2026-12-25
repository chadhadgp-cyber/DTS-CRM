import type { InsProduct, Police, Sinistre } from "./types";

export const INS_PRODUCTS: InsProduct[] = [
  { nom: "Annulation voyage", icon: "✈️", color: "#0284C7", desc: "Remboursement en cas d'annulation", prime: "Dès 45 TND", commission: "12%" },
  { nom: "Multirisque voyage", icon: "🌍", color: "#059669", desc: "Couverture complète : santé, bagages, retard", prime: "Dès 85 TND", commission: "15%" },
  { nom: "Rapatriement", icon: "🚑", color: "#EF4444", desc: "Rapatriement médical d'urgence", prime: "Dès 35 TND", commission: "10%" },
  { nom: "Bagages", icon: "🧳", color: "#F0A500", desc: "Perte, vol ou détérioration bagages", prime: "Dès 25 TND", commission: "12%" },
];

export const POLICES: Police[] = [
  { id: "POL-2025-124", client: "Leila Bousbia", type: "Multirisque", assureur: "AXA", prime: 180, statut: "active", dest: "Dubai" },
  { id: "POL-2025-123", client: "Famille Hamdi", type: "Annulation", assureur: "STAR", prime: 95, statut: "active", dest: "Marrakech" },
  { id: "POL-2025-122", client: "M. Boughdiri", type: "Rapatriement", assureur: "AXA", prime: 60, statut: "sinistre", dest: "Rome" },
  { id: "POL-2025-121", client: "Société Tunair", type: "Multirisque", assureur: "AXA", prime: 840, statut: "active", dest: "Dubai" },
  { id: "POL-2025-120", client: "Amira Ferchichi", type: "Annulation", assureur: "STAR", prime: 220, statut: "active", dest: "Maldives" },
  { id: "POL-2025-119", client: "Ramzi Haddad", type: "Bagages", assureur: "Carte", prime: 45, statut: "sinistre", dest: "Bali" },
];

export const SINISTRES: Sinistre[] = [
  { client: "M. Boughdiri", type: "Retard vol / Annulation", police: "POL-2025-122", montant: 2900, date: "16 juin", statut: "En instruction", color: "#EF4444" },
  { client: "Ramzi Haddad", type: "Perte bagages", police: "POL-2025-119", montant: 850, date: "12 juin", statut: "Remboursé", color: "#059669" },
  { client: "Nadia Gharbi", type: "Maladie", police: "POL-2025-118", montant: 4200, date: "8 juin", statut: "En attente pièces", color: "#B45309" },
];

export const ASS_KPIS = [
  { label: "Polices actives", value: "124", icon: "fa-shield-alt", tone: "blue" as const },
  { label: "Primes ce mois", value: "18 400 TND", icon: "fa-coins", tone: "gold" as const },
  { label: "Sinistres en cours", value: "3", icon: "fa-exclamation-triangle", tone: "rose" as const },
  { label: "Commission assureur", value: "12%", icon: "fa-percent", tone: "teal" as const },
];
