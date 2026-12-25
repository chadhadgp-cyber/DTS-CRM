export interface Transaction {
  date: string; desc: string; cat: string; ref: string;
  debit: number; credit: number; solde: number; type: "recette" | "depense" | "virement";
}
export interface CashflowM { m: string; rec: number; dep: number }
export interface DepCat { name: string; montant: number; pct: number; color: string }
export interface BudgetRow { cat: string; budget: number; realise: number; color: string }
