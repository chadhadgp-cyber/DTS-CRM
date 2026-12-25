import type { Group, Participant } from "./types";

export const GROUPS: Group[] = [
  { nom: "Séminaire Tunair Dubai", dest: "Dubai", emoji: "🏢", bg: "linear-gradient(135deg,#B45309,#F0A500)", type: "corporate", pax: 12, max: 15, date: "28 juin", statut: "Confirmé", ca: 24000 },
  { nom: "Pèlerinage Omra Juillet", dest: "Arabie Saoudite", emoji: "🕌", bg: "linear-gradient(135deg,#065F46,#06D6A0)", type: "pelerinage", pax: 42, max: 50, date: "10 juil", statut: "En cours", ca: 84000 },
  { nom: "Voyage scolaire Rome", dest: "Rome, Italie", emoji: "🎓", bg: "linear-gradient(135deg,#0F2B4C,#00B4D8)", type: "scolaire", pax: 34, max: 40, date: "5 juil", statut: "Confirmé", ca: 40800 },
  { nom: "Tournoi Football Paris", dest: "Paris", emoji: "⚽", bg: "linear-gradient(135deg,#1A3A60,#00B4D8)", type: "sportif", pax: 22, max: 25, date: "20 juil", statut: "En attente", ca: 35200 },
  { nom: "Teambuilding Marrakech", dest: "Maroc", emoji: "🌴", bg: "linear-gradient(135deg,#7C3AED,#EC4899)", type: "loisir", pax: 18, max: 20, date: "15 juil", statut: "Confirmé", ca: 36000 },
  { nom: "Congrès Médical Barcelone", dest: "Barcelone", emoji: "🏥", bg: "linear-gradient(135deg,#B5179E,#F72585)", type: "corporate", pax: 28, max: 30, date: "1 août", statut: "Prospect", ca: 0 },
];

export const PARTICIPANTS: Participant[] = [
  { nom: "Mohamed Amor", poste: "DG", visa: "✅", billet: "✅", hotel: "✅", paiement: "✅", color: "#0F2B4C" },
  { nom: "Sarra Zouaghi", poste: "DRH", visa: "✅", billet: "✅", hotel: "✅", paiement: "⏳", color: "#00B4D8" },
  { nom: "Karim Tlili", poste: "Directeur IT", visa: "⚠️", billet: "✅", hotel: "✅", paiement: "✅", color: "#F0A500" },
  { nom: "Fatma Ben Salem", poste: "Comptable", visa: "✅", billet: "⏳", hotel: "✅", paiement: "✅", color: "#7C3AED" },
  { nom: "Youssef Dridi", poste: "Commercial", visa: "✅", billet: "✅", hotel: "⏳", paiement: "❌", color: "#EF4444" },
];

export const GROUP_KPIS = [
  { label: "Groupes actifs", value: "12", icon: "fa-users-cog", tone: "blue" as const },
  { label: "Participants total", value: "284", icon: "fa-user-friends", tone: "gold" as const },
  { label: "Départs ce mois", value: "3", icon: "fa-calendar-check", tone: "teal" as const },
  { label: "CA groupes", value: "312K TND", icon: "fa-coins", tone: "rose" as const },
];

export const GROUP_FILTERS = [
  { key: "all", label: "Tous (12)" },
  { key: "corporate", label: "💼 Corporate / MICE" },
  { key: "scolaire", label: "🎓 Scolaires" },
  { key: "pelerinage", label: "🕌 Pèlerinage" },
  { key: "loisir", label: "🌴 Loisirs" },
  { key: "sportif", label: "⚽ Sportifs" },
] as const;
