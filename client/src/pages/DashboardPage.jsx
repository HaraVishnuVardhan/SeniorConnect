import Icon from '../components/Icon';
import { Avatar, BranchChip, SectionHeading } from '../components/UI';
import { ConnectionButton } from '../components/PersonCard';
import { activity } from '../data';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage({ people, doubts, resources, onPageChange, onAskDoubt, onRequest, onRespond, onMessage }) {
  const { student } = useAuth();
  const mentors = people.filter((person) => person.batchYear < student.batchYear && person.availability !== 'Looking for guidance').slice(0, 3);
  const unanswered = doubts.filter((doubt) => !doubt.accepted).length;
  const pending = people.filter((person) => person.connectionStatus === 'pending').length;

  return <>
    <section className="welcome-hero">
      <div className="welcome-grid" aria-hidden="true" />
      <div className="welcome-copy"><span className="eyebrow welcome-eyebrow">GOOD AFTERNOON, {student.firstName.toUpperCase()}</span><h1>Find the person<br />who’s <em>been there.</em></h1><p>Your verified EEE + ELC circle is ready to help with the next question, project, or exam.</p><div className="welcome-actions"><button className="primary-button" onClick={() => onPageChange('community')}><Icon name="people" size={18} />Find a senior</button><button className="ghost-light-button" onClick={onAskDoubt}><Icon name="plus" size={18} />Ask a doubt</button></div></div>
      <div className="welcome-card"><div className="welcome-card-label"><span className="pulse-dot" /> YOUR VERIFIED IDENTITY</div><Avatar person={student} size="xl" /><h3>{student.name} <span className="verified-inline"><Icon name="checkCircle" size={15} /></span></h3><BranchChip department={student.department} batchYear={student.batchYear} /><p>{student.rollNumber}</p><div className="profile-complete"><span>Profile strength</span><strong>78%</strong><div><i /></div></div></div>
    </section>
    <section className="metrics-grid">
      <button className="metric-card" onClick={() => onPageChange('community')}><span className="metric-icon metric-teal"><Icon name="people" /></span><div><strong>{people.filter((person) => person.batchYear < student.batchYear).length}</strong><span>Seniors to connect with</span></div><Icon name="arrowUpRight" className="metric-arrow" /></button>
      <button className="metric-card" onClick={() => onPageChange('doubts')}><span className="metric-icon metric-violet"><Icon name="help" /></span><div><strong>{unanswered}</strong><span>Open doubts today</span></div><Icon name="arrowUpRight" className="metric-arrow" /></button>
      <button className="metric-card" onClick={() => onPageChange('resources')}><span className="metric-icon metric-amber"><Icon name="book" /></span><div><strong>{resources.length}</strong><span>Fresh resources shared</span></div><Icon name="arrowUpRight" className="metric-arrow" /></button>
      <button className="metric-card" onClick={() => onPageChange('community')}><span className="metric-icon metric-coral"><Icon name="clock" /></span><div><strong>{pending}</strong><span>Connection requests pending</span></div><Icon name="arrowUpRight" className="metric-arrow" /></button>
    </section>
    <section className="content-two-columns">
      <div className="content-primary"><SectionHeading eyebrow="MENTOR MATCHES" title="People who can help today" detail="Based on topics you follow and your cohort." action={<button className="text-link" onClick={() => onPageChange('community')}>View everyone <Icon name="arrowRight" size={16} /></button>} />
        <div className="mentor-list">{mentors.map((person) => <article className="mentor-row" key={person.id}><Avatar person={person} size="md" /><div className="mentor-info"><div><h3>{person.name}</h3><BranchChip department={person.department} batchYear={person.batchYear} compact /></div><p>{person.headline}</p><div className="mini-skill-list">{person.skills.slice(0, 2).map((skill) => <span key={skill}>{skill}</span>)}</div></div><ConnectionButton person={person} onRequest={onRequest} onRespond={onRespond} onMessage={onMessage} compact /></article>)}</div>
      </div>
      <aside className="content-side"><SectionHeading eyebrow="COMMUNITY PULSE" title="Happening now" action={<button className="icon-button" onClick={() => onPageChange('doubts')}><Icon name="arrowUpRight" size={18} /></button>} /><div className="activity-list">{activity.map((item) => <div className="activity-item" key={item.id}><Avatar person={{ name: item.person, initials: item.initials, tone: item.tone }} size="sm" /><div><p><strong>{item.person}</strong> {item.text}</p><span>{item.time}</span></div></div>)}</div><div className="sidebar-tip"><span className="tip-icon"><Icon name="sparkles" size={18} /></span><div><strong>Try the AI study helper</strong><p>Find related questions and approved notes before you post.</p><button onClick={() => onPageChange('doubts')}>Explore doubts <Icon name="arrowRight" size={14} /></button></div></div></aside>
    </section>
  </>;
}
