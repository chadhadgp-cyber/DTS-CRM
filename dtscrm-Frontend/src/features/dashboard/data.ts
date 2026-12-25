import type { KpiTone, KpiTrend } from "../../components/ui/KpiCard";

export interface KpiDatum {
  label: string;
  value: string;
  unit?: string;
  icon: string;
  tone: KpiTone;
  trend?: KpiTrend;
  spark?: number[];
  footer?: string;
  to?: string;
}

export interface AlertDatum {
  icon: string;
  tone: string; // classes pastille
  message: string;
  action: string;
  to: string;
}

export interface CaPoint {
  month: string;
  recettes: number;
  depenses: number;
}

export interface PipelineStage {
  label: string;
  count: number;
  value: string;
  color: string;
}

export interface ActivityDatum {
  icon: string;
  color: string;
  bg: string;
  html: string; // contient du <b> — rendu via dangerouslySetInnerHTML (données internes fictives)
  time: string;
}

export interface DestinationDatum {
  flag: string;
  name: string;
  reservations: number;
  pct: number;
  color: string;
}

export interface TaskDatum {
  text: string;
  tag: string;
  tagColor: string;
  done: boolean;
}

export interface AgentDatum {
  initials: string;
  name: string;
  sales: number; // en K TND
  objective: number;
  color: string;
}

export const KPIS: KpiDatum[] = [
  { label: "Clients actifs", value: "248", icon: "fa-users", tone: "blue", trend: { text: "+14%", direction: "up" }, spark: [180, 195, 210, 198, 220, 235, 248] },
  { label: "Réservations ce mois", value: "87", icon: "fa-plane-departure", tone: "gold", trend: { text: "+8%", direction: "up" }, spark: [62, 71, 68, 74, 79, 83, 87] },
  { label: "CA mensuel", value: "184K", unit: "TND", icon: "fa-coins", tone: "teal", trend: { text: "+22%", direction: "up" }, spark: [130, 142, 155, 148, 162, 171, 184] },
  { label: "Satisfaction client", value: "4.8", unit: "/5", icon: "fa-star", tone: "rose", trend: { text: "-2%", direction: "down" }, spark: [4.9, 4.8, 5.0, 4.7, 4.9, 4.8, 4.8] },
  { label: "Devis en cours", value: "23", icon: "fa-file-invoice-dollar", tone: "purple", trend: { text: "+5", direction: "up" }, spark: [14, 18, 22, 19, 21, 20, 23] },
  { label: "Visas < 7 jours", value: "5", icon: "fa-passport", tone: "rose", trend: { text: "Urgents", direction: "flat" }, footer: "→ Voir les dossiers urgents", to: "/visa" },
  { label: "Marge moyenne packages", value: "38", unit: "%", icon: "fa-chart-line", tone: "green", trend: { text: "+3pts", direction: "up" }, spark: [32, 34, 35, 36, 37, 38, 38] },
  { label: "Trésorerie", value: "341K", unit: "TND", icon: "fa-piggy-bank", tone: "blue", trend: { text: "+12%", direction: "up" }, spark: [280, 295, 310, 298, 320, 335, 341] },
];

export const ALERTS: AlertDatum[] = [
  { icon: "fa-passport", tone: "bg-[rgba(239,68,68,.08)] text-danger", message: "5 dossiers visa expirent dans moins de 7 jours", action: "Voir visa", to: "/visa" },
  { icon: "fa-plane-slash", tone: "bg-[rgba(240,165,0,.12)] text-gold-dark", message: "Vol EK751 retardé +85 min — Informer Leila Bousbia & Société Tunair", action: "Centre ops", to: "/operationnel" },
  { icon: "fa-file-invoice-dollar", tone: "bg-[rgba(2,132,199,.1)] text-teal-dark", message: "3 factures impayées — Relances automatiques disponibles", action: "Voir devis", to: "/devis" },
];

export const CA_DATA: CaPoint[] = [
  { month: "Jan", recettes: 98, depenses: 68 },
  { month: "Fév", recettes: 118, depenses: 74 },
  { month: "Mar", recettes: 142, depenses: 88 },
  { month: "Avr", recettes: 130, depenses: 82 },
  { month: "Mai", recettes: 163, depenses: 96 },
  { month: "Juin", recettes: 184, depenses: 112 },
];

