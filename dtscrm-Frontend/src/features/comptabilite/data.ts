import type { BudgetRow, CashflowM, DepCat, Transaction } from "./types";

export const TRANSACTIONS: Transaction[] = [
  { date: "15 juin", desc: "Règlement Leila Bousbia — Dubai 7N", cat: "Vente package", ref: "RES-187", debit: 0, credit: 38400, solde: 341000, type: "recette" },
  { date: "14 juin", desc: "Achat hôtel Marriott Dubai (NET)", cat: "Achat hôtel", ref: "PO-441", debit: 29800, credit: 0, solde: 302600, type: "depense" },
  { date: "13 juin", desc: "Commission Turkish Airlines", cat: "Commission fournisseur", ref: "COM-089", debit: 0, credit: 4200, solde: 332400, type: "recette" },
  { date: "12 juin", desc: "Campagne Meta Ads — Juin", cat: "Marketing", ref: "MKT-012", debit: 1200, credit: 0, solde: 328200, type: "depense" },
  { date: "11 juin", desc: "Règlement Famille Hamdi — Marrakech", cat: "Vente package", ref: "RES-186", debit: 0, credit: 5600, solde: 329400, type: "recette" },
  { date: "10 juin", desc: "Salaires équipe juin", cat: "Salaires", ref: "SAL-06", debit: 12400, credit: 0, solde: 323800, type: "depense" },
  { date: "09 juin", desc: "Loyer bureau Tunis", cat: "Loyer", ref: "LOY-06", debit: 2200, credit: 0, solde: 336200, type: "depense" },
  { date: "08 juin", desc: "Règlement Société Tunair — Dubai", cat: "Vente package", ref: "RES-185", debit: 0, credit: 24000, solde: 338400, type: "recette" },
];

export const CASHFLOW: CashflowM[] = [
  { m: "Jan", rec: 98, dep: 68 }, { m: "Fév", rec: 118, dep: 74 }, { m: "Mar", rec: 142, dep: 88 },
  { m: "Avr", rec: 130, dep: 82 }, { m: "Mai", rec: 163, dep: 96 }, { m: "Juin", rec: 184, dep: 112 },
];

export const DEP_CAT: DepCat[] = [
  { name: "Achats fournisseurs", montant: 74000, pct: 66, color: "#0F2B4C" },
  { name: "Salaires", montant: 12400, pct: 11, color: "#00B4D8" },
  { name: "Marketing", montant: 8400, pct: 7.5, color: "#F0A500" },
  { name: "Loyer & charges", montant: 8600, pct: 7.7, color: "#7C3AED" },
  { name: "Divers", montant: 8600, pct: 7.8, color: "#EF4444" },
];

export const BUDGET_DATA: BudgetRow[] = [
  { cat: "Ventes packages", budget: 200000, realise: 184000, color: "var(--color-teal)" },
  { cat: "Commissions", budget: 30000, realise: 28000, color: "#0284C7" },
  { cat: "Achats fournisseurs", budget: 100000, realise: 74000, color: "var(--color-navy)" },
  { cat: "Salaires", budget: 15000, realise: 12400, color: "#7C3AED" },
  { cat: "Marketing", budget: 10000, realise: 8400, color: "#F0A500" },
  { cat: "Loyer & charges", budget: 9000, realise: 8600, color: "#EF4444" },
];

export const TABS = [
  { id: "dashboard", label: "Vue générale", icon: "fa-chart-pie" },
  { id: "tresorerie", label: "Trésorerie", icon: "fa-money-bill-wave" },
  { id: "depenses", label: "Dépenses", icon: "fa-credit-card" },
  { id: "recettes", label: "Recettes", icon: "fa-hand-holding-usd" },
  { id: "budget", label: "Budget", icon: "fa-tasks" },
  { id: "rapports", label: "Rapports", icon: "fa-file-alt" },
];

export const TXN_FILTERS = [
  { key: "all", label: "Toutes" },
  { key: "recette", label: "💰 Recettes" },
  { key: "depense", label: "💳 Dépenses" },
  { key: "virement", label: "🔄 Virements" },
];

export const DASH_KPIS = [
  { label: "Recettes juin", value: "184K TND", icon: "fa-arrow-up", tone: "blue" as const, trend: { text: "+22%", direction: "up" as const } },
  { label: "Dépenses juin", value: "112K TND", icon: "fa-arrow-down", tone: "rose" as const, trend: { text: "+8%", direction: "down" as const } },
  { label: "Résultat net", value: "72K TND", icon: "fa-balance-scale", tone: "teal" as const },
  { label: "Trésorerie totale", value: "341K TND", icon: "fa-piggy-bank", tone: "gold" as const },
];

export const REC_KPIS = [
  { label: "Ventes packages", value: "142K TND", icon: "fa-suitcase", tone: "blue" as const },
  { label: "Commissions fournisseurs", value: "28K TND", icon: "fa-percent", tone: "teal" as const },
  { label: "Frais de dossier", value: "14K TND", icon: "fa-tag", tone: "gold" as const },
  { label: "Remboursements", value: "0 TND", icon: "fa-handshake", tone: "rose" as const },
];

export const REPORTS = [
  { icon: "📊", title: "Compte de résultat P&L", desc: "Produits, charges, résultat net", btn: "Télécharger PDF", primary: true },
  { icon: "⚖️", title: "Bilan comptable", desc: "Actif, passif, capitaux propres", btn: "Télécharger PDF", primary: true },
  { icon: "🧾", title: "Déclaration TVA", desc: "TVA collectée / déductible", btn: "Exporter", primary: true },
  { icon: "📋", title: "Grand Livre", desc: "Toutes les écritures comptables", btn: "Excel", primary: false },
  { icon: "🤝", title: "Rapport fournisseurs", desc: "Achats, commissions, balances", btn: "PDF", primary: false },
  { icon: "💰", title: "Commissions agents", desc: "Commissions dues par agent", btn: "PDF", primary: false },
];
