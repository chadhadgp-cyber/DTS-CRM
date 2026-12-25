export type ClientStatus = "VIP" | "Confirmé" | "En attente" | "Prospect" | "Annulé";

export interface Client {
  id: number;
  prenom: string;
  nom: string;
  email: string;
  tel: string;
  ville: string;
  dest: string;
  voyages: number;
  total: number;
  note: number;
  statut: ClientStatus;
  color: string;
  /** Date de dernier contact (affichage long dans la fiche) */
  date: string;
  notes: string;
}

export interface VoyageRecord {
  dest: string;
  date: string;
  amount: number;
  status: "Confirmé" | "Terminé";
}
