import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Icon from './Icon';
import { Avatar } from './UI';

const navigation = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
  { id: 'community', label: 'Community', icon: 'people' },
  { id: 'doubts', label: 'Doubts', icon: 'help' },
  { id: 'resources', label: 'Resources', icon: 'book' },
  { id: 'messages', label: 'Messages', icon: 'message', badge: true },
  { id: 'profile', label: 'Profile', icon: 'user' }
];

export default function AppShell({ activePage, onPageChange, children, onNotify }) {
  const { student, logout } = useAuth();
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);

  const changePage = (page) => {
    onPageChange(page);
    setMobileMenuOpen(false);
  };

  return (
    <div className="app-frame">
      <aside className={`sidebar ${isMobileMenuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-wrap">
          <button className="brand" onClick={() => changePage('dashboard')} aria-label="SeniorConnect home"><span className="brand-mark"><span>SC</span></span><span>Senior<span>Connect</span></span></button>
          <button className="mobile-close icon-button" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu"><Icon name="x" /></button>
        </div>
        <div className="network-badge"><span className="pulse-dot" /><span>EEE + ELC network</span></div>
        <nav className="primary-nav" aria-label="Main navigation">
          {navigation.map((item) => <button key={item.id} className={`nav-item ${activePage === item.id ? 'active' : ''}`} onClick={() => changePage(item.id)}><Icon name={item.icon} size={20} /><span>{item.label}</span>{item.badge && <span className="nav-dot" />}</button>)}
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-item subtle" onClick={() => onNotify('Settings are coming soon.', 'info')}><Icon name="settings" size={20} /><span>Settings</span></button>
          <div className="sidebar-profile"><Avatar person={student} size="sm" /><div><strong>{student.name}</strong><span>{student.department} · Class of {student.graduationYear}</span></div><button className="logout-button" title="Log out" onClick={logout}><Icon name="logout" size={18} /></button></div>
        </div>
      </aside>
      {isMobileMenuOpen && <button className="mobile-scrim" onClick={() => setMobileMenuOpen(false)} aria-label="Close navigation" />}
      <main className="main-area">
        <header className="topbar">
          <button className="menu-trigger icon-button" onClick={() => setMobileMenuOpen(true)} aria-label="Open menu"><Icon name="menu" /></button>
          <div className="search-shell"><Icon name="search" size={18} /><input placeholder="Search people, doubts, resources..." aria-label="Search SeniorConnect" onKeyDown={(event) => { if (event.key === 'Enter') onNotify(`Search for “${event.currentTarget.value}” is ready to connect to the live API.`, 'info'); }} /><kbd>⌘ K</kbd></div>
          <div className="topbar-actions"><button className="icon-button notification-button" onClick={() => onNotify('You have 1 new message from Nikhil.', 'info')} aria-label="Notifications"><Icon name="bell" /><span className="notification-dot" /></button><button className="mobile-avatar" onClick={() => changePage('profile')}><Avatar person={student} size="sm" /></button></div>
        </header>
        <div className="page-content">{children}</div>
      </main>
      <nav className="bottom-nav" aria-label="Mobile navigation">{navigation.slice(0, 5).map((item) => <button key={item.id} className={activePage === item.id ? 'active' : ''} onClick={() => changePage(item.id)}><Icon name={item.icon} size={20} /><span>{item.label}</span>{item.badge && <i />}</button>)}</nav>
    </div>
  );
}