export const PIPELINE: PipelineStage[] = [
  { label: "Prospect", count: 5, value: "42K", color: "#7C3AED" },
  { label: "Contact", count: 12, value: "98K", color: "#0284C7" },
  { label: "Proposition", count: 8, value: "184K", color: "#F0A500" },
  { label: "Négociation", count: 4, value: "156K", color: "#B45309" },
  { label: "Confirmé", count: 3, value: "144K", color: "#059669" },
];

export const ACTIVITY: ActivityDatum[] = [
  { icon: "fa-user-plus", color: "#0284C7", bg: "rgba(2,132,199,.08)", html: 'Nouveau client <b>Amira Ferchichi</b> créé par Rym Khalsi', time: "Il y a 12 min" },
  { icon: "fa-file-invoice-dollar", color: "#059669", bg: "rgba(5,150,105,.08)", html: 'Devis <b>DEV-2025-214</b> confirmé — Dubai All-In 7N · 4 200 TND', time: "Il y a 28 min" },
  { icon: "fa-check-circle", color: "#06D6A0", bg: "rgba(6,214,160,.08)", html: 'Paiement reçu de <b>Société Tunair</b> — 38 400 TND', time: "Il y a 1h" },
  { icon: "fa-plane-departure", color: "#F0A500", bg: "rgba(240,165,0,.08)", html: 'Départ confirmé <b>Famille Benali</b> → Istanbul · vol TK714', time: "Il y a 2h" },
  { icon: "fa-passport", color: "#7C3AED", bg: "rgba(124,58,237,.08)", html: 'Visa accordé pour <b>Kamel Mbarki</b> — France Schengen', time: "Il y a 3h" },
  { icon: "fa-star", color: "#F72585", bg: "rgba(247,37,133,.08)", html: 'Avis 5★ reçu de <b>Leila Bousbia</b> — "Service exceptionnel !"', time: "Il y a 5h" },
];

export const DESTINATIONS: DestinationDatum[] = [
  { flag: "🇦🇪", name: "Dubai, EAU", reservations: 48, pct: 100, color: "#0F2B4C" },
  { flag: "🇫🇷", name: "Paris, France", reservations: 32, pct: 67, color: "#0284C7" },
  { flag: "🇹🇷", name: "Istanbul, Turquie", reservations: 28, pct: 58, color: "#7C3AED" },
  { flag: "🇮🇩", name: "Bali, Indonésie", reservations: 21, pct: 44, color: "#059669" },
  { flag: "🇲🇦", name: "Marrakech, Maroc", reservations: 19, pct: 40, color: "#B45309" },
];

export const TASKS: TaskDatum[] = [
  { text: "Confirmer transferts Famille Benali — aéroport 06:00", tag: "Ops", tagColor: "#0284C7", done: false },
  { text: "Envoyer docs de voyage — Kamel Mbarki", tag: "Docs", tagColor: "#7C3AED", done: true },
  { text: "Relance devis — Société Tunair (2ème envoi)", tag: "Ventes", tagColor: "#059669", done: false },
  { text: "Compléter dossier visa urgent — Leila Bousbia", tag: "Visa", tagColor: "#EF4444", done: false },
  { text: "Rappeler hôtel Marriott — confirmation suite", tag: "Ops", tagColor: "#0284C7", done: true },
  { text: "Préparer rapport mensuel juin", tag: "Admin", tagColor: "#6B7C93", done: false },
];

export const AGENTS: AgentDatum[] = [
  { initials: "RK", name: "Rym Khalsi", sales: 248, objective: 220, color: "#7C3AED" },
  { initials: "NB", name: "Nizar Ben Ali", sales: 204, objective: 200, color: "#059669" },
  { initials: "YH", name: "Yassine Hajri", sales: 148, objective: 180, color: "#B45309" },
  { initials: "AT", name: "Amira Trabelsi", sales: 96, objective: 120, color: "#F72585" },
];

export const QUICK_ACTIONS = [
  { to: "/clients", icon: "fa-user-plus", label: "Nouveau client", chip: "bg-[rgba(15,43,76,.06)] text-navy" },
  { to: "/devis", icon: "fa-file-invoice", label: "Créer devis", chip: "bg-[rgba(240,165,0,.1)] text-gold-dark" },
  { to: "/reservations", icon: "fa-plane", label: "Réservation", chip: "bg-[rgba(0,180,216,.1)] text-teal-dark" },
  { to: "/visa", icon: "fa-passport", label: "Dossier visa", chip: "bg-[rgba(239,68,68,.08)] text-danger-dark" },
];
