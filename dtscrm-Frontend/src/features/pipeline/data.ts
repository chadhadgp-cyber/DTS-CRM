import type { LeadStage } from "./api";
import type { Stage } from "./types";

/** Étapes du pipeline = LeadStage du backend (cahier des charges : Prospect → Confirmé) */
export const STAGES: Stage[] = [
  { id: "prospect", name: "Prospect", color: "#6B7C93", probClass: "prob-new" },
  { id: "contact", name: "Contact", color: "#0284C7", probClass: "prob-low" },
  { id: "proposal", name: "Proposition", color: "#B45309", probClass: "prob-med" },
  { id: "negotiation", name: "Négociation", color: "#7C3AED", probClass: "prob-med" },
  { id: "confirmed", name: "Confirmé", color: "#059669", probClass: "prob-high" },
];

export function stageById(id: string) {
  return STAGES.find((s) => s.id === id as LeadStage);
}
