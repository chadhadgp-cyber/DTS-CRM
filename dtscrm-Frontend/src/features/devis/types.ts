export interface DocLine {
  id?: number;
  desc: string;
  qty: number;
  pu: number;
  unit?: string | null;
  discount?: number;
}

export type DocType = "Devis" | "Facture";
export type DocKind = "quote" | "invoice";

export interface DocTotals {
  ht: number;
  discount: number;
  tva: number;
  ttc: number;
  paid?: number;
  remaining?: number;
}

export interface Doc {
  key: string;
  kind: DocKind;
  type: DocType;
  id: number;
  number: string;
  client: string;
  clientId: number | null;
  clientEmail: string | null;
  clientPhone: string | null;
  date: string; // YYYY-MM-DD
  due: string; // YYYY-MM-DD
  tva: number;
  remise: number;
  statut: string; // label FR
  statusValue: string;
  convertedTo: string | null;
  lines: DocLine[];
  notes: string;
  terms: string | null;
  totals: DocTotals;
  agent: { id: number; name: string } | null;
  createdAt: string | null;
}

export interface DocCalc {
  ht: number;
  remiseAmt: number;
  htAfter: number;
  tvaAmt: number;
  ttc: number;
}

/** Calcul côté client pour l'aperçu d'un brouillon en cours d'édition */
export function calcDoc(doc: Pick<Doc, "lines" | "remise" | "tva">): DocCalc {
  const ht = doc.lines.reduce((s, l) => s + l.qty * l.pu * (1 - (l.discount ?? 0) / 100), 0);
  const remiseAmt = (ht * (doc.remise || 0)) / 100;
  const htAfter = ht - remiseAmt;
  const tvaAmt = (htAfter * (doc.tva || 0)) / 100;
  return { ht, remiseAmt, htAfter, tvaAmt, ttc: htAfter + tvaAmt };
}
