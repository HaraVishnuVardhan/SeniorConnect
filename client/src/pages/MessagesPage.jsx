import { useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icon';
import { Avatar, EmptyState } from '../components/UI';
import { useAuth } from '../context/AuthContext';

export default function MessagesPage({ conversations, people, openPersonId, onOpenHandled, onSend, onFindPeople }) {
  const { student } = useAuth();
  const [selectedId, setSelectedId] = useState(conversations[0]?.id || null);
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (openPersonId) {
      const found = conversations.find((conversation) => conversation.personId === openPersonId);
      if (found) setSelectedId(found.id);
      onOpenHandled?.();
    }
  }, [openPersonId, conversations, onOpenHandled]);

  const selected = conversations.find((conversation) => conversation.id === selectedId);
  const list = useMemo(() => conversations.filter((conversation) => `${conversation.name} ${conversation.meta}`.toLowerCase().includes(query.toLowerCase())), [conversations, query]);
  const locked = people.filter((person) => person.connectionStatus === 'pending').slice(0, 2);
  const send = (event) => {
    event.preventDefault();
    if (!draft.trim() || !selected) return;
    onSend(selected, draft.trim());
    setDraft('');
  };

  return <section className="messages-page"><div className="messages-heading"><div><span className="eyebrow">PRIVATE, BY CONSENT</span><h1>Messages</h1><p>Conversations open only after a connection request is accepted.</p></div><div className="message-protection"><Icon name="shield" size={18} />Connection-gated</div></div><div className="messages-layout"><aside className="conversation-list"><div className="conversation-search"><Icon name="search" size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search messages" /></div><div className="conversation-label"><span>CONVERSATIONS</span><b>{conversations.length}</b></div>{list.length ? list.map((conversation) => <button className={`conversation-preview ${selected?.id === conversation.id ? 'active' : ''}`} key={conversation.id} onClick={() => setSelectedId(conversation.id)}><Avatar person={conversation} size="md" online={conversation.online} /><div><div><strong>{conversation.name}</strong><time>{conversation.lastSeen}</time></div><p>{conversation.preview}</p></div>{conversation.unread > 0 && <span className="unread-count">{conversation.unread}</span>}</button>) : <p className="no-conversations">No chats match that search.</p>}<div className="locked-connections"><div className="conversation-label"><span>AWAITING ACCEPTANCE</span></div>{locked.map((person) => <div className="locked-person" key={person.id}><Avatar person={person} size="sm" /><div><strong>{person.name}</strong><span>Request pending</span></div><Icon name="lock" size={16} /></div>)}</div></aside><main className="chat-pane">{selected ? <><header className="chat-header"><div><Avatar person={selected} size="md" online={selected.online} /></div><div><h2>{selected.name}</h2><p><span className={selected.online ? 'online-dot' : ''} />{selected.online ? 'Active now' : selected.meta}</p></div><button className="icon-button"><Icon name="more" /></button></header><div className="chat-privacy-note"><Icon name="shield" size={15} />You’re connected. Keep the conversation respectful and never share someone else’s private details.</div><div className="message-thread"><div className="message-date">Today</div>{selected.messages.map((message) => <div className={`chat-message ${message.sender === 'me' ? 'mine' : ''}`} key={message.id}>{message.sender !== 'me' && <Avatar person={selected} size="xs" />}<div><p>{message.body}</p><time>{message.time}</time></div></div>)}</div><form className="message-composer" onSubmit={send}><button type="button" className="icon-button" aria-label="Attach file"><Icon name="paperclip" size={20} /></button><input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={`Message ${selected.name.split(' ')[0]}…`} /><button className="send-button" disabled={!draft.trim()} aria-label="Send message"><Icon name="send" size={18} /></button></form></> : <EmptyState icon="message" title="Choose a conversation" detail="Accepted connections appear here, ready when you are." action={<button className="primary-button" onClick={onFindPeople}>Find people to connect with</button>} />}</main></div></section>;
}
