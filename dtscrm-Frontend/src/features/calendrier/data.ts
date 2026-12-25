export type EventType = "depart" | "retour" | "rdv" | "devis";

export interface CalEvent {
  day: number;
  type: EventType;
  label: string;
}

export const EVENT_COLORS: Record<EventType, string> = {
  depart: "#00B4D8",
  retour: "#059669",
  rdv: "#B45309",
  devis: "#7C3AED",
};

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  depart: "Départ",
  retour: "Retour",
  rdv: "Rendez-vous",
  devis: "Échéance",
};

export const EVENTS: CalEvent[] = [
  { day: 16, type: "depart", label: "✈️ Départ Hamdi - Marrakech" },
  { day: 16, type: "rdv", label: "📞 Appel Mme Trabelsi" },
  { day: 18, type: "depart", label: "✈️ Départ Tlili - NY" },
  { day: 20, type: "rdv", label: "🤝 RDV Tunair - Bureau" },
  { day: 22, type: "depart", label: "✈️ Départ Trabelsi - Paris" },
  { day: 23, type: "retour", label: "🛬 Retour Hamdi" },
  { day: 25, type: "devis", label: "⏰ Échéance devis Mansour" },
  { day: 28, type: "depart", label: "✈️ Départ Tunair - Dubai" },
  { day: 5, type: "retour", label: "🛬 Retour Mbarki" },
  { day: 8, type: "rdv", label: "📞 Suivi Cherif" },
];
