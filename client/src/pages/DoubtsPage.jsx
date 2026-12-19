import { useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icon';
import DoubtCard from '../components/DoubtCard';
import { Avatar, EmptyState, Modal, SectionHeading } from '../components/UI';
import { topicOptions } from '../data';
import { useAuth } from '../context/AuthContext';

function AskDoubtModal({ onClose, onCreate }) {
  const [form, setForm] = useState({ title: '', body: '', topic: 'Analog electronics' });
  const [error, setError] = useState('');
  const submit = (event) => {
    event.preventDefault();
    if (form.title.trim().length < 8 || form.body.trim().length < 20) {
      setError('Add a clear title and a little context so the right person can help.');
      return;
    }
    onCreate({ ...form, tags: [form.topic, 'Community question'] });
    onClose();
  };
  return <Modal title="Ask the community"><form className="compose-form" onSubmit={submit}><p className="modal-copy">A well-framed question reaches the right senior faster. Your college ID stays private; only your profile name and batch appear.</p><label className="field"><span>What are you stuck on?</span><input value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} placeholder="e.g. Why does a common-emitter stage invert?" autoFocus /></label><label className="field"><span>Add the details</span><textarea value={form.body} onChange={(event) => setForm((current) => ({ ...current, body: event.target.value }))} placeholder="Mention what you have tried, the course, and where the idea stops making sense." rows="5" /></label><div className="form-row"><label className="field"><span>Topic</span><select value={form.topic} onChange={(event) => setForm((current) => ({ ...current, topic: event.target.value }))}>{topicOptions.slice(1).map((topic) => <option key={topic}>{topic}</option>)}</select></label><div className="field"><span>Attachment</span><button type="button" className="attachment-button"><Icon name="paperclip" size={17} /> Add image or PDF <small>(optional)</small></button></div></div>{error && <div className="form-error"><Icon name="help" size={17} />{error}</div>}<div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button">Post doubt <Icon name="arrowRight" size={17} /></button></div></form></Modal>;
}

function QuestionDetail({ doubt, onClose, onAnswer }) {
  const { student } = useAuth();
  const [answer, setAnswer] = useState('');
  const submit = (event) => {
    event.preventDefault();
    if (answer.trim().length < 8) return;
    onAnswer(doubt.id, answer.trim());
    setAnswer('');
  };
  return <Modal title="Question" onClose={onClose} wide><article className="question-detail"><div className="doubt-author"><Avatar person={{ name: doubt.author, initials: doubt.initials, tone: doubt.tone }} size="sm" /><div><strong>{doubt.author}</strong><span>{doubt.authorMeta} · {doubt.time}</span></div></div><h2>{doubt.title}</h2><p>{doubt.body}</p><div className="tag-list">{doubt.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></article><section className="answers-section"><h3>{doubt.answerCount} answers</h3>{doubt.answers?.length ? doubt.answers.map((item) => <article className={`answer-card ${item.accepted ? 'answer-accepted' : ''}`} key={item.id}>{item.accepted && <span className="accepted-answer-label"><Icon name="checkCircle" size={15} /> Accepted answer</span>}<div className="answer-author"><Avatar person={{ name: item.author }} size="sm" /><div><strong>{item.author}</strong><span>{item.meta}</span></div><button><Icon name="arrowUpRight" size={15} /> {item.votes}</button></div><p>{item.body}</p></article>) : <p className="no-answers">No one has answered yet. Be the first to make this easier for a peer.</p>}<form className="answer-composer" onSubmit={submit}><Avatar person={student} size="sm" /><div><textarea value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="Share a helpful answer…" rows="3" /><div><span>Your answer is public to verified EEE + ELC students.</span><button className="primary-button" disabled={answer.trim().length < 8}>Post answer <Icon name="send" size={16} /></button></div></div></form></section></Modal>;
}

export default function DoubtsPage({ doubts, onCreate, onVote, onBookmark, onAnswer, askOpen, onAskHandled }) {
  const [topic, setTopic] = useState('All topics');
  const [sort, setSort] = useState('Newest');
  const [showComposer, setShowComposer] = useState(askOpen);
  const [openDoubt, setOpenDoubt] = useState(null);
  const [aiOpen, setAiOpen] = useState(false);

  useEffect(() => {
    if (askOpen) {
      setShowComposer(true);
      onAskHandled?.();
    }
  }, [askOpen, onAskHandled]);
  const visibleDoubts = useMemo(() => doubts.filter((doubt) => topic === 'All topics' || doubt.tags.includes(topic)).sort((a, b) => sort === 'Popular' ? b.votes - a.votes : 0), [doubts, topic, sort]);
  const closeComposer = () => { setShowComposer(false); onAskHandled?.(); };

  return <>
    <section className="page-intro doubts-intro"><div><span className="eyebrow">LEARN OUT LOUD</span><h1>Every question is a<br /><em>shortcut for someone.</em></h1><p>Ask honestly. Answer generously. The best explanations stay searchable for the whole department.</p></div><div className="doubt-cta-stack"><button className="primary-button" onClick={() => setShowComposer(true)}><Icon name="plus" size={18} />Ask a doubt</button><button className="ai-button" onClick={() => setAiOpen((current) => !current)}><Icon name="sparkles" size={18} />AI study helper <span>beta</span></button></div></section>
    {aiOpen && <section className="ai-assist-panel"><div className="ai-orb"><Icon name="sparkles" size={23} /></div><div><span className="eyebrow">SOURCE-AWARE AI ASSIST</span><h3>Start with what your community already knows.</h3><p>Ask the helper for related doubts and approved resources. It drafts an answer with links — it never posts as a student.</p></div><div className="ai-suggestions"><button>Find Fourier PYQs <Icon name="arrowRight" size={15} /></button><button>Explain CE amplifiers <Icon name="arrowRight" size={15} /></button></div><span className="ai-disclaimer"><Icon name="shield" size={15} /> Only approved public content is used.</span></section>}
    <section className="doubts-layout"><aside className="doubt-sidebar"><div className="sidebar-box"><h3>Browse by topic</h3><div className="topic-list">{topicOptions.map((item) => <button key={item} className={topic === item ? 'active' : ''} onClick={() => setTopic(item)}>{item}<Icon name="chevronRight" size={16} /></button>)}</div></div><div className="sidebar-box contribution-box"><span className="contribution-icon"><Icon name="heart" size={19} /></span><h3>Your small answer matters</h3><p>You have helped 7 students so far. Keep the chain going.</p><div><span>7 answers</span><span>4 resources</span></div></div></aside><div className="doubts-feed"><SectionHeading eyebrow="THE COMMUNITY FEED" title="What students are working through" action={<select className="sort-select" value={sort} onChange={(event) => setSort(event.target.value)}><option>Newest</option><option>Popular</option></select>} />{visibleDoubts.length ? <div className="doubt-list">{visibleDoubts.map((doubt) => <DoubtCard key={doubt.id} doubt={doubt} onOpen={setOpenDoubt} onVote={onVote} onBookmark={onBookmark} />)}</div> : <EmptyState icon="help" title="Nothing in this topic yet" detail="Be the first to ask something that will help the next student." action={<button className="primary-button" onClick={() => setShowComposer(true)}>Ask a doubt</button>} />}</div></section>
    {showComposer && <AskDoubtModal onClose={closeComposer} onCreate={onCreate} />}
    {openDoubt && <QuestionDetail doubt={doubts.find((item) => item.id === openDoubt.id) || openDoubt} onClose={() => setOpenDoubt(null)} onAnswer={onAnswer} />}
  </>;
}
