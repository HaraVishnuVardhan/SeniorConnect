import Icon from './Icon';
import { Avatar, BranchChip } from './UI';

export default function DoubtCard({ doubt, onOpen, onVote, onBookmark, compact = false }) {
  return <article className={`doubt-card ${compact ? 'doubt-card-compact' : ''}`}>
    <div className="doubt-author"><Avatar person={{ name: doubt.author, initials: doubt.initials, tone: doubt.tone }} size="sm" /><div><strong>{doubt.author}</strong><span>{doubt.authorMeta}</span></div><span className="doubt-time">{doubt.time}</span></div>
    <button className="doubt-content" onClick={() => onOpen?.(doubt)}><h3>{doubt.title}</h3>{!compact && <p>{doubt.body}</p>}</button>
    <div className="tag-list">{doubt.tags.map((tag) => <span key={tag}>{tag}</span>)}{doubt.accepted && <span className="accepted-tag"><Icon name="checkCircle" size={13} /> Answered</span>}</div>
    <div className="doubt-actions"><button className="vote-button" onClick={() => onVote?.(doubt.id)}><Icon name="arrowUpRight" size={16} />{doubt.votes}</button><button onClick={() => onOpen?.(doubt)}><Icon name="message" size={16} />{doubt.answerCount} answers</button><button className={doubt.bookmarked ? 'saved' : ''} onClick={() => onBookmark?.(doubt.id)} aria-label="Save doubt"><Icon name="bookmark" size={17} filled={doubt.bookmarked} /></button></div>
  </article>;
}
