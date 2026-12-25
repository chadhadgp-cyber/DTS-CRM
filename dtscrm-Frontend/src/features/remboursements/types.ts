export type RmbStatus = "pending" | "approved" | "paid" | "refused";

export interface Remboursement {
  id: string;
  client: string;
  resa: string;
  motif: string;
  montant: number;
  demande: number;
  statut: RmbStatus;
  date: string;
  color: string;
}
