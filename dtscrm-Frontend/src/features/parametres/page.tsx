import { useState } from "react";
import { Panel } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Field, FormGrid, Input, Select } from "../../components/ui/Input";
import { Toggle } from "../../components/ui/Toggle";
import { Badge } from "../../components/ui/Badge";
import { useToast } from "../../components/ui/Toast";
import { cn } from "../../lib/utils";
import { NOTIFS, SECTIONS, TEAM } from "./data";

function NotifRow({ title, sub, defaultChecked }: { title: string; sub: string; defaultChecked: boolean }) {
  const [on, setOn] = useState(defaultChecked);
  return (
    <div className="flex items-center gap-3 py-3 border-b border-line last:border-0">
      <div className="flex-1 min-w-0">
        <div className="text-[13.5px] font-semibold text-navy">{title}</div>
        <div className="text-[11.5px] text-muted">{sub}</div>
      </div>
      <Toggle checked={on} onChange={setOn} />
    </div>
  );
}

export default function ParametresPage() {
  const toast = useToast();
  const [section, setSection] = useState("Agence");

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
      <div className="xl:col-span-3 flex flex-col gap-5">
        <Panel title={<span className="flex items-center gap-2"><i className="fas fa-building text-teal" /> Informations agence</span>}>
          <FormGrid>
            <Field label="Nom de l'agence"><Input defaultValue="DTS CRM Tunisie" /></Field>
            <Field label="N° licence"><Input defaultValue="LIC-TN-2019-4471" /></Field>
            <Field label="Email"><Input defaultValue="contact@dtscrm.tn" /></Field>
            <Field label="Téléphone"><Input defaultValue="+216 71 234 567" /></Field>
            <Field label="Adresse" full><Input defaultValue="12 Avenue Habib Bourguiba, Tunis" /></Field>
            <Field label="Devise">
              <Select defaultValue="0"><option>TND — Dinar tunisien</option><option>EUR — Euro</option><option>USD — Dollar</option></Select>
            </Field>
            <Field label="Fuseau horaire">
              <Select defaultValue="0"><option>Africa/Tunis (GMT+1)</option></Select>
            </Field>
          </FormGrid>
          <Button icon="fa-save" className="mt-4" onClick={() => toast.success("Paramètres enregistrés")}>Enregistrer</Button>
        </Panel>

        <Panel title={<span className="flex items-center gap-2"><i className="fas fa-users-cog text-teal" /> Équipe</span>}
          action={<button className="text-[12.5px] font-semibold text-teal hover:underline">+ Inviter un membre</button>} flush>
          {TEAM.map((m) => (
            <div key={m.email} className="flex items-center gap-3 px-5 py-3 border-b border-line last:border-0">
              <div className="w-9 h-9 rounded-full text-white flex items-center justify-center text-[13px] font-bold" style={{ background: m.grad }}>{m.init}</div>
              <div className="flex-1 min-w-0">
                <div className="text-[13.5px] font-semibold text-navy">{m.nom}</div>
                <div className="text-[11.5px] text-muted">{m.email}</div>
              </div>
              <Badge tone={m.role === "Admin" ? "vip" : "success"}>{m.role}</Badge>
            </div>
          ))}
        </Panel>

        <Panel title={<span className="flex items-center gap-2"><i className="fas fa-bell text-teal" /> Notifications</span>} flush>
          <div className="px-5">
            {NOTIFS.map((n) => <NotifRow key={n.title} {...n} />)}
          </div>
        </Panel>
      </div>

      <Panel title={<span className="flex items-center gap-2"><i className="fas fa-list text-teal" /> Sections</span>}>
        <div className="p-2.5 flex flex-col gap-0.5">
          {SECTIONS.map((s) => (
            <button key={s.label} onClick={() => setSection(s.label)}
              className={cn("flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-semibold transition-colors text-left",
                section === s.label ? "bg-navy text-white" : "text-muted hover:bg-sand hover:text-navy")}>
              <i className={cn("fas w-4", s.icon)} /> {s.label}
            </button>
          ))}
        </div>
      </Panel>
    </div>
  );
}
