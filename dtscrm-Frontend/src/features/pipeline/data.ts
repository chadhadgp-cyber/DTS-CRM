import type { Opportunity, Stage } from "./types";

export const STAGES: Stage[] = [
  { id: "prospect", name: "Prospect", color: "#6B7C93", probClass: "prob-new" },
  { id: "devis", name: "Devis envoyé", color: "#0284C7", probClass: "prob-low" },
  { id: "negociation", name: "Négociation", color: "#B45309", probClass: "prob-med" },
  { id: "confirme", name: "Confirmé", color: "#059669", probClass: "prob-high" },
  { id: "perdu", name: "Perdu", color: "#EF4444", probClass: "prob-new" },
];

export const OPPORTUNITIES: Opportunity[] = [
  { id: 1, stage: "prospect", client: "Famille Benali", dest: "Istanbul, Turquie", amount: 3200, prob: 20, date: "30 juin", agent: "SM", color: "#7C3AED" },
  { id: 2, stage: "prospect", client: "M. Cherif", dest: "Barcelone, Espagne", amount: 1800, prob: 25, date: "5 juil", agent: "RK", color: "#0284C7" },
  { id: 3, stage: "prospect", client: "Mme. Saidi", dest: "Maldives", amount: 12000, prob: 15, date: "15 juil", agent: "NB", color: "#F72585" },
  { id: 4, stage: "devis", client: "Mme. Trabelsi", dest: "Paris, France", amount: 4500, prob: 60, date: "22 juin", agent: "SM", color: "#F72585" },
  { id: 5, stage: "devis", client: "Couple Mansour", dest: "Bali, Indonésie", amount: 8900, prob: 55, date: "25 juin", agent: "SM", color: "#059669" },
  { id: 6, stage: "negociation", client: "Société Tunair", dest: "Dubai, EAU", amount: 24000, prob: 75, date: "28 juin", agent: "SM", color: "#B45309" },
  { id: 7, stage: "negociation", client: "Club Jeunes Tunis", dest: "Rome, Italie", amount: 15400, prob: 80, date: "3 juil", agent: "RK", color: "#00B4D8" },
  { id: 8, stage: "confirme", client: "Famille Hamdi", dest: "Marrakech, Maroc", amount: 5600, prob: 100, date: "18 juin", agent: "NB", color: "#00B4D8" },
  { id: 9, stage: "confirme", client: "M. Boughdiri", dest: "Rome, Italie", amount: 2900, prob: 100, date: "20 juin", agent: "SM", color: "#0F2B4C" },
  { id: 10, stage: "confirme", client: "Mme. Khelil", dest: "Santorini, Grèce", amount: 7800, prob: 100, date: "25 juin", agent: "RK", color: "#7C3AED" },
  { id: 11, stage: "perdu", client: "M. Dridi", dest: "London, UK", amount: 3200, prob: 0, date: "1 juin", agent: "NB", color: "#EF4444" },
  { id: 12, stage: "prospect", client: "Famille Gzara", dest: "Tokyo, Japon", amount: 18000, prob: 10, date: "Août", agent: "SM", color: "#059669" },
];

export const PIPELINE_STATS = [
  { icon: "fa-funnel-dollar", value: "12", label: "Opportunités actives", chip: "bg-[rgba(15,43,76,.08)] text-navy" },
  { icon: "fa-coins", value: "94,6K TND", label: "Valeur totale pipeline", chip: "bg-[rgba(0,180,216,.1)] text-teal" },
  { icon: "fa-trophy", value: "68%", label: "Taux de conversion", chip: "bg-[rgba(6,214,160,.1)] text-success" },
  { icon: "fa-clock", value: "12 jours", label: "Durée cycle moyen", chip: "bg-[rgba(240,165,0,.1)] text-gold" },
];

export const AGENTS = ["Hatem Ben Brahim", "Rym Khalsi", "Nizar Ben Ali"];

export function stageById(id: string) {
  return STAGES.find((s) => s.id === id);
}
