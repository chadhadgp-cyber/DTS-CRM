import type { Agent, Conge } from "./types";

export const AGENTS: Agent[] = [
  { nom: "Hatem Ben Brahim", role: "CEO", color: "#0F2B4C", init: "HB", ventes: 312000, obj: 300000, comm: 15600, note: 5.0, conges: 18, congesRestants: 12 },
  { nom: "Rym Khalsi", role: "Manager", color: "#7C3AED", init: "RK", ventes: 248000, obj: 220000, comm: 12400, note: 4.8, conges: 18, congesRestants: 8 },
  { nom: "Nizar Ben Ali", role: "Manager", color: "#059669", init: "NB", ventes: 204000, obj: 200000, comm: 10200, note: 4.7, conges: 18, congesRestants: 14 },
  { nom: "Yassine Hajri", role: "Agent", color: "#B45309", init: "YH", ventes: 148000, obj: 180000, comm: 7400, note: 4.2, conges: 18, congesRestants: 6 },
  { nom: "Amira Trabelsi", role: "Agent", color: "#F72585", init: "AT", ventes: 96000, obj: 120000, comm: 4800, note: 4.5, conges: 18, congesRestants: 16 },
  { nom: "Karim Sassi", role: "Agent", color: "#0F2B4C", init: "KS", ventes: 87000, obj: 100000, comm: 4350, note: 4.0, conges: 18, congesRestants: 10 },
];

export const CONGES: Conge[] = [
  { agent: "Yassine Hajri", type: "Congé annuel", debut: "1 juil", fin: "14 juil", jours: 12, statut: "approved", color: "#B45309" },
  { agent: "Amira Trabelsi", type: "Congé maladie", debut: "16 juin", fin: "20 juin", jours: 4, statut: "approved", color: "#F72585" },
  { agent: "Karim Sassi", type: "Congé annuel", debut: "20 juil", fin: "3 août", jours: 12, statut: "pending", color: "#0F2B4C" },
  { agent: "Nizar Ben Ali", type: "Congé événement familial", debut: "25 juin", fin: "27 juin", jours: 2, statut: "pending", color: "#059669" },
];

export const TABS = [
  { id: "agents", label: "Équipe", icon: "fa-users" },
  { id: "objectifs", label: "Objectifs", icon: "fa-bullseye" },
  { id: "commissions", label: "Commissions", icon: "fa-coins" },
  { id: "conges", label: "Congés", icon: "fa-umbrella-beach" },
  { id: "perf", label: "Performance", icon: "fa-chart-line" },
];

export const KPIS = [
  { label: "Agents actifs", value: "9", icon: "fa-user-tie", tone: "blue" as const },
  { label: "Performance moy.", value: "4.6/5", icon: "fa-star", tone: "teal" as const },
  { label: "En congé ce mois", value: "3", icon: "fa-umbrella-beach", tone: "gold" as const },
  { label: "Commissions dues", value: "18 400 TND", icon: "fa-coins", tone: "rose" as const },
];

export const fmtTnd = (n: number) => `${n.toLocaleString("fr-TN")} TND`;
export const pctOf = (a: Agent) => Math.min(Math.round((a.ventes / a.obj) * 100), 100);
export const initials2 = (nom: string) => nom.split(" ").map((w) => w[0]).join("").slice(0, 2);
