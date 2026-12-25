export type StageId = "prospect" | "devis" | "negociation" | "confirme" | "perdu";

export interface Stage {
  id: StageId;
  name: string;
  color: string;
  probClass: "prob-high" | "prob-med" | "prob-low" | "prob-new";
}

export interface Opportunity {
  id: number;
  stage: StageId;
  client: string;
  dest: string;
  amount: number; // TND
  prob: number; // %
  date: string;
  agent: string;
  color: string;
}
