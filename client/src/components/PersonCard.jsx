import Icon from './Icon';
import { Avatar, BranchChip, VerifiedMark } from './UI';

export function ConnectionButton({ person, onRequest, onRespond, onMessage, compact = false }) {
  if (person.connectionStatus === 'accepted') return <button className={`secondary-button ${compact ? 'compact-button' : ''}`} onClick={() => onMessage?.(person)}><Icon name="message" size={16} />Message</button>;
  if (person.connectionStatus === 'incoming') return <span className={`connection-actions ${compact ? 'compact-actions' : ''}`}><button className="connect-button" onClick={() => onRespond?.(person, 'accept')}><Icon name="check" size={16} />Accept</button><button className="icon-button" onClick={() => onRespond?.(person, 'decline')} aria-label={`Decline ${person.name}'s request`}><Icon name="x" size={16} /></button></span>;
  if (person.connectionStatus === 'pending') return <button className={`pending-button ${compact ? 'compact-button' : ''}`} disabled><Icon name="clock" size={16} />Requested</button>;
  if (person.connectionStatus === 'blocked') return <button className={`pending-button ${compact ? 'compact-button' : ''}`} disabled><Icon name="lock" size={16} />Unavailable</button>;
  return <button className={`connect-button ${compact ? 'compact-button' : ''}`} onClick={() => onRequest(person)}><Icon name="plus" size={16} />Connect</button>;
}

export default function PersonCard({ person, onRequest, onRespond, onMessage, highlight }) {
  return <article className={`person-card ${highlight ? 'person-card-highlight' : ''}`}>
    <div className="person-card-top"><Avatar person={person} size="lg" /><button className="icon-button more-button" aria-label={`More options for ${person.name}`}><Icon name="more" size={19} /></button></div>
    <div className="person-name-row"><h3>{person.name}</h3><VerifiedMark label="Verified" /></div>
    <BranchChip department={person.department} batchYear={person.batchYear} />
    <p className="person-headline">{person.headline}</p>
    <div className="skill-list">{person.skills.slice(0, 3).map((skill) => <span key={skill}>{skill}</span>)}</div>
    <div className="person-meta"><span><span className="availability-dot" />{person.availability}</span><span>{person.response}</span></div>
    <div className="person-card-footer"><span><strong>{person.answers}</strong> answers · <strong>{person.resources}</strong> shared</span><ConnectionButton person={person} onRequest={onRequest} onRespond={onRespond} onMessage={onMessage} compact /></div>
  </article>;
}
