import type { ApiLead, LeadStage } from "./api";

export type { LeadStage };

export interface Stage {
  id: LeadStage;
  name: string;
  color: string;
  probClass: "prob-high" | "prob-med" | "prob-low" | "prob-new";
}

/** Carte du kanban = lead de l'API */
export interface Opportunity {
  id: number;
  stage: LeadStage;
  client: string;
  dest: string;
  amount: number; // TND
  prob: number; // %
  date: string;
  agent: string;
  agentName: string;
  color: string;
  email: string | null;
  phone: string | null;
  source: string | null;
  converted: boolean;
  raw: ApiLead;
}

export function leadToOpportunity(lead: ApiLead): Opportunity {
  const agentName = lead.agent?.name ?? "";
  const initials = agentName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "—";

  return {
    id: lead.id,
    stage: lead.stage,
    client: lead.name,
    dest: lead.destination ?? "—",
    amount: lead.estimated_amount ?? 0,
    prob: lead.probability ?? 0,
    date: lead.expected_date
      ? new Date(lead.expected_date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })
      : "—",
    agent: initials,
    agentName,
    color: "#0F2B4C",
    email: lead.email,
    phone: lead.tel,
    source: lead.source ?? lead.utm_source,
    converted: lead.converted_client_id !== null,
    raw: lead,
  };
}
