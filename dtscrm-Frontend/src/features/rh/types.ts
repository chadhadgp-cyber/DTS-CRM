export interface Agent {
  nom: string; role: string; color: string; init: string;
  ventes: number; obj: number; comm: number; note: number;
  conges: number; congesRestants: number;
}
export interface Conge {
  agent: string; type: string; debut: string; fin: string;
  jours: number; statut: "approved" | "pending" | "refused"; color: string;
}
