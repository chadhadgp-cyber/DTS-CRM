import { useState } from "react";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { GLOBAL_STATS, TABS } from "./data";
import { OverviewTab, WebsiteTab, MetaTab, GoogleTab } from "./components/tabs1";
import { WhatsAppTab, EmailTab, NewsletterTab, LeadsTab } from "./components/tabs2";
import { MetaConfigModal, GoogleConfigModal, NewNewsletterModal, AddChannelModal } from "./components/Modals";
import { ChStats } from "./components/shared";

export default function IntegrationWebPage() {
  const [tab, setTab] = useState("overview");
  const [metaOpen, setMetaOpen] = useState(false);
  const [googleOpen, setGoogleOpen] = useState(false);
  const [newsOpen, setNewsOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  useTopbarActions(
    <Button size="md" icon="fa-plus" onClick={() => setAddOpen(true)}>Ajouter un canal</Button>,
  );

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 pt-5">
        <ChStats stats={GLOBAL_STATS} />
      </div>
      <div className="flex gap-0 border-b-2 border-line px-6 bg-white overflow-x-auto">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-[18px] py-3.5 text-[13px] font-semibold whitespace-nowrap border-b-[3px] -mb-0.5 transition-all ${
              tab === t.id ? "text-navy border-navy" : "text-muted border-transparent hover:text-navy"
            }`}>
            <span className="w-7 h-7 rounded-lg flex items-center justify-center text-[13px]" style={{ background: t.bg, color: t.color }}>
              <i className={`fas ${t.icon}`} />
            </span>
            {t.label}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto">
        {tab === "overview" && <OverviewTab />}
        {tab === "website" && <WebsiteTab />}
        {tab === "meta" && <MetaTab onConfigure={() => setMetaOpen(true)} />}
        {tab === "google" && <GoogleTab onConfigure={() => setGoogleOpen(true)} />}
        {tab === "whatsapp" && <WhatsAppTab />}
        {tab === "email" && <EmailTab />}
        {tab === "newsletter" && <NewsletterTab onCreate={() => setNewsOpen(true)} />}
        {tab === "leads" && <LeadsTab />}
      </div>
      <MetaConfigModal open={metaOpen} onClose={() => setMetaOpen(false)} />
      <GoogleConfigModal open={googleOpen} onClose={() => setGoogleOpen(false)} />
      <NewNewsletterModal open={newsOpen} onClose={() => setNewsOpen(false)} />
      <AddChannelModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  );
}
