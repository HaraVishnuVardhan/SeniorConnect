import Icon from './Icon';
import { Avatar, BranchChip } from './UI';

const icons = { PYQ: 'help', Notes: 'file', Lab: 'chart', Textbook: 'book', Project: 'sparkles' };

export default function ResourceCard({ resource, onDownload, onSave, saved = false }) {
  return <article className="resource-card">
    <div className={`resource-icon resource-${resource.type.toLowerCase()}`}><Icon name={icons[resource.type] || 'file'} size={23} /></div>
    <div className="resource-card-main"><div className="resource-title-row"><div><span className="resource-type-label">{resource.type}</span><h3>{resource.title}</h3></div><button className={`icon-button save-resource ${saved ? 'saved' : ''}`} onClick={() => onSave?.(resource.id)} aria-label="Save resource"><Icon name="bookmark" size={18} filled={saved} /></button></div><p>{resource.description}</p><div className="resource-chips"><span>{resource.subject}</span><span>Sem {resource.semester}</span><BranchChip department={resource.department === 'Both' ? 'EEE' : resource.department} compact /></div><div className="resource-footer"><div className="uploader"><Avatar person={{ name: resource.uploader, initials: resource.initials, tone: resource.tone }} size="xs" /><span>{resource.uploader} · {resource.time}</span></div><div className="resource-stats"><span><Icon name="download" size={14} />{resource.downloads}</span><span><Icon name="bookmark" size={14} />{resource.saves}</span><button className="download-link" onClick={() => onDownload?.(resource)}><Icon name="download" size={15} />{resource.fileType}</button></div></div></div>
  </article>;
}
