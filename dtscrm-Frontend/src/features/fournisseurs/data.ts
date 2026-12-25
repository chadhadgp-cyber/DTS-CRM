import type { Fournisseur } from "./types";

export const FOURNISSEURS: Fournisseur[] = [
  { nom: "Marriott Dubai", type: "hotel", dest: "Dubai", note: 4.8, contrat: "actif", commission: 12, volume: 48000, emoji: "🏨", color: "#0284C7" },
  { nom: "Rixos Premium Bodrum", type: "hotel", dest: "Turquie", note: 4.9, contrat: "actif", commission: 14, volume: 32000, emoji: "🏨", color: "#0284C7" },
  { nom: "Sofitel Marrakech", type: "hotel", dest: "Maroc", note: 4.7, contrat: "bientot", commission: 11, volume: 18000, emoji: "🏨", color: "#B45309" },
  { nom: "Club Med Albion", type: "hotel", dest: "Île Maurice", note: 4.6, contrat: "actif", commission: 15, volume: 42000, emoji: "🏨", color: "#0284C7" },
  { nom: "Turkish Airlines", type: "compagnie", dest: "Monde", note: 4.5, contrat: "actif", commission: 8, volume: 64000, emoji: "✈️", color: "#EF4444" },
  { nom: "Emirates", type: "compagnie", dest: "Dubai / Monde", note: 4.9, contrat: "actif", commission: 10, volume: 88000, emoji: "✈️", color: "#EF4444" },
  { nom: "Air France", type: "compagnie", dest: "Paris / Europe", note: 4.3, contrat: "expire", commission: 7, volume: 28000, emoji: "✈️", color: "#EF4444" },
  { nom: "Dubai Transfer Co.", type: "transport", dest: "Dubai", note: 4.6, contrat: "actif", commission: 18, volume: 8000, emoji: "🚌", color: "#059669" },
  { nom: "Paris Luxury Transfers", type: "transport", dest: "Paris", note: 4.4, contrat: "actif", commission: 20, volume: 5400, emoji: "🚌", color: "#059669" },
  { nom: "Bali Adventure Tours", type: "activite", dest: "Bali", note: 4.8, contrat: "actif", commission: 22, volume: 9200, emoji: "🎭", color: "#7C3AED" },
  { nom: "Desert Safari Dubai", type: "activite", dest: "Dubai", note: 4.9, contrat: "actif", commission: 25, volume: 14000, emoji: "🎭", color: "#7C3AED" },
  { nom: "AXA Assurance Voyage", type: "assurance", dest: "Monde", note: 4.2, contrat: "actif", commission: 15, volume: 6800, emoji: "🛡️", color: "#6B7C93" },
];

export const FOUR_KPIS = [
  { label: "Fournisseurs actifs", value: "47", icon: "fa-handshake", tone: "blue" as const },
  { label: "Contrats à renouveler", value: "5", icon: "fa-exclamation-triangle", tone: "gold" as const },
  { label: "Note moyenne", value: "4.4", icon: "fa-star", tone: "teal" as const },
  { label: "Achats ce mois", value: "284K TND", icon: "fa-coins", tone: "rose" as const },
];
