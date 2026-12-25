import { Panel } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";
import { KpiCard } from "../../../components/ui/KpiCard";
import { FilterPills } from "../../../components/ui/FilterPills";
import { useToast } from "../../../components/ui/Toast";
import { cn } from "../../../lib/utils";
import { BUDGET_DATA, CASHFLOW, DASH_KPIS, DEP_CAT, REC_KPIS, REPORTS, TRANSACTIONS, TXN_FILTERS } from "../data";
import type { Transaction } from "../types";

const fmt = (n: number) => `${n.toLocaleString("fr-TN")} TND`;
const maxCf = Math.max(...CASHFLOW.map((m) => Math.max(m.rec, m.dep)));

function TxnIcon({ type }: { type: Transaction["type"] }) {
  const neg = type !== "recette";
  return (
    <div className={cn("w-9 h-9 rounded-[10px] flex items-center justify-center text-[14px] shrink-0", neg ? "bg-danger/10 text-danger" : "bg-success/10 text-success")}>
      <i className={cn("fas", neg ? "fa-arrow-up" : "fa-arrow-down")} />
    </div>
  );
}

function TxnRow({ t, showRef = false }: { t: Transaction; showRef?: boolean }) {
  const pos = t.type === "recette";
  return (
    <div className="flex items-center gap-3 py-[11px] border-b border-line last:border-0">
      <TxnIcon type={t.type} />
      <div className="flex-1 min-w-0">
        <div className="text-[13.5px] font-semibold text-navy truncate">{t.desc}</div>
        <div className="text-[11.5px] text-muted">{t.date} · {showRef ? t.ref : t.cat}</div>
      </div>
      <div className={cn("text-[13.5px] font-bold", pos ? "text-success" : "text-danger")}>
        {pos ? "+" : "-"}{fmt(t.credit || t.debit)}
      </div>
    </div>
  );
}

