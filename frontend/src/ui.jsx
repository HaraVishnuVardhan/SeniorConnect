import { useState } from "react";
import { formatDate, formatPrice } from "./api";

export function Logo() {
  return <div className="logo"><span className="logo-mark">S</span>Senior<span>Connect</span></div>;
}

export function StatusPill({ status }) {
  const copy = { open: "Open", answered: "Answered", resolved: "✓ Resolved", active: "Available", sold: "Sold" };
  return <span className={"status " + status}>{copy[status] || status}</span>;
}

export function Avatar({ name, small = false }) {
  return <span className={"avatar" + (small ? " small" : "")}>{(name || "?").slice(0, 1).toUpperCase()}</span>;
}

export function Notice({ children, kind = "error" }) {
  return <div className={"notice " + kind}>{children}</div>;
}

export function Modal({ children, onClose }) {
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section className="modal" role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}>
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close">×</button>
        {children}
      </section>
    </div>
  );
}

export function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const registering = mode === "register";

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const values = Object.fromEntries(new FormData(event.currentTarget).entries());
      const endpoint = registering ? "/api/auth/register" : "/api/auth/login";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Unable to sign in.");
      onAuthenticated(result);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-story">
        <Logo />
        <div className="auth-copy">
          <p className="eyebrow light">Built for campus learning</p>
          <h1>Ask openly.<br />Learn together.<br /><em>Pass it on.</em></h1>
          <p>SeniorConnect turns the batch embedded in every roll number into a helpful learning circle.</p>
        </div>
        <div className="auth-features">
          <div><b>01</b><span>Public doubt board</span></div>
          <div><b>02</b><span>Shared resources</span></div>
          <div><b>03</b><span>Student marketplace</span></div>
        </div>
      </section>
      <section className="auth-form-wrap">
        <form className="auth-form" onSubmit={submit}>
          <p className="eyebrow">SeniorConnect</p>
          <h2>{registering ? "Join the circle" : "Welcome back"}</h2>
          <p className="muted">{registering ? "Your roll number automatically personalises your place in the community." : "Sign in to continue your learning journey."}</p>
          {error && <Notice>{error}</Notice>}
          {registering && <label>Name<input name="name" required maxLength="100" placeholder="e.g. Ananya Nair" /></label>}
          <label>College roll number<input name="rollNo" required placeholder="AM.EN.U4ELC26001" autoCapitalize="characters" /></label>
          <label>Password<input name="password" type="password" required minLength="8" placeholder="At least 8 characters" /></label>
          <button className="button primary full" disabled={busy}>{busy ? "Please wait…" : registering ? "Create account" : "Sign in"}</button>
          <p className="auth-switch">{registering ? "Already a member?" : "New to SeniorConnect?"} <button type="button" className="text-button" onClick={() => { setMode(registering ? "login" : "register"); setError(""); }}>{registering ? "Sign in" : "Create an account"}</button></p>
        </form>
      </section>
    </main>
  );
}

export function DoubtCard({ doubt, onClick }) {
  return (
    <button className="doubt-card" onClick={onClick}>
      <div className="doubt-card-main">
        <div className="card-topline"><StatusPill status={doubt.status} /><span className="subject-tag">{doubt.subject}</span></div>
        <h3>{doubt.questionText}</h3>
        <p className="card-meta">Asked by {doubt.askedBy?.name} · {doubt.answerCount} {doubt.answerCount === 1 ? "reply" : "replies"} · {formatDate(doubt.createdAt)}</p>
      </div>
      <span className="card-arrow">→</span>
    </button>
  );
}

export function DashboardView({ data, onAsk, onViewDoubt, onChangeView }) {
  const user = data.user;
  return (
    <>
      <header className="page-header">
        <div><p className="eyebrow">{user.communityRole} · {user.studyYear} year · {user.batchYear} batch</p><h1>Hi, {user.name.split(" ")[0]} <span aria-hidden="true">👋</span></h1></div>
        <button className="button primary" onClick={onAsk}>+ Post a doubt</button>
      </header>
      <section className="welcome-panel">
        <div>
          <p className="eyebrow light">Your community is ready</p>
          <h2>{user.communityRole === "Junior" ? "Your next answer is one question away." : "Your experience can unlock someone’s day."}</h2>
          <p>Every doubt is public, so the right person can step in. Tag an earlier-batch student when you want their attention.</p>
        </div>
        <button className="button white" onClick={() => onChangeView("doubts")}>Browse community</button>
      </section>
      <section className="stat-grid">
        <article className="stat-card"><span>My open doubts</span><strong>{data.openDoubts}</strong><small>Questions you can close with a ✓</small></article>
        <article className="stat-card"><span>Tagged for me</span><strong>{data.taggedForYou}</strong><small>Community questions seeking you</small></article>
        <article className="stat-card"><span>My active listings</span><strong>{data.activeListings}</strong><small>Items in the campus market</small></article>
      </section>
      <section className="content-section">
        <div className="section-heading"><div><p className="eyebrow">Your activity</p><h2>Recent questions</h2></div><button className="text-button" onClick={() => onChangeView("doubts")}>View community →</button></div>
        <div className="doubt-list">
          {data.recentDoubts.length ? data.recentDoubts.map((doubt) => <DoubtCard key={doubt.id} doubt={doubt} onClick={() => onViewDoubt(doubt.id)} />) : <div className="empty-state"><span>✦</span><h3>Start the conversation</h3><p>Post your first public doubt and learn alongside the community.</p><button className="button secondary" onClick={onAsk}>Post a doubt</button></div>}
        </div>
      </section>
    </>
  );
}

