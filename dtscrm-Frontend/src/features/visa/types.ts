export type VisaStatus = "urgent" | "collecte" | "attente" | "depot" | "accorde" | "refuse";

export interface VisaCase {
  client: string;
  dest: string;
  type: string;
  docs: string[];
  docsOk: number;
  docsTotal: number;
  depart: string;
  jours: number;
  statut: VisaStatus;
  color: string;
}

export interface PassportExpiry {
  client: string;
  expire: string;
  jours: number;
  color: string;
}
