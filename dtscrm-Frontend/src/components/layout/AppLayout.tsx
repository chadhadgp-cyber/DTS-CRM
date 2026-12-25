import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Notifications } from "./Notifications";
import { Button } from "../ui/Button";
import { findNavItem } from "../../lib/nav";
import { useToast } from "../ui/Toast";
import { TopbarActionsProvider, useTopbarActionsValue } from "./topbarContext";

function Topbar() {
  const { pathname } = useLocation();
  const item = findNavItem(pathname);
  const toast = useToast();
  const pageActions = useTopbarActionsValue();

  return (
    <header className="h-16 bg-white border-b border-line flex items-center px-5 lg:px-7 gap-4 flex-shrink-0">
      <button
        type="button"
        onClick={() => document.dispatchEvent(new CustomEvent("dtscrm:toggle-sidebar"))}
        className="lg:hidden w-9 h-9 rounded-lg border border-line bg-white flex items-center justify-center text-muted cursor-pointer"
        aria-label="Menu"
      >
        <i className="fas fa-bars" />
      </button>

      <h1 className="font-display text-xl font-bold text-navy flex-1 truncate">
        {item?.title ?? "DTS CRM"}
      </h1>

      <div className="hidden md:flex items-center gap-2 bg-sand border border-line rounded-lg px-3.5 py-[7px] w-[260px] transition-colors focus-within:border-teal">
        <i className="fas fa-search text-muted text-[13px]" />
        <input
          type="text"
          placeholder="Rechercher client, destination…"
          className="border-none bg-transparent font-sans text-[13.5px] text-ink outline-none w-full placeholder:text-muted"
        />
      </div>

      <div className="flex items-center gap-2.5">
        <Notifications />
        <button
          type="button"
          className="hidden sm:flex w-9 h-9 rounded-lg border border-line bg-white items-center justify-center text-muted text-sm hover:border-teal hover:text-teal cursor-pointer"
          aria-label="Aide"
        >
          <i className="fas fa-question-circle" />
        </button>
        {pageActions ??
          (item?.action && (
            <Button
              icon={item.action.icon}
              onClick={() => toast.info(`${item.action!.label} — bientôt disponible`)}
              className="hidden sm:inline-flex"
            >
              {item.action.label}
            </Button>
          ))}
      </div>
    </header>
  );
}

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Le bouton hamburger de la topbar communique via un événement custom
  useEffect(() => {
    const handler = () => setSidebarOpen((v) => !v);
    document.addEventListener("dtscrm:toggle-sidebar", handler);
    return () => document.removeEventListener("dtscrm:toggle-sidebar", handler);
  }, []);

  return (
    <TopbarActionsProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />

        <div className="flex-1 flex flex-col min-w-0 lg:ml-[240px]">
          <Topbar />

          {/* Content */}
          <main className="flex-1 overflow-y-auto p-5 lg:p-7">
            <Outlet />
          </main>
        </div>
      </div>
    </TopbarActionsProvider>
  );
}
