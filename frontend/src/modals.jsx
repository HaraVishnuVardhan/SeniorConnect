import { useEffect, useState } from "react";
import { formatDate, userYear } from "./api";
import { Avatar, Modal, Notice, StatusPill } from "./ui";

export function AskDoubtModal({ request, onClose, onCreated }) {
  const [seniors, setSeniors] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    request("/api/users/seniors")
      .then((result) => { if (live) setSeniors(result.users); })
      .catch((loadError) => { if (live) setError(loadError.message); });
    return () => { live = false; };
  }, []);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const values = Object.fromEntries(new FormData(event.currentTarget).entries());
      await request("/api/doubts", { method: "POST", body: JSON.stringify(values) });
      onCreated();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return <Modal onClose={onClose}><p className="eyebrow">Public doubt board</p><h2>Ask the community</h2><p className="muted">Your question will be visible to all verified students. Tagging a senior is optional.</p><form className="form-grid" onSubmit={submit}>{error && <Notice>{error}</Notice>}<label>Subject<input name="subject" maxLength="100" placeholder="e.g. DBMS" /></label><label>Tag an earlier-batch student <span className="optional">(optional)</span><select name="taggedSeniorId"><option value="">Open to the community</option>{seniors.map((senior) => <option key={senior.id} value={senior.id}>{senior.name} · {userYear(senior)}</option>)}</select></label><label className="wide">What are you stuck on?<textarea name="questionText" required maxLength="3000" placeholder="Explain what you tried, the context, and where you need help." /></label><button className="button primary full wide" disabled={busy}>{busy ? "Posting…" : "Post public doubt"}</button></form></Modal>;
}

export function DoubtDetailModal({ doubtId, user, request, onClose, onChanged }) {
  const [details, setDetails] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      setError("");
      setDetails(await request("/api/doubts/" + doubtId));
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  useEffect(() => { void load(); }, [doubtId]);

  async function submitAnswer(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const values = Object.fromEntries(new FormData(event.currentTarget).entries());
      await request("/api/doubts/" + doubtId + "/answers", { method: "POST", body: JSON.stringify(values) });
      event.currentTarget.reset();
      await load();
      onChanged();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function resolve() {
    setBusy(true);
    setError("");
    try {
      await request("/api/doubts/" + doubtId + "/status", { method: "PATCH", body: JSON.stringify({ status: "resolved" }) });
      await load();
      onChanged();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  if (!details) return <Modal onClose={onClose}><div className="loading">Loading discussion…</div>{error && <Notice>{error}</Notice>}</Modal>;
  const { doubt, answers } = details;
  const isOwner = doubt.askedBy?.id === user.id;
  return <Modal onClose={onClose}><div className="detail-heading"><div><StatusPill status={doubt.status} /><p className="eyebrow">{doubt.subject}</p></div></div><h2>{doubt.questionText}</h2><p className="detail-byline">Posted by <b>{doubt.askedBy?.name}</b> · {formatDate(doubt.createdAt)}{doubt.taggedSenior && <> · tagged {doubt.taggedSenior.name}</>}</p>{error && <Notice>{error}</Notice>}<section className="answer-section"><h3>Replies <span className="count">{answers.length}</span></h3>{answers.length ? answers.map((answer) => <article className="answer" key={answer.id}><div className="answer-author"><Avatar name={answer.answeredBy?.name} small /><div><b>{answer.answeredBy?.name}</b><span>{answer.answeredBy?.communityRole} · {answer.answeredBy?.batchYear} batch</span></div></div><p>{answer.answerText}</p></article>) : <p className="muted">No replies yet. Be the first to help.</p>}</section>{doubt.status !== "resolved" && <form className="form-grid answer-form" onSubmit={submitAnswer}><label className="wide">Add a helpful reply<textarea name="answerText" required maxLength="5000" placeholder="Share an explanation, example, or useful next step." /></label><button className="button secondary" disabled={busy}>{busy ? "Posting…" : "Post reply"}</button>{isOwner && <button type="button" className="button resolve" disabled={busy} onClick={resolve}>✓ Mark resolved</button>}</form>}{doubt.status === "resolved" && <div className="resolved-message">✓ The author marked this doubt as resolved.</div>}</Modal>;
}

export function ResourceModal({ request, onClose, onCreated }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await request("/api/resources", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget).entries())) });
      onCreated();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }
  return <Modal onClose={onClose}><p className="eyebrow">Give back</p><h2>Share a resource</h2><p className="muted">Add a trusted public link so someone else can learn faster.</p><form className="form-grid" onSubmit={submit}>{error && <Notice>{error}</Notice>}<label>Title<input name="title" required maxLength="255" placeholder="e.g. Computer Networks quick notes" /></label><label>Resource type<select name="resourceType"><option>Notes</option><option>PDF</option><option>Video</option><option>Link</option><option>Course</option></select></label><label className="wide">Description<textarea name="description" maxLength="3000" placeholder="What does this resource help with?" /></label><label className="wide">Resource link<input name="url" required type="url" placeholder="https://..." /></label><label>Minimum batch year <span className="optional">(optional)</span><input name="minimumBatchYear" type="number" min="2000" max="2100" placeholder="e.g. 2025" /></label><button className="button primary full" disabled={busy}>{busy ? "Sharing…" : "Share resource"}</button></form></Modal>;
}

export function ListingModal({ request, onClose, onCreated }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await request("/api/marketplace", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget).entries())) });
      onCreated();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }
  return <Modal onClose={onClose}><p className="eyebrow">Campus marketplace</p><h2>Sell an item</h2><p className="muted">Keep the listing accurate and arrange the exchange directly with the buyer.</p><form className="form-grid" onSubmit={submit}>{error && <Notice>{error}</Notice>}<label>Item title<input name="title" required maxLength="160" placeholder="e.g. Engineering Mathematics textbook" /></label><label>Price (₹)<input name="price" required type="number" min="0" max="10000000" step="1" placeholder="500" /></label><label>Category<select name="category"><option>Books</option><option>Electronics</option><option>Stationery</option><option>Hostel essentials</option><option>Other</option></select></label><label>Condition<select name="itemCondition"><option>Like new</option><option>Good</option><option>Used</option></select></label><label className="wide">Description<textarea name="description" required maxLength="3000" placeholder="Include edition, useful details, and collection preferences." /></label><label>Contact information<input name="contactInfo" required maxLength="255" placeholder="Phone, email, or preferred contact" /></label><label>Image link <span className="optional">(optional)</span><input name="imageUrl" type="url" placeholder="https://..." /></label><button className="button primary full wide" disabled={busy}>{busy ? "Publishing…" : "Publish listing"}</button></form></Modal>;
}
