import type { Member, Reward } from "./types";

export const MEMBERS: Member[] = [
  { nom: "Amira Ferchichi", init: "AF", color: "#0F2B4C", tier: "Or", points: 12400, next: 0, nextTier: null },
  { nom: "Ramzi Haddad", init: "RH", color: "#059669", tier: "Or", points: 9800, next: 0, nextTier: null },
  { nom: "Leila Bousbia", init: "LB", color: "#7C3AED", tier: "Argent", points: 6200, next: 1800, nextTier: "Or" },
  { nom: "Youssef Tlili", init: "YT", color: "#00B4D8", tier: "Argent", points: 4500, next: 3500, nextTier: "Or" },
  { nom: "Société Tunair", init: "ST", color: "#B45309", tier: "Argent", points: 3900, next: 4100, nextTier: "Or" },
  { nom: "Kamel Mbarki", init: "KM", color: "#0284C7", tier: "Bronze", points: 1800, next: 1200, nextTier: "Argent" },
  { nom: "Nadia Gharbi", init: "NG", color: "#EF4444", tier: "Bronze", points: 920, next: 2080, nextTier: "Argent" },
  { nom: "Salma Azzabi", init: "SA", color: "#F72585", tier: "Bronze", points: 210, next: 2790, nextTier: "Argent" },
];

export const REWARDS: Reward[] = [
  { name: "Bagage supplémentaire offert", cost: 500, icon: "fa-suitcase", tier: "Bronze" },
  { name: "Petit-déjeuner inclus", cost: 800, icon: "fa-coffee", tier: "Bronze" },
  { name: "Transfert aéroport gratuit", cost: 1200, icon: "fa-shuttle-van", tier: "Argent" },
  { name: "Surclassement chambre", cost: 2500, icon: "fa-bed", tier: "Argent" },
  { name: "Surclassement vol Business", cost: 6000, icon: "fa-plane", tier: "Or" },
  { name: "Voyage gratuit (valeur 3000 TND)", cost: 15000, icon: "fa-gift", tier: "Or" },
];

export const FID_KPIS = [
  { label: "Membres inscrits", value: "186", icon: "fa-gem", tone: "blue" as const, trend: "+9%" },
  { label: "Points en circulation", value: "48 200", icon: "fa-coins", tone: "gold" as const, trend: "+12%" },
  { label: "Récompenses échangées", value: "34", icon: "fa-gift", tone: "teal" as const },
  { label: "Taux de réachat (membres)", value: "71%", icon: "fa-redo", tone: "rose" as const, trend: "+5%" },
];
