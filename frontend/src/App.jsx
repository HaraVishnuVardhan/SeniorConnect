import { useEffect, useState } from "react";
import { api, SESSION_KEY } from "./api";
import { AuthScreen, Avatar, DashboardView, DoubtsView, Logo, MarketplaceView, Notice, ResourcesView } from "./ui";
import { AskDoubtModal, DoubtDetailModal, ListingModal, ResourceModal } from "./modals";

export default function App() {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch {
      return null;
    }
  });
  const [view, setView] = useState("dashboard");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);

  function persist(nextSession) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
  }

  function signOut() {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
    setView("dashboard");
    setData(null);
  }

  function request(path, options = {}) {
    return api(path, { ...options, token: session?.token });
  }

  async function load(nextView = view) {
    if (!session?.token) return;
    const endpoints = {
      dashboard: "/api/dashboard",
      doubts: "/api/doubts",
      resources: "/api/resources",
      marketplace: "/api/marketplace"
    };
    setLoading(true);
    setError("");
    try {
      setData(await request(endpoints[nextView]));
    } catch (loadError) {
      setError(loadError.message);
      if (/session|token|access/i.test(loadError.message)) signOut();
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, [view, session?.token]);

  if (!session) return <AuthScreen onAuthenticated={persist} />;

  const navigation = [
    ["dashboard", "Overview", "⌂"],
    ["doubts", "Community doubts", "?"],
    ["resources", "Resources", "▤"],
    ["marketplace", "Marketplace", "◇"]
  ];
  const refreshAndClose = (targetView) => {
    setModal(null);
    setView(targetView);
    void load(targetView);
  };

  let page;
  if (loading || !data) {
    page = <div className="loading page-loading">Loading your community…</div>;
  } else if (view === "dashboard") {
    page = <DashboardView data={data} onAsk={() => setModal({ type: "ask" })} onViewDoubt={(id) => setModal({ type: "detail", id })} onChangeView={setView} />;
  } else if (view === "doubts") {
    page = <DoubtsView doubts={data.doubts} onAsk={() => setModal({ type: "ask" })} onViewDoubt={(id) => setModal({ type: "detail", id })} />;
  } else if (view === "resources") {
    page = <ResourcesView resources={data.resources} onShare={() => setModal({ type: "resource" })} />;
  } else {
    page = <MarketplaceView listings={data.listings} user={session.user} onSell={() => setModal({ type: "listing" })} onUpdateStatus={async (id, status) => {
      try {
        await request("/api/marketplace/" + id + "/status", { method: "PATCH", body: JSON.stringify({ status }) });
        await load("marketplace");
      } catch (requestError) {
        setError(requestError.message);
      }
    }} />;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Logo />
        <nav>{navigation.map(([id, label, icon]) => <button key={id} className={view === id ? "nav-active" : ""} onClick={() => { setView(id); setModal(null); }}><span>{icon}</span>{label}</button>)}</nav>
        <div className="profile-card"><div className="profile-row"><Avatar name={session.user.name} /><div><b>{session.user.name}</b><small>{session.user.communityRole} · {session.user.batchYear}</small></div></div><button className="text-button logout" onClick={signOut}>Sign out</button></div>
      </aside>
      <main className="main-content">
        {error && <Notice>{error}</Notice>}
        {page}
      </main>
      {modal?.type === "ask" && <AskDoubtModal request={request} onClose={() => setModal(null)} onCreated={() => refreshAndClose("doubts")} />}
      {modal?.type === "detail" && <DoubtDetailModal doubtId={modal.id} user={session.user} request={request} onClose={() => setModal(null)} onChanged={() => void load(view)} />}
      {modal?.type === "resource" && <ResourceModal request={request} onClose={() => setModal(null)} onCreated={() => refreshAndClose("resources")} />}
      {modal?.type === "listing" && <ListingModal request={request} onClose={() => setModal(null)} onCreated={() => refreshAndClose("marketplace")} />}
    </div>
  );
}
