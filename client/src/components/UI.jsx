import Icon from './Icon';

export function Avatar({ person, size = 'md', online = false }) {
  const initials = person.initials || person.name?.split(' ').map((part) => part[0]).join('').slice(0, 2) || 'SC';
  return (
    <div className={`avatar avatar-${size} tone-${person.tone || 'teal'}`} aria-label={person.name}>
      {initials}
      {online && <span className="online-dot" />}
    </div>
  );
}

export function BranchChip({ department, batchYear, compact = false }) {
  return <span className={`branch-chip ${department === 'EEE' ? 'branch-eee' : 'branch-elc'} ${compact ? 'compact' : ''}`}>{department}{batchYear ? ` · '${String(batchYear).slice(-2)}` : ''}</span>;
}

export function VerifiedMark({ label = 'Verified' }) {
  return <span className="verified-mark" title={label}><Icon name="checkCircle" size={15} /><span>{label}</span></span>;
}

export function EmptyState({ icon = 'sparkles', title, detail, action }) {
  return <div className="empty-state"><div className="empty-icon"><Icon name={icon} size={24} /></div><h3>{title}</h3><p>{detail}</p>{action}</div>;
}

export function Modal({ title, children, onClose, wide = false }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
    <section className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} onMouseDown={(event) => event.stopPropagation()}>
      <header className="modal-header"><div><h2>{title}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><Icon name="x" /></button></header>
      {children}
    </section>
  </div>;
}

export function SectionHeading({ eyebrow, title, detail, action }) {
  return <div className="section-heading"><div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2>{title}</h2>{detail && <p>{detail}</p>}</div>{action}</div>;
}

export function Toast({ toast, onDismiss }) {
  if (!toast) return null;
  return <div className={`toast toast-${toast.type || 'success'}`}><Icon name={toast.type === 'error' ? 'x' : 'checkCircle'} size={18} /><span>{toast.message}</span><button onClick={onDismiss} aria-label="Dismiss notification"><Icon name="x" size={16} /></button></div>;
}
