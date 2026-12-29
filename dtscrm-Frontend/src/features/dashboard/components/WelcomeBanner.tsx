import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { formatTodayLong } from "../../../lib/format";
import { useAuth } from "../../../lib/auth";

interface WelcomeBannerProps {
  /** Prénom/nom affiché — par défaut l'utilisateur connecté */
  name?: string;
  subtitle?: string;
  /** Ligne méta sous le sous-titre (date, stats…) */
  meta?: ReactNode;
  /** Boutons d'action à droite */
  actions?: ReactNode;
}

export function WelcomeBanner({ name, subtitle, meta, actions }: WelcomeBannerProps) {
  const { user } = useAuth();
  const displayName = name ?? user?.name.split(" ")[0] ?? "";

  return (
    <div className="rounded-[18px] px-8 py-7 mb-6 flex items-center justify-between gap-6 text-white relative overflow-hidden bg-gradient-to-br from-[#0F2B4C] via-[#1A3A60] to-teal">
      <div>
        <div className="font-display text-2xl font-bold">
          Bonjour{displayName ? `, ${displayName}` : ""} 👋
        </div>
        <div className="text-[13px] opacity-80 mt-1">
          {subtitle ?? "Voici votre résumé pour aujourd'hui — tout se passe bien !"}
        </div>
        <div className="text-xs opacity-60 mt-1.5 flex items-center gap-1.5">
          {meta ?? (
            <>
              <i className="fas fa-calendar-alt" /> {formatTodayLong()}
              <span className="mx-1">·</span>
              <i className="fas fa-circle text-success text-[8px]" /> 8 départs aujourd'hui
            </>
          )}
        </div>
      </div>
      <div className="flex gap-2.5 flex-shrink-0">
        {actions ?? (
          <>
            <Link
              to="/operationnel"
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-[10px] text-[13px] font-semibold bg-white text-navy hover:bg-sand transition-colors"
            >
              <i className="fas fa-satellite-dish" /> Centre opérationnel
            </Link>
            <Link
              to="/devis"
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-[10px] text-[13px] font-semibold bg-white/15 text-white border-[1.5px] border-white/30 hover:bg-white/25 transition-colors"
            >
              <i className="fas fa-plus" /> Nouveau devis
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
