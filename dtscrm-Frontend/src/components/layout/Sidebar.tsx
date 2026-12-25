import { useState } from "react";
import { NavLink } from "react-router-dom";
import { cn } from "../../lib/utils";
import { NAV_SECTIONS } from "../../lib/nav";

interface SidebarProps {
  open: boolean;
  onNavigate?: () => void;
}

export function Sidebar({ open, onNavigate }: SidebarProps) {
  const [collapsed] = useState(false); // prêt pour un mode compact futur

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
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              <div className="px-4 pt-4 pb-1.5 text-[10px] font-semibold tracking-[1.2px] uppercase text-white/35">
                {section.label}
              </div>
              {section.items.map((item) => (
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
                  {item.badge !== undefined && (
                    <span
                      className={cn(
                        "ml-auto text-[10px] font-bold px-1.5 py-px rounded-full",
                        item.badgeTone === "red"
                          ? "bg-danger text-white"
                          : "bg-gold text-navy",
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* User */}
        <div className="px-2.5 py-3 border-t border-white/10">
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] hover:bg-navy-hover transition-colors cursor-pointer">
            <div className="w-[34px] h-[34px] rounded-full bg-gradient-to-br from-teal to-gold flex items-center justify-center text-[13px] font-bold text-white flex-shrink-0">
              HB
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-semibold text-white truncate">Hatem Ben Brahim</div>
              <div className="text-[11px] text-white/45">CEO</div>
            </div>
            <i className="fas fa-chevron-right text-white/30 text-[11px]" />
          </div>
        </div>
      </aside>
    </>
  );
}
