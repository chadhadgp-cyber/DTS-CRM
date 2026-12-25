import { useState } from "react";
import { Panel } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";
import { Toggle } from "../../../components/ui/Toggle";
import { LEADS, NEWSLETTER_CAMPS, SEGMENTS, SOURCE_COLORS, SOURCE_LABELS, WA_TEMPLATES } from "../data";
import { ChHeader } from "./tabs1";
import { ChStats, SettingRow, ToggleRow, CampMini } from "./shared";

export function WhatsAppTab() {
  return (
    <>
      <ChHeader icon="fa-whatsapp" iconBg="rgba(37,211,102,.1)" iconColor="#25D366" title="WhatsApp Business" subtitle="Messagerie client, devis par chat, notifications automatiques · +216 71 234 567" badgeText="Connecté"
        badge={<Button variant="secondary" size="sm" icon="fa-cog" className="ml-2">Configurer</Button>} />
      <div className="p-6">
        <ChStats stats={[
          { val: "312", lbl: "Messages reçus", trend: "↑ +34%", up: true },
          { val: "48", lbl: "Leads WhatsApp", trend: "↑ +19%", up: true },
          { val: "94%", lbl: "Taux réponse" },
          { val: "8 min", lbl: "Délai moyen réponse" },
        ]} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Panel title={<span className="flex items-center gap-2"><i className="fas fa-bell text-teal" /> Notifications automatiques</span>}>
            <ToggleRow label="Confirmation de réservation" sub="Envoi auto après confirmation" defaultChecked />
            <ToggleRow label="Rappel 48h avant départ" defaultChecked />
            <ToggleRow label="Envoi de devis par WhatsApp" defaultChecked />
            <ToggleRow label="Message anniversaire client" />
            <ToggleRow label="Relance devis non répondu" sub="Après 48h sans réponse" defaultChecked />
          </Panel>
          <Panel title={<span className="flex items-center gap-2"><i className="fas fa-comment-dots text-teal" /> Templates de messages</span>} actionLabel="+ Créer" onAction={() => {}} flush>
            <div className="px-5 py-1.5">
              {WA_TEMPLATES.map((t) => (
                <SettingRow key={t.name} label={t.name} sub={<span className="font-mono text-[10.5px]">{t.vars}</span>} right={<ToggleRowless checked={t.active} />} />
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}

function ToggleRowless({ checked }: { checked: boolean }) {
  const [v, setV] = useState(checked);
  return <Toggle checked={v} onChange={setV} />;
}

export function EmailTab() {
  return (
    <>
      <ChHeader icon="fa-envelope" iconBg="rgba(240,165,0,.12)" iconColor="#B45309" title="Mailing transactionnel & commercial" subtitle="SMTP DTS CRM · contact@dtscrm.tn · Serveur : mail.dtscrm.tn" badgeText="Connecté"
        badge={<Button variant="secondary" size="sm" icon="fa-cog" className="ml-2">Configurer SMTP</Button>} />
      <div className="p-6">
        <ChStats stats={[
          { val: "4 820", lbl: "Emails envoyés", trend: "↑ +8%", up: true },
          { val: "68%", lbl: "Taux délivré" },
          { val: "42%", lbl: "Taux d'ouverture", trend: "↑ +5%", up: true },
          { val: "2.1%", lbl: "Taux de désabo", trend: "↓ -0.3%", up: false },
        ]} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Panel title={<span className="flex items-center gap-2"><i className="fas fa-robot text-teal" /> Emails automatiques</span>}>
            <ToggleRow label="Confirmation de devis reçu" defaultChecked />
            <ToggleRow label="Envoi devis / facture PDF" defaultChecked />
            <ToggleRow label="Relance devis sans réponse" sub="J+3, J+7" defaultChecked />
            <ToggleRow label="Email de bienvenue nouveau client" defaultChecked />
            <ToggleRow label="Rappel paiement facture" sub="5 jours avant échéance" defaultChecked />
            <ToggleRow label="Sondage satisfaction post-voyage" />
          </Panel>
          <Panel title={<span className="flex items-center gap-2"><i className="fas fa-server text-teal" /> Configuration SMTP</span>}>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2"><label className="text-xs font-semibold text-muted block mb-1">Serveur SMTP</label><input className="w-full border border-line rounded-lg px-3 py-2 text-sm" defaultValue="mail.dtscrm.tn" /></div>
              <div><label className="text-xs font-semibold text-muted block mb-1">Port</label><input className="w-full border border-line rounded-lg px-3 py-2 text-sm" defaultValue="587" /></div>
              <div><label className="text-xs font-semibold text-muted block mb-1">Sécurité</label><select className="w-full border border-line rounded-lg px-3 py-2 text-sm bg-white"><option>TLS</option><option>SSL</option></select></div>
              <div><label className="text-xs font-semibold text-muted block mb-1">Utilisateur</label><input className="w-full border border-line rounded-lg px-3 py-2 text-sm" defaultValue="contact@dtscrm.tn" /></div>
              <div><label className="text-xs font-semibold text-muted block mb-1">Mot de passe</label><input type="password" className="w-full border border-line rounded-lg px-3 py-2 text-sm" defaultValue="••••••••" /></div>
            </div>
            <div className="flex gap-2 mt-3">
              <Button variant="secondary" size="sm" icon="fa-vial">Tester la connexion</Button>
              <Button size="sm" icon="fa-save">Enregistrer</Button>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}

export function NewsletterTab({ onCreate }: { onCreate: () => void }) {
  return (
    <>
      <ChHeader icon="fa-newspaper" iconBg="rgba(124,58,237,.12)" iconColor="#7C3AED" title="Newsletter" subtitle="Campagnes newsletter, segments d'abonnés, tracking ouvertures" badgeText="Actif"
        badge={<Button size="sm" icon="fa-plus" className="ml-2" onClick={onCreate}>Créer campagne</Button>} />
      <div className="p-6">
        <ChStats stats={[
          { val: "2 840", lbl: "Abonnés actifs", trend: "↑ +6%", up: true },
          { val: "38%", lbl: "Taux d'ouverture moy.", trend: "↑ +3pt", up: true },
          { val: "12%", lbl: "Taux de clic moy." },
          { val: "18", lbl: "Campagnes envoyées" },
        ]} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Panel title={<span className="flex items-center gap-2"><i className="fas fa-history text-teal" /> Dernières campagnes</span>} flush>
            <div className="px-5 py-1.5">
              {NEWSLETTER_CAMPS.map((c) => <CampMini key={c.name} c={c} icon="fa-newspaper" iconBg="rgba(124,58,237,.12)" iconColor="#7C3AED" />)}
            </div>
          </Panel>
          <Panel title={<span className="flex items-center gap-2"><i className="fas fa-users-cog text-teal" /> Segments d'abonnés</span>} actionLabel="+ Créer segment" onAction={() => {}}>
            {SEGMENTS.map((s) => (
              <div key={s.name} className="flex items-center justify-between py-[9px] border-b border-sand last:border-0">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0" style={{ background: s.color }} />
                  <span className="text-[13px] font-semibold text-navy">{s.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[12.5px] text-muted">{s.count.toLocaleString("fr-TN")} abonnés</span>
                  <button className="w-[26px] h-[26px] rounded-md text-[11px] text-muted hover:text-navy hover:bg-sand" title="Envoyer à ce segment"><i className="fas fa-paper-plane" /></button>
                </div>
              </div>
            ))}
          </Panel>
        </div>
      </div>
    </>
  );
}

export function LeadsTab() {
  return (
    <>
      <ChHeader icon="fa-inbox" iconBg="rgba(6,214,160,.1)" iconColor="var(--color-success)" title="Leads entrants — tous canaux" subtitle="Centralisation automatique depuis tous les canaux connectés"
        badge={<><Button variant="secondary" size="sm" icon="fa-sync" className="ml-2">Synchroniser</Button><Button size="sm" icon="fa-filter" className="ml-2">Filtrer</Button></>} />
      <div className="p-6">
        {LEADS.map((l) => (
          <div key={l.nom} className="flex items-center gap-3 py-[11px] border-b border-line last:border-0">
            <div className="w-[38px] h-[38px] rounded-full text-white flex items-center justify-center font-bold text-[13px] shrink-0" style={{ background: l.color }}>{l.nom[0]}</div>
            <div className="flex-1 min-w-0">
              <div className="text-[13.5px] font-semibold text-navy truncate">{l.nom}</div>
              <div className="text-[11.5px] text-muted truncate">{l.email} · Intéressé par {l.dest}</div>
            </div>
            <span className="inline-flex items-center gap-1 text-[10.5px] font-bold px-2.5 py-1 rounded-full shrink-0" style={{ background: `${SOURCE_COLORS[l.src]}18`, color: SOURCE_COLORS[l.src] }}>
              <i className="fas fa-circle" style={{ fontSize: 6 }} /> {SOURCE_LABELS[l.src]}
            </span>
            <div className="text-[11px] text-muted w-20 text-right shrink-0">{l.time}</div>
            <Button size="sm" icon="fa-user-plus" className="shrink-0">Convertir</Button>
          </div>
        ))}
      </div>
    </>
  );
}