export function DoubtsView({ doubts, onAsk, onViewDoubt }) {
  const active = doubts.filter((doubt) => doubt.status !== "resolved");
  const resolved = doubts.filter((doubt) => doubt.status === "resolved");
  return (
    <>
      <header className="page-header">
        <div><p className="eyebrow">Visible to every verified student</p><h1>Community doubts</h1><p className="muted">Share context, help a peer, then tick off what is solved.</p></div>
        <button className="button primary" onClick={onAsk}>+ Post a doubt</button>
      </header>
      <section className="board-info"><span>◎</span><div><b>Open learning, respectful help.</b><p>Everyone can view questions and replies. The author decides when a doubt is resolved.</p></div></section>
      <section className="content-section">
        <div className="section-heading"><div><p className="eyebrow">Needs a hand</p><h2>Open discussions <span className="count">{active.length}</span></h2></div></div>
        <div className="doubt-list">{active.length ? active.map((doubt) => <DoubtCard key={doubt.id} doubt={doubt} onClick={() => onViewDoubt(doubt.id)} />) : <div className="empty-state compact"><span>✓</span><h3>Everything is caught up</h3><p>There are no open doubts right now.</p></div>}</div>
      </section>
      {resolved.length > 0 && <section className="content-section resolved-section"><div className="section-heading"><div><p className="eyebrow">Completed</p><h2>Resolved doubts <span className="count">{resolved.length}</span></h2></div></div><div className="doubt-list">{resolved.map((doubt) => <DoubtCard key={doubt.id} doubt={doubt} onClick={() => onViewDoubt(doubt.id)} />)}</div></section>}
    </>
  );
}

export function ResourcesView({ resources, onShare }) {
  return (
    <>
      <header className="page-header">
        <div><p className="eyebrow">Learning library</p><h1>Shared resources</h1><p className="muted">Useful links, notes, videos, and reference material from the community.</p></div>
        <button className="button primary" onClick={onShare}>+ Share resource</button>
      </header>
      <div className="resource-grid">
        {resources.length ? resources.map((resource) => <article className="resource-card" key={resource.id}><div className="resource-icon">↗</div><div className="card-topline"><span className="subject-tag">{resource.resourceType}</span>{resource.minimumBatchYear && <span className="quiet-tag">For {resource.minimumBatchYear}+</span>}</div><h2>{resource.title}</h2><p>{resource.description || "Shared by the SeniorConnect community."}</p><footer><span>Shared by {resource.uploadedBy?.name}</span><a href={resource.url} target="_blank" rel="noreferrer">Open resource →</a></footer></article>) : <div className="empty-state"><span>▤</span><h3>The library is waiting</h3><p>Share the first helpful resource with your community.</p><button className="button secondary" onClick={onShare}>Share resource</button></div>}
      </div>
    </>
  );
}

export function MarketplaceView({ listings, user, onSell, onUpdateStatus }) {
  return (
    <>
      <header className="page-header">
        <div><p className="eyebrow">Campus marketplace</p><h1>Buy, sell, reuse</h1><p className="muted">Give textbooks, gadgets, supplies, and more a useful next chapter.</p></div>
        <button className="button primary" onClick={onSell}>+ Sell an item</button>
      </header>
      <section className="market-note"><span>◇</span><p>Arrange payment and collection directly with the seller. SeniorConnect only helps students discover each other’s listings.</p></section>
      <div className="listing-grid">
        {listings.length ? listings.map((listing) => <article className={"listing-card " + listing.status} key={listing.id}>
          <div className="listing-image">{listing.imageUrl ? <img src={listing.imageUrl} alt={listing.title} /> : <span>{listing.category.slice(0, 1).toUpperCase()}</span>}</div>
          <div className="listing-body">
            <div className="card-topline"><StatusPill status={listing.status} /><span className="quiet-tag">{listing.category}</span></div>
            <h2>{listing.title}</h2>
            <p className="price">{formatPrice(listing.price)}</p>
            <p className="listing-description">{listing.description}</p>
            <div className="listing-info"><span>{listing.itemCondition} condition</span><span>Seller: {listing.seller?.name}</span></div>
            <div className="listing-contact"><b>Contact</b><span>{listing.contactInfo}</span></div>
            {listing.seller?.id === user.id && <button className="text-button seller-action" onClick={() => onUpdateStatus(listing.id, listing.status === "active" ? "sold" : "active")}>{listing.status === "active" ? "Mark as sold ✓" : "Relist item"}</button>}
          </div>
        </article>) : <div className="empty-state"><span>◇</span><h3>No listings yet</h3><p>List a useful item for another student.</p><button className="button secondary" onClick={onSell}>Sell an item</button></div>}
      </div>
    </>
  );
}
