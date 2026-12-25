import { useMemo, useState } from "react";
import { KpiCard } from "../../components/ui/KpiCard";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Field, FormGrid, Input, Select, Textarea } from "../../components/ui/Input";
import { FID_KPIS, MEMBERS, REWARDS } from "./data";
import { TIER_COUNTS, TIER_META, type Tier } from "./types";
import { cn } from "../../lib/utils";

const TIERS: Tier[] = ["Bronze", "Argent", "Or"];
const nf = new Intl.NumberFormat("fr-TN", { maximumFractionDigits: 0 });

export default function FidelitePage() {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [rewardOpen, setRewardOpen] = useState(false);
  const [tierOpen, setTierOpen] = useState(false);

  useTopbarActions(
    <>
      <Button variant="secondary" size="sm" onClick={() => setRewardOpen(true)}><i className="fas fa-gift" /> Récompense</Button>
      <Button variant="primary" size="sm" onClick={() => setAdjustOpen(true)}><i className="fas fa-plus" /> Ajuster points</Button>
    </>,
  );

  const members = useMemo(() => {
    const q = search.toLowerCase();
    return MEMBERS.filter(
      (m) => (filter === "all" || m.tier === filter) && m.nom.toLowerCase().includes(q),
    );
  }, [filter, search]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {FID_KPIS.map((k) => (
          <KpiCard key={k.label} label={k.label} value={k.value} icon={k.icon} tone={k.tone}
            trend={"trend" in k ? { text: k.trend!, direction: "up" } : undefined} />
        ))}
      </div>

      <div className="bg-white rounded-panel border border-line p-5">
        <div className="flex items-center justify-between pb-4 border-b border-line">
          <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2">
            <i className="fas fa-layer-group text-teal text-sm" /> Niveaux de fidélité
          </h3>
          <Button variant="secondary" size="sm" onClick={() => setTierOpen(true)}>⚙️ Configurer les seuils</Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          {TIERS.map((t) => {
            const meta = TIER_META[t];
            return (
              <div key={t} className="rounded-2xl p-5 min-h-[200px] flex flex-col justify-between text-white" style={{ background: meta.gradient }}>
                <div>
                  <div className="text-[32px] mb-2">{meta.icon}</div>
                  <div className="font-display text-[20px] font-bold">{t}</div>
                  <div className="text-[12px] opacity-85 mt-0.5">{meta.range}</div>
                </div>
                <div>
                  <div className="text-[28px] font-bold">{TIER_COUNTS[t]}</div>
                  <div className="text-[11px] opacity-85">membres actuels</div>
                  <div className="mt-2.5 text-[11.5px] opacity-90 leading-relaxed">
                    {meta.perks.map((p) => (
                      <div key={p}><i className="fas fa-check w-3.5 inline-block" /> {p}</div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white rounded-panel border border-line">
          <div className="px-5 py-3.5 border-b border-line">
            <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2">
              <i className="fas fa-users text-teal text-sm" /> Membres du programme
            </h3>
          </div>
          <div className="px-5 py-3.5 border-b border-line">
            <div className="flex flex-wrap gap-2">
              {[
                { key: "all", label: "Tous (186)" },
                { key: "Or", label: "🥇 Or" },
                { key: "Argent", label: "🥈 Argent" },
                { key: "Bronze", label: "🥉 Bronze" },
              ].map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-[12.5px] font-semibold transition-colors border",
                    filter === f.key ? "bg-navy text-white border-navy" : "bg-white text-muted border-border hover:border-teal hover:text-teal",
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un membre…"
              className="mt-3 w-full max-w-xs px-3 py-2 text-[13px] border-[1.5px] border-border rounded-lg focus:outline-none focus:border-teal"
            />
          </div>
          <div className="px-5 py-1.5">
            {members.map((m) => {
              const meta = TIER_META[m.tier];
              const pct = m.nextTier ? Math.round((m.points / (m.points + m.next)) * 100) : 100;
              return (
                <div key={m.nom} className="flex items-center gap-3 py-3 border-b border-line/60 last:border-0">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-bold text-white shrink-0" style={{ background: m.color }}>
                    {m.init}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-navy text-[13.5px]">{m.nom}</span>
                      <span className="text-[10.5px] font-bold px-2.5 py-0.5 rounded-full" style={{ background: `${meta.text}1F`, color: meta.text }}>
                        {meta.icon} {m.tier}
                      </span>
                    </div>
                    <div className="text-[11.5px] text-muted mt-0.5">
                      {nf.format(m.points)} points {m.nextTier ? `· ${nf.format(m.next)} pour ${m.nextTier}` : "· Niveau maximum"}
                    </div>
                    <div className="h-[7px] bg-sand rounded-full overflow-hidden mt-1.5">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: meta.text === "#8C5A2B" ? "#8C5A2B" : meta.text === "#5A6478" ? "#8A94A6" : "#F0A500" }} />
                    </div>
                  </div>
                </div>
              );
            })}
            {members.length === 0 && <div className="py-10 text-center text-muted text-sm">Aucun membre trouvé</div>}
          </div>
        </div>

        <div className="bg-white rounded-panel border border-line h-fit">
          <div className="px-5 py-3.5 border-b border-line">
            <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2">
              <i className="fas fa-gift text-teal text-sm" /> Catalogue de récompenses
            </h3>
          </div>
          <div className="p-4 flex flex-col gap-2.5">
            {REWARDS.map((r) => (
              <div key={r.name} className="border-[1.5px] border-border rounded-xl p-3.5 flex items-center gap-3 hover:border-gold transition-colors">
                <div className="w-10 h-10 rounded-lg bg-gold/10 text-gold flex items-center justify-center text-[16px] shrink-0">
                  <i className={cn("fas", r.icon)} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold text-navy">{r.name}</div>
                  <div className="text-[11px] text-muted">Min. niveau {TIER_META[r.tier].icon} {r.tier}</div>
                </div>
                <div className="text-[13px] font-bold text-gold whitespace-nowrap">{nf.format(r.cost)} pts</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal open={adjustOpen} onClose={() => setAdjustOpen(false)} title="Ajuster les points" size="md"
        footer={<div className="flex justify-end gap-2 w-full"><Button variant="secondary" onClick={() => setAdjustOpen(false)}>Annuler</Button><Button variant="primary" onClick={() => setAdjustOpen(false)}><i className="fas fa-save" /> Appliquer</Button></div>}
      >
        <FormGrid>
          <Field label="Client *" required full><Select><option>Sélectionner un membre</option>{MEMBERS.map((m) => <option key={m.nom}>{m.nom}</option>)}</Select></Field>
          <Field label="Action"><Select><option>Ajouter des points</option><option>Retirer des points</option></Select></Field>
          <Field label="Nombre de points"><Input type="number" placeholder="500" /></Field>
          <Field label="Raison" full><Input placeholder="Ex: Bonus parrainage, geste commercial…" /></Field>
        </FormGrid>
      </Modal>

      <Modal open={rewardOpen} onClose={() => setRewardOpen(false)} title="Nouvelle récompense" size="md"
        footer={<div className="flex justify-end gap-2 w-full"><Button variant="secondary" onClick={() => setRewardOpen(false)}>Annuler</Button><Button variant="primary" onClick={() => setRewardOpen(false)}><i className="fas fa-save" /> Ajouter au catalogue</Button></div>}
      >
        <FormGrid>
          <Field label="Nom de la récompense *" required full><Input placeholder="Ex: Surclassement business gratuit" /></Field>
          <Field label="Coût en points *" required><Input type="number" placeholder="2000" /></Field>
          <Field label="Niveau minimum requis"><Select><option>Bronze</option><option>Argent</option><option>Or</option></Select></Field>
          <Field label="Description" full><Textarea rows={3} /></Field>
        </FormGrid>
      </Modal>

      <Modal open={tierOpen} onClose={() => setTierOpen(false)} title="Configurer les seuils de niveaux" size="md"
        footer={<div className="flex justify-end gap-2 w-full"><Button variant="secondary" onClick={() => setTierOpen(false)}>Annuler</Button><Button variant="primary" onClick={() => setTierOpen(false)}><i className="fas fa-save" /> Enregistrer</Button></div>}
      >
        <FormGrid>
          <Field label="🥉 Seuil Bronze (départ)"><Input type="number" defaultValue={0} /></Field>
          <Field label="🥈 Seuil Argent (à partir de)"><Input type="number" defaultValue={3000} /></Field>
          <Field label="🥇 Seuil Or (à partir de)" full><Input type="number" defaultValue={8000} /></Field>
          <Field label="Points gagnés par TND dépensé" full><Input type="number" defaultValue={1} step={0.1} /></Field>
        </FormGrid>
      </Modal>
    </div>
  );
}
