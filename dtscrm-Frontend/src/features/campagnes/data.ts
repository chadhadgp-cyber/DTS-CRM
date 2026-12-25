import type { Campagne } from "./types";

export const CAMPAGNES: Campagne[] = [
  { name: "Offre été Dubai -20%", canal: "Email", icon: "fa-envelope", color: "#0284C7", sent: 1240, opened: 580, clicked: 142, status: "Active" },
  { name: "Promo Ramadan 2026", canal: "SMS", icon: "fa-sms", color: "#059669", sent: 2100, opened: 1890, clicked: 310, status: "Active" },
  { name: "Relance prospects", canal: "WhatsApp", icon: "fa-whatsapp", color: "#25D366", sent: 340, opened: 298, clicked: 89, status: "Active" },
  { name: "Newsletter mensuelle", canal: "Email", icon: "fa-newspaper", color: "#7C3AED", sent: 3200, opened: 1280, clicked: 210, status: "Active" },
  { name: "Black Friday Voyages", canal: "Email", icon: "fa-tag", color: "#EF4444", sent: 0, opened: 0, clicked: 0, status: "Planifiée" },
  { name: "Fidélité clients VIP", canal: "Email", icon: "fa-crown", color: "#F0A500", sent: 420, opened: 390, clicked: 156, status: "Active" },
];

export const CAMP_KPIS = [
  { label: "Campagnes actives", value: "8", icon: "fa-bullhorn", tone: "blue" as const },
  { label: "Taux d'ouverture", value: "42%", icon: "fa-envelope-open-text", tone: "teal" as const },
  { label: "Taux de clic", value: "18%", icon: "fa-mouse-pointer", tone: "gold" as const },
  { label: "Conversions", value: "31", icon: "fa-shopping-bag", tone: "rose" as const },
];
