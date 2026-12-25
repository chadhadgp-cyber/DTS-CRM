import { useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { Field, FormGrid, Input, Select, Textarea } from "../../../components/ui/Input";
import { useToast } from "../../../components/ui/Toast";

export function MetaConfigModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [events, setEvents] = useState(["ViewContent", "Lead", "Purchase"]);
  const EVENTS = ["ViewContent", "Lead", "Purchase", "InitiateCheckout"];
  const toggle = (e: string) => setEvents((p) => (p.includes(e) ? p.filter((x) => x !== e) : [...p, e]));
  return (
    <Modal open={open} onClose={onClose} title="Configuration Meta Ads" icon="fa-facebook" size="md"
      footer={<><Button variant="secondary" onClick={onClose}>Annuler</Button><Button icon="fa-save">Enregistrer</Button></>}>
      <FormGrid>
        <Field label="ID Pixel Meta" full><Input defaultValue="1234567890123456" placeholder="Votre Pixel ID" /></Field>
        <Field label="Jeton d'accès (Access Token)" full><Input type="password" defaultValue="EAABwz••••••••••••" placeholder="Token d'API Meta" /></Field>
        <Field label="Compte publicitaire"><Input defaultValue="act_987654321" /></Field>
        <Field label="Page Facebook liée"><Input defaultValue="DTS Voyages Tunisie" /></Field>
        <Field label="Événements à suivre" full>
          <div className="flex gap-2.5 flex-wrap mt-1.5">
            {EVENTS.map((e) => (
              <label key={e} className="flex items-center gap-1.5 text-[13px]">
                <input type="checkbox" checked={events.includes(e)} onChange={() => toggle(e)} /> {e}
              </label>
            ))}
          </div>
        </Field>
      </FormGrid>
    </Modal>
  );
}

export function GoogleConfigModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [convs, setConvs] = useState(["Soumission formulaire", "Réservation confirmée"]);
  const CONVS = ["Soumission formulaire", "Réservation confirmée", "Appel téléphonique"];
  const toggle = (c: string) => setConvs((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]));
  return (
    <Modal open={open} onClose={onClose} title="Configuration Google Ads" icon="fa-google" size="md"
      footer={<><Button variant="secondary" onClick={onClose}>Annuler</Button><Button icon="fa-save">Enregistrer</Button></>}>
      <FormGrid>
        <Field label="ID Client Google Ads" full><Input defaultValue="987-654-3210" placeholder="xxx-xxx-xxxx" /></Field>
        <Field label="Tag de conversion (gtag)" full><Input defaultValue="AW-987654321" placeholder="AW-XXXXXXXXX" /></Field>
        <Field label="Clé API" full><Input type="password" defaultValue="AIzaSy••••••••••••" placeholder="Votre clé API Google" /></Field>
        <Field label="Conversions à importer" full>
          <div className="flex gap-2.5 flex-wrap mt-1.5">
            {CONVS.map((c) => (
              <label key={c} className="flex items-center gap-1.5 text-[13px]">
                <input type="checkbox" checked={convs.includes(c)} onChange={() => toggle(c)} /> {c}
              </label>
            ))}
          </div>
        </Field>
      </FormGrid>
    </Modal>
  );
}

export function NewNewsletterModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  return (
    <Modal open={open} onClose={onClose} title="Nouvelle campagne newsletter" size="lg"
      footer={<>
        <Button variant="secondary" onClick={onClose}>Annuler</Button>
        <Button variant="secondary" icon="fa-eye">Aperçu</Button>
        <Button icon="fa-paper-plane" onClick={() => { toast.success("Campagne créée et planifiée"); onClose(); }}>Envoyer / Planifier</Button>
      </>}>
      <FormGrid>
        <Field label="Objet de l'email *" full><Input placeholder="🌴 Offre spéciale été — Dubai dès 2 600 TND !" /></Field>
        <Field label="Expéditeur"><Input defaultValue="DTS CRM Voyages <contact@dtscrm.tn>" /></Field>
        <Field label="Segment cible">
          <Select defaultValue="0">
            <option value="0">Tous les abonnés (2 840)</option><option>Clients VIP (42)</option>
            <option>Prospects actifs (186)</option><option>Inactifs 6 mois+ (312)</option>
          </Select>
        </Field>
        <Field label="Date d'envoi"><Input type="datetime-local" /></Field>
        <Field label="Modèle">
          <Select defaultValue="0">
            <option>Promotion destination</option><option>Offre flash</option><option>Newsletter mensuelle</option><option>Relance prospects</option>
          </Select>
        </Field>
        <Field label="Contenu / Message" full><Textarea rows={5} placeholder="Bonjour {{prenom}}, nous avons une offre exclusive pour vous…" /></Field>
      </FormGrid>
      <div className="mt-3 px-3.5 py-2.5 bg-teal/5 rounded-lg text-[12.5px] text-muted">
        <i className="fas fa-info-circle text-teal" /> Utilisez <code>{"{{prenom}}"}</code>, <code>{"{{nom}}"}</code>, <code>{"{{destination}}"}</code> pour personnaliser l'email.
      </div>
    </Modal>
  );
}

const NEW_CHANNELS = [
  { icon: "🎵", name: "TikTok Ads", desc: "Publicités courtes vidéo" },
  { icon: "🏨", name: "Booking.com", desc: "OTA hôtels" },
  { icon: "💼", name: "LinkedIn Ads", desc: "B2B corporate" },
  { icon: "👻", name: "Snapchat", desc: "Jeune audience" },
  { icon: "✈️", name: "Expedia", desc: "OTA voyages" },
  { icon: "💬", name: "SMS Marketing", desc: "Campagnes SMS" },
];

export function AddChannelModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  const connect = (name: string) => {
    onClose();
    toast.info(`Connexion à ${name} en cours… Vous serez redirigé vers l'autorisation OAuth.`);
  };
  return (
    <Modal open={open} onClose={onClose} title="Ajouter un canal" size="md"
      footer={<Button variant="secondary" onClick={onClose}>Fermer</Button>}>
      <div className="grid grid-cols-2 gap-3">
        {NEW_CHANNELS.map((c) => (
          <button key={c.name} onClick={() => connect(c.name)}
            className="border-[1.5px] border-line rounded-xl p-4 text-center transition-all hover:border-teal">
            <div className="text-[28px] mb-1.5">{c.icon}</div>
            <div className="font-bold text-[13px] text-navy">{c.name}</div>
            <div className="text-[11px] text-muted">{c.desc}</div>
          </button>
        ))}
      </div>
    </Modal>
  );
}
