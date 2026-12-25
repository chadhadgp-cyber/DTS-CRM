export interface Channel {
  name: string;
  icon: string;
  color: string;
  icolor: string;
  status: "connected" | "pending" | "disconnected";
  leads: number;
  conv: string;
}

export interface PerfDatum { name: string; leads: number; color: string }

export interface Lead {
  nom: string;
  email: string;
  src: string;
  dest: string;
  time: string;
  color: string;
}

export interface CampMini { name: string; budget?: string; leads?: number; clics?: number; conv?: number; statut: string; date?: string; sent?: number; ouverture?: string }
export interface WaTemplate { name: string; vars: string; active: boolean }
export interface NewsCamp { name: string; date: string; ouverture: string; clics: string; sent: number; statut: string }
export interface Segment { name: string; count: number; color: string }
