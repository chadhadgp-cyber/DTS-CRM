import { useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { Field, FormGrid, Input, Select, Textarea } from "../../../components/ui/Input";
import { useToast } from "../../../components/ui/Toast";
import { formatTND } from "../../../lib/format";
import { STAGES } from "../data";
import type { Opportunity, StageId } from "../types";

interface AddOppModalProps {
  open: boolean;
  defaultStage?: StageId;
  onClose: () => void;
  onCreate: (opp: Opportunity) => void;
}

const AGENTS = ["Hatem Ben Brahim", "Rym Khalsi", "Nizar Ben Ali"];
const AGENT_INITIALS: Record<string, string> = {
  "Hatem Ben Brahim": "HB",
  "Rym Khalsi": "RK",
  "Nizar Ben Ali": "NB",
};
const AGENT_COLORS = ["#7C3AED", "#0284C7", "#B45309"];

export function AddOppModal({ open, defaultStage = "prospect", onClose, onCreate }: AddOppModalProps) {
  const [client, setClient] = useState("");
  const [dest, setDest] = useState("");
  const [amount, setAmount] = useState("");
  const [stage, setStage] = useState<StageId>(defaultStage);
  const [prob, setProb] = useState("50");
  const [date, setDate] = useState("");
  const [agent, setAgent] = useState(AGENTS[0]!);
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<{ client?: string; dest?: string }>({});
  const toast = useToast();

  const reset = () => {
    setClient(""); setDest(""); setAmount(""); setStage(defaultStage);
    setProb("50"); setDate(""); setAgent(AGENTS[0]!); setNotes(""); setErrors({});
  };

  const submit = () => {
    const errs: typeof errors = {};
    if (!client.trim()) errs.client = "Client requis";
    if (!dest.trim()) errs.dest = "Destination requise";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const idx = AGENTS.indexOf(agent);
    onCreate({
      id: Date.now(),
      stage,
      client: client.trim(),
      dest: dest.trim(),
      amount: Number(amount) || 0,
      prob: Math.min(100, Math.max(0, Number(prob) || 0)),
      date: date || "—",
      agent: AGENT_INITIALS[agent] ?? agent.slice(0, 2).toUpperCase(),
      color: AGENT_COLORS[idx] ?? "#0F2B4C",
    });
    toast.success("Opportunité créée");
    reset();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={() => { reset(); onClose(); }}
      title="Nouvelle opportunité"
      footer={
        <>
          <Button variant="secondary" onClick={() => { reset(); onClose(); }}>Annuler</Button>
          <Button icon="fa-save" onClick={submit}>Créer</Button>
        </>
      }
    >
      <FormGrid>
        <Field label="Client" required full error={errors.client}>
          <Input placeholder="Nom du client ou entreprise" value={client} onChange={(e) => setClient(e.target.value)} />
        </Field>
        <Field label="Destination" required error={errors.dest}>
          <Input placeholder="Paris, Dubai…" value={dest} onChange={(e) => setDest(e.target.value)} />
        </Field>
        <Field label="Montant estimé">
          <Input type="number" placeholder="0 TND" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </Field>
        <Field label="Étape">
          <Select value={stage} onChange={(e) => setStage(e.target.value as StageId)}>
            {STAGES.filter((s) => s.id !== "perdu").map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Probabilité %">
          <Input type="number" placeholder="50" value={prob} onChange={(e) => setProb(e.target.value)} />
        </Field>
        <Field label="Date prévue">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label="Agent">
          <Select value={agent} onChange={(e) => setAgent(e.target.value)}>
            {AGENTS.map((a) => <option key={a}>{a}</option>)}
          </Select>
        </Field>
        <Field label="Notes" full>
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
      </FormGrid>
      {amount && (
        <div className="mt-4 text-[12.5px] text-muted bg-sand rounded-lg px-3.5 py-2.5">
          Montant saisi : <span className="font-bold text-navy">{formatTND(Number(amount), 0)}</span>
        </div>
      )}
    </Modal>
  );
}
