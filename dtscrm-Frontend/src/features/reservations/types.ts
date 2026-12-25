export type ResStatus = "Confirmée" | "En attente" | "Départ imminent" | "Annulée";
export type PayStatus = "Non payé" | "Acompte versé" | "Payé intégralement";

export interface Reservation {
  id: string;
  client: string;
  clientInitials: string;
  clientColor: string;
  destination: string;
  destinationEmoji: string;
  destinationGradient: string;
  dates: string;
  voyageurLabel: string;
  voyageurs: number;
  montant: number;
  montantPaye: number;
  payStatus: PayStatus;
  statut: ResStatus;
  detail: string;
}
