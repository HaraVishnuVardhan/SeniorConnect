import { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import PersonCard from '../components/PersonCard';
import { EmptyState, SectionHeading } from '../components/UI';
import { useAuth } from '../context/AuthContext';

const tabCopy = {
  seniors: { title: 'Seniors who have been there', detail: 'Ask for context, notes, project guidance, or a real perspective on what comes next.' },
  peers: { title: 'Your batch, in one place', detail: 'Find teammates and classmates from both EEE and ELC.' },
  juniors: { title: 'Make the path a little easier', detail: 'Offer the help you wished you had when you were starting out.' }
};

export default function CommunityPage({ people, onRequest, onRespond, onMessage }) {
  const { student } = useAuth();
  const [tab, setTab] = useState('seniors');
  const [query, setQuery] = useState('');
  const [department, setDepartment] = useState('Both');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const counts = useMemo(() => ({
    seniors: people.filter((person) => person.batchYear < student.batchYear).length,
    peers: people.filter((person) => person.batchYear === student.batchYear).length,
    juniors: people.filter((person) => person.batchYear > student.batchYear).length
  }), [people, student.batchYear]);

  const filteredPeople = useMemo(() => people.filter((person) => {
    const ageMatch = tab === 'seniors' ? person.batchYear < student.batchYear : tab === 'peers' ? person.batchYear === student.batchYear : person.batchYear > student.batchYear;
    const textMatch = `${person.name} ${person.headline} ${person.skills.join(' ')}`.toLowerCase().includes(query.toLowerCase());
    const branchMatch = department === 'Both' || person.department === department;
    const availabilityMatch = !onlyAvailable || person.availability === 'Available to help';
    return ageMatch && textMatch && branchMatch && availabilityMatch;
  }), [people, tab, student.batchYear, query, department, onlyAvailable]);

  const years = tab === 'seniors' ? `${student.batchYear - 2}–${student.batchYear - 1}` : tab === 'juniors' ? `${student.batchYear + 1}+` : student.batchYear;

  return <>
    <section className="page-intro community-intro"><div><span className="eyebrow">THE VERIFIED DIRECTORY</span><h1>Your <em>EEE + ELC</em> circle</h1><p>Every profile belongs to a verified student in the two departments. Choose a cohort, find common ground, then connect with purpose.</p></div><div className="directory-stat"><Icon name="shield" size={22} /><div><strong>{people.length + 1} verified students</strong><span>Roster-backed profiles only</span></div></div></section>
    <section className="directory-layout">
      <aside className="directory-guide"><div className="guide-orbit"><span className="guide-core">'{String(student.batchYear).slice(-2)}</span><span className="guide-bubble guide-bubble-one">'22</span><span className="guide-bubble guide-bubble-two">'23</span><span className="guide-bubble guide-bubble-three">'25</span><span className="guide-bubble guide-bubble-four">'26+</span></div><h3>How your network is arranged</h3><p>As a <strong>{student.department} {student.batchYear}</strong> student, you can find every verified EEE and ELC batch around you.</p><div className="guide-legend"><span><i className="legend-senior" /> Seniors · {student.batchYear - 2}–{student.batchYear - 1}</span><span><i className="legend-peer" /> Your batch · {student.batchYear}</span><span><i className="legend-junior" /> Juniors · {student.batchYear + 1}+</span></div></aside>
      <div className="directory-content"><div className="directory-tabs" role="tablist">{['seniors', 'peers', 'juniors'].map((item) => <button key={item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)}><span>{item === 'seniors' ? 'Seniors' : item === 'peers' ? 'My batch' : 'Juniors'}</span><b>{counts[item]}</b></button>)}</div>
        <div className="directory-heading"><div><span className="eyebrow">{years}</span><h2>{tabCopy[tab].title}</h2><p>{tabCopy[tab].detail}</p></div><button className="filter-button"><Icon name="filter" size={17} /> More filters</button></div>
        <div className="directory-filters"><label className="filter-search"><Icon name="search" size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search names, skills, topics" /></label><div className="filter-segment"><button className={department === 'Both' ? 'active' : ''} onClick={() => setDepartment('Both')}>All</button><button className={department === 'EEE' ? 'active' : ''} onClick={() => setDepartment('EEE')}>EEE</button><button className={department === 'ELC' ? 'active' : ''} onClick={() => setDepartment('ELC')}>ELC</button></div><label className="checkbox-filter"><input type="checkbox" checked={onlyAvailable} onChange={(event) => setOnlyAvailable(event.target.checked)} /><span>Available to help</span></label></div>
        {filteredPeople.length ? <div className="people-grid">{filteredPeople.map((person) => <PersonCard key={person.id} person={person} onRequest={onRequest} onRespond={onRespond} onMessage={onMessage} />)}</div> : <EmptyState icon="search" title="No matching students" detail="Try clearing a filter or exploring another cohort." />}
      </div>
    </section>
  </>;
}
