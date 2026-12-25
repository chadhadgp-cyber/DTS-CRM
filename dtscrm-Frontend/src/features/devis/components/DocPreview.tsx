import { formatDate, formatTND } from "../../../lib/format";
import { calcDoc, type Doc } from "../types";

/** Rendu papier du devis/facture — utilisé dans la modale d'aperçu */
export function DocPreview({ doc }: { doc: Doc }) {
  const c = calcDoc(doc);
  const isInvoice = doc.type === "Facture";
  const paid = doc.statut === "Payée";

  return (
    <div className="bg-white w-full max-w-[700px] mx-auto p-8 md:p-12 shadow-elevated rounded relative font-sans">
      {paid && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-[-18deg] border-[3px] border-success text-success text-3xl font-bold px-6 py-1 rounded-lg opacity-70 pointer-events-none">
          PAYÉE
        </div>
      )}
      <div className="flex justify-between items-start mb-8 pb-5 border-b-[3px] border-navy">
        <div>
          <div className="font-display text-[26px] font-bold text-navy">✈️ DTS CRM</div>
          <div className="text-[12px] text-muted mt-0.5 leading-relaxed">
            Agence de voyages — Hatem Ben Brahim, CEO<br />
            12 Avenue Habib Bourguiba, Tunis · +216 71 234 567
          </div>
        </div>
        <div className="text-right">
          <div
            className={`text-[13px] font-bold uppercase tracking-widest px-3.5 py-1 rounded-full inline-block ${
              isInvoice ? "bg-success/10 text-success-dark" : "bg-teal/10 text-teal"
            }`}
          >
            {doc.type}
          </div>
          <div className="text-[20px] font-bold text-navy mt-2">{doc.id}</div>
          <div className="text-[12px] text-muted mt-1">
            Date : {formatDate(doc.date)}<br />
            {isInvoice ? "Échéance" : "Validité"} : {formatDate(doc.due)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-7">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-muted mb-1.5">Destinataire</div>
          <div className="font-bold text-navy text-[15px]">{doc.client}</div>
          <div className="text-[12.5px] text-muted">Destination : {doc.dest}</div>
        </div>
        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-muted mb-1.5">Résumé</div>
          <div className="text-[12.5px]"><span className="text-muted">Type :</span> {doc.type}</div>
          <div className="text-[12.5px]"><span className="text-muted">TVA :</span> {doc.tva}%</div>
          {doc.remise > 0 && <div className="text-[12.5px]"><span className="text-muted">Remise :</span> {doc.remise}%</div>}
          <div className="text-[12.5px]">
            <span className="text-muted">Statut :</span>{" "}
            <b className={doc.statut === "Payée" || doc.statut === "Accepté" ? "text-success-dark" : "text-gold-dark"}>
              {doc.statut}
            </b>
          </div>
          {doc.convertedTo && (
            <div className="text-[12.5px]"><span className="text-muted">Référence :</span> <span className="text-teal font-semibold">{doc.convertedTo}</span></div>
          )}
        </div>
      </div>

      <table className="w-full text-[12.5px] mb-5">
        <thead>
          <tr className="border-b-2 border-navy text-left text-[10.5px] uppercase tracking-wide text-muted">
            <th className="py-2 pr-2">#</th>
            <th className="py-2 pr-2">Description de la prestation</th>
            <th className="py-2 pr-2 text-right">Qté</th>
            <th className="py-2 pr-2 text-right">Prix unit.</th>
            <th className="py-2 text-right">Sous-total HT</th>
          </tr>
        </thead>
        <tbody>
          {doc.lines.map((l, i) => (
            <tr key={i} className="border-b border-sand">
              <td className="py-2.5 pr-2 text-muted">{i + 1}</td>
              <td className="py-2.5 pr-2">{l.desc || "—"}</td>
              <td className="py-2.5 pr-2 text-right">{l.qty}</td>
              <td className="py-2.5 pr-2 text-right">{formatTND(l.pu, 2)}</td>
              <td className="py-2.5 text-right font-semibold">{formatTND(l.qty * l.pu, 2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="bg-sand rounded-xl p-4 space-y-1.5 mb-5 ml-auto w-full max-w-xs">
        <div className="flex justify-between text-[13px]"><span>Sous-total HT</span><span>{formatTND(c.ht, 2)}</span></div>
        {c.remiseAmt > 0 && (
          <div className="flex justify-between text-[13px] text-success-dark"><span>Remise ({doc.remise}%)</span><span>- {formatTND(c.remiseAmt, 2)}</span></div>
        )}
        <div className="flex justify-between text-[13px]"><span>Base imposable HT</span><span>{formatTND(c.htAfter, 2)}</span></div>
        <div className="flex justify-between text-[13px]"><span>TVA ({doc.tva}%)</span><span>{formatTND(c.tvaAmt, 2)}</span></div>
        <div className="flex justify-between text-[17px] font-bold text-navy border-t-2 border-border pt-3 mt-2">
          <span>TOTAL TTC</span><span className="text-teal">{formatTND(c.ttc, 2)}</span>
        </div>
      </div>

      {doc.notes && (
        <div className="text-[12px] text-muted bg-sand rounded-lg p-3 mb-6"><b className="text-navy">Notes :</b> {doc.notes}</div>
      )}

      <div className="text-center text-[11px] text-muted leading-relaxed border-t border-border pt-4">
        DTS CRM Tunisie — SIRET : 12345678 — TVA Intracommunautaire : TN 00 1234567<br />
        Pour toute question : contact@dtscrm.tn · +216 71 234 567<br />
        <i>
          {isInvoice
            ? `Veuillez régler avant le ${formatDate(doc.due)}`
            : `Devis valable jusqu'au ${formatDate(doc.due)}`}
        </i>
      </div>
    </div>
  );
}
