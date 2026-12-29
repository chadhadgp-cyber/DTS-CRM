import { useState } from "react";
import { NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { cn, initials } from "../lib/utils";
import { useAuth } from "../lib/auth";
import { findSuperAdminItem, SUPERADMIN_NAV } from "./nav";
import { UserProfileModal } from "../components/layout/UserProfileModal";

function Guard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== "superadmin") return <Navigate to="/" replace />;
  return <>{children}</>;
}

function Sidebar({ open, onNavigate, onLogout }: { open: boolean; onNavigate: () => void; onLogout: () => void }) {
  const { user } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-[rgba(15,43,76,.5)] z-[90] lg:hidden" onClick={onNavigate} />
      )}
      <aside
        className={cn(
          "fixed left-0 top-0 h-screen w-[240px] bg-navy flex flex-col z-[100] transition-transform duration-300",
          "lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="px-5 pt-5 pb-4 border-b border-white/10 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[10px] bg-gradient-to-br from-teal to-gold flex items-center justify-center text-base flex-shrink-0">
            ✈️
          </div>
          <div className="font-display text-[17px] font-bold text-white">
            DTS<span className="text-gold">CRM</span>
          </div>
          <span className="ml-auto text-[9.5px] font-bold uppercase tracking-wider bg-gold/20 text-gold px-2 py-0.5 rounded-full">
            Super Admin
          </span>
        </div>

        <nav className="flex-1 px-2.5 py-2 overflow-y-auto">
          {SUPERADMIN_NAV.map((section) => (
            <div key={section.label}>
              <div className="px-4 pt-4 pb-1.5 text-[10px] font-semibold tracking-[1.2px] uppercase text-white/35">
                {section.label}
              </div>
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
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
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="px-2.5 py-3 border-t border-white/10">
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-[10px]">
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              title="Voir mon profil"
              className="flex items-center gap-2.5 bg-transparent border-none cursor-pointer flex-1 min-w-0 text-left"
            >
              <div className="w-[34px] h-[34px] rounded-full bg-gradient-to-br from-teal to-gold flex items-center justify-center text-[13px] font-bold text-white flex-shrink-0">
                {user ? initials(user.name) : "SA"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold text-white truncate">{user?.name ?? "Super Admin"}</div>
                <div className="text-[11px] text-white/45">{user?.role_label ?? "Super Administrateur"}</div>
              </div>
            </button>
            <button
              type="button"
              onClick={onLogout}
              title="Déconnexion"
              className="text-white/40 hover:text-white bg-transparent border-none cursor-pointer text-sm flex-shrink-0"
            >
              <i className="fas fa-sign-out-alt" />
            </button>
          </div>
          <UserProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
        </div>
      </aside>
    </>
  );
}

export function SuperAdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const item = findSuperAdminItem(pathname);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <Guard>
      <div className="flex h-screen overflow-hidden">
        <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} onLogout={handleLogout} />

        <div className="flex-1 flex flex-col min-w-0 lg:ml-[240px]">
          <header className="h-16 bg-white border-b border-line flex items-center px-5 lg:px-7 gap-4 flex-shrink-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="lg:hidden w-9 h-9 rounded-lg border border-line bg-white flex items-center justify-center text-muted cursor-pointer"
              aria-label="Menu"
            >
              <i className="fas fa-bars" />
            </button>
            <h1 className="font-display text-xl font-bold text-navy flex-1 truncate">
              {item?.title ?? "Super Admin"}
            </h1>
            {user && (
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                title="Voir mon profil"
                className="hidden sm:flex items-center gap-2 bg-transparent border border-line rounded-lg px-2.5 py-1.5 hover:bg-sand transition-colors cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-teal to-gold flex items-center justify-center text-[10px] font-bold text-white">
                  {initials(user.name)}
                </div>
                <div className="leading-tight text-left hidden md:block">
                  <div className="text-[12px] font-semibold text-navy truncate max-w-[120px]">{user.name}</div>
                  <div className="text-[10px] text-muted">{user.role_label}</div>
                </div>
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="hidden sm:inline-flex items-center gap-2 text-[13px] font-semibold text-muted hover:text-danger bg-transparent border border-line rounded-lg px-3.5 py-2 cursor-pointer transition-colors"
            >
              <i className="fas fa-sign-out-alt" /> Déconnexion
            </button>
          </header>

          <main className="flex-1 overflow-y-auto p-5 lg:p-7">
            <Outlet />
          </main>
        </div>
      </div>
      <UserProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
    </Guard>
  );
}
