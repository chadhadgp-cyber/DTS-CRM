import type { ReactNode } from "react";
import { Panel } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";
import { Select, Input } from "../../../components/ui/Input";
import { cn } from "../../../lib/utils";
import { CHANNELS, PERF_DATA, META_CAMPS, GOOGLE_CAMPS } from "../data";
import { ChStats, SettingRow, ToggleRow, ConnectedBadge, CodeBox, CampMini } from "./shared";

const maxLeads = Math.max(...PERF_DATA.map((d) => d.leads));

export function OverviewTab() {
  return (
    <div className="p-6">
      <div className="font-display text-base font-bold text-navy mb-4">Canaux connectés</div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
        {CHANNELS.map((c) => (
          <div
            key={c.name}
            className={cn(
              "bg-white border-[1.5px] rounded-[14px] p-[18px] relative overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-card cursor-pointer",
              c.status === "connected" ? "border-success/40" : "border-line",
            )}
          >
            <div className="absolute top-3 right-3">
              {c.status === "connected" && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-success/10 text-success-dark">
                  <i className="fas fa-circle" style={{ fontSize: 7 }} /> Connecté
                </span>
              )}
              {c.status === "pending" && <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-gold/15 text-gold-dark">⏳ En attente</span>}
              {c.status === "disconnected" && <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-danger/10 text-danger">○ Non connecté</span>}
            </div>
            <div className="w-11 h-11 rounded-xl flex items-center justify-center text-[20px] mb-3" style={{ background: c.color, color: c.icolor }}>{c.icon}</div>
            <div className="text-sm font-bold text-navy">{c.name}</div>
            <div className="flex gap-3.5 mt-2.5">
              <div><div className="text-sm font-bold text-navy">{c.leads || "—"}</div><div className="text-[10px] text-muted">Leads</div></div>
              <div><div className="text-sm font-bold text-navy">{c.conv}</div><div className="text-[10px] text-muted">Conv.</div></div>
            </div>
          </div>
        ))}
      </div>
      <Panel title={<span className="flex items-center gap-2"><i className="fas fa-chart-bar text-teal" /> Performance comparative des canaux</span>} flush>
        <div className="p-5 space-y-2">
          {PERF_DATA.map((d) => (
            <div key={d.name} className="flex items-center gap-3 py-2 border-b border-sand last:border-0">
              <div className="min-w-[110px] text-[13px] font-semibold text-navy">{d.name}</div>
              <div className="flex-1 h-2 bg-sand rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${Math.round((d.leads / maxLeads) * 100)}%`, background: d.color }} />
              </div>
              <div className="min-w-[70px] text-[13px] font-bold text-navy text-right">{d.leads} leads</div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

export function ChHeader({ icon, iconBg, iconColor, title, subtitle, badgeText, badge }: { icon: string; iconBg: string; iconColor: string; title: string; subtitle: string; badgeText?: string; badge?: ReactNode }) {
  return (
    <div className="flex items-center gap-4 px-6 py-5 bg-white border-b border-line">
      <div className="w-[52px] h-[52px] rounded-[14px] flex items-center justify-center text-[22px] shrink-0" style={{ background: iconBg, color: iconColor }}>
        <i className={cn("fas", icon)} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-display text-lg font-bold text-navy">{title}</div>
        <div className="text-[12.5px] text-muted mt-0.5">{subtitle}</div>
      </div>
      {badgeText === "Actif" ? (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-bold bg-success/10 text-success-dark"><i className="fas fa-circle" style={{ fontSize: 8 }} /> Actif</span>
      ) : badgeText === "Connecté" ? (
        <ConnectedBadge />
      ) : null}
      {badge}
    </div>
  );
}

const CODE_FORM = `<div id="dts-form"></div>\n<script src="https://cdn.dtscrm.tn/form.js"\n  data-id="DTS-4471"></script>`;
const CODE_IFRAME = `<iframe src="https://widget.dtscrm.tn/?id=DTS-4471"\n  width="380" height="400" frameborder="0"></iframe>`;

export function WebsiteTab() {
  return (
    <>
      <ChHeader icon="fa-globe" iconBg="rgba(0,180,216,.1)" iconColor="var(--color-teal)" title="Site web dtscrm.tn" subtitle="Formulaire de contact + widget de réservation embarqué" badgeText="Connecté"
        badge={<Button variant="secondary" size="sm" icon="fa-cog" className="ml-2">Configurer</Button>} />
      <div className="p-6">
        <ChStats stats={[
          { val: "3 240", lbl: "Visites / mois", trend: "↑ +12%", up: true },
          { val: "94", lbl: "Formulaires soumis", trend: "↑ +18%", up: true },
          { val: "37", lbl: "Réservations widget", trend: "↑ +9%", up: true },
          { val: "2.9%", lbl: "Taux conversion", trend: "↑ +0.4pt", up: true },
        ]} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Panel title={<span className="flex items-center gap-2"><i className="fas fa-file-alt text-teal" /> Formulaire de contact</span>}>
            <SettingRow label="Email de notification" sub="contact@dtscrm.tn" right={<Button variant="secondary" size="sm" icon="fa-edit" />} />
            <ToggleRow label="Assignation automatique" sub="Agent disponible (round-robin)" defaultChecked />
            <ToggleRow label="Email de confirmation client" defaultChecked />
            <SettingRow label="Étape pipeline par défaut" sub="Prospect" right={<Button variant="secondary" size="sm" icon="fa-edit" />} />
            <div className="mt-4">
              <div className="text-xs font-bold text-muted mb-2 uppercase tracking-wide">Code d'intégration</div>
              <CodeBox code={CODE_FORM} />
            </div>
          </Panel>
          <Panel title={<span className="flex items-center gap-2"><i className="fas fa-calendar-check text-teal" /> Widget réservation</span>}>
            <div className="rounded-xl bg-gradient-to-br from-navy to-[#1A3A60] p-5 flex items-center justify-center min-h-[160px] mb-3.5">
              <div className="bg-white rounded-xl p-4 w-[260px]">
                <div className="font-display text-sm font-bold text-navy mb-2.5">✈️ Réservez votre voyage</div>
                <Select className="w-full mb-2 text-xs"><option>Choisir la destination…</option></Select>
                <Input type="date" className="w-full mb-2 text-xs" />
                <button className="w-full bg-gold text-navy border-none py-2 rounded-lg font-bold text-[13px]">Vérifier disponibilité</button>
              </div>
            </div>
            <CodeBox code={CODE_IFRAME} />
          </Panel>
        </div>
      </div>
    </>
  );
}

export function MetaTab({ onConfigure }: { onConfigure: () => void }) {
  return (
    <>
      <ChHeader icon="fa-facebook" iconBg="rgba(66,103,178,.12)" iconColor="#4267B2" title="Meta Ads (Facebook & Instagram)" subtitle="Publicités ciblées, Lead Forms, Pixel · Compte : DTS Voyages TN" badgeText="Connecté"
        badge={<Button variant="secondary" size="sm" icon="fa-cog" className="ml-2" onClick={onConfigure}>Configurer</Button>} />
      <div className="p-6">
        <ChStats stats={[
          { val: "48 200", lbl: "Impressions", trend: "↑ +22%", up: true },
          { val: "1 840", lbl: "Clics", trend: "↑ +14%", up: true },
          { val: "73", lbl: "Leads captés", trend: "↑ +41%", up: true },
          { val: "3,8%", lbl: "CTR", trend: "↑ +0.9pt", up: true },
        ]} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Panel title={<span className="flex items-center gap-2"><i className="fas fa-ad text-teal" /> Campagnes actives</span>} actionLabel="+ Nouvelle" onAction={() => {}} flush>
            <div className="px-5 py-1.5">
              {META_CAMPS.map((c) => <CampMini key={c.name} c={c} icon="fa-facebook" iconBg="rgba(66,103,178,.1)" iconColor="#4267B2" />)}
            </div>
          </Panel>
          <Panel title={<span className="flex items-center gap-2"><i className="fas fa-cogs text-teal" /> Configuration</span>}>
            <SettingRow label="Pixel Meta" sub="ID : 1234567890123456" right={<span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-success/10 text-success-dark">Actif</span>} />
            <ToggleRow label="Lead Forms → CRM" sub="Synchronisation automatique des leads" defaultChecked />
            <ToggleRow label="Audiences personnalisées" sub="Synchro liste clients DTS CRM" defaultChecked />
            <ToggleRow label="Retargeting clients inactifs" />
            <SettingRow label="Budget mensuel" sub="1 200 TND / mois" right={<Button variant="secondary" size="sm" icon="fa-edit" />} />
          </Panel>
        </div>
      </div>
    </>
  );
}

export function GoogleTab({ onConfigure }: { onConfigure: () => void }) {
  return (
    <>
      <ChHeader icon="fa-google" iconBg="rgba(234,67,53,.1)" iconColor="#EA4335" title="Google Ads" subtitle="Search, Display & YouTube · Compte : DTS-CRM-4471" badgeText="Connecté"
        badge={<Button variant="secondary" size="sm" icon="fa-cog" className="ml-2" onClick={onConfigure}>Configurer</Button>} />
      <div className="p-6">
        <ChStats stats={[
          { val: "31 600", lbl: "Impressions", trend: "↑ +17%", up: true },
          { val: "2 140", lbl: "Clics", trend: "↑ +23%", up: true },
          { val: "58", lbl: "Conversions", trend: "↑ +28%", up: true },
          { val: "6.8%", lbl: "CTR", trend: "↑ +1.2pt", up: true },
        ]} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Panel title={<span className="flex items-center gap-2"><i className="fas fa-search text-teal" /> Campagnes Search</span>} actionLabel="+ Nouvelle" onAction={() => {}} flush>
            <div className="px-5 py-1.5">
              {GOOGLE_CAMPS.map((c) => <CampMini key={c.name} c={c} icon="fa-search" iconBg="rgba(234,67,53,.1)" iconColor="#EA4335" />)}
            </div>
          </Panel>
          <Panel title={<span className="flex items-center gap-2"><i className="fas fa-cogs text-teal" /> Configuration</span>}>
            <SettingRow label="Tag de conversion" sub="AW-987654321/abcDEF" right={<span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-success/10 text-success-dark">Actif</span>} />
            <ToggleRow label="Customer Match" sub="Synchro emails clients pour ciblage" defaultChecked />
            <ToggleRow label="Remarketing dynamique" defaultChecked />
            <SettingRow label="Budget mensuel" sub="950 TND / mois" right={<Button variant="secondary" size="sm" icon="fa-edit" />} />
          </Panel>
        </div>
      </div>
    </>
  );
}
