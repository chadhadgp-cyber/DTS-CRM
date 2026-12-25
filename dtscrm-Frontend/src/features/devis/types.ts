export interface DocLine {
  desc: string;
  qty: number;
  pu: number;
}

export type DocType = "Devis" | "Facture";
export type DocStatus = "En attente" | "Accepté" | "Payée" | "Impayé";

export interface Doc {
  id: string;
  type: DocType;
  client: string;
  dest: string;
  date: string; // YYYY-MM-DD
  due: string;
  tva: number;
  remise: number;
  statut: DocStatus;
  convertedTo: string | null;
  lines: DocLine[];
  notes: string;
}

export interface DocCalc {
  ht: number;
  remiseAmt: number;
  htAfter: number;
  tvaAmt: number;
  ttc: number;
}

export function calcDoc(doc: Pick<Doc, "lines" | "remise" | "tva">): DocCalc {
  const ht = doc.lines.reduce((s, l) => s + l.qty * l.pu, 0);
  const remiseAmt = (ht * (doc.remise || 0)) / 100;
  const htAfter = ht - remiseAmt;
  const tvaAmt = (htAfter * (doc.tva || 13)) / 100;
  return { ht, remiseAmt, htAfter, tvaAmt, ttc: htAfter + tvaAmt };
}
