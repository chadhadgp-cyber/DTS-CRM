import type { CampMini, Channel, Lead, NewsCamp, PerfDatum, Segment, WaTemplate } from "./types";

export const CHANNELS: Channel[] = [
  { name: "Site web", icon: "🌐", color: "rgba(0,180,216,.1)", icolor: "var(--color-teal)", status: "connected", leads: 94, conv: "2.9%" },
  { name: "Meta Ads", icon: "📘", color: "rgba(66,103,178,.12)", icolor: "#4267B2", status: "connected", leads: 73, conv: "3.8%" },
  { name: "Google Ads", icon: "🔴", color: "rgba(234,67,53,.1)", icolor: "#EA4335", status: "connected", leads: 58, conv: "6.8%" },
  { name: "WhatsApp", icon: "💬", color: "rgba(37,211,102,.1)", icolor: "#25D366", status: "connected", leads: 48, conv: "9.1%" },
  { name: "Mailing", icon: "📧", color: "rgba(240,165,0,.12)", icolor: "#B45309", status: "connected", leads: 31, conv: "4.2%" },
  { name: "Newsletter", icon: "📰", color: "rgba(124,58,237,.12)", icolor: "#7C3AED", status: "connected", leads: 22, conv: "2.1%" },
  { name: "TikTok Ads", icon: "🎵", color: "rgba(239,68,68,.1)", icolor: "#EF4444", status: "pending", leads: 0, conv: "—" },
  { name: "Booking.com", icon: "🏨", color: "rgba(108,117,125,.1)", icolor: "#6B7C93", status: "disconnected", leads: 0, conv: "—" },
  { name: "LinkedIn Ads", icon: "💼", color: "rgba(10,102,194,.1)", icolor: "#0A66C2", status: "disconnected", leads: 0, conv: "—" },
];

export const PERF_DATA: PerfDatum[] = [
  { name: "Site web", leads: 94, color: "var(--color-teal)" },
  { name: "Meta Ads", leads: 73, color: "#4267B2" },
  { name: "Google Ads", leads: 58, color: "#EA4335" },
  { name: "WhatsApp", leads: 48, color: "#25D366" },
  { name: "Mailing", leads: 31, color: "#B45309" },
  { name: "Newsletter", leads: 22, color: "#7C3AED" },
];

export const LEADS: Lead[] = [
  { nom: "Inès Belhadj", email: "ines.b@gmail.com", src: "website", dest: "Santorini", time: "Il y a 18 min", color: "#7C3AED" },
  { nom: "Mehdi Karoui", email: "mehdi.k@gmail.com", src: "meta", dest: "Dubai", time: "Il y a 1h", color: "#0284C7" },
  { nom: "+216 22 458 712", email: "(WhatsApp)", src: "whatsapp", dest: "Paris", time: "Il y a 2h", color: "#25D366" },
  { nom: "Sarra Mejri", email: "sarra.m@yahoo.fr", src: "google", dest: "Bali", time: "Il y a 3h", color: "#EA4335" },
  { nom: "Hatem Fares", email: "h.fares@outlook.com", src: "newsletter", dest: "Istanbul", time: "Hier", color: "#7C3AED" },
  { nom: "Rim Chaabane", email: "rim.c@gmail.com", src: "email", dest: "Marrakech", time: "Hier", color: "#B45309" },
  { nom: "Zied Trabelsi", email: "z.trabelsi@corp.tn", src: "meta", dest: "New York", time: "Il y a 2j", color: "#4267B2" },
];

export const SOURCE_LABELS: Record<string, string> = {
  website: "Site web", meta: "Meta Ads", google: "Google Ads", whatsapp: "WhatsApp", email: "Email", newsletter: "Newsletter",
};
export const SOURCE_COLORS: Record<string, string> = {
  website: "#00B4D8", meta: "#4267B2", google: "#EA4335", whatsapp: "#25D366", email: "#B45309", newsletter: "#7C3AED",
};

