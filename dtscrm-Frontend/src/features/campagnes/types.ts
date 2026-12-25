export interface Campagne {
  name: string;
  canal: string;
  icon: string;
  color: string;
  sent: number;
  opened: number;
  clicked: number;
  status: "Active" | "Planifiée";
}
