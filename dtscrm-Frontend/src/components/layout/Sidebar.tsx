import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { cn, initials } from "../../lib/utils";
import { NAV_SECTIONS } from "../../lib/nav";
import { useAuth } from "../../lib/auth";
import { apiFetch } from "../../lib/api";
import type { Paginated } from "../../lib/types";
import { UserProfileModal } from "./UserProfileModal";

interface SidebarProps {
  open: boolean;
  onNavigate?: () => void;
}

/** Badges dynamiques : totaux réels depuis l'API */
function useNavBadges(isAuthenticated: boolean): Record<string, number> {
  const [badges, setBadges] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    const load = async () => {
      try {
        const [clients, leads] = await Promise.all([
          apiFetch<Paginated<unknown>>("/clients", { params: { per_page: 1 } }),
          apiFetch<Paginated<unknown>>("/leads", { params: { per_page: 1 } }),
        ]);
        if (!cancelled) {
          setBadges({ "/clients": clients.total, "/pipeline": leads.total });
        }
      } catch {
        // Silencieux : les badges statiques restent en fallback
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  return badges;
}

export function Sidebar({ open, onNavigate }: SidebarProps) {
  const [collapsed] = useState(false); // prêt pour un mode compact futur
  const { user, isAuthenticated, logout } = useAuth();
  const badges = useNavBadges(isAuthenticated);
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <>
      {/* Overlay mobile */}
      {open && (
        <div
          className="fixed inset-0 bg-[rgba(15,43,76,.5)] z-[90] lg:hidden"
          onClick={onNavigate}
        />
      )}
      <aside
        className={cn(
          "fixed left-0 top-0 h-screen w-[240px] bg-navy flex flex-col z-[100] transition-transform duration-300",
          "lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
          collapsed && "lg:w-[72px]",
        )}
      >
        {/* Logo */}
        <div className="px-5 pt-5 pb-4 border-b border-white/10 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[10px] bg-gradient-to-br from-teal to-gold flex items-center justify-center text-base flex-shrink-0">
            ✈️
          </div>
          <div className="font-display text-[17px] font-bold text-white">
            DTS<span className="text-gold">CRM</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2.5 py-2 overflow-y-auto scrollbar-none">
          {NAV_SECTIONS.map((section) => {
            const items = section.items.filter(
              (item) => !item.roles || (user && item.roles.includes(user.role)),
            );
            if (items.length === 0) return null;
            return (
            <div key={section.label}>
              <div className="px-4 pt-4 pb-1.5 text-[10px] font-semibold tracking-[1.2px] uppercase text-white/35">
                {section.label}
              </div>
              {items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-2.5 px-3 py-[9px] rounded-lg mb-0.5 text-[13.5px] font-medium transition-all duration-150",
                      "text-white/65 hover:bg-navy-hover hover:text-white",
                      isActive &&
                        "bg-gradient-to-r from-[rgba(0,180,216,.25)] to-[rgba(0,180,216,.08)] text-teal-light border-l-[3px] border-teal pl-[9px]",
                    )
                  }
                >
                  <i className={cn("fas w-[18px] text-center text-sm", item.icon)} />
                  <span className="truncate">{item.label}</span>
                  {(() => {
                    const badge = badges[item.to] ?? item.badge;
                    return badge !== undefined ? (
                    <span
                      className={cn(
                        "ml-auto text-[10px] font-bold px-1.5 py-px rounded-full",
                        item.badgeTone === "red"
                          ? "bg-danger text-white"
                          : "bg-gold text-navy",
                      )}
                    >
                      {badge}
                    </span>
                    ) : null;
                  })()}
                </NavLink>
              ))}
            </div>
            );
          })}
        </nav>

        {/* User */}
        <div className="px-2.5 py-3 border-t border-white/10">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-[10px]">
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                title="Voir mon profil"
                className="flex items-center gap-2.5 bg-transparent border-none cursor-pointer flex-1 min-w-0 text-left"
              >
                <div className="w-[34px] h-[34px] rounded-full bg-gradient-to-br from-teal to-gold flex items-center justify-center text-[13px] font-bold text-white flex-shrink-0">
                  {initials(user.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold text-white truncate">{user.name}</div>
                  <div className="text-[11px] text-white/45">{user.role_label}</div>
                </div>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                title="Déconnexion"
                className="text-white/40 hover:text-white bg-transparent border-none cursor-pointer text-sm flex-shrink-0"
              >
                <i className="fas fa-sign-out-alt" />
              </button>
            </div>
          ) : (
            <NavLink
              to="/login"
              onClick={onNavigate}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-white/65 hover:bg-navy-hover hover:text-white transition-colors"
            >
              <div className="w-[34px] h-[34px] rounded-full bg-white/10 flex items-center justify-center text-[13px] flex-shrink-0">
                <i className="fas fa-sign-in-alt" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold text-white">Connexion</div>
                <div className="text-[11px] text-white/45">Accéder à votre espace</div>
              </div>
            </NavLink>
          )}
        </div>

        <UserProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
      </aside>
    </>
  );
}
