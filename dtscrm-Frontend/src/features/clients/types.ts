export type ClientStatus = "VIP" | "Confirmé" | "En attente" | "Prospect" | "Annulé";
export type ClientFilter = "all" | "vip" | "new" | "inactive" | "corporate";

export interface Client {
  id: number;
  prenom: string;
  nom: string;
  name: string;
  email: string | null;
  tel: string | null;
  phone: string | null;
  ville: string | null;
  city: string | null;
  country: string | null;
  client_type: "individual" | "company";
  company_name: string | null;
  dest: string | null;
  favorite_destination: string | null;
  voyages: number;
  trips_count: number;
  total: number;
  total_spent: number;
  note: number;
  satisfaction: number | null;
  statut: ClientStatus;
  status: string;
  color: string | null;
  /** Date de dernier contact (affichage long dans la fiche) */
  date: string;
  last_contact_at: string | null;
  notes: string | null;
  source: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content: string | null;
  marketing_consent: boolean;
  agent: { id: number; name: string } | null;
  created_at: string;
}

export interface VoyageRecord {
  dest: string;
  date: string;
  amount: number;
  status: "Confirmé" | "Terminé";
}