export const WA_TEMPLATES: WaTemplate[] = [
  { name: "Confirmation réservation", vars: "{{prenom}}, {{destination}}, {{date_depart}}", active: true },
  { name: "Envoi devis", vars: "{{prenom}}, {{montant}}, {{lien_devis}}", active: true },
  { name: "Rappel départ J-2", vars: "{{prenom}}, {{destination}}, {{heure_vol}}", active: true },
  { name: "Anniversaire client", vars: "{{prenom}}", active: false },
];

export const NEWSLETTER_CAMPS: NewsCamp[] = [
  { name: "Promo Ramadan 2026", date: "15 juin", ouverture: "44%", clics: "16%", sent: 2840, statut: "Envoyé" },
  { name: "Offre été Dubai", date: "2 juin", ouverture: "38%", clics: "12%", sent: 2780, statut: "Envoyé" },
  { name: "Newsletter mai 2025", date: "1 mai", ouverture: "35%", clics: "9%", sent: 2650, statut: "Envoyé" },
  { name: "Spécial Bali — lune de miel", date: "Planifié", ouverture: "—", clics: "—", sent: 0, statut: "Planifié" },
];

export const SEGMENTS: Segment[] = [
  { name: "Tous les abonnés", count: 2840, color: "var(--color-navy)" },
  { name: "Clients VIP", count: 42, color: "var(--color-gold)" },
  { name: "Prospects actifs", count: 186, color: "var(--color-teal)" },
  { name: "Inactifs 6 mois+", count: 312, color: "#EF4444" },
  { name: "Honeymoon / Couples", count: 128, color: "#F72585" },
  { name: "Corporate", count: 64, color: "#0F2B4C" },
];

export const META_CAMPS: CampMini[] = [
  { name: "Dubai — Hiver 2025", budget: "400 TND", leads: 28, statut: "Active" },
  { name: "Bali — Lune de miel", budget: "300 TND", leads: 19, statut: "Active" },
  { name: "Paris — Printemps", budget: "200 TND", leads: 12, statut: "Pausée" },
];

export const GOOGLE_CAMPS: CampMini[] = [
  { name: '"voyage Dubai pas cher"', budget: "320 TND", clics: 840, conv: 22, statut: "Active" },
  { name: '"agence voyage tunisie"', budget: "280 TND", clics: 1020, conv: 24, statut: "Active" },
  { name: '"séjour Bali"', budget: "180 TND", clics: 640, conv: 8, statut: "Active" },
];

export const GLOBAL_STATS = [
  { val: "7", lbl: "Canaux actifs" },
  { val: "3 240", lbl: "Visites ce mois", trend: "↑ +18%" },
  { val: "247", lbl: "Leads générés", trend: "↑ +31%" },
  { val: "4.1%", lbl: "Taux conversion global", trend: "↑ +0.6pt" },
];

export const TABS = [
  { id: "overview", label: "Vue d'ensemble", icon: "fa-th-large", color: "var(--color-navy)", bg: "rgba(15,43,76,.08)" },
  { id: "website", label: "Site web", icon: "fa-globe", color: "var(--color-teal)", bg: "rgba(0,180,216,.1)" },
  { id: "meta", label: "Meta Ads", icon: "fa-facebook", color: "#4267B2", bg: "rgba(66,103,178,.12)" },
  { id: "google", label: "Google Ads", icon: "fa-google", color: "#EA4335", bg: "rgba(234,67,53,.1)" },
  { id: "whatsapp", label: "WhatsApp", icon: "fa-whatsapp", color: "#25D366", bg: "rgba(37,211,102,.1)" },
  { id: "email", label: "Mailing", icon: "fa-envelope", color: "#B45309", bg: "rgba(240,165,0,.12)" },
  { id: "newsletter", label: "Newsletter", icon: "fa-newspaper", color: "#7C3AED", bg: "rgba(124,58,237,.12)" },
  { id: "leads", label: "Leads entrants", icon: "fa-inbox", color: "var(--color-success)", bg: "rgba(6,214,160,.1)" },
];