export function DashboardTab({ onGoTresorerie }: { onGoTresorerie: () => void }) {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        {DASH_KPIS.map((k) => <KpiCard key={k.label} {...k} />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <Panel title={<span className="flex items-center gap-2"><i className="fas fa-chart-bar text-teal" /> Cash flow 6 mois</span>}>
          <div className="p-5 flex items-end gap-4 h-[180px]">
            {CASHFLOW.map((m) => (
              <div key={m.m} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <div className="flex gap-[3px] items-end flex-1 w-full justify-center">
                  <div className="w-3.5 rounded-t-[3px] bg-teal" style={{ height: `${(m.rec / maxCf) * 100}%` }} title={`Recettes: ${m.rec}K`} />
                  <div className="w-3.5 rounded-t-[3px] bg-danger/60" style={{ height: `${(m.dep / maxCf) * 100}%` }} title={`Dépenses: ${m.dep}K`} />
                </div>
                <div className="text-[11px] text-muted">{m.m}</div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title={<span className="flex items-center gap-2"><i className="fas fa-chart-donut text-teal" /> Répartition dépenses</span>}>
          <div className="p-5">
            {DEP_CAT.map((d) => (
              <div key={d.name} className="mb-2.5">
                <div className="flex justify-between text-[12.5px] mb-1">
                  <span className="font-semibold text-navy">{d.name}</span>
                  <span className="text-muted">{fmt(d.montant)} · {d.pct}%</span>
                </div>
                <div className="h-2 bg-sand rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${d.pct}%`, background: d.color }} />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <Panel title={<span className="flex items-center gap-2"><i className="fas fa-list text-teal" /> Dernières transactions</span>}
        action={<button className="text-[12.5px] font-semibold text-teal hover:underline" onClick={onGoTresorerie}>Voir tout →</button>} flush>
        <div className="px-5 py-1.5">
          {TRANSACTIONS.slice(0, 5).map((t, i) => <TxnRow key={i} t={t} />)}
        </div>
      </Panel>
    </>
  );
}

export function TresorerieTab({ filter, onFilter }: { filter: string; onFilter: (k: string) => void }) {
  const list = filter === "all" ? TRANSACTIONS : TRANSACTIONS.filter((t) => t.type === filter);
  return (
    <>
      <FilterPills className="mb-4" options={TXN_FILTERS} value={filter} onChange={onFilter} />
      <Panel flush>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11.5px] uppercase tracking-wide text-muted border-b border-line">
                <th className="px-5 py-3 font-semibold">Date</th><th className="px-3 py-3 font-semibold">Description</th>
                <th className="px-3 py-3 font-semibold">Catégorie</th><th className="px-3 py-3 font-semibold">Référence</th>
                <th className="px-3 py-3 font-semibold text-right">Débit</th><th className="px-3 py-3 font-semibold text-right">Crédit</th>
                <th className="px-5 py-3 font-semibold text-right">Solde</th>
              </tr>
            </thead>
            <tbody>
              {list.map((t, i) => (
                <tr key={i} className="border-b border-line last:border-0 hover:bg-sand/50">
                  <td className="px-5 py-3 text-[12.5px] text-muted whitespace-nowrap">{t.date}</td>
                  <td className="px-3 py-3 font-semibold text-navy">{t.desc}</td>
                  <td className="px-3 py-3"><span className="text-[10.5px] font-bold px-2.5 py-1 rounded-full bg-navy/5 text-navy">{t.cat}</span></td>
                  <td className="px-3 py-3 text-[12px] font-mono text-muted">{t.ref}</td>
                  <td className="px-3 py-3 text-right text-danger">{t.debit > 0 ? `${fmt(t.debit)}` : ""}</td>
                  <td className="px-3 py-3 text-right text-success font-semibold">{t.credit > 0 ? fmt(t.credit) : ""}</td>
                  <td className="px-5 py-3 text-right font-semibold text-navy whitespace-nowrap">{fmt(t.solde)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}

export function DepensesTab() {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
        {DEP_CAT.map((d) => (
          <div key={d.name} className="bg-white border border-line rounded-xl p-4">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
              <span className="text-[13px] font-bold text-navy">{d.name}</span>
            </div>
            <div className="text-xl font-bold" style={{ color: d.color }}>{fmt(d.montant)}</div>
            <div className="text-[11.5px] text-muted mt-0.5">{d.pct}% du total dépenses</div>
          </div>
        ))}
      </div>
      <Panel title={<span className="flex items-center gap-2"><i className="fas fa-list text-teal" /> Détail des dépenses</span>} flush>
        <div className="px-5 py-1.5">
          {TRANSACTIONS.filter((t) => t.type === "depense").map((t, i) => <TxnRow key={i} t={t} />)}
        </div>
      </Panel>
    </>
  );
}

export function RecettesTab() {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        {REC_KPIS.map((k) => <KpiCard key={k.label} {...k} />)}
      </div>
      <Panel title={<span className="flex items-center gap-2"><i className="fas fa-list text-teal" /> Factures encaissées</span>} flush>
        <div className="px-5 py-1.5">
          {TRANSACTIONS.filter((t) => t.type === "recette").map((t, i) => <TxnRow key={i} t={t} showRef />)}
        </div>
      </Panel>
    </>
  );
}

export function BudgetTab() {
  return (
    <Panel title={<span className="flex items-center gap-2"><i className="fas fa-tasks text-teal" /> Suivi budgétaire 2025</span>} actionLabel="Modifier budget →" onAction={() => {}}>
      {BUDGET_DATA.map((b) => {
        const pct = Math.round((b.realise / b.budget) * 100);
        const ok = pct <= 100;
        return (
          <div key={b.cat} className="mb-4">
            <div className="flex justify-between items-center mb-1.5 flex-wrap gap-2">
              <span className="text-[13.5px] font-semibold text-navy">{b.cat}</span>
              <div className="flex gap-4 text-[12.5px]">
                <span className="text-muted">Budget : {fmt(b.budget)}</span>
                <span className={cn("font-bold", ok ? "text-success" : "text-danger")}>Réalisé : {fmt(b.realise)} ({pct}%)</span>
              </div>
            </div>
            <div className="h-3 bg-sand rounded-full overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${Math.min(pct, 100)}%`, background: ok ? b.color : "var(--color-danger)" }} />
            </div>
          </div>
        );
      })}
    </Panel>
  );
}

export function RapportsTab() {
  const toast = useToast();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {REPORTS.map((r) => (
        <div key={r.title} className="cursor-pointer" onClick={() => toast.info(`Génération ${r.title.toLowerCase()} en cours…`)}>
        <Panel>
          <div className="p-6 text-center">
            <div className="text-4xl mb-3">{r.icon}</div>
            <div className="font-bold text-sm text-navy mb-1">{r.title}</div>
            <div className="text-xs text-muted mb-3.5">{r.desc}</div>
            <Button size="sm" variant={r.primary ? "primary" : "secondary"} icon={r.btn.includes("Excel") ? "fa-file-excel" : r.btn.includes("PDF") ? "fa-file-pdf" : "fa-download"}>
              {r.btn}
            </Button>
          </div>
        </Panel>
        </div>
      ))}
    </div>
  );
}
