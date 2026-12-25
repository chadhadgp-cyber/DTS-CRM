import type { TravelPackage } from "./types";

export const PACKAGES: TravelPackage[] = [
  { nom: "Dubai All Inclusive 7N", dest: "Dubai, EAU", emoji: "🌆", bg: "linear-gradient(135deg,#B45309,#F0A500)", type: "sejour", prix: 4200, inclus: ["Vol", "Hôtel 5★", "Transferts", "Excursions"], vendu: 34, badge: "Bestseller", marge: 38 },
  { nom: "Bali Lune de miel 10N", dest: "Bali, Indonésie", emoji: "🌴", bg: "linear-gradient(135deg,#065F46,#06D6A0)", type: "lune", prix: 6800, inclus: ["Vol", "Villa privée", "Spa", "Dîner romantique"], vendu: 12, badge: "Nouveau", marge: 42 },
  { nom: "Circuit Maroc 8J", dest: "Maroc", emoji: "🕌", bg: "linear-gradient(135deg,#7C3AED,#EC4899)", type: "circuit", prix: 2900, inclus: ["Vol", "Hôtels", "Guide", "Transport"], vendu: 28, badge: null, marge: 35 },
  { nom: "Paris Découverte 5N", dest: "Paris, France", emoji: "🗼", bg: "linear-gradient(135deg,#1A3A60,#00B4D8)", type: "sejour", prix: 3200, inclus: ["Vol", "Hôtel 4★", "Pass Musées"], vendu: 41, badge: null, marge: 33 },
  { nom: "Croisière Méditerranée 7N", dest: "Méditerranée", emoji: "🚢", bg: "linear-gradient(135deg,#0077B6,#90E0EF)", type: "croisiere", prix: 5400, inclus: ["Cabine", "Pension", "Excursions"], vendu: 8, badge: "Promo", marge: 40 },
  { nom: "Istanbul & Cappadoce 6N", dest: "Turquie", emoji: "🕍", bg: "linear-gradient(135deg,#7C3AED,#F72585)", type: "circuit", prix: 2600, inclus: ["Vol", "Hôtels", "Montgolfière", "Guide"], vendu: 19, badge: null, marge: 36 },
  { nom: "Maldives Prestige 7N", dest: "Maldives", emoji: "🏝️", bg: "linear-gradient(135deg,#0284C7,#00B4D8)", type: "lune", prix: 9200, inclus: ["Vol", "Bungalow", "Pension", "Plongée"], vendu: 6, badge: "Premium", marge: 45 },
  { nom: "Dubai Corporate 4N", dest: "Dubai, EAU", emoji: "💼", bg: "linear-gradient(135deg,#0F2B4C,#1A3A60)", type: "affaires", prix: 3800, inclus: ["Vol Business", "Hôtel 5★", "Transferts"], vendu: 15, badge: null, marge: 30 },
  { nom: "Groupe Scolaire Rome 5N", dest: "Rome, Italie", emoji: "🏛️", bg: "linear-gradient(135deg,#0F2B4C,#00B4D8)", type: "groupe", prix: 1200, inclus: ["Vol", "Hôtel", "Guide", "Musées"], vendu: 4, badge: "Groupe", marge: 28 },
];

export const PKG_KPIS = [
  { label: "Packages actifs", value: "34", icon: "fa-box-open", tone: "blue" as const },
  { label: "Package le + vendu", value: "Dubai All-In", icon: "fa-fire", tone: "gold" as const },
  { label: "Ventes ce mois", value: "187", icon: "fa-shopping-cart", tone: "teal" as const },
  { label: "Marge moyenne", value: "42%", icon: "fa-coins", tone: "rose" as const },
];
